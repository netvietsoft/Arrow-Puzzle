# PROJECT_MEMORY.md — Master Institutional Memory & Architecture Index (Standard V2.1.2)

> Detailed ledgers are maintained in:
> - [`PROJECT_ERROR.md`](./PROJECT_ERROR.md) — Institutional Failure & Root-Cause Ledger (`ERR-20261025-001` .. `ERR-20261104-007`)
> - [`ACQUIREMENTS.md`](./ACQUIREMENTS.md) — Reverse-Engineering Binary Specs & UI/XML Architecture Patterns (`ACQ-20261025-001` .. `ACQ-20261104-005`)
> - [`TASK_LOG.md`](./TASK_LOG.md) & [`UPDATETODOS.md`](./UPDATETODOS.md) — Master Task Board (`TASK-001` .. `TASK-016`)

---

## 1. Current Project Snapshot (`2026-11-04`)
- **Application Name**: `Arrow Puzzle: NextAI` (`com.nextai.technology.arrowpuzzle`)
- **Target / Compile SDK**: `API 36` (Android 16)
- **Google Play Billing**: `9.1.0` (`com.android.billingclient:billing-ktx:9.1.0`)
- **App Bundle Size**: `16.44 MB` (`app-release.aab`, 16 KB page-aligned)
- **Extracted Original Assets**:
  - `1,055` Main Levels (`arrowsdata.dat`) + `954` A/B Levels (`ab_levels2_data_new.dat`)
  - `479` Cropped PNG Sprites & Spine Frames (`original_assets/sprites/` & `assets/original_sprites/`)
  - `11` FSB5 Decoded `.wav` Sound Effects (`original_assets/audio/` & `assets/audio/`)
  - `580` Android XML Color Tokens (`res/values/colors.xml` & `res/values-night/colors.xml`)
  - `68` 9-Slice Sprite Border Specifications (`m_Border: left, bottom, right, top`)
  - `11` Standard Android XML Screen & Popup Layouts (`res/layout/*.xml` & `SOURCE/Redesign/xml_specs/layout/*.xml`)
  - `18` Core Designer Drop-In Redesign Slots (`design_tokens_and_slots.json` & [`DESIGNER_REDESIGN_GUIDE.md`](../SOURCE/Redesign/DESIGNER_REDESIGN_GUIDE.md))
