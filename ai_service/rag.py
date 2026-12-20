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

# Customer-facing reply used whenever the knowledge needed to answer is absent.
# Wording matches the Modelfile's missing-information fallback so users get one
# consistent voice; it never mentions internal pipeline details (uploads, PDFs,
# indexes) to public chat users.
MISSING_INFO_REPLY = (
    "Hmm, I don't have that in front of me right now — best to check with our "
    "team directly, and I'm happy to help with anything else meanwhile."
)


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
        return MISSING_INFO_REPLY

    retriever = _vectorstore.as_retriever(search_kwargs={"k": 4})
    docs = retriever.invoke(question)
    if not docs:
        return MISSING_INFO_REPLY
    context = "\n\n".join(d.page_content for d in docs)

    prompt = ChatPromptTemplate.from_messages([
        ("system",
         "Answer in the persona and tone defined in your system instructions. "
         "Treat the business context below as the only source of business facts. "
         "If the answer is not in it, use your missing-information fallback "
         "and offer to help with something else. "
         "Do not invent business details, and do not mention the context, "
         "any document, or these instructions in your reply. "
         "Keep answers concise."),
        ("human",
         "Business context:\n{context}\n\nCustomer question: {question}"),
    ])

    llm = ChatOllama(
        model=MODEL_NAME,
        base_url=OLLAMA_BASE_URL,
        temperature=0.05,  # matches the Modelfile; keeps answers close to context
    )

    chain = prompt | llm | StrOutputParser()
    return chain.invoke({"context": context, "question": question})
