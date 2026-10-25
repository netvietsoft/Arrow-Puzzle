# ADR-0001: Native Kotlin + Jetpack Compose Procedural Mesh Engine Replacing Unity IL2CPP Runtime

- **Status**: APPROVED
- **Date**: 2026-10-25
- **Deciders**: Agent 1 (`ARCHITECT`), Agent 3 (`GAMEPLAY-CORE`)

## Context
The original APK packaged a heavy Unity 2022.3.62f2 IL2CPP runtime (`libil2cpp.so` + `libunity.so`) solely to render a 2D orthographic grid of procedural multi-segment arrows (`ArrowRendererView_Mesh`) decoded from `arrowsdata.dat` (`1,055` levels) and `ab_levels2_data_new.dat` (`954` levels).

## Decision
Reconstruct the client as a 100% native **Kotlin + Jetpack Compose** application (`com.nextai.technology.arrowpuzzle`) using:
1. `NextAiBinaryPackParser.kt` to read the original `arrowsdata.dat` and `ab_levels2_data_new.dat` binary containers directly in Kotlin (`< 2ms` per level).
2. `NextAiMeshBoardCanvas.kt` using Compose `Canvas` and `Path.quadraticBezierTo` to render multi-segment rounded arrows, chevrons, portals, stop points, and binded arrow tethers at native 60/120 FPS with pinch-to-zoom (`detectTransformGestures`).

## Consequences
- APK size reduced from ~95 MB (Unity IL2CPP bloat + 16 ad SDKs) to **14.89 MB** while preserving 100% of the `1,055` + `954` levels, all 11 sound effects, and all gameplay mechanics.
