# ADR-0002: Complete NextAI Brand Sanitization & Self-Hosted TypeScript Backend

- **Status**: APPROVED
- **Date**: 2026-10-25
- **Deciders**: Agent 1 (`ARCHITECT`), Agent 6 (`BACKEND-DEV`), Agent 8 (`SANITIZATION-SEC`)

## Context
Requirements #2, #3, and #5 mandate:
1. Removing 100% of legacy vendor identifiers and rebranding exclusively to `NextAI` (`com.nextai.technology.arrowpuzzle`).
2. Replacing all production ad keys with official Google AdMob Test IDs.
3. Replacing all 20 external telemetry, config, store validation, and LiveOps endpoints with a self-hosted TypeScript/Node.js backend scanning ports `1000..10000`.

## Decision
1. Enforce package namespace `com.nextai.technology.arrowpuzzle` across Android, Backend, and WebGame.
2. Implement `CONVERT/Backend` in TypeScript (`src/server.ts`, `src/db.ts`, `database/schema_and_seed.sql`) with dynamic port scanning (`1000..10000`) persisted to `Backend/runtime-port.json`.
3. Sign client-to-server telemetry with `NextAI-Signature` (HMAC-SHA256).
