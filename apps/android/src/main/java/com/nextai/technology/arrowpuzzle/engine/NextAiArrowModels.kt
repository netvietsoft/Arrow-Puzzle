package com.nextai.technology.arrowpuzzle.engine

data class GridPoint(
    val col: Int,
    val row: Int
)

enum class DifficultyTier(val code: Int, val label: String) {
    EASY(1, "Easy"),
    MEDIUM(2, "Medium"),
    HARD(3, "Hard"),
    EXPERT(4, "Expert");

    companion object {
        fun fromCode(code: Int): DifficultyTier = when (code) {
            1 -> EASY
            2 -> MEDIUM
            3 -> HARD
            else -> EXPERT
        }
    }
}

enum class GameModeModule(val id: String, val title: String, val subtitle: String) {
    CAMPAIGN("campaign", "Core Campaign (1,055)", "Classic multi-segment curved arrow boards"),
    PORTALS("portals", "Quantum Portals Maze", "Arrows teleport from Portal IN to Portal OUT"),
    STOP_POINTS("stop_points", "StopPoints Relay", "Two-phase checkpoint anchors on arrow heads"),
    BINDED_ARROWS("binded_arrows", "Binded Twin Sync", "Linked arrow pairs move simultaneously"),
    TWO_SIDED("two_sided", "Two-Sided Split", "Dual arrowheads split along opposite vectors"),
    DAILY_CHALLENGE("daily_challenge", "Daily Challenge", "31 monthly calendar boards & Trophy Cups"),
    TOURNAMENTS("tournaments", "Star Rush League", "Competitive Sapphire Division bracket"),
    DICE_EXPEDITION("dice_expedition", "Crystal Dice Map", "35-tile Dice Board LiveOps metagame"),
    POSTCARD_STUDIO("postcard_studio", "Postcard Studio", "Collect Key Arrow stickers for 4 albums"),
    AWARDS_HALL("awards_hall", "Trophy & IQ Hall", "8 milestone trophies & Spatial IQ rating"),
    AB_LAB("ab_lab", "954 A/B Levels Lab", "Play ab_levels2_data_new.dat & tune Mesh shaders")
}

data class PortalPair(
    val pairId: Int,
    val entry: GridPoint,
    val exit: GridPoint
)

data class ArrowSegmentEntity(
    val id: Int,
    val points: List<GridPoint>,
    val colorHex: Long,
    val extraFlag: Int = 0,
    val isTwoSided: Boolean = false,
    val hasStopPoint: Boolean = false,
    val stopPointCleared: Boolean = false,
    val bindedPartnerId: Int? = null,
    val isKeyArrow: Boolean = false
)

data class SolvedGridDot(
    val point: GridPoint,
    val colorHex: Long,
    val createdAtMs: Long
)

data class ArrowBoardLevel(
    val levelNumber: Int,
    val width: Int,
    val height: Int,
    val difficulty: DifficultyTier,
    val initialArrowCount: Int,
    val arrows: List<ArrowSegmentEntity>,
    val portals: List<PortalPair> = emptyList(),
    val mode: GameModeModule = GameModeModule.CAMPAIGN,
    val isAbPack: Boolean = false
)

data class AbMeshExperimentConfig(
    val useAbLevelPack: Boolean = false,
    val thicknessRatio: Float = 0.36f,
    val cornerRadiusRatio: Float = 0.34f,
    val chevronTipStyle: Boolean = true,
    val paletteName: String = "palette_nextai_vibrant",
    val autoCascadeEnabled: Boolean = true,
    val showGridLines: Boolean = true
)

data class IapCatalogItem(
    val skuId: String,
    val title: String,
    val priceUsd: Double,
    val grantCoins: Int,
    val grantHint: Int,
    val grantEraser: Int,
    val grantWand: Int,
    val removeAds: Boolean
)
