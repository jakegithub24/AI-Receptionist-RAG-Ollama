# Technical Requirements Document

## Overview
This document outlines the technical stack and component structure for the **AI-Receptionist-RAG-Ollama** application.

## Tech Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML, CSS, JavaScript, Google Fonts, Google Material Icons |
| **Backend & RAG** | Python, LangChain |
| **LLM Runtime** | Ollama, Custom `Modelfile` |

## Component Breakdown

### 1. Frontend
- Built with vanilla **HTML**, **CSS**, and **JavaScript** for a lightweight, dependency-free UI.
- Uses **Google Fonts** for typography and **Google Material Icons** for clean UI iconography.
- Sends customer messages to the backend and renders AI responses.

### 2. Backend & RAG Pipeline
- Built with **Python** and **LangChain**.
- Handles loading, chunking, and indexing of the generic business dataset.
- Retrieves relevant document context for each customer query and formats the prompt for the LLM.

### 3. Model Layer
- Powered by **Ollama** running locally.
- Uses a custom **`Modelfile`** to define the base model, system prompt (receptionist persona and behavior), and inference parameters.

## Prerequisites
- **Python** (with LangChain and required vector/document dependencies).
- **Ollama** installed and running locally, with the custom `Modelfile` created and loaded.
- A generic business dataset available for RAG ingestion.
