# DESIGN-0001: Arrow Puzzle: NextAI Edition UI & Procedural Mesh Specification

- **Status**: `APPROVED`
- **Package**: `com.nextai.technology.arrowpuzzle`
- **Approved Tokens**: [`design/approved/DESIGN-0001/tokens.json`](../../design/approved/DESIGN-0001/tokens.json)

## 1. Visual Architecture & Color System
- **Primary Canvas Backdrop**: Deep Obsidian Slate (`#0B0F19` / `#0F172A`) with elevated Slate Cards (`#1E293B`) and subtle `#334155` borders for maximum arrow color contrast.
- **NextAI Vibrant Arrow Palette (`palette_nextai_vibrant`)**:
  - Ocean Blue (`#0284C7`), Cyan Pulse (`#00A3C4`), Emerald Clear (`#10B981`), Amber Gold (`#F59E0B`), Coral Alert (`#EF4444`), Royal Violet (`#8B5CF6`), Magenta Portal (`#EC4899`), Teal Mint (`#14B8A6`).

## 2. 5-Tab Navigation & Screen States
1. **Tab 0 (`Play` — Campaign & 11 Game Modes)**:
   - Top Economy Pill Bar: Coins (`🪙`), Hearts (`❤️ 3/3` + `+Heart` AdMob Test Rewarded refill), Spatial IQ Badge (`🧠 IQ`), Win Streak (`🔥`).
   - Horizontal 11-Mode Selector (`Campaign`, `Portals`, `StopPoints`, `BindedArrows`, `TwoSided`, `DailyChallenge`, `Tournaments`, `DiceExpedition`, `PostcardStudio`, `AwardsHall`, `AbLab`).
   - Interactive `NextAiMeshBoardCanvas` with pinch-to-zoom, drag pan, quadratic Bezier rounded arrow bends, and solved dot ripple matrix.
   - 4-Booster Dock: `Hint`, `Eraser`, `Magic Wand`, `Grid Toggle`.
2. **Tab 1 (`Daily` — Monthly Calendar & Trophy Cups)**:
   - 31-day calendar grid with Bronze (5d), Silver (15d), Gold (25d), and Diamond (31d) Trophy Cups.
3. **Tab 2 (`League` — Star Rush Tournament)**:
   - Sapphire Division leaderboard with real-time star scoring.
4. **Tab 3 (`Events` — MapSimple Dice & Postcard Studio)**:
   - 35-tile Crystal Caverns Dice Board (`Roll Dice` action) + 4-stage Alpine Horizon Postcard Album.
5. **Tab 4 (`Shop/Lab` — 16 IAP SKUs & Live A/B Mesh Shader Lab)**:
   - Live sliders for `ab_arrow_thickness_new` and `ab_arrow_rounding_new`, toggle between `arrowsdata.dat` (1,055 levels) and `ab_levels2_data_new.dat` (954 levels), and 16 sanitized NextAI SKUs.
