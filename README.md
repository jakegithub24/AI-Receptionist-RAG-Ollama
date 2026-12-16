# AI-Receptionist-RAG-Ollama

A reusable local AI Receptionist web application powered by **Retrieval-Augmented Generation (RAG)**, **LangChain**, and **Ollama** using a custom `Modelfile`. It provides a public-facing business website with an integrated AI chatbot and a protected `/admin` portal for managing the business knowledge base—allowing the project to be reused for any business simply by changing the uploaded PDFs.

## How It Works
1. **Admin Authentication (`/admin`)**: An administrator signs in at `/admin` (protected by **Argon2id** password authentication).
2. **Upload & Ingest Business PDFs**: In `/admin`, the admin uploads business-related PDFs and submits them to update the RAG knowledge base.
3. **Public Website & Chatbot (`/`)**: Visitors browse the public-facing business website and use the embedded AI Receptionist chatbot, which retrieves context from the admin-uploaded PDFs to answer questions.
4. **Reusable by Design**: No code or model changes are needed to deploy for a different business—only the uploaded PDFs change.

## Tech Stack
- **Frontend**: HTML, CSS, JavaScript, Jinja2, Google Fonts, Google Material Icons
- **Web Server & Auth**: Python, Flask, Argon2id (`argon2-cffi`)
- **AI & RAG Service**: Python, FastAPI, LangChain
- **LLM Runtime**: Ollama, Custom `Modelfile`

## Project Documents
- [Project Requirements Document (PRD)](Artifacts/PRD.md)
- [Technical Requirements Document (TRD)](Artifacts/TRD.md)
- [Work Breakdown Structure (WBS)](Artifacts/WBS.md)
