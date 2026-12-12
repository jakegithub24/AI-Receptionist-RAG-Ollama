# Technical Requirements Document

## Overview
This document outlines the technical stack and service architecture for **AI-Receptionist-RAG-Ollama**, separating the Flask web server from the FastAPI AI service.

## Tech Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML, CSS, JavaScript, Jinja2, Google Fonts, Google Material Icons |
| **Web Server** | Python, Flask |
| **AI & RAG Service** | Python, FastAPI, LangChain |
| **LLM Runtime** | Ollama, Custom `Modelfile` |

## Component Breakdown

### 1. Web Server & Frontend (Flask + Jinja2)
- Built with **Flask** using **Jinja2** templates, **HTML**, **CSS**, and **JavaScript**.
- Uses **Google Fonts** for typography and **Google Material Icons** for clean UI iconography.
- Serves two primary pages:
  - **Upload Page**: Allows adding business detail PDFs and clicking **Submit** to send files for RAG ingestion.
  - **Assistant Page**: Accessible after ingestion completes for interactive Question Answering.
- Communicates with the FastAPI AI service for PDF ingestion and Q&A requests.

### 2. AI & RAG Service (FastAPI + LangChain)
- Built with **FastAPI** and **LangChain**.
- **Ingestion Pipeline**: Receives uploaded business PDFs, extracts and chunks text, and indexes embeddings into the RAG store.
- **Q&A Pipeline**: Retrieves relevant context from the ingested PDFs for incoming questions and generates answers via Ollama.

### 3. Model Layer (Ollama + Modelfile)
- Powered by **Ollama** running locally.
- Uses a custom **`Modelfile`** to define the base model, system prompt (receptionist persona and behavior), and inference parameters.

## Prerequisites
- **Python** environment with **Flask** (Jinja2), **FastAPI**, **LangChain**, and PDF/vector dependencies.
- **Ollama** installed and running locally, with the custom `Modelfile` created and loaded.
