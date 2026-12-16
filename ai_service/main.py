from typing import List

from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel

from rag import ingest_pdfs, answer_question

app = FastAPI(title="AI Receptionist RAG Service")


class AskRequest(BaseModel):
    question: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/ingest")
async def ingest(files: List[UploadFile] = File(...)):
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded")

    pdf_payload = []
    for f in files:
        if not f.filename.lower().endswith(".pdf"):
            raise HTTPException(400, f"{f.filename} is not a PDF file")
        pdf_payload.append((f.filename, await f.read()))

    try:
        chunks = ingest_pdfs(pdf_payload)
        return {"status": "ok", "chunks_indexed": chunks}
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Ingestion failed: {e}")


@app.post("/ask")
async def ask(req: AskRequest):
    if not req.question.strip():
        raise HTTPException(400, "Question cannot be empty")
    try:
        answer = answer_question(req.question.strip())
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(500, f"Q&A failed: {e}")
