# ACQUIREMENTS.md — Institutional Knowledge & Reverse-Engineering Patterns

## [ACQ-20261025-001] Exact Binary Specification of `arrowsdata.dat` (1,055 Levels) & `ab_levels2_data_new.dat` (954 Levels)
- **Date**: 2026-10-25
- **Agent**: Agent 2 (ENGINE-PARSER)
- **Tags**: [#binary-spec, #arrowsdata, #level-parser]
- **Context**: Extracting all 1,055 Main Campaign levels and 954 A/B Test levels without data loss.
- **Rule / Pattern**:
  - **Container Header**:
    - `int32LE(0)`: Container version (`10503` in `arrowsdata.dat`, `10501` in `ab_levels2_data_new.dat`).
    - `int32LE(13)`: Total resource count `N` (`1056` and `955`).
    - `uint16LE(21)`: Playable level count `N - 1` (`1055` and `954`).
    - `23 .. 23 + N*12`: Index table of `N` 12-byte entries `(key: uint32LE, offset: uint32LE, uncompLen: uint32LE)`.
    - `gzStart = 23 + N*12 .. fileSize - 4`: Concatenated GZIP streams; sorting entries by `offset` places the manifest at `sorted[0]` and `/1.bin` .. `/1055.bin` at `sorted[1..N-1]`.
  - **Level `.bin` Payload**:
    - `schemaLen = uint16LE(9)` (`20` in `arrowsdata.dat`, `18` in `ab_levels2_data_new.dat`).
    - Payload offset `p = 19 + schemaLen + 1` (`40` or `38`):
      - `width = int32LE(p)`, `height = int32LE(p+4)`, `arrowCount = uint16LE(p+8)`.
      - Each arrow: `colorIdx = int32LE`, `coordCount = uint16LE`, followed by `coordCount / 2` pairs of `(x: int32LE, y: int32LE)` (1-based grid coordinates from tail to head), plus `extraFlag: uint8` when `schemaLen == 20`.
      - Final byte: `difficulty: uint8` (`1 = Easy`, `2 = Medium`, `3 = Hard`, `4 = Expert`).
- **Evidence**: Verified 100% passability across all 1,055 levels in `arrowsdata.dat` and all 954 levels in `ab_levels2_data_new.dat` via `NextAiBinaryPackParser` and `NextAiArrowEngineTest`.

## [ACQ-20261025-002] FSB5 Audio Bank Offsets in `sharedassets0.resource`
- **Date**: 2026-10-25
- **Agent**: Agent 4 (AUDIO-ASSET-EXTRACTOR)
- **Tags**: [#audio, #fsb5, #soundpool]
- **Context**: Extracting all 11 sound effects from `assets/bin/Data/sharedassets0.resource` (`151,008` bytes).
- **Rule / Pattern**:
  - `0x0000` (`2208B`): `hint`
  - `0x0900` (`800B`): `grid_toggle`
  - `0x0c80` (`8160B`): `emoji`
  - `0x2cc0` (`576B`): `fill_square`
  - `0x2f60` (`41984B`): `win`
  - `0xd3e0` (`896B`): `button_click`
  - `0xd7c0` (`26976B`): `DailyChallengeStarFlyAnimation`
  - `0x14180` (`2240B`): `out_of_lives`
  - `0x14aa0` (`1088B`): `error`
  - `0x14f40` (`19168B`): `DailyChallengeCalendarMonthAnimation`
  - `0x19a80` (`45792B`): `DailyChallengeCupScreenAnimation`
- **Evidence**: Extracted both raw `.fsb` banks (`assets/audio/fsb_banks/`) and playable 16-bit PCM `.wav` files (`assets/audio/*.wav`).
