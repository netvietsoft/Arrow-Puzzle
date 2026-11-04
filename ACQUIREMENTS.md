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


## [ACQ-20261104-003] Cross-Asset Unity UI Prefab, ThemeSettings & 9-Slice `m_Border` Specification (`sharedassets0..2.assets`)
- **Date**: 2026-11-04
- **Agent**: Agent 14 (`UI-XML-REDESIGN`)
- **Tags**: [#unity-ui, #9-slice, #theme-settings, #xml-resources]
- **Context**: Extracting 100% accurate colors, 9-slice borders, and sprite layers for all 33 UI prefabs across `sharedassets0.assets`, `sharedassets1.assets`, and `sharedassets2.assets`.
- **Rule / Pattern**:
  - **`Sprite` (`classId = 213`) 9-Slice Offset**: After aligned `m_Name`, `m_Rect` (`16B` floats `x, y, w, h`) + `m_Offset` (`8B` floats), `m_Border` (`left, bottom, right, top` floats in pixels) is stored at `q + 24 .. q + 40`.
  - **`UnityEngine.UI.Image` (`MonoBehaviour`) Layout**: After `m_Script` (`12B`) and `m_Name` (`4B` len + aligned), `m_Material` (`12B` PPtr) is followed by `m_Color` (`16B` RGBA floats at `q + 12 .. q + 28`), `m_RaycastTarget` (`4B`), `m_RaycastPadding` (`16B`), `m_Maskable` (`4B`), and `m_Sprite` (`12B` PPtr: `fId = int32LE`, `pId = int64LE` at `q + 52 .. q + 64`).
  - **21 `ThemeSettings` ScriptableObjects**: Contain `580` named color tokens (`MainBackgroundColor = #F3F6FA` Light / `#10142A` Dark, `MainColor = #2E86ED` Light / `#3E95FF` Dark, `HeadlineColor = #0A2049` Light / `#FFFFFF` Dark, `tab_bar_enable = #2E86ED`, `tab_bar_disable = #868D9B`, `back_calendar_cup = #237EE8`, `store_front_bg = #DCE8F9`, `easykit_winscreen_background_top/middle/bottom = #0D6FE1 / #2BBCFF / #0D6FE1`).
- **Evidence**: [`SOURCE/Redesign/original_assets/original_theme_colors_and_9slice.json`](../SOURCE/Redesign/original_assets/original_theme_colors_and_9slice.json) and [`SOURCE/Redesign/original_assets/original_ui_screens_spec.json`](../SOURCE/Redesign/original_assets/original_ui_screens_spec.json).

## [ACQ-20261104-004] 100% Authentic 3D/9-Slice Sprite Layering & Designer Drop-In Redesign System
- **Date**: 2026-11-04
- **Agent**: Agent 14 (`UI-XML-REDESIGN`)
- **Tags**: [#redesign-system, #android-xml, #9-slice-sprites, #alpha8-mask]
- **Context**: Enabling UI/UX designers to restyle the entire game by dropping in replacement PNGs or editing `colors.xml` without touching code.
- **Rule / Pattern**:
  - **18 Core Designer Asset Slots** mapped in [`design_tokens_and_slots.json`](../SOURCE/Redesign/design_tokens_and_slots.json) and [`DESIGNER_REDESIGN_GUIDE.md`](../SOURCE/Redesign/DESIGNER_REDESIGN_GUIDE.md):
    - Primary 3D Blue Button: `uipkg_btn_shadow_50_pt@3x.png` (`9-slice: 125,135,125,135`) + `btn_primary_full.png` (`252x164`, `9-slice: 81,78,81,76`).
    - Dialog 3D Green & White Buttons: `btn_primary_shadow_soft.png` + `img_dialog_primary_button_body_full.png` (`181x156`, `9-slice: 84,0,84,0`) & `img_dialog_secondary_button_body_full.png`.
    - `CoinsWallet_Light`: `img_wallet_shadow.png` (`68,65,68,65`) + `img_wallet_full.png` (`44,0,44,0`) + `uipkg_icons_colored_colored_coin@3x.png` + `img_wallet_add_coins.png`.
    - `GameStatsBar`: 4-layer 9-slice `Img_Info_Bar_Shadow.png` + `img_info_bar_body.png` (`#F9F6F0`) + `img_info_bar_inner_shadow.png` + `img_info_bar_glow.png`.
    - 4 Gameplay Boosters: `Btn_Booster_Shadow.png` + `btn_booster_full_light_theme.png` + icon + `img_add_boosters_badge_body_full.png` (`44,43,44,42`).
    - 3D Popups (`SecondChancePopup` / `GetBoosterPopup`): `img_get_booster_body_full.png` (`69,75,69,72`) + `img_get_booster_glow.png` + `img_get_booster_ray.png`.
    - `StoreFrontWindow`: `remove_ad_body.png` (`37,128,37,128`) & `store_coins_body_full.png` (`37,37,37,37`).
- **Evidence**: Verified in [`apps/android/src/main/res/`](./apps/android/src/main/res/), [`WebGame/index.html`](./WebGame/index.html), and [`SOURCE/Redesign/index.html`](../SOURCE/Redesign/index.html).

## [ACQ-20261104-005] Google Play Console 5-Point Compliance Blueprint (API 36, Billing 9.1.0, 16KB Page, Security)
- **Date**: 2026-11-04
- **Agent**: Agent 8 (`SANITIZATION-SEC`)
- **Tags**: [#play-store-compliance, #api-36, #play-billing-9-1-0, #16kb-page-size, #android-keystore]
- **Context**: Passing all 5 mandatory Google Play Console pre-launch & policy checks.
- **Rule / Pattern**:
  1. `compileSdk = 36` & `targetSdk = 36` in `apps/android/build.gradle`.
  2. `com.android.billingclient:billing-ktx:9.1.0` with `PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()`.
  3. Release `.aab` size kept at `16.44 MB` (`< 500 MB` limit) via R8 minification, resource shrinking, and bundle splits.
  4. `useLegacyPackaging = false`, `enableUncompressedNativeLibs = true`, and `-Wl,-z,max-page-size=16384` for 16 KB page size support.
  5. `usesCleartextTraffic="false"`, `allowBackup="false"`, `network_security_config.xml`, and `AndroidKeyStore` hardware-backed `HmacSHA256`.
- **Evidence**: Automated verification in [`scripts/verify_play_store_compliance.mjs`](./scripts/verify_play_store_compliance.mjs) (`overallPassed: true`).
