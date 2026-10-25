package com.nextai.technology.arrowpuzzle.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import com.nextai.technology.arrowpuzzle.engine.AbMeshExperimentConfig
import com.nextai.technology.arrowpuzzle.engine.ArrowBoardLevel
import com.nextai.technology.arrowpuzzle.engine.ArrowSegmentEntity
import com.nextai.technology.arrowpuzzle.engine.GridPoint
import com.nextai.technology.arrowpuzzle.engine.NextAiBinaryPackParser
import com.nextai.technology.arrowpuzzle.engine.SolvedGridDot
import kotlin.math.atan2
import kotlin.math.floor
import kotlin.math.min
import kotlin.math.sqrt

@Composable
fun NextAiMeshBoardCanvas(
    board: ArrowBoardLevel,
    abConfig: AbMeshExperimentConfig,
    hintArrowId: Int?,
    shakeArrowId: Int?,
    blockerCell: GridPoint?,
    solvedDots: List<SolvedGridDot>,
    onArrowTapped: (ArrowSegmentEntity) -> Unit,
    modifier: Modifier = Modifier
) {
    var zoom by remember(board.levelNumber) { mutableFloatStateOf(1.0f) }
    var panX by remember(board.levelNumber) { mutableFloatStateOf(0f) }
    var panY by remember(board.levelNumber) { mutableFloatStateOf(0f) }

    var lastCellSize by remember { mutableFloatStateOf(40f) }
    var lastOriginX by remember { mutableFloatStateOf(0f) }
    var lastOriginY by remember { mutableFloatStateOf(0f) }

    Canvas(
        modifier = modifier
            .fillMaxWidth()
            .height(410.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(Color(0xFF0F172A))
            .pointerInput(board.levelNumber, board.arrows.size) {
                detectTransformGestures { _, pan, gestureZoom, _ ->
                    zoom = (zoom * gestureZoom).coerceIn(0.6f, 2.4f)
                    panX += pan.x
                    panY += pan.y
                }
            }
            .pointerInput(board.levelNumber, board.arrows, zoom, panX, panY) {
                detectTapGestures { tapOffset ->
                    if (lastCellSize <= 1f) return@detectTapGestures
                    val col = floor((tapOffset.x - lastOriginX) / lastCellSize).toInt() + 1
                    val row = floor((tapOffset.y - lastOriginY) / lastCellSize).toInt() + 1
                    val clickedPt = GridPoint(col, row)
                    val hitArrow = board.arrows.firstOrNull { arrow ->
                        NextAiBinaryPackParser.getOccupiedCells(arrow).contains(clickedPt)
                    }
                    if (hitArrow != null) {
                        onArrowTapped(hitArrow)
                    }
                }
            }
    ) {
        val w = size.width
        val h = size.height
        val bw = board.width.coerceAtLeast(1)
        val bh = board.height.coerceAtLeast(1)

        val baseCell = min((w - 56f) / bw, (h - 56f) / bh).coerceAtMost(84f)
        val cellPx = baseCell * zoom
        val originX = (w - bw * cellPx) / 2f + panX
        val originY = (h - bh * cellPx) / 2f + panY

        lastCellSize = cellPx
        lastOriginX = originX
        lastOriginY = originY

        // 1. Board Surface Frame
        drawRoundRect(
            color = Color(0xFF1E293B),
            topLeft = Offset(originX - 18f, originY - 18f),
            size = Size(bw * cellPx + 36f, bh * cellPx + 36f),
            cornerRadius = CornerRadius(24f, 24f)
        )
        drawRoundRect(
            color = Color(0xFF334155),
            topLeft = Offset(originX - 18f, originY - 18f),
            size = Size(bw * cellPx + 36f, bh * cellPx + 36f),
            cornerRadius = CornerRadius(24f, 24f),
            style = Stroke(width = 2.5f)
        )

        // 2. Grid Lines & Nodal Dots
        for (r in 1..bh) {
            for (c in 1..bw) {
                val cx = originX + (c - 0.5f) * cellPx
                val cy = originY + (r - 0.5f) * cellPx
                if (abConfig.showGridLines) {
                    drawRect(
                        color = Color(0x1F94A3B8),
                        topLeft = Offset(originX + (c - 1) * cellPx, originY + (r - 1) * cellPx),
                        size = Size(cellPx, cellPx),
                        style = Stroke(width = 1f)
                    )
                }
                drawCircle(
                    color = Color(0x5594A3B8),
                    radius = (cellPx * 0.06f).coerceAtLeast(2.5f),
                    center = Offset(cx, cy)
                )
            }
        }

        // 3. Solved Grid Dots Matrix (_solvedArrowDots)
        for (dot in solvedDots) {
            val cx = originX + (dot.point.col - 0.5f) * cellPx
            val cy = originY + (dot.point.row - 0.5f) * cellPx
            drawCircle(
                color = Color(dot.colorHex).copy(alpha = 0.45f),
                radius = cellPx * 0.17f,
                center = Offset(cx, cy)
            )
        }

        // 4. Spatial Portals (Portal_In & Portal_Out)
        for (portal in board.portals) {
            val inCenter = Offset(
                originX + (portal.entry.col - 0.5f) * cellPx,
                originY + (portal.entry.row - 0.5f) * cellPx
            )
            val outCenter = Offset(
                originX + (portal.exit.col - 0.5f) * cellPx,
                originY + (portal.exit.row - 0.5f) * cellPx
            )
            drawCircle(
                color = Color(0xFF06B6D4),
                radius = cellPx * 0.36f,
                center = inCenter,
                style = Stroke(width = 4f)
            )
            drawCircle(
                color = Color(0xFFEC4899),
                radius = cellPx * 0.36f,
                center = outCenter,
                style = Stroke(width = 4f)
            )
        }

        // 5. BindedArrow Energy Links
        val drawnPairs = HashSet<String>()
        for (arrow in board.arrows) {
            val partnerId = arrow.bindedPartnerId ?: continue
            val pairKey = if (arrow.id < partnerId) "${arrow.id}-$partnerId" else "$partnerId-${arrow.id}"
            if (drawnPairs.add(pairKey)) {
                val partner = board.arrows.firstOrNull { it.id == partnerId }
                if (partner != null && arrow.points.isNotEmpty() && partner.points.isNotEmpty()) {
                    val p1 = arrow.points.first()
                    val p2 = partner.points.first()
                    drawLine(
                        color = Color(0xFFFBBF24),
                        start = Offset(originX + (p1.col - 0.5f) * cellPx, originY + (p1.row - 0.5f) * cellPx),
                        end = Offset(originX + (p2.col - 0.5f) * cellPx, originY + (p2.row - 0.5f) * cellPx),
                        strokeWidth = 4f,
                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f), 0f)
                    )
                }
            }
        }

        // 6. Active Procedural Mesh Arrows
        for (arrow in board.arrows) {
            drawProceduralMeshArrow(
                arrow = arrow,
                originX = originX,
                originY = originY,
                cellPx = cellPx,
                abConfig = abConfig,
                isHinted = hintArrowId == arrow.id,
                isShaking = shakeArrowId == arrow.id
            )
        }

        // 7. Blocker Red X Intersection Indicator
        if (blockerCell != null) {
            val bx = originX + (blockerCell.col - 0.5f) * cellPx
            val by = originY + (blockerCell.row - 0.5f) * cellPx
            val r = cellPx * 0.28f
            drawLine(
                color = Color(0xFFEF4444),
                start = Offset(bx - r, by - r),
                end = Offset(bx + r, by + r),
                strokeWidth = 6f,
                cap = StrokeCap.Round
            )
            drawLine(
                color = Color(0xFFEF4444),
                start = Offset(bx + r, by - r),
                end = Offset(bx - r, by + r),
                strokeWidth = 6f,
                cap = StrokeCap.Round
            )
        }
    }
}

