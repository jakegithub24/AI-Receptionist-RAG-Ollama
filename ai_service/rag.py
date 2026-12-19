import os
import tempfile

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_ollama import ChatOllama, OllamaEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MODEL_NAME      = os.getenv("OLLAMA_MODEL", "TGBA")
EMBED_MODEL     = os.getenv("OLLAMA_EMBED_MODEL", "nomic-embed-text")

_vectorstore = None


def _split(docs):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800, chunk_overlap=150
    )
    return splitter.split_documents(docs)


def ingest_pdfs(pdf_bytes_list):
    """
    pdf_bytes_list: list of (filename, bytes)
    Returns number of chunks indexed.
    """
    global _vectorstore
    all_docs = []

    for filename, data in pdf_bytes_list:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            tmp.write(data)
            path = tmp.name
        try:
            loader = PyPDFLoader(path)
            docs = loader.load()
            for d in docs:
                d.metadata["source"] = filename
            all_docs.extend(docs)
        finally:
            os.unlink(path)

    chunks = _split(all_docs)
    if not chunks:
        raise ValueError("No text could be extracted from the uploaded PDFs.")

    embeddings = OllamaEmbeddings(model=EMBED_MODEL, base_url=OLLAMA_BASE_URL)

    if _vectorstore is None:
        _vectorstore = FAISS.from_documents(chunks, embeddings)
    else:
        _vectorstore.add_documents(chunks)

    return len(chunks)


def answer_question(question: str) -> str:
    if _vectorstore is None:
        return ("No business documents have been ingested yet. "
                "Please upload PDFs on the Upload page first.")

    retriever = _vectorstore.as_retriever(search_kwargs={"k": 4})
    docs = retriever.invoke(question)
    if not docs:
        return ("I don't have that information in the business documents "
                "right now. Please contact us directly or ask about something else.")
    context = "\n\n".join(d.page_content for d in docs)

    prompt = ChatPromptTemplate.from_messages([
        ("system",
         "Follow the assistant persona and tone defined for this model. "
         "Answer using only the business context provided below. "
         "If the context does not contain the answer, say you don't have that "
         "information and offer to help with something else. "
         "Do not invent business details. Do not claim to be error-free. "
         "Keep answers concise."),
        ("human",
         "Business context:\n{context}\n\nCustomer question: {question}"),
    ])

    llm = ChatOllama(
        model=MODEL_NAME,
        base_url=OLLAMA_BASE_URL,
        temperature=0.3,
    )

    chain = prompt | llm | StrOutputParser()
    return chain.invoke({"context": context, "question": question})
