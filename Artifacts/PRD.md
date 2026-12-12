# Project Requirements Document

## Overview
**AI-Receptionist-RAG-Ollama** is an AI-powered virtual receptionist web application that answers customer inquiries using uploaded business detail PDFs, Retrieval-Augmented Generation (RAG), and a locally hosted LLM via Ollama with a custom `Modelfile`.

## Goals
- Allow uploading business detail PDFs and ingesting them into a RAG knowledge base.
- Provide accurate, context-aware question answering grounded in the uploaded documents.
- Maintain a polite, consistent receptionist persona.
- Run locally without relying on external LLM APIs.

## Functional Requirements
- **Business PDF Upload**: Allow users to add one or more PDF files containing business details.
- **RAG Ingestion Trigger**: Provide a **Submit** button that triggers ingestion of the uploaded PDFs into the RAG pipeline and confirms completion.
- **Assistant Page (Q&A)**: Once ingestion is complete, allow users to navigate to the **Assistant** page to ask questions and receive grounded answers.
- **Knowledge Retrieval (RAG)**: Retrieve relevant context from the ingested PDFs before generating each response.
- **Custom Persona**: Enforce receptionist tone, boundaries, and instructions through a custom Ollama `Modelfile`.

## User Flow
1. User opens the website and adds PDFs containing business details.
2. User clicks the **Submit** button to ingest the PDFs for RAG.
3. Once ingestion completes, the user navigates to the **Assistant** page.
4. User asks questions on the Assistant page and receives answers based on the ingested business PDFs.

## Non-Goals (Initial Version)
- Live human agent handoff or CRM/calendar write integrations.
- Multi-tenant authentication or user account management.
