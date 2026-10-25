package com.nextai.technology.arrowpuzzle.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.arrowpuzzle.engine.AbMeshExperimentConfig
import com.nextai.technology.arrowpuzzle.engine.ArrowBoardLevel
import com.nextai.technology.arrowpuzzle.engine.ArrowSegmentEntity
import com.nextai.technology.arrowpuzzle.engine.DifficultyTier
import com.nextai.technology.arrowpuzzle.engine.GameModeModule
import com.nextai.technology.arrowpuzzle.engine.GridPoint
import com.nextai.technology.arrowpuzzle.engine.NextAiBinaryPackParser
import com.nextai.technology.arrowpuzzle.engine.SolvedGridDot
import com.nextai.technology.arrowpuzzle.services.NextAiAdMobTestManager
import com.nextai.technology.arrowpuzzle.services.NextAiBackendClient
import com.nextai.technology.arrowpuzzle.services.NextAiSoundManager
import com.nextai.technology.arrowpuzzle.services.NextAiStoreBillingClient
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.random.Random

@Composable
fun NextAiArrowPuzzleApp() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val soundManager = remember { NextAiSoundManager(context) }

    DisposableEffect(Unit) {
        onDispose { soundManager.release() }
    }

    val mainContainerBytes = remember {
        try {
            context.assets.open("arrowsdata.dat").use { it.readBytes() }
        } catch (_: Exception) {
            ByteArray(0)
        }
    }
    val abContainerBytes = remember {
        try {
            context.assets.open("ab_levels2_data_new.dat").use { it.readBytes() }
        } catch (_: Exception) {
            ByteArray(0)
        }
    }

    var activeTab by remember { mutableIntStateOf(0) }
    var activeMode by remember { mutableStateOf(GameModeModule.CAMPAIGN) }
    var currentLevelNumber by remember { mutableIntStateOf(1) }

    // Economy & Progression State
    var coins by remember { mutableIntStateOf(2450) }
    var hearts by remember { mutableIntStateOf(3) }
    val maxHearts = 3
    var spatialIq by remember { mutableIntStateOf(118) }
    var winStreak by remember { mutableIntStateOf(4) }
    var tournamentStars by remember { mutableIntStateOf(1280) }
    var diceTokens by remember { mutableIntStateOf(35) }
    var diceTileIndex by remember { mutableIntStateOf(6) }
    var postcardStickers by remember { mutableIntStateOf(14) }
    var noAdsEntitled by remember { mutableStateOf(false) }

    // Boosters
    var hintCount by remember { mutableIntStateOf(5) }
    var eraserCount by remember { mutableIntStateOf(4) }
    var wandCount by remember { mutableIntStateOf(3) }
    var eraserArmed by remember { mutableStateOf(false) }

    // A/B & Mesh Shader State
    var useAbPack by remember { mutableStateOf(false) }
    var thicknessRatio by remember { mutableFloatStateOf(0.36f) }
    var cornerRadiusRatio by remember { mutableFloatStateOf(0.34f) }
    var chevronTipStyle by remember { mutableStateOf(true) }
    var paletteName by remember { mutableStateOf("palette_nextai_vibrant") }
    var autoCascadeEnabled by remember { mutableStateOf(true) }
    var showGridLines by remember { mutableStateOf(true) }

    val abConfig = AbMeshExperimentConfig(
        useAbLevelPack = useAbPack,
        thicknessRatio = thicknessRatio,
        cornerRadiusRatio = cornerRadiusRatio,
        chevronTipStyle = chevronTipStyle,
        paletteName = paletteName,
        autoCascadeEnabled = autoCascadeEnabled,
        showGridLines = showGridLines
    )

    // Board State
    fun loadBoard(levelNum: Int, mode: GameModeModule, abPack: Boolean, pal: String): ArrowBoardLevel {
        val bytes = if (abPack) abContainerBytes else mainContainerBytes
        return if (bytes.isNotEmpty()) {
            NextAiBinaryPackParser.parseSingleLevelFromContainer(
                containerBytes = bytes,
                levelNumber = levelNum,
                paletteName = pal,
                mode = mode,
                isAbPack = abPack
            )
        } else {
            ArrowBoardLevel(
                levelNumber = levelNum,
                width = 6,
                height = 6,
                difficulty = DifficultyTier.EASY,
                initialArrowCount = 2,
                arrows = listOf(
                    ArrowSegmentEntity(0, listOf(GridPoint(1, 1), GridPoint(2, 1)), 0xFF0284C7L),
                    ArrowSegmentEntity(1, listOf(GridPoint(3, 2), GridPoint(3, 3)), 0xFF10B981L)
                )
            )
        }
    }

    var board by remember {
        mutableStateOf(loadBoard(1, GameModeModule.CAMPAIGN, false, "palette_nextai_vibrant"))
    }
    var hintArrowId by remember { mutableStateOf<Int?>(null) }
    var shakeArrowId by remember { mutableStateOf<Int?>(null) }
    var blockerCell by remember { mutableStateOf<GridPoint?>(null) }
    val solvedDots = remember { mutableStateListOf<SolvedGridDot>() }
    var statusBanner by remember { mutableStateOf("Tap any unblocked arrow to launch it off the board!") }
    var backendStatus by remember { mutableStateOf("Connecting to NextAI Backend...") }

    LaunchedEffect(Unit) {
        backendStatus = NextAiBackendClient.fetchInitStatus()
    }

    fun startNewLevel(targetLevel: Int, mode: GameModeModule = activeMode, abPack: Boolean = useAbPack) {
        val maxLv = if (abPack) 954 else 1055
        val clamped = targetLevel.coerceIn(1, maxLv)
        currentLevelNumber = clamped
        activeMode = mode
        useAbPack = abPack
        board = loadBoard(clamped, mode, abPack, paletteName)
        hintArrowId = null
        shakeArrowId = null
        blockerCell = null
        eraserArmed = false
        solvedDots.clear()
        statusBanner = "${mode.title} • Level $clamped (${board.difficulty.label} ${board.width}×${board.height})"
    }

    fun removeArrowFromBoard(arrow: ArrowSegmentEntity) {
        val now = System.currentTimeMillis()
        for (cell in NextAiBinaryPackParser.getOccupiedCells(arrow)) {
            solvedDots.add(SolvedGridDot(cell, arrow.colorHex, now))
        }
        val remaining = board.arrows.filterNot { it.id == arrow.id }
        board = board.copy(arrows = remaining)
        coins += 2
        diceTokens += 1
        if (arrow.isKeyArrow) {
            postcardStickers = (postcardStickers + 1).coerceAtMost(24)
        }

        if (remaining.isEmpty()) {
            soundManager.play("win")
            val reward = 45 + board.difficulty.code * 15
            coins += reward
            tournamentStars += 15 + winStreak * 5
            winStreak += 1
            spatialIq = (spatialIq + 2).coerceAtMost(220)
            statusBanner = "🎉 Level $currentLevelNumber Cleared! +$reward Coins • Spatial IQ $spatialIq"
            scope.launch {
                NextAiBackendClient.trackLevelComplete(
                    levelNumber = currentLevelNumber,
                    packType = if (useAbPack) "ab_954" else "main_1055",
                    durationMs = 24000L,
                    mistakes = 3 - hearts,
                    iqScore = spatialIq
                )
            }
        } else if (autoCascadeEnabled && remaining.size <= 3) {
            val allClear = remaining.all { NextAiBinaryPackParser.tryGetFirstBlocker(board, it) == null }
            if (allClear) {
                statusBanner = "⚡ Autoplay Cascade Activated!"
                scope.launch {
                    delay(180)
                    val next = board.arrows.firstOrNull()
                    if (next != null) removeArrowFromBoard(next)
                }
            }
        }
    }

    fun handleArrowTap(arrow: ArrowSegmentEntity) {
        if (eraserArmed) {
            eraserArmed = false
            eraserCount = (eraserCount - 1).coerceAtLeast(0)
            soundManager.play("fill_square")
            removeArrowFromBoard(arrow)
            statusBanner = "🧹 Eraser removed Arrow #${arrow.id + 1}!"
            return
        }

        if (arrow.hasStopPoint && !arrow.stopPointCleared) {
            val updated = board.arrows.map {
                if (it.id == arrow.id) it.copy(stopPointCleared = true) else it
            }
            board = board.copy(arrows = updated)
            soundManager.play("button_click")
            statusBanner = "⚓ StopPoint Anchor Unlocked! Tap again to launch."
            return
        }

        val partner = arrow.bindedPartnerId?.let { pid -> board.arrows.firstOrNull { it.id == pid } }
        val blocker1 = NextAiBinaryPackParser.tryGetFirstBlocker(board, arrow, partner?.id)
        val blocker2 = partner?.let { NextAiBinaryPackParser.tryGetFirstBlocker(board, it, arrow.id) }

        if (blocker1 == null && blocker2 == null) {
            soundManager.play("fill_square")
            if (hintArrowId == arrow.id) hintArrowId = null
            removeArrowFromBoard(arrow)
            if (partner != null) {
                removeArrowFromBoard(partner)
                statusBanner = "🔗 Binded Twin Arrows launched in sync!"
            }
        } else {
            val hit = blocker1 ?: blocker2
            shakeArrowId = arrow.id
            blockerCell = hit?.second
            hearts = (hearts - 1).coerceAtLeast(0)
            winStreak = 0
            soundManager.play(if (hearts == 0) "out_of_lives" else "error")
            statusBanner = if (hearts == 0) {
                "💔 Out of Hearts! Tap '+Heart' (AdMob Test Reward) to refill."
            } else {
                "⚠️ Path blocked at (${hit?.second?.col}, ${hit?.second?.row})! -1 Heart"
            }
            scope.launch {
                delay(550)
                shakeArrowId = null
                blockerCell = null
            }
        }
    }

    MaterialTheme {
        Scaffold(
            containerColor = Color(0xFF0B0F19),
            bottomBar = {
                Column {
                    if (!noAdsEntitled) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(Color(0xFF0F172A))
                                .padding(vertical = 4.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "AdMob Test Banner (${NextAiAdMobTestManager.BANNER_ID})",
                                color = Color(0xFF64748B),
                                fontSize = 11.sp
                            )
                        }
                    }
                    NavigationBar(containerColor = Color(0xFF111827)) {
                        val tabs = listOf(
                            "🎯 Play" to 0,
                            "📅 Daily" to 1,
                            "🏆 League" to 2,
                            "🎲 Events" to 3,
                            "🛒 Shop/Lab" to 4
                        )
                        for ((label, idx) in tabs) {
                            NavigationBarItem(
                                selected = activeTab == idx,
                                onClick = {
                                    soundManager.play("button_click")
                                    activeTab = idx
                                },
                                icon = { Text(label.take(2), fontSize = 16.sp) },
                                label = { Text(label.drop(3), fontSize = 11.sp, color = Color(0xFFF8FAFC)) }
                            )
                        }
                    }
                }
            }
        ) { innerPadding ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(horizontal = 14.dp, vertical = 10.dp)
            ) {
                // Top Economy & Spatial IQ Bar
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xFF1E293B))
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "🪙 $coins",
                        color = Color(0xFFFBBF24),
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp
                    )
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "❤️ $hearts/$maxHearts",
                            color = Color(0xFFF87171),
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(Color(0xFFEF4444))
                                .clickable {
                                    hearts = maxHearts
                                    soundManager.play("win")
                                    statusBanner = "🎁 AdMob Test Rewarded Ad (${NextAiAdMobTestManager.REWARDED_ID}): Full Hearts!"
                                }
                                .padding(horizontal = 6.dp, vertical = 2.dp)
                        ) {
                            Text("+Heart", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    Text(
                        text = "🧠 IQ $spatialIq",
                        color = Color(0xFF38BDF8),
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp
                    )
                    Text(
                        text = "🔥 x$winStreak",
                        color = Color(0xFF4ADE80),
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                when (activeTab) {
                    0 -> {
                        // Mode Horizontal Selector (11 Modules)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            for (mode in GameModeModule.values()) {
                                val selected = activeMode == mode
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(if (selected) Color(0xFF0284C7) else Color(0xFF1E293B))
                                        .clickable {
                                            soundManager.play("button_click")
                                            startNewLevel(currentLevelNumber, mode, mode == GameModeModule.AB_LAB)
                                        }
                                        .padding(horizontal = 10.dp, vertical = 6.dp)
                                ) {
                                    Text(
                                        text = mode.title,
                                        color = Color.White,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(8.dp))

                        // Level Navigation Header
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Button(
                                onClick = { startNewLevel(currentLevelNumber - 1) },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B))
                            ) {
                                Text("◀ Prev", color = Color.White, fontSize = 12.sp)
                            }
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    text = "${if (useAbPack) "A/B " else ""}Level $currentLevelNumber / ${if (useAbPack) 954 else 1055}",
                                    color = Color.White,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 15.sp
                                )
                                Text(
                                    text = "${board.difficulty.label} • ${board.arrows.size}/${board.initialArrowCount} Arrows",
                                    color = Color(0xFF94A3B8),
                                    fontSize = 11.sp
                                )
                            }
                            Button(
                                onClick = { startNewLevel(currentLevelNumber + 1) },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B))
                            ) {
                                Text("Next ▶", color = Color.White, fontSize = 12.sp)
                            }
                        }

                        Spacer(modifier = Modifier.height(6.dp))

                        Text(
                            text = statusBanner,
                            color = Color(0xFF38BDF8),
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier.padding(vertical = 2.dp)
                        )

                        // Interactive Procedural Mesh Board Canvas
                        NextAiMeshBoardCanvas(
                            board = board,
                            abConfig = abConfig,
                            hintArrowId = hintArrowId,
                            shakeArrowId = shakeArrowId,
                            blockerCell = blockerCell,
                            solvedDots = solvedDots,
                            onArrowTapped = { handleArrowTap(it) }
                        )

                        Spacer(modifier = Modifier.height(8.dp))

                        if (board.arrows.isEmpty()) {
                            Button(
                                onClick = { startNewLevel(currentLevelNumber + 1) },
                                modifier = Modifier.fillMaxWidth(),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                            ) {
                                Text(
                                    text = "🎉 Board Cleared! Continue to Level ${currentLevelNumber + 1} ➔",
                                    color = Color(0xFF0F172A),
                                    fontWeight = FontWeight.ExtraBold
                                )
                            }
                        } else {
                            // 4-Booster Dock
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Button(
                                    onClick = {
                                        if (hintCount <= 0) hintCount += 2
                                        val clear = NextAiBinaryPackParser.findHintArrow(board)
                                        if (clear != null) {
                                            hintCount = (hintCount - 1).coerceAtLeast(0)
                                            hintArrowId = clear.id
                                            soundManager.play("hint")
                                            statusBanner = "💡 Hint: Arrow #${clear.id + 1} has an open exit trajectory!"
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B))
                                ) {
                                    Text("💡 Hint ($hintCount)", color = Color.White, fontSize = 11.sp)
                                }

                                Button(
                                    onClick = {
                                        if (eraserCount <= 0) eraserCount += 2
                                        eraserArmed = !eraserArmed
                                        soundManager.play("button_click")
                                        statusBanner = if (eraserArmed) "🧹 Tap ANY arrow to erase it!" else "Eraser disarmed."
                                    },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = if (eraserArmed) Color(0xFFEF4444) else Color(0xFF1E293B)
                                    )
                                ) {
                                    Text("🧹 Erase ($eraserCount)", color = Color.White, fontSize = 11.sp)
                                }

                                Button(
                                    onClick = {
                                        if (wandCount <= 0) wandCount += 2
                                        wandCount = (wandCount - 1).coerceAtLeast(0)
                                        soundManager.play("DailyChallengeStarFlyAnimation")
                                        statusBanner = "🪄 Magic Wand clearing up to 3 arrows!"
                                        scope.launch {
                                            repeat(3) {
                                                val target = NextAiBinaryPackParser.findHintArrow(board)
                                                if (target != null) {
                                                    removeArrowFromBoard(target)
                                                    delay(150)
                                                }
                                            }
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B))
                                ) {
                                    Text("🪄 Wand ($wandCount)", color = Color.White, fontSize = 11.sp)
                                }

                                Button(
                                    onClick = {
                                        showGridLines = !showGridLines
                                        soundManager.play("grid_toggle")
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B))
                                ) {
                                    Text("🌐 ${if (showGridLines) "ON" else "OFF"}", color = Color.White, fontSize = 11.sp)
                                }
                            }
                        }
                    }

                    1 -> {
                        // Daily Challenge Calendar Tab
                        Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
                            Text(
                                text = "📅 Daily Challenge — October 2026",
                                color = Color(0xFFFBBF24),
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 18.sp
                            )
                            Text(
                                text = "Complete daily boards to unlock Bronze (5d), Silver (15d), Gold (25d) & Diamond (31d) Trophy Cups.",
                                color = Color(0xFF94A3B8),
                                fontSize = 12.sp,
                                modifier = Modifier.padding(vertical = 6.dp)
                            )
                            for (week in 0 until 5) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 4.dp),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    for (dow in 1..7) {
                                        val day = week * 7 + dow
                                        if (day <= 31) {
                                            val completed = day <= 18
                                            Box(
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clip(RoundedCornerShape(10.dp))
                                                    .background(if (completed) Color(0xFF065F46) else Color(0xFF1E293B))
                                                    .clickable {
                                                        soundManager.play("DailyChallengeCalendarMonthAnimation")
                                                        activeTab = 0
                                                        startNewLevel((day * 17) % 1055 + 1, GameModeModule.DAILY_CHALLENGE, false)
                                                    }
                                                    .padding(vertical = 10.dp),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Text(
                                                    text = "$day ${if (completed) "★" else ""}",
                                                    color = Color.White,
                                                    fontWeight = FontWeight.Bold,
                                                    fontSize = 12.sp
                                                )
                                            }
                                        } else {
                                            Spacer(modifier = Modifier.weight(1f))
                                        }
                                    }
                                }
                            }
                        }
                    }

                    2 -> {
                        // Tournaments Leaderboard Tab
                        val bracket = listOf(
                            Triple(1, "Elena_Vortex (DE)", 1420),
                            Triple(2, "Kenji_Solver (JP)", 1315),
                            Triple(3, "You — NextAI Pro (VN)", tournamentStars),
                            Triple(4, "Sophia_Grid (FR)", 1190),
                            Triple(5, "Marcus_Arrow (US)", 1110),
                            Triple(6, "MinSeo_Logic (KR)", 985),
                            Triple(7, "Liam_Path (GB)", 910)
                        )
                        Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
                            Text(
                                text = "🏆 Grandmaster Star Rush (Sapphire Division)",
                                color = Color(0xFFA855F7),
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 18.sp
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            for ((rank, name, score) in bracket) {
                                Card(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 4.dp),
                                    colors = CardDefaults.cardColors(
                                        containerColor = if (rank == 3) Color(0xFF1E3A8A) else Color(0xFF1E293B)
                                    )
                                ) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(12.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text("#$rank  $name", color = Color.White, fontWeight = FontWeight.Bold)
                                        Text("★ $score", color = Color(0xFFFBBF24), fontWeight = FontWeight.ExtraBold)
                                    }
                                }
                            }
                            Spacer(modifier = Modifier.height(10.dp))
                            Button(
                                onClick = {
                                    activeTab = 0
                                    startNewLevel(currentLevelNumber, GameModeModule.TOURNAMENTS, false)
                                },
                                modifier = Modifier.fillMaxWidth(),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0284C7))
                            ) {
                                Text("Play Star Rush Tournament Match ➔", color = Color.White)
                            }
                        }
                    }

                    3 -> {
                        // LiveOps Dice Expedition & Postcard Studio Tab
                        Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
                            Card(
                                modifier = Modifier.fillMaxWidth(),
                                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B))
                            ) {
                                Column(modifier = Modifier.padding(14.dp)) {
                                    Text(
                                        text = "🎲 Crystal Caverns Dice Expedition (35-Tile Board)",
                                        color = Color(0xFF10B981),
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 16.sp
                                    )
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(
                                        text = "Dice Tokens: $diceTokens 🎟️   •   Current Tile: #${diceTileIndex + 1} / 35",
                                        color = Color.White,
                                        fontSize = 13.sp
                                    )
                                    Spacer(modifier = Modifier.height(10.dp))
                                    Button(
                                        onClick = {
                                            if (diceTokens < 10) diceTokens += 20
                                            diceTokens -= 10
                                            val roll = Random.nextInt(1, 7)
                                            diceTileIndex = (diceTileIndex + roll) % 35
                                            val bonus = roll * 25
                                            coins += bonus
                                            soundManager.play("DailyChallengeStarFlyAnimation")
                                        },
                                        modifier = Modifier.fillMaxWidth(),
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                                    ) {
                                        Text(
                                            text = "🎲 Roll Dice (10 Tokens)",
                                            color = Color(0xFF0F172A),
                                            fontWeight = FontWeight.ExtraBold
                                        )
                                    }
                                }
                            }

                            Spacer(modifier = Modifier.height(12.dp))

                            Card(
                                modifier = Modifier.fillMaxWidth(),
                                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B))
                            ) {
                                Column(modifier = Modifier.padding(14.dp)) {
                                    Text(
                                        text = "🖼️ Alpine Horizon Postcard Studio",
                                        color = Color(0xFF38BDF8),
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 16.sp
                                    )
                                    Text(
                                        text = "Stickers Collected from Starred Key Arrows: $postcardStickers / 24",
                                        color = Color(0xFFCBD5E1),
                                        fontSize = 13.sp,
                                        modifier = Modifier.padding(vertical = 6.dp)
                                    )
                                    val stages = listOf(
                                        "Stage 1: Emerald Valley Dawn (+300 Coins)",
                                        "Stage 2: Golden Summit Reflections (+600 Coins)",
                                        "Stage 3: Aurora Borealis Express (+1,000 Coins)",
                                        "Stage 4: Celestial Observatory Finale (+2,500 Coins)"
                                    )
                                    for (s in stages) {
                                        Text("• $s", color = Color(0xFFFBBF24), fontSize = 12.sp)
                                    }
                                }
                            }
                        }
                    }

                    4 -> {
                        // Storefront & A/B Mesh Lab Tab
                        Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
                            Text(
                                text = "🔬 A/B Experiments & Procedural Mesh Shader Lab",
                                color = Color(0xFFEC4899),
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 16.sp
                            )
                            Text(
                                text = "Backend Status: $backendStatus",
                                color = Color(0xFF4ADE80),
                                fontSize = 11.sp
                            )
                            Spacer(modifier = Modifier.height(8.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Use ab_levels2_data_new.dat (954 Levels)",
                                    color = Color.White,
                                    fontSize = 13.sp
                                )
                                Switch(
                                    checked = useAbPack,
                                    onCheckedChange = { checked ->
                                        useAbPack = checked
                                        startNewLevel(1, activeMode, checked)
                                    }
                                )
                            }

                            Text(
                                text = "Arrow Thickness (ab_arrow_thickness_new): ${"%.2f".format(thicknessRatio)}",
                                color = Color(0xFFCBD5E1),
                                fontSize = 12.sp
                            )
                            Slider(
                                value = thicknessRatio,
                                onValueChange = { thicknessRatio = it },
                                valueRange = 0.22f..0.52f
                            )

                            Text(
                                text = "Corner Bezier Rounding (ab_arrow_rounding_new): ${"%.2f".format(cornerRadiusRatio)}",
                                color = Color(0xFFCBD5E1),
                                fontSize = 12.sp
                            )
                            Slider(
                                value = cornerRadiusRatio,
                                onValueChange = { cornerRadiusRatio = it },
                                valueRange = 0.05f..0.48f
                            )

                            Spacer(modifier = Modifier.height(10.dp))
                            Text(
                                text = "🛒 NextAI Sanitized Storefront (16 SKUs • /api/v1/store/validator)",
                                color = Color(0xFFFBBF24),
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 16.sp
                            )
                            Spacer(modifier = Modifier.height(6.dp))

                            for (item in NextAiStoreBillingClient.CATALOG.take(8)) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 4.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color(0xFF1E293B))
                                        .border(1.dp, Color(0xFF334155), RoundedCornerShape(10.dp))
                                        .padding(10.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(item.title, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text(item.skuId, color = Color(0xFF94A3B8), fontSize = 10.sp)
                                    }
                                    Button(
                                        onClick = {
                                            scope.launch {
                                                val ok = NextAiBackendClient.validateStoreReceipt(item.skuId)
                                                if (ok) {
                                                    coins += item.grantCoins
                                                    hintCount += item.grantHint
                                                    eraserCount += item.grantEraser
                                                    wandCount += item.grantWand
                                                    if (item.removeAds) noAdsEntitled = true
                                                    soundManager.play("win")
                                                }
                                            }
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0284C7))
                                    ) {
                                        Text("$${item.priceUsd}", color = Color.White, fontSize = 12.sp)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
