package com.nextai.technology.arrowpuzzle.ui

import android.graphics.BitmapFactory
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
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
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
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
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.colorResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.technology.arrowpuzzle.R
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
    contentScale: ContentScale = ContentScale.Fit,
    colorFilter: ColorFilter? = null
) {
    val bitmap = rememberOriginalSprite(spriteFileName)
    if (bitmap != null) {
        Image(
            bitmap = bitmap,
            contentDescription = contentDescription ?: spriteFileName,
            modifier = modifier,
            contentScale = contentScale,
            colorFilter = colorFilter
        )
    }
}

@Composable
fun Unity3dSpriteButton(
    label: String,
    subLabel: String? = null,
    variant: String = "blue",
    height: Dp = 56.dp,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    val bodySprite = when (variant) {
        "green" -> "img_dialog_primary_button_body_full.png"
        "green-store" -> "img_dialog_primary_button_body_full_storefront.png"
        "white" -> "img_dialog_secondary_button_body_full.png"
        else -> "btn_primary_full.png"
    }
    val shadowSprite = if (variant.startsWith("green")) "btn_primary_shadow_soft.png" else "uipkg_btn_shadow_50_pt@3x.png"
    val textColor = if (variant == "white") colorResource(R.color.MainColor) else Color.White

    Box(
        modifier = modifier
            .height(height)
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        OriginalSpriteImage(
            spriteFileName = shadowSprite,
            modifier = Modifier.fillMaxSize().offset(y = 3.dp),
            contentScale = ContentScale.FillBounds
        )
        OriginalSpriteImage(
            spriteFileName = bodySprite,
            modifier = Modifier.fillMaxSize(),
            contentScale = ContentScale.FillBounds
        )
        Column(
            modifier = Modifier.padding(bottom = 3.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = label,
                color = textColor,
                fontWeight = FontWeight.Black,
                fontSize = 15.sp
            )
            if (subLabel != null) {
                Text(
                    text = subLabel,
                    color = textColor.copy(alpha = 0.88f),
                    fontWeight = FontWeight.Bold,
                    fontSize = 10.5.sp
                )
            }
        }
    }
}

