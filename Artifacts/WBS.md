# Work Breakdown Structure (WBS)

## Overview
This document breaks down the **AI-Receptionist-RAG-Ollama** project into 4 major stages—**Frontend**, **Backend**, **AI**, and **Testing**—along with their detailed substages.

---

## Stage 1: Frontend (HTML, CSS, JS, Jinja2)
- **1.1 Base Layout & Styling**: Create the base Jinja2 template, responsive CSS styling, **Google Fonts**, and **Google Material Icons**.
- **1.2 Business PDF Upload Page**: Build the upload interface to add business detail PDFs, include a **Submit** button to trigger ingestion, and display upload/ingestion status.
- **1.3 Assistant Page (Q&A UI)**: Build the interactive Question Answering chat interface for displaying user queries and AI receptionist responses.
- **1.4 Client-Side Logic & Navigation**: Implement JavaScript handlers for form submission, ingestion completion feedback, navigation to the Assistant page, and loading/error states.

## Stage 2: Backend (Flask Web Server)
- **2.1 Flask App Configuration**: Initialize the Flask server, configure Jinja2 template rendering, static assets, and app settings.
- **2.2 Page Routes**: Define Flask routes to serve the PDF Upload page and the Assistant page.
- **2.3 File Upload & State Handling**: Receive uploaded PDFs from the frontend, validate file types/presence, and track ingestion readiness.
- **2.4 FastAPI Integration**: Connect Flask routes to the FastAPI AI service to forward PDF ingestion requests and Q&A queries, handling responses and errors cleanly.

## Stage 3: AI (FastAPI, LangChain, Ollama & Modelfile)
- **3.1 Custom `Modelfile` & Ollama Setup**: Define the base model, receptionist persona/system prompt, and model parameters in a custom `Modelfile`, then build it in local Ollama.
- **3.2 FastAPI Service & Endpoints**: Set up the FastAPI application exposing dedicated endpoints for PDF ingestion and Q&A.
- **3.3 PDF Ingestion & Vector Indexing**: Extract text from business detail PDFs, split into chunks, generate embeddings via LangChain, and index them in the vector store.
- **3.4 RAG Question-Answering Pipeline**: Retrieve relevant PDF context for each incoming query, inject context into the prompt, and generate grounded answers using Ollama.

## Stage 4: Testing
- **4.1 AI & RAG Testing**: Validate custom `Modelfile` receptionist behavior, PDF chunking/embedding quality, retrieval accuracy, and grounded Q&A output.
- **4.2 Backend & API Integration Testing**: Test Flask routes, PDF upload validation, and communication between Flask and FastAPI endpoints.
- **4.3 End-to-End Workflow Testing**: Verify the complete flow—adding business PDFs, clicking **Submit** for RAG ingestion, navigating to the Assistant page, and running Q&A.
- **4.4 Edge-Case & Error Testing**: Test invalid file uploads, empty queries, ingestion failures, and local service connection errors.
