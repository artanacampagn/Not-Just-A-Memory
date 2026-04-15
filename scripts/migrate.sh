#!/usr/bin/env bash
set -euo pipefail

psql "$DATABASE_URL" -f services/api/src/db/migrations/001_init.sql