private fun DrawScope.drawProceduralMeshArrow(
    arrow: ArrowSegmentEntity,
    originX: Float,
    originY: Float,
    cellPx: Float,
    abConfig: AbMeshExperimentConfig,
    isHinted: Boolean,
    isShaking: Boolean
) {
    val pts = arrow.points
    if (pts.isEmpty()) return

    val shakeOffset = if (isShaking) 7f else 0f
    val screenPts = pts.map { gp ->
        Offset(
            originX + (gp.col - 0.5f) * cellPx + shakeOffset,
            originY + (gp.row - 0.5f) * cellPx
        )
    }

    val strokeWidth = (cellPx * abConfig.thicknessRatio).coerceAtLeast(10f)
    val mainColor = if (isHinted) Color(0xFF4ADE80) else Color(arrow.colorHex)
    val cornerRadius = cellPx * abConfig.cornerRadiusRatio

    val meshPath = buildRoundedSegmentPath(screenPts, cornerRadius)

    // Drop Shadow
    drawPath(
        path = meshPath,
        color = Color(0x66000000),
        style = Stroke(width = strokeWidth + 5f, cap = StrokeCap.Round, join = StrokeJoin.Round)
    )

    // Primary Procedural Mesh Body
    drawPath(
        path = meshPath,
        color = mainColor,
        style = Stroke(width = strokeWidth, cap = StrokeCap.Round, join = StrokeJoin.Round)
    )

    // Inner Specular Highlight
    drawPath(
        path = meshPath,
        color = Color(0x40FFFFFF),
        style = Stroke(width = strokeWidth * 0.28f, cap = StrokeCap.Round, join = StrokeJoin.Round)
    )

    // Primary Arrowhead at Head (Last Point)
    val (dx, dy) = NextAiBinaryPackParser.getExitVector(arrow)
    val head = screenPts.last()
    drawArrowChevron(
        center = Offset(head.x + dx * strokeWidth * 0.20f, head.y + dy * strokeWidth * 0.20f),
        dx = dx.toFloat(),
        dy = dy.toFloat(),
        strokeWidth = strokeWidth,
        color = mainColor,
        chevronStyle = abConfig.chevronTipStyle
    )

    // Two-Sided Secondary Arrowhead at Tail
    if (arrow.isTwoSided && screenPts.size >= 2) {
        val tail = screenPts.first()
        drawArrowChevron(
            center = tail,
            dx = -dx.toFloat(),
            dy = -dy.toFloat(),
            strokeWidth = strokeWidth,
            color = mainColor,
            chevronStyle = abConfig.chevronTipStyle
        )
    }

    // StopPoint Checkpoint Anchor Ring
    if (arrow.hasStopPoint && !arrow.stopPointCleared) {
        drawCircle(
            color = Color(0xFFF59E0B),
            radius = strokeWidth * 0.42f,
            center = head
        )
    }

    // Key Arrow Star Marker at Tail
    if (arrow.isKeyArrow) {
        drawCircle(
            color = Color(0xFFFEF08A),
            radius = strokeWidth * 0.30f,
            center = screenPts.first()
        )
    }
}

