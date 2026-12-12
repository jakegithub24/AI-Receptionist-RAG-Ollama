# Project Requirements Document

## Overview
**AI-Receptionist-RAG-Ollama** is an AI-powered virtual receptionist designed to handle customer inquiries using a generic business dataset, Retrieval-Augmented Generation (RAG), and a locally hosted LLM via Ollama with a custom `Modelfile`.

## Goals
- Provide accurate, context-aware customer support grounded in business documentation.
- Maintain a polite, consistent receptionist persona.
- Run locally using open tools without relying on external LLM APIs.

## Functional Requirements
- **Customer Query Handling**: Understand and respond to common customer questions (e.g., business hours, services, FAQs, general inquiries) based on the provided business dataset.
- **Knowledge Retrieval (RAG)**: Search and retrieve relevant context from the generic business dataset before generating responses.
- **Custom Persona**: Enforce receptionist tone, boundaries, and instructions through a custom Ollama `Modelfile`.
- **Web Interface**: Offer a clean, easy-to-use chat UI for customers to interact with the receptionist.

## User Flow
1. A customer opens the web interface and enters a question.
2. The backend retrieves relevant information from the business dataset.
3. The LLM generates a grounded response using the retrieved context and receptionist persona.
4. The response is displayed clearly to the customer in the chat UI.

## Non-Goals (Initial Version)
- Live human agent handoff or CRM/calendar write integrations.
- Multi-tenant authentication or user account management.
