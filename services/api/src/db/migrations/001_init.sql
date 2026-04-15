CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE user_role AS ENUM ('admin', 'contributor', 'viewer');
CREATE TYPE consent_status AS ENUM ('pending', 'granted', 'revoked', 'pre_death', 'post_death_verified');
CREATE TYPE persona_status AS ENUM ('draft', 'active', 'archived', 'suspended');
CREATE TYPE interaction_mode AS ENUM ('standard', 'child_safe', 'researcher');
CREATE TYPE job_status AS ENUM ('queued','processing','completed','failed');
CREATE TYPE ingestion_source AS ENUM ('file_upload','social_api','manual_entry','family_submission');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ,
  mfa_secret TEXT,
  metadata JSONB DEFAULT '{}'
);
CREATE INDEX idx_users_email ON users(email) WHERE is_deleted = FALSE;

CREATE TABLE personas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  birth_date DATE,
  death_date DATE,
  is_living BOOLEAN NOT NULL DEFAULT TRUE,
  status persona_status NOT NULL DEFAULT 'draft',
  owner_user_id UUID NOT NULL REFERENCES users(id),
  profile_photo_url TEXT,
  biography TEXT,
  personality_seed JSONB DEFAULT '{}',
  voice_model_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_personas_owner ON personas(owner_user_id);
CREATE INDEX idx_personas_status ON personas(status);

CREATE TABLE consent_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  persona_id UUID NOT NULL REFERENCES personas(id),
  granted_by UUID REFERENCES users(id),
  status consent_status NOT NULL,
  scope TEXT[] NOT NULL,
  legal_document TEXT,
  verification_method TEXT,
  notes TEXT,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT
);
CREATE INDEX idx_consent_persona ON consent_records(persona_id, status);

CREATE TABLE persona_memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  persona_id UUID NOT NULL REFERENCES personas(id),
  user_id UUID NOT NULL REFERENCES users(id),
  role user_role NOT NULL DEFAULT 'viewer',
  invited_by UUID REFERENCES users(id),
  accepted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(persona_id, user_id)
);

CREATE TABLE conversation_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  persona_id UUID NOT NULL REFERENCES personas(id),
  user_id UUID NOT NULL REFERENCES users(id),
  mode interaction_mode NOT NULL DEFAULT 'standard',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  message_count INT NOT NULL DEFAULT 0,
  dependency_score FLOAT DEFAULT 0,
  flagged_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES conversation_sessions(id),
  role TEXT NOT NULL CHECK (role IN ('user','assistant','system')),
  content TEXT NOT NULL,
  confidence_score FLOAT,
  source_nodes UUID[],
  is_fabricated BOOLEAN DEFAULT FALSE,
  token_count INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ingestion_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  persona_id UUID NOT NULL REFERENCES personas(id),
  submitted_by UUID NOT NULL REFERENCES users(id),
  source ingestion_source NOT NULL,
  status job_status NOT NULL DEFAULT 'queued',
  raw_location TEXT NOT NULL,
  processed_at TIMESTAMPTZ,
  error_message TEXT,
  entity_count INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE safety_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  persona_id UUID NOT NULL REFERENCES personas(id),
  event_type TEXT NOT NULL,
  severity INT NOT NULL CHECK (severity BETWEEN 1 AND 5),
  context JSONB DEFAULT '{}',
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
