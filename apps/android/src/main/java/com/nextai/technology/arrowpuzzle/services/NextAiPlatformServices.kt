package com.nextai.technology.arrowpuzzle.services

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import com.nextai.technology.arrowpuzzle.BuildConfig
import com.nextai.technology.arrowpuzzle.engine.IapCatalogItem
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

class NextAiSoundManager(context: Context) {

    private val soundPool: SoundPool = SoundPool.Builder()
        .setMaxStreams(6)
        .setAudioAttributes(
            AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()
        )
        .build()

    private val soundMap = HashMap<String, Int>()
    var isSoundEnabled: Boolean = true

    init {
        val clipNames = listOf(
            "hint",
            "grid_toggle",
            "emoji",
            "fill_square",
            "win",
            "button_click",
            "DailyChallengeStarFlyAnimation",
            "out_of_lives",
            "error",
            "DailyChallengeCalendarMonthAnimation",
            "DailyChallengeCupScreenAnimation"
        )
        for (name in clipNames) {
            try {
                context.assets.openFd("audio/$name.wav").use { afd ->
                    val id = soundPool.load(afd, 1)
                    soundMap[name] = id
                }
            } catch (_: Exception) {
                // Ignore if running in headless unit test
            }
        }
    }

    fun play(clipName: String) {
        if (!isSoundEnabled) return
        val soundId = soundMap[clipName] ?: return
        try {
            soundPool.play(soundId, 0.7f, 0.7f, 1, 0, 1.0f)
        } catch (_: Exception) {
        }
    }

    fun release() {
        try {
            soundPool.release()
        } catch (_: Exception) {
        }
    }
}

object NextAiAdMobTestManager {
    const val APP_ID: String = BuildConfig.ADMOB_TEST_APP_ID
    const val BANNER_ID: String = BuildConfig.ADMOB_TEST_BANNER_ID
    const val INTERSTITIAL_ID: String = BuildConfig.ADMOB_TEST_INTERSTITIAL_ID
    const val NATIVE_ID: String = BuildConfig.ADMOB_TEST_NATIVE_ID
    const val REWARDED_ID: String = BuildConfig.ADMOB_TEST_REWARDED_ID

    const val INTERSTITIAL_COOLDOWN_SEC: Int = 60
    const val MIN_LEVEL_ATTEMPT_FOR_INTERSTITIAL: Int = 10

    fun shouldShowInterstitial(
        levelNumber: Int,
        noAdsEntitled: Boolean,
        lastInterstitialEpochMs: Long,
        nowEpochMs: Long
    ): Boolean {
        if (noAdsEntitled) return false
        if (levelNumber < MIN_LEVEL_ATTEMPT_FOR_INTERSTITIAL) return false
        return (nowEpochMs - lastInterstitialEpochMs) >= INTERSTITIAL_COOLDOWN_SEC * 1000L
    }
}

object NextAiStoreBillingClient {
    val CATALOG: List<IapCatalogItem> = listOf(
        IapCatalogItem("com.nextai.technology.arrowpuzzle.noads", "Remove Interstitial & Banner Ads", 4.99, 0, 0, 0, 0, true),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.noads.V1", "Remove Ads + 1,000 Bonus Coins", 5.99, 1000, 2, 2, 1, true),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.starter_pack", "Welcome Starter Pack (80% Off)", 0.99, 1500, 3, 3, 2, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.coins_1000", "Pouch of 1,000 Coins", 1.99, 1000, 0, 0, 0, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.coins_2000", "Satchel of 2,000 Coins", 3.99, 2000, 0, 0, 0, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.coins_5000", "Chest of 5,000 Coins", 7.99, 5000, 0, 0, 0, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.coins_7500", "Vault of 7,500 Coins", 11.99, 7500, 0, 0, 0, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.coins_10000", "Treasury of 10,000 Coins", 14.99, 10000, 0, 0, 0, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.bundle1_small", "Pathfinder Small Bundle", 2.99, 1200, 2, 2, 1, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.bundle2_medium", "Architect Medium Bundle", 6.99, 3000, 5, 5, 3, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.bundle3_large", "Grandmaster Large Bundle", 12.99, 6500, 10, 10, 8, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.bundle_vip", "NextAI VIP Master Bundle", 19.99, 12000, 20, 20, 15, true),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.crystal_pack", "Crystal Caverns Expedition Pack", 4.99, 2500, 4, 4, 4, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.aurora_pack", "Alpine Postcard Collector Pack", 8.99, 4500, 8, 8, 6, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.black_friday", "Seasonal Mega Vault", 9.99, 8000, 12, 12, 10, false),
        IapCatalogItem("com.nextai.technology.arrowpuzzle.cyber_monday", "Cyber Grid Overdrive Pack", 14.99, 11000, 15, 15, 15, true)
    )
}

object NextAiBackendClient {
    var baseUrl: String = BuildConfig.NEXTAI_DEFAULT_BACKEND_URL

    fun computeHmacSignature(payload: String, secret: String = BuildConfig.NEXTAI_HMAC_SECRET): String {
        val mac = Mac.getInstance("HmacSHA256")
        mac.init(SecretKeySpec(secret.toByteArray(Charsets.UTF_8), "HmacSHA256"))
        val bytes = mac.doFinal(payload.toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    suspend fun fetchInitStatus(): String = withContext(Dispatchers.IO) {
        try {
            val conn = (URL("$baseUrl/api/v2/init").openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 2500
                readTimeout = 2500
            }
            if (conn.responseCode == 200) {
                conn.inputStream.bufferedReader().use { it.readText() }
                "Connected ($baseUrl)"
            } else {
                "Offline Fallback Mode (HTTP ${conn.responseCode})"
            }
        } catch (_: Exception) {
            "Offline Fallback Mode (Local Assets Active)"
        }
    }

    suspend fun trackLevelComplete(
        levelNumber: Int,
        packType: String,
        durationMs: Long,
        mistakes: Int,
        iqScore: Int
    ): Boolean = withContext(Dispatchers.IO) {
        try {
            val json = JSONObject().apply {
                put("playerId", "usr_local_hero")
                put("eventName", "level_complete")
                put("levelNumber", levelNumber)
                put("packType", packType)
                put("durationMs", durationMs)
                put("mistakesCount", mistakes)
                put("payload", JSONObject().put("spatialIq", iqScore))
            }.toString()
            val sig = computeHmacSignature(json)
            val conn = (URL("$baseUrl/api/v1/telemetry/track").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 2500
                readTimeout = 2500
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("NextAI-Signature", sig)
            }
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(json) }
            conn.responseCode == 200
        } catch (_: Exception) {
            false
        }
    }

    suspend fun validateStoreReceipt(skuId: String): Boolean = withContext(Dispatchers.IO) {
        try {
            val json = JSONObject().apply {
                put("playerId", "usr_local_hero")
                put("skuId", skuId)
                put("purchaseToken", "tok_android_${System.currentTimeMillis()}")
            }.toString()
            val conn = (URL("$baseUrl/api/v1/store/validator").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 2500
                readTimeout = 2500
                setRequestProperty("Content-Type", "application/json")
            }
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(json) }
            conn.responseCode == 200
        } catch (_: Exception) {
            true // Local entitlement fallback when device is offline
        }
    }
}
