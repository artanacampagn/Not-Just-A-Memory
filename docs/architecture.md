# Architecture Overview

```text
RAW DATA -> EXTRACTION -> EMBEDDING -> STORAGE -> RETRIEVAL -> PERSONA FILTER -> GENERATION -> SAFETY CHECK -> RESPONSE
```

## Components

- **Web app**: Next.js frontend for family collaboration, chat, and memory browsing.
- **API service**: RBAC + consent-gated REST API with PostgreSQL.
- **AI service**: FastAPI service for ingestion and RAG response generation.
- **Graph service**: Neo4j memory relationships and timeline traversal.
- **Media service**: OCR/transcription/entity extraction for uploaded files.
- **Queue**: ingestion jobs published from API and consumed by AI workers.
- **Vector DB**: Pinecone namespace per persona.

## Runtime flow

1. User sends prompt to API `/personas/:id/sessions/:sessionId/messages`.
2. API verifies JWT, persona membership, consent scope `chat`, and dependency signal.
3. API forwards request to AI service.
4. AI service retrieves context from Pinecone + Neo4j, generates response with persona system prompt.
5. Hallucination/grounding checks flag risky output.
6. API persists both user and assistant messages with confidence and source references.

## Security boundaries

- App-layer KMS encryption for sensitive content before DB persist.
- Persona-scoped data partitions and row-level security in PostgreSQL.
- SSE-KMS and per-persona key constraints for S3 media.
- JWT RS256 plus revocation list in Redis.
