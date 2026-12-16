# Project Requirements Document

## Overview
**AI-Receptionist-RAG-Ollama** is a reusable, locally hosted AI receptionist web application built with Retrieval-Augmented Generation (RAG) and Ollama using a custom `Modelfile`. It combines a **public-facing business website** featuring an embedded customer chatbot with an **Argon2id-authenticated `/admin` portal** where administrators upload business-related PDFs. Public visitors chat directly on the business website using those uploaded PDFs as context, making the entire project reusable across different businesses by changing only the PDFs.

## Goals
- Provide a public-facing business website with an integrated AI receptionist chatbot for visitors.
- Restrict `/admin` browsing and knowledge-base management to authenticated administrators using **Argon2id** password hashing.
- Enable admins to upload business-related information PDFs and ingest/refresh them in the RAG knowledge base.
- Ground all public chatbot responses in the admin-uploaded business PDFs without relying on external LLM APIs.
- Keep the application completely reusable so adapting it to another business requires changing only the uploaded PDFs.

## Functional Requirements
- **Public Business Website & Embedded Chatbot (`/`)**: Serve a public-facing business landing page with an integrated chatbot interface where visitors can ask questions without logging in.
- **Protected Admin Portal (`/admin`)**: Require **Argon2id** authentication and session validation before allowing access to `/admin` pages or actions; redirect unauthenticated requests to an admin login view.
- **Business PDF Upload & Ingestion**: Allow the authenticated admin in `/admin` to upload one or more business-related PDFs, replace or update the knowledge base, and trigger RAG ingestion with clear completion status.
- **RAG Context Retrieval**: Retrieve relevant chunks from the admin-uploaded PDFs for every public chatbot query so responses reflect the current business documents.
- **Reusable Business-Agnostic Persona**: Enforce a polite, consistent receptionist tone and strict grounding rules via a custom Ollama `Modelfile` that works across any business domain without code or prompt rewrites when PDFs change.

## User Flows

### Admin Flow (`/admin`)
1. Admin navigates to `/admin` and authenticates with credentials verified via **Argon2id**.
2. Once authenticated, the admin browses the `/admin` dashboard and uploads business-related information PDFs.
3. Admin clicks **Submit** to ingest/update the PDFs into the RAG vector store and receives confirmation.

### Public Visitor Flow (`/`)
1. Visitor opens the public-facing business website.
2. Visitor uses the chatbot directly on the website to ask business-related questions (e.g., services, hours, policies, pricing).
3. The chatbot retrieves context from the admin-uploaded PDFs and responds as the business's AI receptionist.

## Reusability Requirement
- The codebase, routes, UI, and custom `Modelfile` remain unchanged across deployments; switching to a different business requires only uploading/replacing the business PDFs in `/admin`.

## Non-Goals (Initial Version)
- Public customer account registration or multi-tenant user management.
- Live human agent handoff or external CRM/calendar write integrations.
