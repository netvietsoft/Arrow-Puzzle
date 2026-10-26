package com.nextai.technology.arrowpuzzle.ui

import android.graphics.BitmapFactory
import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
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
fun rememberOriginalSprite(spriteFileName: String): ImageBitmap? {
    val context = LocalContext.current
    return remember(spriteFileName) {
        try {
            context.assets.open("original_sprites/$spriteFileName").use { stream ->
                BitmapFactory.decodeStream(stream)?.asImageBitmap()
            }
        } catch (_: Exception) {
            null
        }
    }
}

@Composable
fun OriginalSpriteImage(
    spriteFileName: String,
    modifier: Modifier = Modifier,
    contentDescription: String? = null,
    contentScale: ContentScale = ContentScale.Fit
) {
    val bitmap = rememberOriginalSprite(spriteFileName)
    if (bitmap != null) {
        Image(
            bitmap = bitmap,
            contentDescription = contentDescription ?: spriteFileName,
            modifier = modifier,
            contentScale = contentScale
        )
    }
}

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

    // UI Presentation Mode: Defaults to 1:1 Original Game UI (Giao Diện Gốc Ghép Chuẩn 1:1)
    var useOriginal1to1Ui by remember { mutableStateOf(true) }
    var originalDarkTheme by remember { mutableStateOf(false) }
    var inGameplayScreen by remember { mutableStateOf(false) }
    var showSettingsModal by remember { mutableStateOf(false) }

    var activeTab by remember { mutableIntStateOf(0) }
    var activeMode by remember { mutableStateOf(GameModeModule.CAMPAIGN) }
    var currentLevelNumber by remember { mutableIntStateOf(1) }

    // Economy & Progression State
    var coins by remember { mutableIntStateOf(1250) }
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
    var hintCount by remember { mutableIntStateOf(3) }
    var eraserCount by remember { mutableIntStateOf(2) }
    var wandCount by remember { mutableIntStateOf(2) }
    var eraserArmed by remember { mutableStateOf(false) }

    // A/B & Mesh Shader State
    var useAbPack by remember { mutableStateOf(false) }
    var thicknessRatio by remember { mutableFloatStateOf(0.36f) }
    var cornerRadiusRatio by remember { mutableFloatStateOf(0.34f) }
    var chevronTipStyle by remember { mutableStateOf(true) }
    var paletteName by remember { mutableStateOf("palette_nextai_vibrant") }
    var autoCascadeEnabled by remember { mutableStateOf(true) }
    var showGridLines by remember { mutableStateOf(false) }

    val abConfig = AbMeshExperimentConfig(
        useAbLevelPack = useAbPack,
        thicknessRatio = thicknessRatio,
        cornerRadiusRatio = cornerRadiusRatio,
        chevronTipStyle = chevronTipStyle,
        paletteName = paletteName,
        autoCascadeEnabled = autoCascadeEnabled,
        showGridLines = showGridLines
    )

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
                    ArrowSegmentEntity(0, listOf(GridPoint(1, 1), GridPoint(2, 1)), 0xFF3568FFL),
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
    var statusBanner by remember { mutableStateOf("Tap unblocked arrows to clear the board!") }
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
        hearts = maxHearts
        board = loadBoard(clamped, mode, abPack, paletteName)
        hintArrowId = null
        shakeArrowId = null
        blockerCell = null
        eraserArmed = false
        solvedDots.clear()
        statusBanner = "Level $clamped • ${board.difficulty.label}"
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
            val reward = 25 + board.difficulty.code * 10
            coins += reward
            tournamentStars += 15 + winStreak * 5
            winStreak += 1
            spatialIq = (spatialIq + 2).coerceAtMost(220)
            statusBanner = "Level $currentLevelNumber Completed! +$reward Coins"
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
            statusBanner = "Eraser cleared Arrow #${arrow.id + 1}!"
            return
        }

        if (arrow.hasStopPoint && !arrow.stopPointCleared) {
            val updated = board.arrows.map {
                if (it.id == arrow.id) it.copy(stopPointCleared = true) else it
            }
            board = board.copy(arrows = updated)
            soundManager.play("button_click")
            statusBanner = "Stop Point unlocked! Tap again to clear."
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
            }
        } else {
            val hit = blocker1 ?: blocker2
            shakeArrowId = arrow.id
            blockerCell = hit?.second
            hearts = (hearts - 1).coerceAtLeast(0)
            winStreak = 0
            soundManager.play(if (hearts == 0) "out_of_lives" else "error")
            statusBanner = if (hearts == 0) {
                "Out of Lives! Refill hearts to continue."
            } else {
                "Blocked at (${hit?.second?.col}, ${hit?.second?.row})! -1 Heart"
            }
            scope.launch {
                delay(550)
                shakeArrowId = null
                blockerCell = null
            }
        }
    }

    val bgPrimary = if (!useOriginal1to1Ui) {
        Color(0xFF0B0F19)
    } else if (originalDarkTheme) {
        Color(0xFF151924)
    } else {
        Color(0xFFF4F5F8)
    }
    val cardSurface = if (!useOriginal1to1Ui || originalDarkTheme) Color(0xFF1F2637) else Color.White
    val textPrimary = if (!useOriginal1to1Ui || originalDarkTheme) Color.White else Color(0xFF161A24)
    val textSecondary = if (!useOriginal1to1Ui || originalDarkTheme) Color(0xFF94A3B8) else Color(0xFF6B7280)

    MaterialTheme {
        Scaffold(
            containerColor = bgPrimary,
            topBar = {
                // Top Switcher Bar: 1:1 Original Game UI vs NextAI Redesigned UI
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFF0F172A))
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        OriginalSpriteImage(
                            spriteFileName = "AppIcon.png",
                            modifier = Modifier.size(22.dp).clip(RoundedCornerShape(6.dp))
                        )
                        Text(
                            text = if (useOriginal1to1Ui) "Giao Diện Gốc 1:1" else "Giao Diện Mới NextAI",
                            color = Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(if (useOriginal1to1Ui && !originalDarkTheme) Color(0xFF3568FF) else Color(0xFF1E293B))
                                .clickable {
                                    soundManager.play("button_click")
                                    useOriginal1to1Ui = true
                                    originalDarkTheme = false
                                }
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text("Gốc Light", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(if (useOriginal1to1Ui && originalDarkTheme) Color(0xFF3568FF) else Color(0xFF1E293B))
                                .clickable {
                                    soundManager.play("button_click")
                                    useOriginal1to1Ui = true
                                    originalDarkTheme = true
                                }
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text("Gốc Dark", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(if (!useOriginal1to1Ui) Color(0xFF10B981) else Color(0xFF1E293B))
                                .clickable {
                                    soundManager.play("button_click")
                                    useOriginal1to1Ui = false
                                }
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text("NextAI Mới", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            },
            bottomBar = {
                // Hide TabBar when inside GameWindow_Standard in 1:1 Original Mode (exact Unity behavior)
                if (!useOriginal1to1Ui || !inGameplayScreen || activeTab != 0) {
                    Column {
                        if (!noAdsEntitled && !useOriginal1to1Ui) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(Color(0xFF0F172A))
                                    .padding(vertical = 3.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "AdMob Test Banner (${NextAiAdMobTestManager.BANNER_ID})",
                                    color = Color(0xFF64748B),
                                    fontSize = 10.sp
                                )
                            }
                        }
                        // Exact 4-Tab InAppGameTabBar in 1:1 Original Mode (Main, Daily, Store, Me)
                        NavigationBar(containerColor = cardSurface) {
                            val origTabs = listOf(
                                Triple("Main", "icn_main.png", 0),
                                Triple("Daily", "icn_daily.png", 1),
                                Triple("Store", "icn_store.png", 2),
                                Triple("Me", "icn_me.png", 3)
                            )
                            for ((label, sprite, idx) in origTabs) {
                                NavigationBarItem(
                                    selected = activeTab == idx,
                                    onClick = {
                                        soundManager.play("button_click")
                                        activeTab = idx
                                        if (idx == 0) inGameplayScreen = false
                                    },
                                    icon = {
                                        OriginalSpriteImage(
                                            spriteFileName = sprite,
                                            modifier = Modifier.size(22.dp)
                                        )
                                    },
                                    label = {
                                        Text(
                                            text = label,
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = if (activeTab == idx) Color(0xFF3568FF) else textSecondary
                                        )
                                    }
                                )
                            }
                        }
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    // =====================================================================
                    // ORIGINAL UNITY NavBarController_DefaultNoBg (height = 44pt)
                    // =====================================================================
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(44.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            if (activeTab == 0 && inGameplayScreen) {
                                Box(
                                    modifier = Modifier
                                        .size(34.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .clickable {
                                            soundManager.play("button_click")
                                            inGameplayScreen = false
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    OriginalSpriteImage(
                                        spriteFileName = "uipkg_icons_navbar_toolbar_icn_navbar_arrow_left_back@3x.png",
                                        modifier = Modifier.size(22.dp)
                                    )
                                }
                            }
                            // CoinsWallet_Light (ing_Coin.png + balance + img_wallet_add_coins.png)
                            Row(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(cardSurface)
                                    .border(1.dp, Color(0x1A000000), RoundedCornerShape(16.dp))
                                    .clickable {
                                        soundManager.play("button_click")
                                        activeTab = 2
                                    }
                                    .padding(horizontal = 8.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                OriginalSpriteImage(
                                    spriteFileName = "ing_Coin.png",
                                    modifier = Modifier.size(20.dp)
                                )
                                Text(
                                    text = "$coins",
                                    color = textPrimary,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 13.sp
                                )
                                OriginalSpriteImage(
                                    spriteFileName = "img_wallet_add_coins.png",
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }

                        // Center Title
                        Text(
                            text = when {
                                activeTab == 0 && inGameplayScreen -> "Level $currentLevelNumber"
                                activeTab == 1 -> "Daily Challenges"
                                activeTab == 2 -> "Store"
                                activeTab == 3 -> "Me & Awards"
                                else -> ""
                            },
                            color = textPrimary,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 17.sp
                        )

                        // Right Icons: Awards Cup + NoAds + Settings
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(32.dp)
                                    .clickable {
                                        soundManager.play("button_click")
                                        activeTab = 3
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                OriginalSpriteImage(
                                    spriteFileName = "uipkg_icons_colored_icn_colored_cup@3x.png",
                                    modifier = Modifier.size(24.dp)
                                )
                            }
                            if (!noAdsEntitled) {
                                Box(
                                    modifier = Modifier
                                        .size(32.dp)
                                        .clickable {
                                            soundManager.play("button_click")
                                            activeTab = 2
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    OriginalSpriteImage(
                                        spriteFileName = "img_remove_ad.png",
                                        modifier = Modifier.size(24.dp)
                                    )
                                }
                            }
                            Box(
                                modifier = Modifier
                                    .size(32.dp)
                                    .clickable {
                                        soundManager.play("button_click")
                                        showSettingsModal = !showSettingsModal
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                OriginalSpriteImage(
                                    spriteFileName = "uipkg_icons_navbar_toolbar_icn_navbar_settings@3x.png",
                                    modifier = Modifier.size(22.dp)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(6.dp))

                    when (activeTab) {
                        // =================================================================
                        // TAB 0: MainMenu_InApp OR GameWindow_Standard
                        // =================================================================
                        0 -> {
                            if (useOriginal1to1Ui && !inGameplayScreen) {
                                // ---------------------------------------------------------
                                // 1:1 ORIGINAL MainMenu_InApp (sharedassets1.assets RT#2873)
                                // ---------------------------------------------------------
                                Column(
                                    modifier = Modifier.fillMaxSize(),
                                    verticalArrangement = Arrangement.SpaceBetween,
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    // BannersArea: Mechanics Widgets Carousel
                                    val mechanics = listOf(
                                        Triple("Portal Arrows", "Teleport", "img_portal.png"),
                                        Triple("Key & Lock", "Unlock", "img_key_lock.png"),
                                        Triple("Stop Points", "Step Pause", "img_stop_point.png"),
                                        Triple("Magnetic", "Twin Link", "img_magnetic_arrows.png"),
                                        Triple("Double Arrow", "Split Path", "img_double_arrow.png"),
                                        Triple("Turn Arrows", "90° Corner", "img_turn.png")
                                    )
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .horizontalScroll(rememberScrollState()),
                                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        for ((title, tag, art) in mechanics) {
                                            Row(
                                                modifier = Modifier
                                                    .width(165.dp)
                                                    .height(88.dp)
                                                    .clip(RoundedCornerShape(16.dp))
                                                    .background(cardSurface)
                                                    .clickable {
                                                        soundManager.play("button_click")
                                                        inGameplayScreen = true
                                                    }
                                                    .padding(10.dp),
                                                horizontalArrangement = Arrangement.SpaceBetween,
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Column(modifier = Modifier.weight(1f)) {
                                                    Text(
                                                        text = tag.uppercase(),
                                                        color = Color(0xFF3568FF),
                                                        fontSize = 9.sp,
                                                        fontWeight = FontWeight.ExtraBold
                                                    )
                                                    Spacer(modifier = Modifier.height(4.dp))
                                                    Text(
                                                        text = title,
                                                        color = textPrimary,
                                                        fontSize = 12.sp,
                                                        fontWeight = FontWeight.ExtraBold
                                                    )
                                                }
                                                OriginalSpriteImage(
                                                    spriteFileName = art,
                                                    modifier = Modifier.size(52.dp)
                                                )
                                            }
                                        }
                                    }

                                    // LogoArea (AppIcon.png + "Arrow Puzzle" + bg_arrows_body.png)
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .weight(1f),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        OriginalSpriteImage(
                                            spriteFileName = "bg_arrows_body.png",
                                            modifier = Modifier.size(250.dp)
                                        )
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.spacedBy(10.dp)
                                        ) {
                                            OriginalSpriteImage(
                                                spriteFileName = "AppIcon.png",
                                                modifier = Modifier
                                                    .size(104.dp)
                                                    .clip(RoundedCornerShape(24.dp))
                                            )
                                            Text(
                                                text = "Arrow Puzzle",
                                                color = textPrimary,
                                                fontSize = 28.sp,
                                                fontWeight = FontWeight.Black
                                            )
                                            Row(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(20.dp))
                                                    .background(cardSurface)
                                                    .padding(horizontal = 14.dp, vertical = 6.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                                            ) {
                                                OriginalSpriteImage(
                                                    spriteFileName = "Icn_Heart_Active_Full.png",
                                                    modifier = Modifier.size(18.dp)
                                                )
                                                Text(
                                                    text = "Win Streak: $winStreak • Level $currentLevelNumber / 1,055",
                                                    color = textPrimary,
                                                    fontSize = 12.sp,
                                                    fontWeight = FontWeight.Bold
                                                )
                                            }
                                        }
                                    }

                                    // ButtonsArea (width = 295pt: Continue Game + New Game)
                                    Column(
                                        modifier = Modifier
                                            .width(295.dp)
                                            .padding(bottom = 14.dp),
                                        verticalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        Button(
                                            onClick = {
                                                soundManager.play("button_click")
                                                inGameplayScreen = true
                                            },
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .height(52.dp),
                                            shape = RoundedCornerShape(14.dp),
                                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF3568FF))
                                        ) {
                                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                                Text(
                                                    text = "Continue Game",
                                                    color = Color.White,
                                                    fontWeight = FontWeight.ExtraBold,
                                                    fontSize = 15.sp
                                                )
                                                Text(
                                                    text = "Level $currentLevelNumber",
                                                    color = Color(0xFFE0E7FF),
                                                    fontSize = 11.sp
                                                )
                                            }
                                        }

                                        Button(
                                            onClick = {
                                                soundManager.play("button_click")
                                                startNewLevel(currentLevelNumber)
                                                inGameplayScreen = true
                                            },
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .height(50.dp),
                                            shape = RoundedCornerShape(14.dp),
                                            colors = ButtonDefaults.buttonColors(containerColor = cardSurface)
                                        ) {
                                            Text(
                                                text = "New Game",
                                                color = Color(0xFF3568FF),
                                                fontWeight = FontWeight.ExtraBold,
                                                fontSize = 15.sp
                                            )
                                        }
                                    }
                                }
                            } else {
                                // ---------------------------------------------------------
                                // 1:1 ORIGINAL GameWindow_Standard (sharedassets2 RT#2718)
                                // ---------------------------------------------------------
                                // GameStatsBar (ArrowsCounter left | 3 3D Hearts center | Difficulty right)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(38.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(cardSurface)
                                        .padding(horizontal = 14.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    // Left: ArrowsCounterContentColored
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                                    ) {
                                        OriginalSpriteImage(
                                            spriteFileName = "imgArrowCounter.png",
                                            modifier = Modifier.size(18.dp)
                                        )
                                        Text(
                                            text = "${board.arrows.size}",
                                            color = Color(0xFF3568FF),
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 14.sp
                                        )
                                    }

                                    // Center: LivesContent (3 Real 3D Hearts)
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        for (h in 1..maxHearts) {
                                            OriginalSpriteImage(
                                                spriteFileName = if (h <= hearts) "Icn_Heart_Active_Full.png" else "Icn_Heart_Inactive_Body.png",
                                                modifier = Modifier.size(22.dp)
                                            )
                                        }
                                    }

                                    // Right: DifficultyLabelColored + Quick Prev/Next Level
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Text(
                                            text = "◀",
                                            color = textSecondary,
                                            fontSize = 13.sp,
                                            modifier = Modifier.clickable { startNewLevel(currentLevelNumber - 1) }
                                        )
                                        Text(
                                            text = board.difficulty.label,
                                            color = textSecondary,
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 12.sp
                                        )
                                        Text(
                                            text = "▶",
                                            color = textSecondary,
                                            fontSize = 13.sp,
                                            modifier = Modifier.clickable { startNewLevel(currentLevelNumber + 1) }
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(6.dp))

                                // EmojiView (Composite Face.png + Eyes.png + Mouth.png + imgEM1Glasses@3x.png + Toast)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 2.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(42.dp)
                                            .clickable { soundManager.play("emoji") },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        OriginalSpriteImage(
                                            spriteFileName = "Face.png",
                                            modifier = Modifier.size(40.dp)
                                        )
                                        OriginalSpriteImage(
                                            spriteFileName = "Eyes.png",
                                            modifier = Modifier.size(22.dp)
                                        )
                                        OriginalSpriteImage(
                                            spriteFileName = "imgEM1Glasses@3x.png",
                                            modifier = Modifier.size(32.dp)
                                        )
                                    }
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(cardSurface)
                                            .padding(horizontal = 12.dp, vertical = 6.dp)
                                    ) {
                                        Text(
                                            text = statusBanner,
                                            color = textPrimary,
                                            fontSize = 11.5.sp,
                                            fontWeight = FontWeight.Bold
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(6.dp))

                                // GameBoard Card
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .weight(1f)
                                        .clip(RoundedCornerShape(22.dp))
                                        .background(cardSurface)
                                        .padding(6.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    NextAiMeshBoardCanvas(
                                        board = board,
                                        abConfig = abConfig,
                                        hintArrowId = hintArrowId,
                                        shakeArrowId = shakeArrowId,
                                        blockerCell = blockerCell,
                                        solvedDots = solvedDots,
                                        onArrowTapped = { handleArrowTap(it) }
                                    )
                                }

                                Spacer(modifier = Modifier.height(8.dp))

                                // BoostersContent (4 Real 3D Sticker Boosters at bottom of GameWindow_Standard)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(70.dp),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    // 1. Hint Booster (img_booster_hint_light_theme.png)
                                    OriginalBoosterButton(
                                        modifier = Modifier.weight(1f),
                                        spriteName = "img_booster_hint_light_theme.png",
                                        badgeText = "$hintCount",
                                        isActive = false,
                                        cardSurface = cardSurface,
                                        onClick = {
                                            if (hintCount <= 0) hintCount += 2
                                            val clear = NextAiBinaryPackParser.findHintArrow(board)
                                            if (clear != null) {
                                                hintCount = (hintCount - 1).coerceAtLeast(0)
                                                hintArrowId = clear.id
                                                soundManager.play("hint")
                                                statusBanner = "Hint: Tap highlighted Arrow #${clear.id + 1}!"
                                            }
                                        }
                                    )

                                    // 2. Eraser Booster (img_booster_eraser_light_theme.png)
                                    OriginalBoosterButton(
                                        modifier = Modifier.weight(1f),
                                        spriteName = "img_booster_eraser_light_theme.png",
                                        badgeText = "$eraserCount",
                                        isActive = eraserArmed,
                                        cardSurface = cardSurface,
                                        onClick = {
                                            if (eraserCount <= 0) eraserCount += 2
                                            eraserArmed = !eraserArmed
                                            soundManager.play("button_click")
                                            statusBanner = if (eraserArmed) "Tap any arrow to erase it!" else "Eraser disarmed."
                                        }
                                    )

                                    // 3. Magic Stick Booster (img_booster_magic_stick_light_theme.png)
                                    OriginalBoosterButton(
                                        modifier = Modifier.weight(1f),
                                        spriteName = "img_booster_magic_stick_light_theme.png",
                                        badgeText = "$wandCount",
                                        isActive = false,
                                        cardSurface = cardSurface,
                                        onClick = {
                                            if (wandCount <= 0) wandCount += 2
                                            wandCount = (wandCount - 1).coerceAtLeast(0)
                                            soundManager.play("DailyChallengeStarFlyAnimation")
                                            statusBanner = "Magic Stick clearing up to 3 arrows!"
                                            scope.launch {
                                                repeat(3) {
                                                    val target = NextAiBinaryPackParser.findHintArrow(board)
                                                    if (target != null) {
                                                        removeArrowFromBoard(target)
                                                        delay(150)
                                                    }
                                                }
                                            }
                                        }
                                    )

                                    // 4. Grid Ruler Booster (img_booster_grid_light_theme.png)
                                    OriginalBoosterButton(
                                        modifier = Modifier.weight(1f),
                                        spriteName = "img_booster_grid_light_theme.png",
                                        badgeText = if (showGridLines) "ON" else "∞",
                                        isActive = showGridLines,
                                        cardSurface = cardSurface,
                                        onClick = {
                                            showGridLines = !showGridLines
                                            soundManager.play("grid_toggle")
                                        }
                                    )
                                }
                            }
                        }

                        // =================================================================
                        // TAB 1: DailyChallengeCalendarWindow (dailyChallengeCup1@2x.png)
                        // =================================================================
                        1 -> {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .verticalScroll(rememberScrollState()),
                                verticalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(20.dp))
                                        .background(cardSurface)
                                        .padding(14.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                                ) {
                                    OriginalSpriteImage(
                                        spriteFileName = "dailyChallengeCup1@2x.png",
                                        modifier = Modifier.size(68.dp)
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "October 2026 Trophy",
                                            color = textPrimary,
                                            fontWeight = FontWeight.Black,
                                            fontSize = 16.sp
                                        )
                                        Text(
                                            text = "18 / 31 Daily Challenges Completed",
                                            color = textSecondary,
                                            fontSize = 12.sp
                                        )
                                    }
                                }

                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(20.dp))
                                        .background(cardSurface)
                                        .padding(14.dp)
                                ) {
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
                                                            .height(38.dp)
                                                            .clip(RoundedCornerShape(10.dp))
                                                            .background(
                                                                if (completed) Color(0xFFFEF3C7)
                                                                else if (day == 19) Color(0xFF3568FF)
                                                                else Color(0xFFF3F4F6)
                                                            )
                                                            .clickable {
                                                                soundManager.play("DailyChallengeCalendarMonthAnimation")
                                                                activeTab = 0
                                                                inGameplayScreen = true
                                                                startNewLevel((day * 17) % 1055 + 1, GameModeModule.DAILY_CHALLENGE, false)
                                                            },
                                                        contentAlignment = Alignment.Center
                                                    ) {
                                                        if (completed) {
                                                            OriginalSpriteImage(
                                                                spriteFileName = "dc_img_dc_calendar_star@3x.png",
                                                                modifier = Modifier.size(22.dp)
                                                            )
                                                        } else {
                                                            Text(
                                                                text = "$day",
                                                                color = if (day == 19) Color.White else Color(0xFF374151),
                                                                fontWeight = FontWeight.ExtraBold,
                                                                fontSize = 12.sp
                                                            )
                                                        }
                                                    }
                                                } else {
                                                    Spacer(modifier = Modifier.weight(1f))
                                                }
                                            }
                                        }
                                    }
                                    Spacer(modifier = Modifier.height(10.dp))
                                    Button(
                                        onClick = {
                                            soundManager.play("DailyChallengeCalendarMonthAnimation")
                                            activeTab = 0
                                            inGameplayScreen = true
                                            startNewLevel(19, GameModeModule.DAILY_CHALLENGE, false)
                                        },
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(50.dp),
                                        shape = RoundedCornerShape(14.dp),
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF3568FF))
                                    ) {
                                        Text("Play Today's Challenge", color = Color.White, fontWeight = FontWeight.ExtraBold)
                                    }
                                }
                            }
                        }

                        // =================================================================
                        // TAB 2: StoreFrontWindow (starter_pack, master_offer, coins_icon_1..6)
                        // =================================================================
                        2 -> {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .verticalScroll(rememberScrollState()),
                                verticalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Card(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clickable {
                                                coins += 1000
                                                hintCount += 3
                                                soundManager.play("win")
                                            },
                                        shape = RoundedCornerShape(18.dp),
                                        colors = CardDefaults.cardColors(containerColor = Color(0xFF3568FF))
                                    ) {
                                        Column(
                                            modifier = Modifier.padding(12.dp),
                                            horizontalAlignment = Alignment.CenterHorizontally
                                        ) {
                                            Text("Starter Pack", color = Color.White, fontWeight = FontWeight.Black, fontSize = 15.sp)
                                            Spacer(modifier = Modifier.height(6.dp))
                                            OriginalSpriteImage(
                                                spriteFileName = "starter_pack_icon_floating.png",
                                                modifier = Modifier.size(64.dp)
                                            )
                                            Spacer(modifier = Modifier.height(6.dp))
                                            Text("+1,000 Coins", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        }
                                    }

                                    Card(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clickable {
                                                coins += 5000
                                                wandCount += 5
                                                soundManager.play("win")
                                            },
                                        shape = RoundedCornerShape(18.dp),
                                        colors = CardDefaults.cardColors(containerColor = Color(0xFFD97706))
                                    ) {
                                        Column(
                                            modifier = Modifier.padding(12.dp),
                                            horizontalAlignment = Alignment.CenterHorizontally
                                        ) {
                                            Text("Master Offer", color = Color.White, fontWeight = FontWeight.Black, fontSize = 15.sp)
                                            Spacer(modifier = Modifier.height(6.dp))
                                            OriginalSpriteImage(
                                                spriteFileName = "master_offer_icon_floating.png",
                                                modifier = Modifier.size(64.dp)
                                            )
                                            Spacer(modifier = Modifier.height(6.dp))
                                            Text("+5,000 Coins", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        }
                                    }
                                }

                                val coinSprites = listOf(
                                    Triple(500, "coins_icon_1.png", "$0.99"),
                                    Triple(1200, "coins_icon_2.png", "$1.99"),
                                    Triple(2500, "coins_icon_3.png", "$3.99"),
                                    Triple(5500, "coins_icon_4.png", "$6.99"),
                                    Triple(12000, "coins_icon_5.png", "$12.99"),
                                    Triple(30000, "coins_icon_6.png", "$24.99")
                                )
                                for (rowItems in coinSprites.chunked(3)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        for ((amount, sprite, price) in rowItems) {
                                            Column(
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clip(RoundedCornerShape(16.dp))
                                                    .background(cardSurface)
                                                    .clickable {
                                                        scope.launch {
                                                            val sku = NextAiStoreBillingClient.CATALOG.firstOrNull()?.skuId ?: "coins_pack"
                                                            NextAiBackendClient.validateStoreReceipt(sku)
                                                            coins += amount
                                                            soundManager.play("win")
                                                        }
                                                    }
                                                    .padding(10.dp),
                                                horizontalAlignment = Alignment.CenterHorizontally,
                                                verticalArrangement = Arrangement.spacedBy(6.dp)
                                            ) {
                                                OriginalSpriteImage(
                                                    spriteFileName = sprite,
                                                    modifier = Modifier.size(48.dp)
                                                )
                                                Text("$amount", color = textPrimary, fontWeight = FontWeight.Black, fontSize = 13.sp)
                                                Box(
                                                    modifier = Modifier
                                                        .fillMaxWidth()
                                                        .clip(RoundedCornerShape(8.dp))
                                                        .background(Color(0xFF3568FF))
                                                        .padding(vertical = 4.dp),
                                                    contentAlignment = Alignment.Center
                                                ) {
                                                    Text(price, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        // =================================================================
                        // TAB 3: MeWindow & AwardsScreenPhone
                        // =================================================================
                        3 -> {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .verticalScroll(rememberScrollState()),
                                verticalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(20.dp))
                                        .background(cardSurface)
                                        .padding(14.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    OriginalSpriteImage(
                                        spriteFileName = "AppIcon.png",
                                        modifier = Modifier
                                            .size(56.dp)
                                            .clip(RoundedCornerShape(14.dp))
                                    )
                                    Column {
                                        Text("Player Profile", color = textPrimary, fontWeight = FontWeight.Black, fontSize = 17.sp)
                                        Text(
                                            "Level $currentLevelNumber • Spatial IQ $spatialIq • Streak x$winStreak",
                                            color = textSecondary,
                                            fontSize = 12.sp
                                        )
                                    }
                                }

                                val awardsList = listOf(
                                    Triple("Gold Crown", "100 Levels Streak", "awards_leaderboard-crown-gold.png"),
                                    Triple("Silver Crown", "50 Levels Streak", "awards_leaderboard-crown-silver.png"),
                                    Triple("Bronze Crown", "25 Levels Streak", "awards_leaderboard-crown-bronze.png"),
                                    Triple("Gold Shield", "Portal Master", "awards_leaderboard-shield-gold.png"),
                                    Triple("Silver Shield", "Key & Lock Solver", "awards_leaderboard-shield-silver.png"),
                                    Triple("Monthly Cup", "Daily Challenge", "dailyChallengeCup1@2x.png")
                                )
                                for (pair in awardsList.chunked(2)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        for ((title, sub, sprite) in pair) {
                                            Column(
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clip(RoundedCornerShape(18.dp))
                                                    .background(cardSurface)
                                                    .padding(14.dp),
                                                horizontalAlignment = Alignment.CenterHorizontally,
                                                verticalArrangement = Arrangement.spacedBy(6.dp)
                                            ) {
                                                OriginalSpriteImage(
                                                    spriteFileName = sprite,
                                                    modifier = Modifier.size(60.dp)
                                                )
                                                Text(title, color = textPrimary, fontWeight = FontWeight.Black, fontSize = 13.sp)
                                                Text(sub, color = textSecondary, fontSize = 11.sp)
                                            }
                                        }
                                    }
                                }

                                // A/B Pack & Procedural Mesh Controls
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(18.dp))
                                        .background(cardSurface)
                                        .padding(14.dp)
                                ) {
                                    Text(
                                        text = "A/B Level Pack & Mesh Lab ($backendStatus)",
                                        color = textPrimary,
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 14.sp
                                    )
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text("Use A/B Pack (954 Levels)", color = textSecondary, fontSize = 12.sp)
                                        Switch(
                                            checked = useAbPack,
                                            onCheckedChange = { checked ->
                                                useAbPack = checked
                                                startNewLevel(1, activeMode, checked)
                                            }
                                        )
                                    }
                                    Slider(
                                        value = thicknessRatio,
                                        onValueChange = { thicknessRatio = it },
                                        valueRange = 0.22f..0.52f
                                    )
                                }
                            }
                        }
                    }
                }

                // =====================================================================
                // ORIGINAL POPUP OVERLAYS (WinScreen / SecondChancePopup / Settings)
                // =====================================================================
                if (activeTab == 0 && inGameplayScreen && board.arrows.isEmpty()) {
                    // Original WinScreen + DoubleCoinsScreen
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color(0xB30C101C))
                            .padding(22.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(24.dp))
                                .background(cardSurface)
                                .padding(20.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                OriginalSpriteImage(
                                    spriteFileName = "img_boost_rays.png",
                                    modifier = Modifier.size(130.dp)
                                )
                                OriginalSpriteImage(
                                    spriteFileName = "Face.png",
                                    modifier = Modifier.size(74.dp)
                                )
                            }
                            Text(
                                text = "Level $currentLevelNumber Completed!",
                                color = textPrimary,
                                fontWeight = FontWeight.Black,
                                fontSize = 21.sp
                            )
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                OriginalSpriteImage(
                                    spriteFileName = "img_boost_coins.png",
                                    modifier = Modifier.size(36.dp)
                                )
                                Text(
                                    text = "+25 Coins",
                                    color = Color(0xFFF59E0B),
                                    fontWeight = FontWeight.Black,
                                    fontSize = 18.sp
                                )
                            }
                            Button(
                                onClick = {
                                    coins += 25
                                    startNewLevel(currentLevelNumber + 1)
                                },
                                modifier = Modifier.fillMaxWidth().height(48.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                            ) {
                                Text("Claim x2 Coins (+50)", color = Color.White, fontWeight = FontWeight.ExtraBold)
                            }
                            Button(
                                onClick = { startNewLevel(currentLevelNumber + 1) },
                                modifier = Modifier.fillMaxWidth().height(48.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF3568FF))
                            ) {
                                Text("Next Level ${currentLevelNumber + 1}", color = Color.White, fontWeight = FontWeight.ExtraBold)
                            }
                        }
                    }
                } else if (activeTab == 0 && inGameplayScreen && hearts == 0) {
                    // Original SecondChancePopup (uipkg_img_out_of_lives_heart@3x.png)
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color(0xB30C101C))
                            .padding(22.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(24.dp))
                                .background(cardSurface)
                                .padding(20.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Text(
                                text = "Out of Lives!",
                                color = Color(0xFFEF4444),
                                fontWeight = FontWeight.Black,
                                fontSize = 21.sp
                            )
                            OriginalSpriteImage(
                                spriteFileName = "uipkg_img_out_of_lives_heart@3x.png",
                                modifier = Modifier.size(104.dp)
                            )
                            Text(
                                text = "Refill your hearts to keep your Win Streak alive and continue playing!",
                                color = textSecondary,
                                fontSize = 13.sp
                            )
                            Button(
                                onClick = {
                                    hearts = maxHearts
                                    soundManager.play("win")
                                },
                                modifier = Modifier.fillMaxWidth().height(48.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF3568FF))
                            ) {
                                Text("Continue • Refill 3 Hearts", color = Color.White, fontWeight = FontWeight.ExtraBold)
                            }
                            Button(
                                onClick = { startNewLevel(currentLevelNumber) },
                                modifier = Modifier.fillMaxWidth().height(46.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE5E7EB))
                            ) {
                                Text("Restart Level", color = Color(0xFF161A24), fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }

                if (showSettingsModal) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color(0xB30C101C))
                            .clickable { showSettingsModal = false }
                            .padding(22.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(24.dp))
                                .background(cardSurface)
                                .padding(20.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("Settings", color = textPrimary, fontWeight = FontWeight.Black, fontSize = 19.sp)
                                OriginalSpriteImage(
                                    spriteFileName = "ic_close.png",
                                    modifier = Modifier
                                        .size(20.dp)
                                        .clickable { showSettingsModal = false }
                                )
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    OriginalSpriteImage(
                                        spriteFileName = "uipkg_icons_settings_icn_settings_sleep@3x.png",
                                        modifier = Modifier.size(22.dp)
                                    )
                                    Text("Dark Theme", color = textPrimary, fontWeight = FontWeight.Bold)
                                }
                                Switch(
                                    checked = originalDarkTheme,
                                    onCheckedChange = { originalDarkTheme = it }
                                )
                            }
                            Button(
                                onClick = { showSettingsModal = false },
                                modifier = Modifier.fillMaxWidth(),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF3568FF))
                            ) {
                                Text("Done", color = Color.White, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun OriginalBoosterButton(
    modifier: Modifier = Modifier,
    spriteName: String,
    badgeText: String,
    isActive: Boolean,
    cardSurface: Color,
    onClick: () -> Unit
) {
    Box(
        modifier = modifier
            .height(62.dp)
            .clip(RoundedCornerShape(16.dp))
            .background(cardSurface)
            .border(
                width = if (isActive) 2.dp else 1.dp,
                color = if (isActive) Color(0xFF3568FF) else Color(0x1A000000),
                shape = RoundedCornerShape(16.dp)
            )
            .clickable { onClick() }
            .padding(6.dp),
        contentAlignment = Alignment.Center
    ) {
        OriginalSpriteImage(
            spriteFileName = spriteName,
            modifier = Modifier.size(38.dp)
        )
        Box(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .clip(CircleShape)
                .background(Color(0xFF3568FF))
                .padding(horizontal = 6.dp, vertical = 2.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = badgeText,
                color = Color.White,
                fontSize = 10.sp,
                fontWeight = FontWeight.ExtraBold
            )
        }
    }
}
