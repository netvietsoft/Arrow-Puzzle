"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const crypto_1 = __importDefault(require("crypto"));
const server_1 = require("../server");
async function runTests() {
    console.log('[NextAI Backend Test Suite] Starting integration tests...');
    const { server, port } = await (0, server_1.startBackendServer)(3520);
    const baseUrl = `http://127.0.0.1:${port}`;
    try {
        // Test 1: Dynamic Port Range 1000..10000
        assert_1.default.ok(port >= 1000 && port <= 10000, `Port ${port} must be in 1000..10000`);
        console.log(`  ✔ [PASS] Dynamic port allocated in range 1000..10000: ${port}`);
        // Test 2: Health Check
        const healthRes = await fetch(`${baseUrl}/health`);
        assert_1.default.strictEqual(healthRes.status, 200);
        const healthData = (await healthRes.json());
        assert_1.default.strictEqual(healthData.status, 'OK');
        assert_1.default.strictEqual(healthData.mainLevelsCount, 1055);
        assert_1.default.strictEqual(healthData.abLevelsCount, 954);
        console.log('  ✔ [PASS] GET /health verified (1055 Main + 954 A/B levels)');
        // Test 3: Remote Config Init & Google AdMob Test IDs
        const initRes = await fetch(`${baseUrl}/api/v2/init`);
        assert_1.default.strictEqual(initRes.status, 200);
        const initData = (await initRes.json());
        assert_1.default.strictEqual(initData.adConfig.appId, 'ca-app-pub-3940256099942544~3347511713');
        assert_1.default.strictEqual(initData.adConfig.bannerAdUnitId, 'ca-app-pub-3940256099942544/6300978111');
        assert_1.default.strictEqual(initData.adConfig.interstitialAdUnitId, 'ca-app-pub-3940256099942544/1033173712');
        assert_1.default.strictEqual(initData.adConfig.nativeAdUnitId, 'ca-app-pub-3940256099942544/2247696110');
        assert_1.default.strictEqual(initData.adConfig.rewardedAdUnitId, 'ca-app-pub-3940256099942544/5224354917');
        assert_1.default.strictEqual(Object.keys(initData.abExperiments).length, 12);
        console.log('  ✔ [PASS] GET /api/v2/init verified (Official Google AdMob Test IDs & 12 A/B Experiments)');
        // Test 4: Telemetry Ingestion with HMAC NextAI-Signature
        const telemetryBody = JSON.stringify({
            playerId: 'usr_local_hero',
            eventName: 'level_complete',
            levelNumber: 42,
            packType: 'main_1055',
            durationMs: 28400,
            mistakesCount: 0,
            payload: { iqAfter: 130 },
        });
        const sig = crypto_1.default
            .createHmac('sha256', 'nextai-arrow-puzzle-hmac-v2-key-2026')
            .update(telemetryBody)
            .digest('hex');
        const telRes = await fetch(`${baseUrl}/api/v1/telemetry/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'NextAI-Signature': sig },
            body: telemetryBody,
        });
        assert_1.default.strictEqual(telRes.status, 200);
        console.log('  ✔ [PASS] POST /api/v1/telemetry/track with HMAC NextAI-Signature verified');
        // Test 5: Store Receipt Validator
        const storeRes = await fetch(`${baseUrl}/api/v1/store/validator`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                playerId: 'usr_local_hero',
                skuId: 'com.nextai.technology.arrowpuzzle.coins_1000',
                purchaseToken: 'tok_test_9911',
            }),
        });
        assert_1.default.strictEqual(storeRes.status, 200);
        const storeData = (await storeRes.json());
        assert_1.default.strictEqual(storeData.status, 'VERIFIED');
        assert_1.default.strictEqual(storeData.grantedEntitlements.coinsAdded, 1000);
        console.log('  ✔ [PASS] POST /api/v1/store/validator verified (+1,000 Coins entitlement)');
        // Test 6: LiveOps Coordinator, Event Core & Dice Roll
        const coordRes = await fetch(`${baseUrl}/api/v2/liveops/coord`);
        assert_1.default.strictEqual(coordRes.status, 200);
        const rollRes = await fetch(`${baseUrl}/api/v2/liveops/dice/roll`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerId: 'usr_local_hero' }),
        });
        assert_1.default.strictEqual(rollRes.status, 200);
        console.log('  ✔ [PASS] LiveOps Coordinator & Dice Roll endpoints verified');
        // Test 7: Tournaments, Daily Challenge, Awards, OLAP Summary, CMS & WebGame
        for (const ep of [
            '/api/v1/tournaments',
            '/api/v1/daily-challenge',
            '/api/v2/awards',
            '/api/v1/rcs/levels',
            '/api/v2/cross-promo/config',
            '/api/v1/consent',
            '/api/v1/olap/summary',
            '/cms',
            '/webgame/index.html',
        ]) {
            const r = await fetch(`${baseUrl}${ep}`);
            assert_1.default.strictEqual(r.status, 200, `Expected 200 on ${ep}`);
        }
        console.log('  ✔ [PASS] Tournaments, Daily Challenge, Awards, RCS, Consent, OLAP, CMS & WebGame verified');
        console.log('\n[NextAI Backend Test Suite] ALL 7 INTEGRATION TEST GROUPS PASSED (100%).');
    }
    finally {
        await new Promise((resolve) => server.close(() => resolve()));
    }
}
runTests().catch((err) => {
    console.error('[NextAI Backend Test Suite] FAILED:', err);
    process.exit(1);
});
