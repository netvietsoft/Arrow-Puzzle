# Docs/rules.md — Constitutional Engineering Rules (Standard V2.1.2)

## 1. Non-Negotiable Principles
1. **100% Brand Sanitization**:
   - All packages, namespaces, classes, functions, comments, folders, and APIs MUST use the NextAI brand ecosystem (`next`, `nextai`, `next.ai`, `nextai.solution`, `nextai.technology`, `nextai.global`, `nextaiglobal`, `nextaitechnology`, `nextaisolution`), rooted at `com.nextai.technology.arrowpuzzle`.
   - Zero occurrences of original vendor names or production third-party SDK keys are permitted in `CONVERT/`.
2. **Official Google AdMob Test IDs**:
   - App ID: `ca-app-pub-3940256099942544~3347511713`
   - Banner: `ca-app-pub-3940256099942544/6300978111`
   - Interstitial: `ca-app-pub-3940256099942544/1033173712`
   - Native: `ca-app-pub-3940256099942544/2247696110`
   - Rewarded: `ca-app-pub-3940256099942544/5224354917`
3. **Internal Backend Port Constraint**:
   - The TypeScript/Node.js backend in `CONVERT/Backend` MUST dynamically scan for a free port in `1000..10000` before binding and persist the active port to `CONVERT/Backend/runtime-port.json`.
4. **100% Asset & Level Preservation**:
   - All `1,055` Main Campaign levels (`arrowsdata.dat`), `954` A/B levels (`ab_levels2_data_new.dat`), 4 Core Tiers (`CoreEasy`, `CoreMedium`, `CoreHard`, `CoreExpert`), 11 FSB5/WAV audio clips, and app icons MUST be preserved and playable.
5. **Truthfulness & Anti-Fabrication**:
   - Never fabricate build outputs, test counts, or physical device connection status.
6. **Git Branch Discipline**:
   - Never commit directly to `main`. All work is committed on feature/agent branches (`agent/orchestrator/TASK-000`).
