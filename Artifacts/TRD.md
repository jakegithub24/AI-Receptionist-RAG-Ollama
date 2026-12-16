# Technical Requirements Document

## Overview
This document outlines the technical stack and service architecture for **AI-Receptionist-RAG-Ollama**, separating the Flask web server (serving the public business website, integrated chatbot UI, and Argon2id-protected `/admin` portal) from the FastAPI AI & RAG service. The system is designed to be reusable across businesses by changing only the uploaded PDFs.

## Tech Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML, CSS, JavaScript, Jinja2, Google Fonts, Google Material Icons |
| **Web Server & Auth** | Python, Flask, Argon2id (`argon2-cffi`), Flask Sessions |
| **AI & RAG Service** | Python, FastAPI, LangChain |
| **LLM Runtime** | Ollama, Custom `Modelfile` |

## Component Breakdown

### 1. Web Server, Auth & Frontend (Flask + Jinja2)
- Built with **Flask** using **Jinja2** templates, **HTML**, **CSS**, and **JavaScript**.
- Uses **Google Fonts** for typography and **Google Material Icons** for clean UI iconography.
- Serves two primary experiences:
  - **Public Business Website (`/`)**: A reusable public-facing business site with an embedded AI Receptionist chatbot widget/section. Visitors ask questions directly on the page and receive answers backed by the ingested PDFs.
  - **Admin Portal (`/admin`)**: Protected by **Argon2id** password verification and secure server-side sessions. Unauthenticated users cannot browse or perform actions on `/admin` and are directed to `/admin/login`. Authenticated admins can upload business-related PDFs, manage/replace active documents, and trigger RAG ingestion.
- Communicates with the FastAPI AI service to forward admin PDF ingestion requests and public chatbot Q&A queries.

### 2. AI & RAG Service (FastAPI + LangChain)
- Built with **FastAPI** and **LangChain**.
- **Ingestion Pipeline**: Receives business PDFs uploaded via `/admin`, extracts and chunks text, generates embeddings, and updates/re-indexes the vector store so replacing PDFs cleanly updates the active knowledge base for a new business.
- **Q&A Pipeline**: Handles queries from the public website chatbot by retrieving relevant chunks from the active PDF vector store and generating grounded answers via Ollama.

### 3. Model Layer (Ollama + Modelfile)
- Powered by **Ollama** running locally.
- Uses a custom **`Modelfile`** to define the base model, inference parameters, and a **business-agnostic receptionist system prompt** that instructs the model to rely strictly on retrieved PDF context—enabling full reusability when only the PDFs change.

## Prerequisites
- **Python** environment with **Flask** (Jinja2), **argon2-cffi**, **FastAPI**, **LangChain**, and PDF/vector store dependencies.
- **Ollama** installed and running locally, with the custom `Modelfile` created and loaded.
- Configured admin credentials hashed with **Argon2id** (e.g., via environment variables or secure config).
