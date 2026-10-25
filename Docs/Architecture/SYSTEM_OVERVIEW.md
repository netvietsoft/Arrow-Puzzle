# System Overview — Arrow Puzzle: NextAI Edition (`com.nextai.technology.arrowpuzzle`)

## 1. High-Level Architecture

```mermaid
flowchart TD
    subgraph Android["Android Client (Kotlin + Jetpack Compose)"]
        UI["NextAiArrowPuzzleApp.kt (5-Tab Material 3 UI)"]
        Canvas["NextAiMeshBoardCanvas.kt (2D Procedural Mesh + Bezier Corners)"]
        Parser["NextAiBinaryPackParser.kt (1,055 Main + 954 A/B Levels + Raycast Solver)"]
        Svc["NextAiPlatformServices.kt (SoundPool 11 WAVs + AdMob Test IDs + HMAC Client)"]
        UI --> Canvas
        UI --> Parser
        UI --> Svc
    end

    subgraph Web["HTML5 WebGame Portal & 11 Modules"]
        Portal["CONVERT/WebGame/index.html + games-engine.js"]
        Mods["CONVERT/Games/01..11 Standalone Game Modules"]
        Mods --> Portal
    end

    subgraph Backend["Internal Backend (TypeScript + Node.js, Port 1000..10000)"]
        API["server.ts (20 Replaced REST Endpoints + /cms + /webgame)"]
        DB["db.ts + SQLite nextai_arrow_puzzle.db (OLTP + OLAP)"]
        Bundles["Backend/bundles/*.json (Dice, Postcard, Tournaments, Daily, Awards)"]
        API --> DB
        API --> Bundles
    end

    Svc -->|HMAC NextAI-Signature| API
    Portal -->|REST & Static Hosting| API
```

## 2. Core Subsystems
1. **Binary Container & Level Engine (`NextAiBinaryPackParser.kt`)**:
   - Directly parses `arrowsdata.dat` (`1,055` levels) and `ab_levels2_data_new.dat` (`954` levels), plus `CoreEasy`, `CoreMedium`, `CoreHard`, `CoreExpert` tiers extracted from `data.unity3d`.
   - Performs exact multi-segment raycast blocker detection (`tryGetFirstBlocker`), solvability validation (`isBoardPassable`), and dynamic mechanic decoration (`Portals`, `StopPoints`, `BindedArrows`, `TwoSidedArrows`, `KeyArrows`).
2. **Procedural Mesh 2D Renderer (`NextAiMeshBoardCanvas.kt` & `games-engine.js`)**:
   - Renders multi-segment arrows with configurable quadratic Bezier corner rounding (`ab_arrow_rounding_new`), stroke width (`ab_arrow_thickness_new`), chevron/diamond arrowheads (`ab_arrow_tip_new`), and color palettes (`ab_color_palettes`).
3. **Self-Hosted Backend, Web CMS & OLTP/OLAP Database (`CONVERT/Backend`)**:
   - Replaces all 20 external endpoints with local TypeScript/Node.js routes and SQLite relational/analytical storage.
