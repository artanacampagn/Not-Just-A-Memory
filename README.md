# Not Just a Memory — Living Legacy Platform

A full-stack, safety-first platform for building consented, grounded conversational legacy personas.

## Monorepo Layout

- `apps/web`: Next.js 14 user experience (chat, memories, consent).
- `services/api`: Express API (auth, personas, memories, consent, sessions).
- `services/ai`: FastAPI AI service (ingestion, RAG, hallucination/dependency safety).
- `services/graph`: Neo4j query/schema helpers.
- `services/media`: image/audio/video processing workers.
- `infrastructure`: Terraform + Kubernetes deploy artifacts.
- `packages`: shared TS types and event schemas.
- `docs`: architecture, data model, API and roadmap docs.

## Quick Start

```bash
# API
cd services/api
npm install
npm run dev

# AI service
cd ../ai
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Product Principles

1. Confidence metadata is always visible and persisted.
2. Consent is scoped, auditable, and enforced by middleware on each capability.
3. Safety introduces soft friction instead of hard blocks.
4. Retrieval-grounded generation never fabricates when context is weak.
5. Services remain stateless and horizontally scalable.
