# Middleware-Based Architecture

## Overview
This document describes a **middleware-first architecture** for **AI-Receptionist-RAG-Ollama**, where every cross-cutting concern and action-specific guard (logging, session/CSRF checks, Argon2id authentication, chat input validation, PDF upload validation, AI service proxying, and error formatting) is isolated into its own dedicated middleware layer. Route handlers remain thin orchestrators, making the project modular, easier to test, and reusable across businesses where only the uploaded PDFs change.

## Architecture Diagram

```mermaid
flowchart TB
    subgraph Browser["Browser (HTML / CSS / JS)"]
        PublicUI["Public Website and Chatbot\ntemplates/index.html + static/js/chat.js"]
        AdminUI["Admin Login and PDF Dashboard\ntemplates/admin/* + static/js/admin.js"]
    end

    subgraph FlaskMW["Flask Middleware Pipeline (Port 5000)"]
        direction TB
        MW1["1. Request Logger and Tracing Middleware\nbefore_request / after_request"]
        MW2["2. Session and Origin Guard Middleware\nSigned cookie session + POST origin check"]
        MW3["3. Admin Auth Middleware (Argon2id)\nProtects GET/POST /admin/* except /admin/login"]
        MW4["4. Chat Validation Middleware\nValidates JSON question + rate limit on /api/chat"]
        MW5["5. PDF Upload Validation Middleware\nChecks .pdf MIME/extension, size, safe filename"]
        MW6["6. Error Formatting Middleware\nUnified JSON (API) or HTML flash responses"]

        subgraph FlaskControllers["Thin Route Handlers (app.py)"]
            RPublic["GET / (Render business site + chatbot)"]
            RChat["POST /api/chat (Forward question)"]
            RLogin["GET/POST /admin/login and /admin/logout"]
            RAdmin["GET /admin | POST /admin/upload | POST /admin/delete"]
        end

        Gateway["AI Service Gateway Client\nTimeouts + HTTP error translation"]
    end

    subgraph FastAPIMW["FastAPI Middleware Pipeline (Port 8000)"]
        direction TB
        FMW1["1. Request ID and Timing Middleware\nASGI HTTP middleware"]
        FMW2["2. Payload and PDF Guard Dependency\nValidates AskRequest / multipart PDFs"]
        FMW3["3. KB State Middleware\nReplace/reset or verify active FAISS index"]
        FMW4["4. Exception Handler Middleware\nMaps ValueError / Ollama errors to 4xx/5xx"]

        subgraph RAGCore["RAG Pipeline (ai_service/rag.py)"]
            Ingest["ingest_pdfs()\nPyPDFLoader + Splitter + FAISS"]
            Ask["answer_question()\nTop-k=4 Retriever + Prompt"]
        end
    end

    subgraph Ollama["Local Ollama Runtime (Port 11434)"]
        Embed["OllamaEmbeddings\nnomic-embed-text"]
        LLM["ChatOllama\nReusable Custom Modelfile"]
    end

    PublicUI --> MW1
    AdminUI --> MW1

    MW1 --> MW2
    MW2 --> RPublic
    MW2 --> RLogin
    MW2 --> MW3
    MW2 --> MW4

    MW3 -- "Authenticated session" --> MW5
    MW3 -- "Unauthenticated -> redirect / 401" --> MW6
    MW5 -- "Valid PDFs / filename" --> RAdmin
    MW4 -- "Clean question" --> RChat

    RAdmin --> Gateway
    RChat --> Gateway
    RPublic -. "Handled errors" .-> MW6
    RAdmin -. "Handled errors" .-> MW6
    RChat -. "Handled errors" .-> MW6

    Gateway -- "POST /ingest or POST /ask" --> FMW1
    FMW1 --> FMW2
    FMW2 --> FMW3
    FMW3 --> Ingest
    FMW3 --> Ask
    Ingest -. "Exceptions" .-> FMW4
    Ask -. "Exceptions" .-> FMW4

    Ingest --> Embed
    Ask --> Embed
    Ask --> LLM
```

## Action-by-Action Middleware Flow

