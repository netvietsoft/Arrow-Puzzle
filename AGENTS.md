# AGENTS.md — Multi-Agent Operating Manual (Standard V2.1.2)

## 1. Authority Order
1. [`Docs/rules.md`](./Docs/rules.md) — Constitutional Law & Brand Cleanliness Policy
2. [`Docs/Contracts/API-0001-NextAI-Internal-Backend-OpenAPI.yaml`](./Docs/Contracts/API-0001-NextAI-Internal-Backend-OpenAPI.yaml) — API Contract Law
3. [`Docs/Design/DESIGN-0001-Arrow-Puzzle-NextAI-UI-Spec.md`](./Docs/Design/DESIGN-0001-Arrow-Puzzle-NextAI-UI-Spec.md) — Approved Design Spec
4. [`Docs/ADR/`](./Docs/ADR/) — Architecture Decision Records
5. [`PROJECT_ERROR.md`](./PROJECT_ERROR.md) & [`ACQUIREMENTS.md`](./ACQUIREMENTS.md) — Institutional Memory
6. [`UPDATETODOS.md`](./UPDATETODOS.md) & [`Tasksrequiring.md`](./Tasksrequiring.md) — Execution State & Human Production Checklist

## 2. Mandatory Startup Sequence
Every agent invocation MUST read in order:
1. `AGENTS.md`
2. `Docs/rules.md`
3. `PROJECT_ERROR.md` (last 20 entries)
4. `ACQUIREMENTS.md` (relevant tags)
5. `UPDATETODOS.md` (assigned Task ID)
6. `.ai/session_handoff.md`

## 3. Hard Gates
- **Brand Cleanliness Gate**: Zero occurrences of legacy vendor identifiers in `CONVERT/`. All packages use `com.nextai.technology.arrowpuzzle`.
- **AdMob Test Gate**: Only official Google AdMob Test IDs (`ca-app-pub-3940256099942544~3347511713`, `6300978111`, `1033173712`, `2247696110`, `5224354917`) are permitted in source code.
- **Port Constraint Gate**: Internal Backend MUST scan for an unused port in `1000..10000` and persist to `Backend/runtime-port.json`.
- **Truthfulness Gate**: Never fabricate test results or physical device connection logs.
