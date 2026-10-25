package com.nextai.technology.arrowpuzzle.engine

import java.io.ByteArrayInputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.zip.GZIPInputStream
import kotlin.math.sign

object NextAiBinaryPackParser {

    val PALETTES: Map<String, List<Long>> = mapOf(
        "palette_nextai_vibrant" to listOf(
            0xFF0284C7L, 0xFF00A3C4L, 0xFF10B981L, 0xFFF59E0BL,
            0xFFEF4444L, 0xFF8B5CF6L, 0xFFEC4899L, 0xFF14B8A6L
        ),
        "palette_cyber_neon" to listOf(
            0xFF00F5D4L, 0xFF38BDF8L, 0xFFFACC15L, 0xFFF43F5EL,
            0xFFA855F7L, 0xFF4ADE80L, 0xFFFB7185L
        ),
        "palette_nordic_minimal" to listOf(
            0xFF0EA5E9L, 0xFF0D9488L, 0xFF6366F1L, 0xFFE11D48L,
            0xFFD97706L, 0xFF2563EBL
        )
    )

    private data class ContainerEntry(
        val originalIndex: Int,
        val key: Long,
        val offset: Int,
        val uncompressedLen: Int
    )

    /**
     * Reads the binary level container (.dat) header & index table and extracts a single level by 1-based number.
     * Supports both arrowsdata.dat (1,055 levels, schemaLen=20) and ab_levels2_data_new.dat (954 levels, schemaLen=18).
     */
    fun parseSingleLevelFromContainer(
        containerBytes: ByteArray,
        levelNumber: Int,
        paletteName: String = "palette_nextai_vibrant",
        mode: GameModeModule = GameModeModule.CAMPAIGN,
        isAbPack: Boolean = false
    ): ArrowBoardLevel {
        val bb = ByteBuffer.wrap(containerBytes).order(ByteOrder.LITTLE_ENDIAN)
        val totalEntries = bb.getInt(13)
        val maxLevels = totalEntries - 1
        val clampedLevel = levelNumber.coerceIn(1, maxLevels)

        val entries = ArrayList<ContainerEntry>(totalEntries)
        var pos = 23
        for (i in 0 until totalEntries) {
            val key = bb.getInt(pos).toLong() and 0xFFFFFFFFL
            val offset = bb.getInt(pos + 4)
            val uncompLen = bb.getInt(pos + 8)
            entries.add(ContainerEntry(i, key, offset, uncompLen))
            pos += 12
        }

        val gzStart = pos
        val sorted = entries.sortedBy { it.offset }
        // sorted[0] is the manifest JSON; sorted[1..maxLevels] are /1.bin .. /N.bin in order
        val targetIdx = clampedLevel
        val startByte = gzStart + sorted[targetIdx].offset
        val endByte = if (targetIdx + 1 < sorted.size) {
            gzStart + sorted[targetIdx + 1].offset
        } else {
            containerBytes.size - 4
        }

        val sliceLen = (endByte - startByte).coerceAtLeast(1)
        val decompressed = GZIPInputStream(ByteArrayInputStream(containerBytes, startByte, sliceLen)).use {
            it.readBytes()
        }

        val rawBoard = decodeLevelBinBytes(
            binBytes = decompressed,
            levelNumber = clampedLevel,
            paletteName = paletteName,
            isAbPack = isAbPack
        )
        return decorateWithGameMode(rawBoard, mode)
    }

    /**
     * Reads the total number of playable levels in a .dat container (1,055 or 954).
     */
    fun readLevelCount(containerBytes: ByteArray): Int {
        val bb = ByteBuffer.wrap(containerBytes).order(ByteOrder.LITTLE_ENDIAN)
        return bb.getShort(21).toInt() and 0xFFFF
    }

    /**
     * Decodes a decompressed level .bin payload into an ArrowBoardLevel.
     */
    fun decodeLevelBinBytes(
        binBytes: ByteArray,
        levelNumber: Int,
        paletteName: String = "palette_nextai_vibrant",
        isAbPack: Boolean = false
    ): ArrowBoardLevel {
        val bb = ByteBuffer.wrap(binBytes).order(ByteOrder.LITTLE_ENDIAN)
        val schemaLen = bb.getShort(9).toInt() and 0xFFFF
        var p = 19 + schemaLen + 1

        val width = bb.getInt(p)
        p += 4
        val height = bb.getInt(p)
        p += 4
        val arrowCount = bb.getShort(p).toInt() and 0xFFFF
        p += 2

        val palette = PALETTES[paletteName] ?: PALETTES.values.first()
        val arrows = ArrayList<ArrowSegmentEntity>(arrowCount)

        for (a in 0 until arrowCount) {
            val rawColorIdx = bb.getInt(p)
            p += 4
            val coordCount = bb.getShort(p).toInt() and 0xFFFF
            p += 2
            val pts = ArrayList<GridPoint>(coordCount / 2)
            var k = 0
            while (k < coordCount) {
                val x = bb.getInt(p)
                val y = bb.getInt(p + 4)
                p += 8
                pts.add(GridPoint(x, y))
                k += 2
            }
            var extraFlag = 0
            if (schemaLen == 20 && p < binBytes.size) {
                extraFlag = bb.get(p).toInt() and 0xFF
                p += 1
            }
            val colorHex = palette[(a + rawColorIdx).coerceAtLeast(0) % palette.size]
            arrows.add(
                ArrowSegmentEntity(
                    id = a,
                    points = pts,
                    colorHex = colorHex,
                    extraFlag = extraFlag
                )
            )
        }

        val diffCode = if (p < binBytes.size) (bb.get(p).toInt() and 0xFF) else 1
        return ArrowBoardLevel(
            levelNumber = levelNumber,
            width = width,
            height = height,
            difficulty = DifficultyTier.fromCode(diffCode),
            initialArrowCount = arrows.size,
            arrows = arrows,
            isAbPack = isAbPack
        )
    }

