package com.nextai.technology.arrowpuzzle

import com.nextai.technology.arrowpuzzle.engine.ArrowBoardLevel
import com.nextai.technology.arrowpuzzle.engine.ArrowSegmentEntity
import com.nextai.technology.arrowpuzzle.engine.DifficultyTier
import com.nextai.technology.arrowpuzzle.engine.GameModeModule
import com.nextai.technology.arrowpuzzle.engine.GridPoint
import com.nextai.technology.arrowpuzzle.engine.NextAiBinaryPackParser
import com.nextai.technology.arrowpuzzle.services.NextAiAdMobTestManager
import com.nextai.technology.arrowpuzzle.services.NextAiBackendClient
import com.nextai.technology.arrowpuzzle.services.NextAiStoreBillingClient
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class NextAiArrowEngineTest {

    private fun resolveAssetFile(filename: String): File {
        val candidates = listOf(
            File("src/main/assets/$filename"),
            File("apps/android/src/main/assets/$filename"),
            File("CONVERT/apps/android/src/main/assets/$filename")
        )
        return candidates.firstOrNull { it.exists() }
            ?: throw IllegalStateException("Asset file not found: $filename")
    }

    @Test
    fun testMainContainer1055LevelsExtractionAndPassability() {
        val file = resolveAssetFile("arrowsdata.dat")
        val bytes = file.readBytes()
        val count = NextAiBinaryPackParser.readLevelCount(bytes)
        assertEquals(1055, count)

        for (lvNum in listOf(1, 25, 100, 500, 1055)) {
            val board = NextAiBinaryPackParser.parseSingleLevelFromContainer(bytes, lvNum)
            assertEquals(lvNum, board.levelNumber)
            assertTrue(board.width >= 4 && board.height >= 4)
            assertTrue(board.arrows.isNotEmpty())
            assertTrue(
                "Campaign Level $lvNum must be 100% passable",
                NextAiBinaryPackParser.isBoardPassable(board)
            )
        }
    }

    @Test
    fun testAbContainer954LevelsExtractionAndPassability() {
        val file = resolveAssetFile("ab_levels2_data_new.dat")
        val bytes = file.readBytes()
        val count = NextAiBinaryPackParser.readLevelCount(bytes)
        assertEquals(954, count)

        for (lvNum in listOf(1, 50, 450, 954)) {
            val board = NextAiBinaryPackParser.parseSingleLevelFromContainer(
                containerBytes = bytes,
                levelNumber = lvNum,
                isAbPack = true
            )
            assertEquals(lvNum, board.levelNumber)
            assertTrue(board.isAbPack)
            assertTrue(
                "A/B Level $lvNum must be 100% passable",
                NextAiBinaryPackParser.isBoardPassable(board)
            )
        }
    }

    @Test
    fun testMultiSegmentRaycastBlockerDetection() {
        val arrowA = ArrowSegmentEntity(
            id = 0,
            points = listOf(GridPoint(1, 2), GridPoint(3, 2)), // Exits East (+1, 0)
            colorHex = 0xFF0284C7L
        )
        val arrowB = ArrowSegmentEntity(
            id = 1,
            points = listOf(GridPoint(5, 1), GridPoint(5, 3)), // Occupies (5,1), (5,2), (5,3)
            colorHex = 0xFF10B981L
        )
        val board = ArrowBoardLevel(
            levelNumber = 1,
            width = 6,
            height = 6,
            difficulty = DifficultyTier.EASY,
            initialArrowCount = 2,
            arrows = listOf(arrowA, arrowB)
        )

        val blockerForA = NextAiBinaryPackParser.tryGetFirstBlocker(board, arrowA)
        assertNotNull(blockerForA)
        assertEquals(1, blockerForA?.first?.id)
        assertEquals(GridPoint(5, 2), blockerForA?.second)

        val blockerForB = NextAiBinaryPackParser.tryGetFirstBlocker(board, arrowB)
        assertNull(blockerForB)
    }

    @Test
    fun testSpecialGameModeDecorators() {
        val file = resolveAssetFile("arrowsdata.dat")
        val bytes = file.readBytes()

        val portalBoard = NextAiBinaryPackParser.parseSingleLevelFromContainer(
            containerBytes = bytes,
            levelNumber = 10,
            mode = GameModeModule.PORTALS
        )
        assertTrue(portalBoard.portals.isNotEmpty())

        val stopPointBoard = NextAiBinaryPackParser.parseSingleLevelFromContainer(
            containerBytes = bytes,
            levelNumber = 10,
            mode = GameModeModule.STOP_POINTS
        )
        assertTrue(stopPointBoard.arrows.first().hasStopPoint)

        val bindedBoard = NextAiBinaryPackParser.parseSingleLevelFromContainer(
            containerBytes = bytes,
            levelNumber = 10,
            mode = GameModeModule.BINDED_ARROWS
        )
        assertEquals(bindedBoard.arrows[1].id, bindedBoard.arrows[0].bindedPartnerId)

        val twoSidedBoard = NextAiBinaryPackParser.parseSingleLevelFromContainer(
            containerBytes = bytes,
            levelNumber = 10,
            mode = GameModeModule.TWO_SIDED
        )
        assertTrue(twoSidedBoard.arrows.first().isTwoSided)
    }

    @Test
    fun testGoogleAdMobTestIdsAndSanitizedSkus() {
        assertEquals("ca-app-pub-3940256099942544~3347511713", NextAiAdMobTestManager.APP_ID)
        assertEquals("ca-app-pub-3940256099942544/6300978111", NextAiAdMobTestManager.BANNER_ID)
        assertEquals("ca-app-pub-3940256099942544/1033173712", NextAiAdMobTestManager.INTERSTITIAL_ID)
        assertEquals("ca-app-pub-3940256099942544/2247696110", NextAiAdMobTestManager.NATIVE_ID)
        assertEquals("ca-app-pub-3940256099942544/5224354917", NextAiAdMobTestManager.REWARDED_ID)

        assertEquals(16, NextAiStoreBillingClient.CATALOG.size)
        for (item in NextAiStoreBillingClient.CATALOG) {
            assertTrue(item.skuId.startsWith("com.nextai.technology.arrowpuzzle."))
            assertFalse(item.skuId.contains("legacy", ignoreCase = true))
        }

        val sig = NextAiBackendClient.computeHmacSignature("{\"test\":1}")
        assertEquals(64, sig.length)
    }

    @Test
    fun testGooglePlayStoreComplianceRequirements() {
        // 1. Play Billing v9.1.0 verification
        assertEquals("9.1.0", BuildConfig.PLAY_BILLING_VERSION)
        assertEquals("9.1.0", NextAiStoreBillingClient.BILLING_LIBRARY_VERSION)
        val billingClientClass = Class.forName("com.android.billingclient.api.BillingClient")
        assertNotNull(billingClientClass)

        // 2. 16 KB Memory Page Size configuration verification
        assertEquals(16384, BuildConfig.MEMORY_PAGE_SIZE_BYTES)

        // 3. Device & Network Abuse policy: HTTPS default & zero hardcoded secrets in BuildConfig
        assertTrue(BuildConfig.NEXTAI_DEFAULT_BACKEND_URL.startsWith("https://"))
        val secretFields = BuildConfig::class.java.declaredFields.filter {
            it.name.contains("SECRET", ignoreCase = true) || it.name.contains("KEY", ignoreCase = true)
        }
        assertTrue("BuildConfig must not contain any hardcoded secret or key fields", secretFields.isEmpty())
    }
}
