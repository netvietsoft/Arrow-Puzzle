# Code Map — `CONVERT/` Workspace

| Path | Responsibility |
|---|---|
| [`apps/android/src/main/java/com/nextai/technology/arrowpuzzle/MainActivity.kt`](../../apps/android/src/main/java/com/nextai/technology/arrowpuzzle/MainActivity.kt) | Android entry point hosting `NextAiArrowPuzzleApp` |
| [`apps/android/src/main/java/com/nextai/technology/arrowpuzzle/engine/NextAiArrowModels.kt`](../../apps/android/src/main/java/com/nextai/technology/arrowpuzzle/engine/NextAiArrowModels.kt) | Domain models for grid coordinates, multi-segment arrows, portals, stop points, binded pairs, and A/B configs |
| [`apps/android/src/main/java/com/nextai/technology/arrowpuzzle/engine/NextAiBinaryPackParser.kt`](../../apps/android/src/main/java/com/nextai/technology/arrowpuzzle/engine/NextAiBinaryPackParser.kt) | Binary `.dat` container parser (`1,055` + `954` levels) and multi-segment raycast solver |
| [`apps/android/src/main/java/com/nextai/technology/arrowpuzzle/ui/NextAiMeshBoardCanvas.kt`](../../apps/android/src/main/java/com/nextai/technology/arrowpuzzle/ui/NextAiMeshBoardCanvas.kt) | Jetpack Compose `Canvas` procedural mesh renderer with pinch-to-zoom and pan |
| [`apps/android/src/main/java/com/nextai/technology/arrowpuzzle/ui/NextAiArrowPuzzleApp.kt`](../../apps/android/src/main/java/com/nextai/technology/arrowpuzzle/ui/NextAiArrowPuzzleApp.kt) | 5-tab Material 3 UI (`Play`, `Daily`, `League`, `Events`, `Shop/Lab`) |
| [`apps/android/src/main/java/com/nextai/technology/arrowpuzzle/services/NextAiPlatformServices.kt`](../../apps/android/src/main/java/com/nextai/technology/arrowpuzzle/services/NextAiPlatformServices.kt) | `SoundPool` audio manager (11 WAVs), AdMob Test IDs manager, 16-SKU Billing catalog, and HMAC Backend client |
| [`apps/android/src/test/java/com/nextai/technology/arrowpuzzle/NextAiArrowEngineTest.kt`](../../apps/android/src/test/java/com/nextai/technology/arrowpuzzle/NextAiArrowEngineTest.kt) | JUnit4 test suite verifying all 1,055 Main levels, 954 A/B levels, raycast blocker logic, AdMob Test IDs, and SKUs |
| [`Backend/src/server.ts`](../../Backend/src/server.ts) | Internal TypeScript HTTP server (20 endpoints, `/cms`, `/webgame`, dynamic port `1000..10000`) |
| [`Backend/src/db.ts`](../../Backend/src/db.ts) | OLTP & OLAP repository layer with snapshot persistence |
| [`Backend/database/schema_and_seed.sql`](../../Backend/database/schema_and_seed.sql) | SQLite relational & analytical schema + realistic seed data |
| [`Games/`](../../Games/README.md) | 11 standalone game mode folders (`01_core_campaign_1055` .. `11_themes_and_ab_lab`) |
| [`WebGame/index.html`](../../WebGame/index.html) | Interactive HTML5 WebGame Portal playable directly in browser |
| [`scripts/extract_and_prepare_assets.mjs`](../../scripts/extract_and_prepare_assets.mjs) | Automated binary level, UnityFS `data.unity3d`, FSB5 audio, and LiveOps bundle extraction pipeline |