    /**
     * Decorates a decoded board with special mechanics (Portals, StopPoints, BindedArrows, TwoSidedArrows, KeyArrows).
     */
    fun decorateWithGameMode(board: ArrowBoardLevel, mode: GameModeModule): ArrowBoardLevel {
        val portals = mutableListOf<PortalPair>()
        if (mode == GameModeModule.PORTALS || (mode == GameModeModule.CAMPAIGN && board.levelNumber % 7 == 0)) {
            val midY = (board.height / 2).coerceAtLeast(1)
            portals.add(
                PortalPair(
                    pairId = 1,
                    entry = GridPoint(1, midY),
                    exit = GridPoint(board.width, midY)
                )
            )
        }

        val updatedArrows = board.arrows.mapIndexed { idx, arrow ->
            val hasStop = (mode == GameModeModule.STOP_POINTS && idx == 0) ||
                (mode == GameModeModule.CAMPAIGN && board.levelNumber % 5 == 0 && idx == 0)
            val isTwoSided = (mode == GameModeModule.TWO_SIDED && idx == 0) ||
                (mode == GameModeModule.CAMPAIGN && board.levelNumber % 8 == 0 && idx == 0)
            val bindedPartner = if (
                (mode == GameModeModule.BINDED_ARROWS || (mode == GameModeModule.CAMPAIGN && board.levelNumber % 6 == 0)) &&
                board.arrows.size >= 2
            ) {
                when (idx) {
                    0 -> board.arrows[1].id
                    1 -> board.arrows[0].id
                    else -> null
                }
            } else {
                null
            }
            val isKey = idx == board.arrows.size / 2
            arrow.copy(
                hasStopPoint = hasStop,
                isTwoSided = isTwoSided,
                bindedPartnerId = bindedPartner,
                isKeyArrow = isKey
            )
        }

        return board.copy(
            arrows = updatedArrows,
            portals = portals,
            mode = mode
        )
    }

    /**
     * Enumerates all integer grid cells occupied by a multi-segment arrow from tail to head.
     */
    fun getOccupiedCells(arrow: ArrowSegmentEntity): List<GridPoint> {
        val pts = arrow.points
        if (pts.isEmpty()) return emptyList()
        if (pts.size == 1) return listOf(pts[0])

        val cells = ArrayList<GridPoint>(pts.size * 2)
        for (i in 0 until pts.size - 1) {
            val p1 = pts[i]
            val p2 = pts[i + 1]
            val dx = (p2.col - p1.col).sign
            val dy = (p2.row - p1.row).sign
            var cx = p1.col
            var cy = p1.row
            if (i == 0) cells.add(GridPoint(cx, cy))
            var guard = 0
            while ((cx != p2.col || cy != p2.row) && guard < 64) {
                cx += dx
                cy += dy
                cells.add(GridPoint(cx, cy))
                guard++
            }
        }
        return cells
    }

    /**
     * Returns the exit direction vector (dx, dy) of the arrow head (last segment).
     */
    fun getExitVector(arrow: ArrowSegmentEntity): Pair<Int, Int> {
        val pts = arrow.points
        if (pts.size < 2) return 1 to 0
        val head = pts.last()
        val prev = pts[pts.size - 2]
        val dx = (head.col - prev.col).sign
        val dy = (head.row - prev.row).sign
        return if (dx == 0 && dy == 0) (1 to 0) else (dx to dy)
    }

    /**
     * Raycasts from the arrow head along its exit vector and returns the first blocking arrow and intersection cell,
     * or null if the path out of the board is completely clear.
     */
    fun tryGetFirstBlocker(
        board: ArrowBoardLevel,
        arrow: ArrowSegmentEntity,
        ignoreArrowId: Int? = null
    ): Pair<ArrowSegmentEntity, GridPoint>? {
        val occupiedMap = HashMap<GridPoint, ArrowSegmentEntity>(board.arrows.size * 4)
        for (other in board.arrows) {
            if (other.id == arrow.id || other.id == ignoreArrowId) continue
            for (cell in getOccupiedCells(other)) {
                occupiedMap[cell] = other
            }
        }

        val head = arrow.points.lastOrNull() ?: return null
        val (dx, dy) = getExitVector(arrow)
        var cx = head.col + dx
        var cy = head.row + dy
        var steps = 0

        while (cx in 1..board.width && cy in 1..board.height && steps < 80) {
            val pt = GridPoint(cx, cy)
            val hit = occupiedMap[pt]
            if (hit != null) {
                return hit to pt
            }
            for (portal in board.portals) {
                if (portal.entry == pt) {
                    cx = portal.exit.col
                    cy = portal.exit.row
                    break
                }
            }
            cx += dx
            cy += dy
            steps++
        }
        return null
    }

    /**
     * Returns a guaranteed unblocked arrow on the board for BoosterHint.
     */
    fun findHintArrow(board: ArrowBoardLevel): ArrowSegmentEntity? {
        return board.arrows.firstOrNull { tryGetFirstBlocker(board, it) == null }
            ?: board.arrows.firstOrNull()
    }

    /**
     * Verifies if an entire board is 100% passable by iteratively peeling unblocked arrows.
     */
    fun isBoardPassable(board: ArrowBoardLevel): Boolean {
        var current = board.copy(portals = emptyList())
        while (current.arrows.isNotEmpty()) {
            val clearArrow = current.arrows.firstOrNull { tryGetFirstBlocker(current, it) == null }
                ?: return false
            current = current.copy(arrows = current.arrows.filterNot { it.id == clearArrow.id })
        }
        return true
    }
}
