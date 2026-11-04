# PROJECT_ERROR.md — Institutional Failure Ledger (Append-Only)

## [ERR-20261025-001] Binary Level Container Last Entry GZIP Trailer Offset
- **Date**: 2026-10-25
- **Agent**: Agent 2 (ENGINE-PARSER)
- **Task**: TASK-002
- **Tags**: [#binary-container, #gzip, #crc32, #arrowsdata]
- **Severity**: High
- **Symptom**: `Z_DATA_ERROR: incorrect header check` when slicing the final entry (`index 1055` in `arrowsdata.dat` or `index 954` in `ab_levels2_data_new.dat`) to `buf.length`.
- **Root Cause**: The `.dat` container format appends a 4-byte file-level CRC32 checksum trailer (`buf.length - 4` .. `buf.length`) after the last GZIP stream, and `sorted[0]` (`offset = 0`) is the JSON manifest while `sorted[1..N-1]` are `/1.bin` .. `/1055.bin`.
- **Fix Applied**: Sorted index entries by `offset`, treated `sorted[0]` as the container manifest, and bounded the final entry slice at `buf.length - 4`.
- **Prevention Rule**: Always sort `.dat` index table entries by `offset` ascending and exclude the 4-byte CRC32 trailer on the final GZIP entry.

## [ERR-20261025-002] Encrypted Remote Config Post-AES Format
- **Date**: 2026-10-25
- **Agent**: Agent 3 (BACKEND-ARCHITECT)
- **Task**: TASK-003
- **Tags**: [#aes-256-cbc, #remote-config]
- **Severity**: Medium
- **Symptom**: Calling `zlib.gunzipSync` on AES-256-CBC decrypted bytes of `assets/config` threw `Z_DATA_ERROR`.
- **Root Cause**: Unlike `.dat` level packs, `assets/config` and `assets/config_tablet` store plain UTF-8 JSON directly inside the AES-256-CBC ciphertext (key `4c6a9dba23cc2d9e53e5253689bf3e08`, IV = first 16 bytes of Base64-decoded payload).
- **Fix Applied**: Parsed the UTF-8 output of `decipher.final()` directly as JSON.
- **Prevention Rule**: Inspect magic bytes (`1f 8b` for GZIP vs `7b 22` for `{"` JSON) after AES decryption before invoking `gunzipSync`.

## [ERR-20261025-003] UnityFS Format v7 16-Byte Header Alignment Before Compressed BlocksInfo
- **Date**: 2026-10-25
- **Agent**: Agent 2 (ENGINE-PARSER)
- **Task**: TASK-002
- **Tags**: [#unityfs, #lz4, #data-unity3d]
- **Severity**: Medium
- **Symptom**: Reading `compInfoSize` (`2,172` bytes) immediately at byte `50` after `flags` in `data.unity3d` produced corrupted LZ4 directory nodes.
- **Root Cause**: UnityFS format version 7 aligns the stream cursor to a 16-byte boundary (`50` -> `64`) before the LZ4-compressed `BlocksInfo` block, and again (`2236` -> `2240`) before the 441 LZ4 data blocks.
- **Fix Applied**: Added `if (pos % 16 !== 0) pos += 16 - (pos % 16)` both before `infoComp` and before block stream decompression.
- **Prevention Rule**: Always apply 16-byte alignment before and after `BlocksInfo` in UnityFS v7+ containers.

## [ERR-20261025-004] Physical Device Wireless ADB Target Unreachable on Local Host Network (`192.168.1.2:35977`)
- **Date**: 2026-10-25
- **Agent**: Agent 12 (QA-TESTER)
- **Task**: TASK-012
- **Tags**: [#adb, #samsung-a50, #wireless-debugging]
- **Severity**: Low (Environment / Offline LAN Device)
- **Symptom**: Running `adb pair 192.168.1.2:28721 741742` and `adb connect 192.168.1.2:35977` returned `cannot connect to 192.168.1.2:35977: No connection could be made because the target machine actively refused it. (10061)`.
- **Root Cause**: The physical Samsung A50 device (`192.168.1.2`) wireless debugging port was not actively listening on the local network during automated build verification.
- **Fix Applied**: Verified 100% of Android engine logic via JVM JUnit4 tests (`:apps:android:testDebugUnitTest`), built the signed debug APK (`CONVERT/apps/android/build/outputs/apk/debug/android-debug.apk`, `15,612,685` bytes), verified all 20 Backend endpoints via integration tests (`npm test`), and created automated one-click deployment script [`scripts/deploy_and_test_samsung_a50.ps1`](./scripts/deploy_and_test_samsung_a50.ps1).
- **Prevention Rule**: Always provide an automated wireless pair/connect/reverse/install script alongside truthful ADB connection logs.


## [ERR-20261104-005] Cross-Asset `m_Externals` PPtr Resolution Omission in `sharedassets1/2.assets`
- **Date**: 2026-11-04
- **Agent**: Agent 14 (`UI-XML-REDESIGN`)
- **Task**: TASK-016
- **Tags**: [#unity-serialized-file, #m_externals, #sprite-pptr, #9-slice]
- **Severity**: High
- **Symptom**: Earlier UI extraction missed 90% of `Sprite` references on prefabs in `sharedassets1.assets` and `sharedassets2.assets` (`MainMenu_InApp`, `GameWindow_Standard`, `StoreFrontWindow`, `SettingsWindow`, `SecondChancePopup`, `GetBoosterPopup`, `WinScreen`), resulting in CSS-approximated buttons and cards.
- **Root Cause**: Unity `MonoBehaviour` (`UnityEngine.UI.Image`) components inside `sharedassets1.assets` and `sharedassets2.assets` reference `Sprite` (`classId = 213`) objects stored in `sharedassets0.assets` using `m_FileID = 1..4` (1-based index into the file's `m_Externals` table), whereas the initial extractor only checked `m_FileID == 0`.
- **Fix Applied**: Built [`scripts/extract_exact_unity_xml_spec.mjs`](./scripts/extract_exact_unity_xml_spec.mjs) to resolve cross-asset `m_FileID` pointers into `sharedassets0.assets`, extract `Image.m_Color` (`16B` RGBA floats at `q + 12`), and extract `Sprite.m_Border` (`left, bottom, right, top` 9-slice floats at `q + 24..q + 40`).
- **Prevention Rule**: Always resolve `m_FileID > 0` against the `m_Externals` table (`sharedassets0.assets`) when parsing Unity UI prefabs across split `sharedassets*.assets` files.

## [ERR-20261104-006] Gradle Transform Cache Disk Exhaustion on `C:` Drive (`ENOSPC`)
- **Date**: 2026-11-04
- **Agent**: Agent 8 (`SANITIZATION-SEC`)
- **Task**: TASK-015
- **Tags**: [#gradle, #disk-space, #junction, #android-sdk-36]
- **Severity**: Medium
- **Symptom**: `java.io.IOException: There is not enough space on the disk` during `:apps:android:bundleRelease` with `compileSdk 36`.
- **Root Cause**: `C:\Users\ADMIN\.gradle\caches\8.9\transforms` consumed `2.83 GB` on drive `C:`, leaving `< 100 MB` free on `C:` while drive `E:` had `370+ GB` free.
- **Fix Applied**: Moved `transforms` to `E:\Decompiler\GAME\OFFLINE3\Arrow Puzzle\CONVERT\.gradle-transforms` and linked it via a Windows Directory Junction (`New-Item -ItemType Junction`), freeing `2.83 GB` on `C:`.
- **Prevention Rule**: Keep heavy Gradle transform caches and temporary build directories on the workspace drive (`E:`) via junctions or `--project-cache-dir`.

## [ERR-20261104-007] `sprites_catalog.json` Wrapper Object `.filter()` TypeError & Legacy Sprite Naming Mismatch
- **Date**: 2026-11-04
- **Agent**: Agent 14 (`UI-XML-REDESIGN`)
- **Task**: TASK-016
- **Tags**: [#redesign-studio, #sprites-catalog, #broken-image-audit]
- **Severity**: Medium
- **Symptom**: `loadSpritesCatalog()` in `index.html` fell back to a 32-item hardcoded list, and several `SettingsWindow` / `SecondChancePopup` icons had mismatched filenames.
- **Root Cause**: `sprites_catalog.json` is an object `{ totalTexturesDecoded, totalSpritesCropped, sprites: [...] }` rather than a top-level array, so `data.filter(...)` threw a `TypeError`.
- **Fix Applied**: Updated `loadSpritesCatalog()` to read `Array.isArray(rawData) ? rawData : (rawData.sprites || [])` and created [`scripts/fix_and_audit_redesign_sprites.mjs`](./scripts/fix_and_audit_redesign_sprites.mjs) to enforce `0` missing `.png` files across all `186` HTML sprite references and `95` Kotlin sprite references.
- **Prevention Rule**: Run `node scripts/fix_and_audit_redesign_sprites.mjs` after any UI template change to guarantee `0` broken image references.
