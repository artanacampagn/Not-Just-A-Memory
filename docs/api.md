# REST API Surface

Base URL: `https://api.notjustamemory.com/v1`
Auth: `Bearer JWT (RS256)`

## Core groups

- Auth: register/login/refresh/logout/MFA.
- Personas + memberships.
- Consent + audit trail.
- Memories + timeline + conflict resolution.
- Sessions + messages.
- Ingestion + media.
- Safety/admin observability.

## Contract requirements

- Every assistant response must include:
  - `confidence_score`
  - `confidence_label`
  - `sources`
  - `is_ai_generated`
- If context is weak the system must return `confidence_label=UNCERTAIN` and avoid fabricated specifics.
