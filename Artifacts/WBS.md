# Work Breakdown Structure (WBS)

## Overview
This document breaks down the reusable **AI-Receptionist-RAG-Ollama** project into 4 major stages—**Frontend**, **Backend**, **AI**, and **Testing**—covering the public-facing business website with an integrated chatbot and the **Argon2id**-protected `/admin` PDF management portal.

---

## Stage 1: Frontend (HTML, CSS, JS, Jinja2)
- [x] **1.1 Base Layout & Styling**: Create the base Jinja2 templates, responsive CSS styling, **Google Fonts**, and **Google Material Icons** designed as a reusable layout across businesses. *(Completed)*
- [x] **1.2 Public Business Website & Chatbot UI (`/`)**: Build the public-facing business website featuring an integrated AI Receptionist chatbot interface for visitor queries and responses. *(Completed)*
- [x] **1.3 Admin Login & PDF Management UI (`/admin`)**: Build the admin login page and `/admin` dashboard to upload business-related PDFs, view/manage active PDFs, click **Submit** for RAG ingestion, and display ingestion status. *(Completed)*
- [x] **1.4 Client-Side Logic**: Implement JavaScript handlers for public chatbot messaging (loading/error states, message rendering) and admin PDF upload/ingestion feedback. *(Completed)*

## Stage 2: Backend (Flask Web Server & Auth)
- **2.1 Flask App & Session Configuration**: Initialize the Flask server, configure Jinja2 templates, static assets, and secure session settings.
- **2.2 Argon2id Authentication & `/admin` Protection**: Implement **Argon2id** (`argon2-cffi`) password verification, `/admin/login` and `/admin/logout` handlers, and auth middleware/decorators so only authenticated admins can browse or use `/admin`.
- **2.3 Public & Admin Routes**: Define public routes for the business website and chatbot API proxy, plus protected `/admin` routes for PDF upload and management.
- **2.4 File Validation & FastAPI Integration**: Validate uploaded business PDFs, persist/replace active PDFs cleanly for reusability, and connect Flask routes to the FastAPI AI service for ingestion and public Q&A.

## Stage 3: AI (FastAPI, LangChain, Ollama & Modelfile)
- **3.1 Reusable Custom `Modelfile` & Ollama Setup**: Define the base model, model parameters, and a business-agnostic receptionist system prompt in a custom `Modelfile` so only PDFs need to change per business, then build it in local Ollama.
- **3.2 FastAPI Service & Endpoints**: Set up the FastAPI application exposing endpoints for PDF ingestion/re-indexing and public chatbot Q&A.
- **3.3 PDF Ingestion & Vector Store Updates**: Extract text from admin-uploaded business PDFs, split into chunks, generate embeddings via LangChain, and update/replace the vector store index.
- **3.4 RAG Question-Answering Pipeline**: Retrieve relevant PDF context for each public chatbot query, inject context into the prompt, and generate grounded receptionist answers using Ollama.

## Stage 4: Testing
- **4.1 AI & RAG Testing**: Validate custom `Modelfile` receptionist behavior, PDF chunking/embedding quality, retrieval accuracy, and grounded Q&A output across different sample business PDF sets.
- **4.2 Auth & Backend Integration Testing**: Test **Argon2id** login/logout, unauthorized access blocking on `/admin`, PDF upload validation, and Flask-to-FastAPI communication.
- **4.3 End-to-End & Reusability Workflow Testing**: Verify the full flow—admin logs into `/admin`, uploads business PDFs, and public visitors chat on the website using those PDFs as context—plus swapping PDFs to confirm reusability for a different business.
- **4.4 Edge-Case & Error Testing**: Test invalid credentials, unauthenticated `/admin` requests, invalid file uploads, empty chatbot queries, ingestion failures, and local service connection errors.
