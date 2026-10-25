# Approved Screen States — DESIGN-0001

1. **Loading / Init State**: Connects to `NextAiBackendClient` (`/api/v2/init`) with automatic local asset fallback (`arrowsdata.dat` & `ab_levels2_data_new.dat`).
2. **Active Board State**: Interactive `NextAiMeshBoardCanvas` with pinch-to-zoom, drag pan, 4 boosters (`Hint`, `Eraser`, `Magic Wand`, `Grid`), and special mechanic overlays (`Portals`, `StopPoints`, `BindedArrows`, `TwoSidedArrows`).
3. **Mistake / Blocked State**: Red `X` flash at raycast blocker cell + elastic arrow shake + `-1 Heart` (`error.wav` / `out_of_lives.wav`).
4. **Autoplay Cascade State**: Triggers automatically when `<= 3` unblocked arrows remain.
5. **Victory Modal State**: Plays `win.wav`, awards Coins + Tournament Stars + Dice Tokens, increments Spatial IQ, and advances to `levelNumber + 1`.