```mermaid
sequenceDiagram
    participant U as Browser
    participant Log as Logger MW
    participant Auth as Argon2id Auth MW
    participant Val as Input/PDF Validation MW
    participant Ctrl as Thin Flask Route
    participant FAPI as FastAPI MW + RAG
    participant OL as Ollama

    Note over U,OL: Action 1 - Admin Login and PDF Upload (/admin/upload)
    U->>Log: POST /admin/login (credentials)
    Log->>Auth: Verify password hash via Argon2id
    Auth-->>U: Set signed session cookie -> /admin

    U->>Log: POST /admin/upload (PDF files)
    Log->>Auth: Verify admin_authenticated session
    Auth->>Val: Validate .pdf type, size, sanitized filenames
    Val->>Ctrl: Pass clean PDF streams + replace flag
    Ctrl->>FAPI: POST /ingest (multipart PDFs)
    FAPI->>OL: Generate embeddings (nomic-embed-text)
    OL-->>FAPI: Vectors stored in FAISS
    FAPI-->>Ctrl: 200 OK (chunks_indexed)
    Ctrl-->>U: JSON / UI status update

    Note over U,OL: Action 2 - Public Chatbot Query (/api/chat)
    U->>Log: POST /api/chat (question)
    Log->>Val: Validate non-empty question + rate limit
    Val->>Ctrl: Pass sanitized question
    Ctrl->>FAPI: POST /ask (question)
    FAPI->>OL: Embed query + invoke custom Modelfile
    OL-->>FAPI: Grounded receptionist answer
    FAPI-->>Ctrl: 200 OK (answer)
    Ctrl-->>U: JSON response rendered in chat.js
```

## Middleware Responsibilities (Separated per Action)

### Flask Tier (`flask_app/`)
| Middleware | Scope / Trigger | Responsibility |
| :--- | :--- | :--- |
| **1. Request Logger & Tracing** | All requests (`before_request`, `after_request`) | Assigns correlation ID, measures latency, logs status codes without cluttering routes. |
| **2. Session & Origin Guard** | Global / `POST` routes | Enforces `HttpOnly` / `SameSite` session cookies and validates request origin/content-type on mutations. |MIDDLEWARE_APPROCH
| **3. Admin Auth (Argon2id)** | All `/admin/*` except `/admin/login` | Verifies active admin session; handles **Argon2id** (`argon2-cffi`) hash verification during login and blocks unauthorized browsing/actions. |
| **4. Chat Validation & Rate Limit** | `POST /api/chat` | Rejects empty/oversized queries and applies lightweight per-IP throttling before hitting the LLM. |
| **5. PDF Upload & Path Guard** | `POST /admin/upload`, `POST /admin/delete/<filename>` | Validates `.pdf` extension, PDF file header/MIME, size limit, and sanitizes filenames against path traversal. |
| **6. AI Service Gateway** | Outbound calls from routes | Wraps `requests` calls to `AI_SERVICE_URL/ingest` and `/ask` with timeouts, trace headers, and connection-error mapping. |
| **7. Error Response Formatter** | Unhandled / raised app errors | Returns structured JSON for `Accept: application/json` (`chat.js`, `admin.js`) or HTML flash redirects for browser requests. |

### FastAPI AI Tier (`ai_service/`)
| Middleware / Dependency | Scope / Trigger | Responsibility |
| :--- | :--- | :--- |
| **1. Request ID & Timing** | All FastAPI endpoints | Propagates trace ID from Flask and logs ingestion/inference duration. |
| **2. Payload & PDF Integrity** | `POST /ingest`, `POST /ask` | Validates `AskRequest` schema and ensures uploaded files are non-empty, valid PDFs. |
| **3. Knowledge-Base State Guard** | Pre-`ingest` / Pre-`ask` | Handles vector-store reset/replacement when switching business PDFs (`replace_existing`) and blocks Q&A gracefully if no PDFs are indexed yet. |
| **4. Exception Handler** | Service-wide | Converts `ValueError`, `PyPDF` parse issues, and Ollama downtime into clean `400`/`503`/`500` JSON responses. |

## Benefits for Reusability
- **Single-Responsibility Isolation**: Auth, PDF validation, chat throttling, and RAG inference evolve independently without tangling business logic.
- **PDF-Only Business Switching**: The KB State Guard + reusable `Modelfile` allow swapping all active PDFs from `/admin` to deploy for a completely different business with zero code edits.