private fun buildRoundedSegmentPath(pts: List<Offset>, radius: Float): Path {
    val path = Path()
    if (pts.isEmpty()) return path
    path.moveTo(pts.first().x, pts.first().y)
    if (pts.size == 1) {
        path.lineTo(pts.first().x + 1f, pts.first().y)
        return path
    }
    if (pts.size == 2) {
        path.lineTo(pts[1].x, pts[1].y)
        return path
    }

    for (i in 1 until pts.size - 1) {
        val prev = pts[i - 1]
        val curr = pts[i]
        val next = pts[i + 1]

        val v1x = prev.x - curr.x
        val v1y = prev.y - curr.y
        val len1 = sqrt(v1x * v1x + v1y * v1y).coerceAtLeast(1f)
        val r1 = min(radius, len1 * 0.45f)

        val v2x = next.x - curr.x
        val v2y = next.y - curr.y
        val len2 = sqrt(v2x * v2x + v2y * v2y).coerceAtLeast(1f)
        val r2 = min(radius, len2 * 0.45f)

        val startBend = Offset(curr.x + (v1x / len1) * r1, curr.y + (v1y / len1) * r1)
        val endBend = Offset(curr.x + (v2x / len2) * r2, curr.y + (v2y / len2) * r2)

        path.lineTo(startBend.x, startBend.y)
        path.quadraticBezierTo(curr.x, curr.y, endBend.x, endBend.y)
    }
    path.lineTo(pts.last().x, pts.last().y)
    return path
}

private fun DrawScope.drawArrowChevron(
    center: Offset,
    dx: Float,
    dy: Float,
    strokeWidth: Float,
    color: Color,
    chevronStyle: Boolean
) {
    val angleDeg = Math.toDegrees(atan2(dy.toDouble(), dx.toDouble())).toFloat()
    val sz = strokeWidth * 0.92f
    rotate(degrees = angleDeg, pivot = center) {
        val tipPath = Path().apply {
            moveTo(center.x + sz * 0.85f, center.y)
            lineTo(center.x - sz * 0.55f, center.y - sz * 0.85f)
            if (chevronStyle) {
                lineTo(center.x - sz * 0.18f, center.y)
            }
            lineTo(center.x - sz * 0.55f, center.y + sz * 0.85f)
            close()
        }
        drawPath(path = tipPath, color = color)
    }
}
