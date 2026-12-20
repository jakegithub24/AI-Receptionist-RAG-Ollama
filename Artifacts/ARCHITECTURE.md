# System Architecture

## Overview
**AI-Receptionist-RAG-Ollama** follows a decoupled three-service architecture running locally:
1. **Frontend & Web Tier (Flask + Jinja2)**: Serves the HTML/CSS/JS UI and proxies user/admin requests to the AI service.
2. **AI & RAG Service (FastAPI + LangChain)**: Handles PDF text extraction, chunking, embedding generation, FAISS vector indexing, and retrieval-augmented Q&A.
3. **Local LLM Runtime (Ollama)**: Executes the custom `Modelfile` chat model (`TGBA` / `phi4-mini`) and embedding model (`nomic-embed-text`) locally at `http://localhost:11434`.

## Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Browser (HTML / CSS / JS)"]
        PublicUI["Public Website and Chatbot\ntemplates/index.html + static/js/chat.js"]
        AdminUI["Admin Login and PDF Dashboard\ntemplates/admin/* + static/js/admin.js"]
        LegacyUI["Initial Flask UI (flask_app/templates)\n/upload and /assistant + main.js"]
    end

    subgraph Flask["Flask Web Server (Port 5000)"]
        FlaskRoutes["flask_app/app.py\nRoutes: /, /upload, /assistant, /ask"]
        TargetRoutes["Planned Stage 2 Routes\n/, /api/chat, /admin (Argon2id Auth)"]
    end

    subgraph FastAPI["FastAPI AI and RAG Service (Port 8000)"]
        API["ai_service/main.py\nGET /health | POST /ingest | POST /ask"]
        Ingest["ingest_pdfs()\nPyPDFLoader -> RecursiveCharacterTextSplitter"]
        Retriever["answer_question()\nTop-k=4 Retriever + ChatPromptTemplate"]
        VectorStore[("In-Memory FAISS Index\n_vectorstore")]
    end

    subgraph Ollama["Local Ollama Runtime (Port 11434)"]
        EmbedModel["OllamaEmbeddings\nnomic-embed-text"]
        ChatModel["ChatOllama\nCustom Modelfile (TGBA / phi4-mini)"]
    end

    LegacyUI -- "GET/POST /upload, POST /ask" --> FlaskRoutes
    PublicUI -. "POST /api/chat (Stage 2 wiring)" .-> TargetRoutes
    AdminUI -. "GET/POST /admin/* (Stage 2 wiring)" .-> TargetRoutes

    FlaskRoutes -- "POST /ingest (multipart PDFs)" --> API
    FlaskRoutes -- "POST /ask (JSON question)" --> API
    TargetRoutes -. "POST /ingest and POST /ask" .-> API

    API --> Ingest
    API --> Retriever
    Ingest -- "Embed chunks (800 / 150 overlap)" --> EmbedModel
    Ingest --> VectorStore
    Retriever -- "Query embeddings and fetch k=4 chunks" --> VectorStore
    Retriever -- "Context + question prompt" --> ChatModel
```

> **Legend:** Solid arrows (`-->`) represent currently wired paths; dashed arrows (`-.->`) represent the Stage 1 UI (`templates/`, `static/`) pending Stage 2 Flask backend & Argon2id integration.

## Component Breakdown

### 1. Frontend & Web Server
- **Stage 1 Target UI (`templates/`, `static/`)**:
  - `templates/base.html`, `templates/index.html`, `templates/admin/*`: Public business landing page with an embedded chatbot (`/`) and `/admin` login/PDF management templates.
  - `static/js/chat.js` & `static/js/admin.js`: Client-side handlers targeting `POST /api/chat`, `POST /admin/upload`, and `POST /admin/delete/<filename>`.
- **Current Flask Server (`flask_app/`)**:
  - `flask_app/app.py`: Currently serves the initial `/upload` and `/assistant` workflow (`flask_app/templates/*`, `flask_app/static/*`) and forwards `POST /upload` → `AI_SERVICE_URL/ingest` and `POST /ask` → `AI_SERVICE_URL/ask`.

### 2. AI & RAG Service (`ai_service/`)
- **`ai_service/main.py`**: FastAPI app exposing `/health`, `/ingest` (validates `.pdf` uploads and runs ingestion in a threadpool), and `/ask` (returns grounded answers for non-empty questions).
- **`ai_service/rag.py`**:
  - **Ingestion (`ingest_pdfs`)**: Writes uploaded bytes to temporary files, loads pages with `PyPDFLoader`, splits text with `RecursiveCharacterTextSplitter` (`chunk_size=800`, `chunk_overlap=150`), embeds via `OllamaEmbeddings`, and indexes into an in-memory `FAISS` store.
  - **Q&A (`answer_question`)**: Retrieves the top 4 matching chunks and passes them with the user question to `ChatOllama` (`temperature=0.05`, matching the `Modelfile`).

### 3. Model Layer (`ai_service/Modelfile` & Ollama)
- **`ai_service/Modelfile`**: Defines a custom Ollama model (`FROM phi4-mini`, `num_ctx 8192`, `temperature 0.05`) with a **business-agnostic** receptionist system prompt: the persona defines tone and behaviour only, while all business facts (hours, prices, products, policies, address, contacts) must come from the retrieved PDF context, with explicit missing-information fallbacks and few-shot refusal examples.

## Current Post-Merge Integration Notes
Following the merge of `development` into `main`, the UI templates and backend services live side-by-side and require the next WBS stages to unify:
1. **Stage 2 (Flask Backend & Auth)**: Wire `flask_app/app.py` (or a unified Flask entrypoint) to serve root `templates/` & `static/`, expose `/api/chat`, and enforce **Argon2id** (`argon2-cffi`) authentication on `/admin`.
2. **Stage 3 (AI Reusability)**: The `ai_service/Modelfile` persona is now business-agnostic and grounded solely in retrieved PDF context (no hardcoded shop facts); the remaining item is vector store replacement/reset support in `ai_service/rag.py`.