@Composable
fun OriginalCompositeEmojiView(
    emojiId: Int,
    pulseScale: Float,
    floatY: Float,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(48.dp)
            .scale(pulseScale)
            .offset(y = (floatY * 0.4f).dp)
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        when (emojiId % 8) {
            1 -> {
                // Emoji1: Surprised
                OriginalSpriteImage("Face.png", Modifier.size(44.dp))
                OriginalSpriteImage("imgEM5Eye_Left.png", Modifier.size(10.dp).offset(x = (-8).dp, y = (-3).dp))
                OriginalSpriteImage("imgEM5Eye_Right.png", Modifier.size(10.dp).offset(x = 8.dp, y = (-3).dp))
                OriginalSpriteImage("imgEM5Eyebrow_Left.png", Modifier.size(13.dp).offset(x = (-9).dp, y = (-12).dp))
                OriginalSpriteImage("imgEM5Eyebrow_Right.png", Modifier.size(13.dp).offset(x = 9.dp, y = (-12).dp))
                OriginalSpriteImage("imgEM5Mouth.png", Modifier.size(16.dp).offset(y = 10.dp))
            }
            2 -> {
                // Emoji2: Party Cone & Horn
                OriginalSpriteImage("Face.png", Modifier.size(44.dp))
                OriginalSpriteImage("imgEM4Face_Element.png", Modifier.size(34.dp))
                OriginalSpriteImage("imgEM4Cone.png", Modifier.size(22.dp).offset(x = (-12).dp, y = (-18).dp))
                OriginalSpriteImage("imgEM4Horn.png", Modifier.size(15.dp).offset(x = 12.dp, y = 8.dp))
            }
            3 -> {
                // Emoji3: Cool Sunglasses & Thumbs Up
                OriginalSpriteImage("Face.png", Modifier.size(44.dp))
                OriginalSpriteImage("imgEM1Mouth@3x.png", Modifier.size(18.dp).offset(y = 9.dp))
                OriginalSpriteImage("imgEM1Glasses@3x.png", Modifier.size(44.dp).offset(y = (-2).dp))
                OriginalSpriteImage("imgEM1Hand_1.png", Modifier.size(22.dp).offset(x = (-18).dp, y = 10.dp))
            }
            4 -> {
                // Emoji5: Fedora Hat & OK Hand
                OriginalSpriteImage("Face.png", Modifier.size(44.dp))
                OriginalSpriteImage("imgEM3Eye_Left.png", Modifier.size(12.dp).offset(x = (-8).dp, y = (-1).dp))
                OriginalSpriteImage("imgEM3Eye_Right.png", Modifier.size(12.dp).offset(x = 8.dp, y = (-1).dp))
                OriginalSpriteImage("imgEM3Mouth.png", Modifier.size(18.dp).offset(y = 10.dp))
                OriginalSpriteImage("imgEM3Hat.png", Modifier.size(48.dp).offset(y = (-14).dp))
                OriginalSpriteImage("imgEM3Hand_Left.png", Modifier.size(20.dp).offset(x = (-18).dp, y = 8.dp))
            }
            5 -> {
                // Emoji7: Star Eyes
                OriginalSpriteImage("Face.png", Modifier.size(44.dp))
                OriginalSpriteImage("imgEM7Mouth.png", Modifier.size(26.dp).offset(y = 9.dp))
                OriginalSpriteImage("imgEM7StarLeft.png", Modifier.size(22.dp).offset(x = (-10).dp, y = (-6).dp))
                OriginalSpriteImage("imgEM7StarRight.png", Modifier.size(22.dp).offset(x = 10.dp, y = (-6).dp))
            }
            6 -> {
                // Emoji14: Laughing Tears
                OriginalSpriteImage("Face.png", Modifier.size(44.dp))
                OriginalSpriteImage("imgEM7Mouth.png", Modifier.size(26.dp).offset(y = 8.dp))
                OriginalSpriteImage("imgEM14TearLeft.png", Modifier.size(12.dp).offset(x = (-16).dp, y = 2.dp))
                OriginalSpriteImage("imgEM14TearRight.png", Modifier.size(12.dp).offset(x = 16.dp, y = 2.dp))
            }
            7 -> {
                // Emoji15: Mind-Blown Exploding Smoke Head
                OriginalSpriteImage("imgEM15BodyBottom.png", Modifier.size(42.dp).offset(y = 6.dp))
                OriginalSpriteImage("imgEM15SmokeBottom.png", Modifier.size(38.dp).offset(y = (-6).dp))
                OriginalSpriteImage("imgEM15SmokeTop.png", Modifier.size(40.dp).offset(y = (-15).dp))
                OriginalSpriteImage("imgEM15Mouth.png", Modifier.size(15.dp).offset(y = 11.dp))
            }
            else -> {
                // Emoji16: Clapping Sparkle Hands
                OriginalSpriteImage("Hand.png", Modifier.size(32.dp).offset(x = (-5).dp, y = 2.dp))
                OriginalSpriteImage("Hand.png", Modifier.size(32.dp).offset(x = 5.dp, y = (-2).dp))
                OriginalSpriteImage("imgEM16Particl.png", Modifier.size(12.dp).offset(x = 0.dp, y = (-16).dp))
            }
        }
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

    // Continuous Original Unity DOTween / Animator Infinite Transitions
    val infiniteTransition = rememberInfiniteTransition(label = "orig_unity_anims")
    val floatOffset by infiniteTransition.animateFloat(
        initialValue = -5f,
        targetValue = 5f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1800, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "floatOffset"
    )
    val raysRotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 8000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "raysRotation"
    )
    val heartPulseScale by infiniteTransition.animateFloat(
        initialValue = 0.96f,
        targetValue = 1.09f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "heartPulseScale"
    )
    val emojiPulseScale by infiniteTransition.animateFloat(
        initialValue = 0.97f,
        targetValue = 1.05f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "emojiPulseScale"
    )

    // UI Presentation Mode: Defaults to 1:1 Original Game UI (Giao Diện Gốc Ghép Chuẩn 1:1)
    var useOriginal1to1Ui by remember { mutableStateOf(true) }
    var originalDarkTheme by remember { mutableStateOf(false) }
    var inGameplayScreen by remember { mutableStateOf(false) }
    var showSettingsModal by remember { mutableStateOf(false) }

    var activeTab by remember { mutableIntStateOf(0) }
    var activeMode by remember { mutableStateOf(GameModeModule.CAMPAIGN) }
    var currentLevelNumber by remember { mutableIntStateOf(1) }
    var activeEmojiId by remember { mutableIntStateOf(3) }

    // Triggered VFX States (Spine Coin Fly-To-Wallet & Confetti Burst)
    var coinFlyActive by remember { mutableStateOf(false) }
    val coinFlyProgress by animateFloatAsState(
        targetValue = if (coinFlyActive) 1f else 0f,
        animationSpec = tween(durationMillis = 650, easing = FastOutSlowInEasing),
        label = "coinFlyProgress"
    )
    var walletBounceActive by remember { mutableStateOf(false) }
    val walletScale by animateFloatAsState(
        targetValue = if (walletBounceActive) 1.22f else 1f,
        animationSpec = tween(durationMillis = 220, easing = FastOutSlowInEasing),
        label = "walletScale"
    )

    // Economy & Progression State
    var coins by remember { mutableIntStateOf(1250) }
    var hearts by remember { mutableIntStateOf(3) }
    val maxHearts = 3
    var spatialIq by remember { mutableIntStateOf(118) }
    var winStreak by remember { mutableIntStateOf(4) }
    var tournamentStars by remember { mutableIntStateOf(1280) }
    var diceTokens by remember { mutableIntStateOf(35) }
    var postcardStickers by remember { mutableIntStateOf(14) }
    var noAdsEntitled by remember { mutableStateOf(false) }

    fun triggerSpineCoinFlyVfx(grantAmount: Int = 25) {
        scope.launch {
            coinFlyActive = true
            soundManager.play("win")
            delay(450)
            coins += grantAmount
            walletBounceActive = true
            delay(220)
            walletBounceActive = false
            coinFlyActive = false
        }
    }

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
        activeEmojiId = listOf(3, 4, 5, 7, 8).random()
        if (arrow.isKeyArrow) {
            postcardStickers = (postcardStickers + 1).coerceAtMost(24)
        }

        if (remaining.isEmpty()) {
            val reward = 25 + board.difficulty.code * 10
            triggerSpineCoinFlyVfx(reward)
            tournamentStars += 15 + winStreak * 5
            winStreak += 1
            spatialIq = (spatialIq + 2).coerceAtMost(220)
            activeEmojiId = 5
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
            activeEmojiId = if (hearts == 1) 6 else 1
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

    val xmlMainBg = colorResource(R.color.MainBackgroundColor)
    val xmlMainAccent = colorResource(R.color.MainColor)
    val xmlHeadline = colorResource(R.color.HeadlineColor)
    val xmlSubtitle = colorResource(R.color.SubtitleColor)
    val xmlCardSurface = colorResource(R.color.SurfaceCardColor)

    val bgPrimary = if (!useOriginal1to1Ui) {
        Color(0xFF0B0F19)
    } else if (originalDarkTheme) {
        Color(0xFF10142A)
    } else {
        xmlMainBg
    }
    val cardSurface = if (!useOriginal1to1Ui || originalDarkTheme) Color(0xFF1B2140) else xmlCardSurface
    val textPrimary = if (!useOriginal1to1Ui || originalDarkTheme) Color.White else xmlHeadline
    val textSecondary = if (!useOriginal1to1Ui || originalDarkTheme) Color(0xFF8E97B4) else xmlSubtitle

    MaterialTheme {
        Scaffold(
            containerColor = bgPrimary,
            topBar = {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFF0F172A))
                        .statusBarsPadding()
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
                            text = if (useOriginal1to1Ui) "Giao Diện Gốc 1:1 (Animated)" else "Giao Diện Mới NextAI",
                            color = Color.White,
                            fontSize = 11.5.sp,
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
                                            modifier = Modifier
                                                .size(22.dp)
                                                .scale(if (activeTab == idx) 1.12f else 1f)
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
                                        spriteFileName = "uipkg_icn_back.png",
                                        modifier = Modifier.size(22.dp),
                                        colorFilter = ColorFilter.tint(xmlMainAccent)
                                    )
                                }
                            }
                            // CoinsWallet_Light with Real 9-Slice img_wallet_shadow.png + img_wallet_full.png
                            Box(
                                modifier = Modifier
                                    .scale(walletScale)
                                    .width(115.dp)
                                    .height(32.dp)
                                    .clickable {
                                        triggerSpineCoinFlyVfx(25)
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                OriginalSpriteImage(
                                    spriteFileName = "img_wallet_shadow.png",
                                    modifier = Modifier.fillMaxSize().offset(y = 2.dp),
                                    contentScale = ContentScale.FillBounds
                                )
                                OriginalSpriteImage(
                                    spriteFileName = "img_wallet_full.png",
                                    modifier = Modifier.fillMaxSize(),
                                    contentScale = ContentScale.FillBounds
                                )
                                Row(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(horizontal = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    OriginalSpriteImage(
                                        spriteFileName = "uipkg_icons_colored_colored_coin@3x.png",
                                        modifier = Modifier.size(22.dp)
                                    )
                                    Text(
                                        text = "$coins",
                                        color = Color(0xFF0A2049),
                                        fontWeight = FontWeight.Black,
                                        fontSize = 13.sp
                                    )
                                    OriginalSpriteImage(
                                        spriteFileName = "img_wallet_add_coins.png",
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                            }
                        }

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
                                    modifier = Modifier.size(22.dp),
                                    colorFilter = ColorFilter.tint(xmlMainAccent)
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
                                // 1:1 ORIGINAL MainMenu_InApp (with MainMenuViewAnimator)
                                // ---------------------------------------------------------
                                Column(
                                    modifier = Modifier.fillMaxSize(),
                                    verticalArrangement = Arrangement.SpaceBetween,
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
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
                                                    modifier = Modifier
                                                        .size(52.dp)
                                                        .offset(y = (floatOffset * 0.6f).dp)
                                                )
                                            }
                                        }
                                    }

                                    // LogoArea with Floating Background Arrows & Levitating AppIcon
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .weight(1f),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        OriginalSpriteImage(
                                            spriteFileName = "bg_arrows_body.png",
                                            modifier = Modifier
                                                .size(250.dp)
                                                .offset(y = (-floatOffset).dp)
                                        )
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.spacedBy(10.dp)
                                        ) {
                                            OriginalSpriteImage(
                                                spriteFileName = "AppIcon.png",
                                                modifier = Modifier
                                                    .size(104.dp)
                                                    .offset(y = floatOffset.dp)
                                                    .clip(RoundedCornerShape(24.dp))
                                            )
                                            Text(
                                                text = "Arrow Puzzlee",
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
                                                    modifier = Modifier
                                                        .size(18.dp)
                                                        .scale(heartPulseScale)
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

                                    // ButtonsArea (3D Beveled Unity Sprites: btn_primary_full.png + img_dialog_secondary_button_body_full.png)
                                    Column(
                                        modifier = Modifier
                                            .width(265.dp)
                                            .padding(bottom = 14.dp),
                                        verticalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        Unity3dSpriteButton(
                                            label = "Level $currentLevelNumber",
                                            subLabel = "Tap to Play",
                                            variant = "blue",
                                            height = 60.dp,
                                            modifier = Modifier.fillMaxWidth(),
                                            onClick = {
                                                soundManager.play("button_click")
                                                inGameplayScreen = true
                                            }
                                        )

                                        Unity3dSpriteButton(
                                            label = "New Game",
                                            variant = "white",
                                            height = 50.dp,
                                            modifier = Modifier.fillMaxWidth(),
                                            onClick = {
                                                soundManager.play("button_click")
                                                startNewLevel(currentLevelNumber)
                                                inGameplayScreen = true
                                            }
                                        )
                                    }
                                }
                            } else {
                                // ---------------------------------------------------------
                                // 1:1 ORIGINAL GameWindow_Standard (with Full Animations)
                                // ---------------------------------------------------------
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

                                    // Center: 3 Animated 3D Hearts
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        for (h in 1..maxHearts) {
                                            OriginalSpriteImage(
                                                spriteFileName = if (h <= hearts) "Icn_Heart_Active_Full.png" else "Icn_Heart_Inactive_Body.png",
                                                modifier = Modifier
                                                    .size(22.dp)
                                                    .scale(if (h <= hearts) heartPulseScale else 1f)
                                            )
                                        }
                                    }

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

                                // EmojiView (16 Original Composite Animated Emojis)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 2.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    OriginalCompositeEmojiView(
                                        emojiId = activeEmojiId,
                                        pulseScale = emojiPulseScale,
                                        floatY = floatOffset,
                                        onClick = {
                                            soundManager.play("emoji")
                                            activeEmojiId = (activeEmojiId % 8) + 1
                                        }
                                    )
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

                                // GameBoard Card with Red Mistake Flash & Spine Tutorial Finger
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .weight(1f)
                                        .clip(RoundedCornerShape(22.dp))
                                        .background(cardSurface)
                                        .border(
                                            width = if (shakeArrowId != null) 4.dp else 0.dp,
                                            color = if (shakeArrowId != null) Color(0xFFEF4444) else Color.Transparent,
                                            shape = RoundedCornerShape(22.dp)
                                        )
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

                                    // Spine Tutorial Finger + Ripple Wave when Hint is active
                                    if (hintArrowId != null) {
                                        Box(
                                            modifier = Modifier
                                                .align(Alignment.BottomEnd)
                                                .padding(18.dp),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            OriginalSpriteImage(
                                                spriteFileName = "spine_round_wave.png",
                                                modifier = Modifier
                                                    .size(56.dp)
                                                    .scale(heartPulseScale * 1.15f)
                                            )
                                            OriginalSpriteImage(
                                                spriteFileName = "spine_cursor_finger.png",
                                                modifier = Modifier
                                                    .size(44.dp)
                                                    .offset(x = floatOffset.dp, y = floatOffset.dp)
                                            )
                                        }
                                    }
                                }

                                Spacer(modifier = Modifier.height(8.dp))

                                // BoostersContent (4 Real 3D Sticker Boosters)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(70.dp),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    OriginalBoosterButton(
                                        modifier = Modifier.weight(1f),
                                        spriteName = "img_booster_hint_light_theme.png",
                                        badgeText = "$hintCount",
                                        isActive = hintArrowId != null,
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
                        // TAB 1: DailyChallengeCalendarWindow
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
                                    Box(contentAlignment = Alignment.Center) {
                                        OriginalSpriteImage(
                                            spriteFileName = "dc_win_ray.png",
                                            modifier = Modifier
                                                .size(78.dp)
                                                .rotate(raysRotation)
                                        )
                                        OriginalSpriteImage(
                                            spriteFileName = "dailyChallengeCup1@2x.png",
                                            modifier = Modifier
                                                .size(64.dp)
                                                .offset(y = (floatOffset * 0.5f).dp)
                                        )
                                    }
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
                        // TAB 2: StoreFrontWindow (with Spine Coin Fly-To-Wallet)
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
                                                hintCount += 3
                                                triggerSpineCoinFlyVfx(1000)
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
                                                modifier = Modifier
                                                    .size(64.dp)
                                                    .offset(y = (floatOffset * 0.6f).dp)
                                            )
                                            Spacer(modifier = Modifier.height(6.dp))
                                            Text("+1,000 Coins", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        }
                                    }

                                    Card(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clickable {
                                                wandCount += 5
                                                triggerSpineCoinFlyVfx(5000)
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
                                                modifier = Modifier
                                                    .size(64.dp)
                                                    .offset(y = (-floatOffset * 0.6f).dp)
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
                                                            triggerSpineCoinFlyVfx(amount)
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
                                                    modifier = Modifier
                                                        .size(60.dp)
                                                        .offset(y = (floatOffset * 0.5f).dp)
                                                )
                                                Text(title, color = textPrimary, fontWeight = FontWeight.Black, fontSize = 13.sp)
                                                Text(sub, color = textSecondary, fontSize = 11.sp)
                                            }
                                        }
                                    }
                                }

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
                // SPINE 3D SPINNING COINS FLY-TO-WALLET OVERLAY (CurrencyItemFlyToCounterAnimation)
                // =====================================================================
                if (coinFlyActive) {
                    val coinSprites = listOf(
                        "spine_coin_01.png",
                        "spine_coin_02.png",
                        "spine_coin_03.png",
                        "spine_coin_08.png",
                        "spine_coin_09.png"
                    )
                    for (i in 0 until 8) {
                        val spreadX = ((i % 4) - 1.5f) * 38f
                        val spreadY = ((i / 4) - 0.5f) * 38f
                        val curX = (160f + spreadX) * (1f - coinFlyProgress) + 46f * coinFlyProgress
                        val curY = (360f + spreadY) * (1f - coinFlyProgress) + 18f * coinFlyProgress
                        OriginalSpriteImage(
                            spriteFileName = coinSprites[i % coinSprites.size],
                            modifier = Modifier
                                .offset(x = curX.dp, y = curY.dp)
                                .size(28.dp)
                                .rotate(coinFlyProgress * 360f)
                        )
                    }
                }

                // =====================================================================
                // ORIGINAL POPUP OVERLAYS (WinScreen / SecondChancePopup / Settings)
                // =====================================================================
                if (activeTab == 0 && inGameplayScreen && board.arrows.isEmpty()) {
                    // Original WinScreen + DoubleCoinsScreen with Rotating Rays & Star-Eyes Emoji7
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
                                    modifier = Modifier
                                        .size(140.dp)
                                        .rotate(raysRotation)
                                )
                                OriginalSpriteImage(
                                    spriteFileName = "Face.png",
                                    modifier = Modifier.size(74.dp)
                                )
                                OriginalSpriteImage(
                                    spriteFileName = "imgEM7StarLeft.png",
                                    modifier = Modifier
                                        .size(26.dp)
                                        .offset(x = (-14).dp, y = (-8).dp)
                                        .scale(heartPulseScale)
                                )
                                OriginalSpriteImage(
                                    spriteFileName = "imgEM7StarRight.png",
                                    modifier = Modifier
                                        .size(26.dp)
                                        .offset(x = 14.dp, y = (-8).dp)
                                        .scale(heartPulseScale)
                                )
                                OriginalSpriteImage(
                                    spriteFileName = "imgEM7Mouth.png",
                                    modifier = Modifier
                                        .size(30.dp)
                                        .offset(y = 14.dp)
                                )
                            }
                            Text(
                                text = "Level $currentLevelNumber Completed!",
                                color = textPrimary,
                                fontWeight = FontWeight.Black,
                                fontSize = 21.sp
                            )
                            OriginalSpriteImage(
                                spriteFileName = "img_boost_coins.png",
                                modifier = Modifier
                                    .width(136.dp)
                                    .height(96.dp)
                                    .scale(heartPulseScale)
                            )
                            Unity3dSpriteButton(
                                label = "Claim x2 Coins (+50)",
                                variant = "green-store",
                                height = 52.dp,
                                modifier = Modifier.fillMaxWidth(),
                                onClick = {
                                    triggerSpineCoinFlyVfx(25)
                                    startNewLevel(currentLevelNumber + 1)
                                }
                            )
                            Unity3dSpriteButton(
                                label = "Next Level ${currentLevelNumber + 1}",
                                variant = "white",
                                height = 50.dp,
                                modifier = Modifier.fillMaxWidth(),
                                onClick = { startNewLevel(currentLevelNumber + 1) }
                            )
                        }
                    }
                } else if (activeTab == 0 && inGameplayScreen && hearts == 0) {
                    // Original SecondChancePopup (img_get_booster_body_full.png + img_second_chance_heart.png + img_get_more_lives.png)
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color(0xB30C101C))
                            .padding(22.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(390.dp)
                                .clip(RoundedCornerShape(28.dp)),
                            contentAlignment = Alignment.Center
                        ) {
                            OriginalSpriteImage(
                                spriteFileName = "img_get_booster_body_full.png",
                                modifier = Modifier.fillMaxSize(),
                                contentScale = ContentScale.FillBounds
                            )
                            OriginalSpriteImage(
                                spriteFileName = "img_get_booster_ray.png",
                                modifier = Modifier
                                    .size(220.dp)
                                    .rotate(raysRotation)
                            )
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(20.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = "Out of Lives!",
                                    color = Color.White,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 22.sp
                                )
                                Box(contentAlignment = Alignment.Center) {
                                    OriginalSpriteImage(
                                        spriteFileName = "img_second_chance_heart.png",
                                        modifier = Modifier
                                            .size(126.dp)
                                            .scale(heartPulseScale)
                                    )
                                    OriginalSpriteImage(
                                        spriteFileName = "img_get_more_lives.png",
                                        modifier = Modifier
                                            .size(54.dp)
                                            .offset(x = 36.dp, y = (-26).dp)
                                    )
                                }
                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Unity3dSpriteButton(
                                        label = "Refill +3 Hearts • 150",
                                        variant = "green",
                                        height = 52.dp,
                                        modifier = Modifier.fillMaxWidth(),
                                        onClick = {
                                            hearts = maxHearts
                                            soundManager.play("win")
                                        }
                                    )
                                    Unity3dSpriteButton(
                                        label = "Restart Level",
                                        variant = "white",
                                        height = 48.dp,
                                        modifier = Modifier.fillMaxWidth(),
                                        onClick = { startNewLevel(currentLevelNumber) }
                                    )
                                }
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
            .height(66.dp)
            .scale(if (isActive) 1.07f else 1f)
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        OriginalSpriteImage(
            spriteFileName = "Btn_Booster_Shadow.png",
            modifier = Modifier.size(66.dp).offset(y = 3.dp)
        )
        OriginalSpriteImage(
            spriteFileName = "btn_booster_full_light_theme.png",
            modifier = Modifier.size(64.dp)
        )
        OriginalSpriteImage(
            spriteFileName = spriteName,
            modifier = Modifier.size(34.dp).offset(y = (-2).dp)
        )
        Box(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .size(26.dp),
            contentAlignment = Alignment.Center
        ) {
            OriginalSpriteImage(
                spriteFileName = "img_add_boosters_badge_body_full.png",
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.FillBounds
            )
            Text(
                text = badgeText,
                color = Color.White,
                fontSize = 10.sp,
                fontWeight = FontWeight.Black
            )
        }
    }
}
