"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NextAiDatabase = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class NextAiDatabase {
    snapshotPath;
    bundlesDir;
    players = new Map();
    abExperiments = new Map();
    iapCatalog = new Map();
    iapReceipts = [];
    telemetryEvents = [];
    olapMetrics = [];
    consentLedger = new Map();
    constructor(baseDir) {
        const dbDir = path_1.default.join(baseDir, 'database');
        fs_1.default.mkdirSync(dbDir, { recursive: true });
        this.snapshotPath = path_1.default.join(dbDir, 'state_snapshot.json');
        this.bundlesDir = path_1.default.join(baseDir, 'bundles');
        this.seedDefaults();
        this.loadSnapshot();
    }
    seedDefaults() {
        const defaultPlayers = [
            {
                playerId: 'usr_local_hero',
                displayName: 'You (NextAI Pro)',
                countryCode: 'VN',
                currentLevel: 42,
                abPackVariant: 'main_1055',
                coins: 2450,
                hearts: 3,
                maxHearts: 3,
                spatialIq: 128,
                winStreak: 6,
                tournamentStars: 1280,
                diceTokens: 35,
                diceTileIndex: 6,
                postcardStickers: 14,
                boosterHint: 5,
                boosterEraser: 4,
                boosterWand: 3,
                noAdsEntitled: false,
                updatedAt: new Date().toISOString(),
            },
            {
                playerId: 'usr_bot_01',
                displayName: 'Elena_Vortex',
                countryCode: 'DE',
                currentLevel: 318,
                abPackVariant: 'main_1055',
                coins: 14200,
                hearts: 3,
                maxHearts: 3,
                spatialIq: 164,
                winStreak: 19,
                tournamentStars: 1420,
                diceTokens: 80,
                diceTileIndex: 28,
                postcardStickers: 24,
                boosterHint: 12,
                boosterEraser: 9,
                boosterWand: 8,
                noAdsEntitled: true,
                updatedAt: new Date().toISOString(),
            },
            {
                playerId: 'usr_bot_02',
                displayName: 'Kenji_Solver',
                countryCode: 'JP',
                currentLevel: 275,
                abPackVariant: 'new_954',
                coins: 9850,
                hearts: 3,
                maxHearts: 3,
                spatialIq: 158,
                winStreak: 14,
                tournamentStars: 1315,
                diceTokens: 50,
                diceTileIndex: 21,
                postcardStickers: 20,
                boosterHint: 8,
                boosterEraser: 7,
                boosterWand: 6,
                noAdsEntitled: true,
                updatedAt: new Date().toISOString(),
            },
        ];
        for (const p of defaultPlayers)
            this.players.set(p.playerId, p);
        const defaultExperiments = [
            {
                experimentKey: 'ab_levels2',
                activeVariant: 'new',
                variants: ['control_1055', 'new'],
                allocationPct: 50,
                description: 'Switches between arrowsdata.dat (1,055 levels) and ab_levels2_data_new.dat (954 levels)',
            },
            {
                experimentKey: 'ab_arrow_thickness_new',
                activeVariant: 'thick_v2',
                variants: ['standard', 'thick_v2', 'ultra_bold'],
                allocationPct: 100,
                description: 'Controls procedural mesh stroke width ratio relative to grid cell',
            },
            {
                experimentKey: 'ab_arrow_tip_new',
                activeVariant: 'sleek_chevron',
                variants: ['classic_triangle', 'sleek_chevron', 'diamond_head'],
                allocationPct: 100,
                description: 'Controls procedural arrowhead geometry',
            },
            {
                experimentKey: 'ab_arrow_rounding_new',
                activeVariant: 'smooth_bezier',
                variants: ['sharp_90', 'smooth_bezier', 'high_arc'],
                allocationPct: 100,
                description: 'Controls quadratic bezier corner radius on 90-degree bends',
            },
            {
                experimentKey: 'ab_color_palettes',
                activeVariant: 'palette_nextai_vibrant',
                variants: ['palette_nextai_vibrant', 'palette_cyber_neon', 'palette_nordic_minimal', 'palette_sunset_gold'],
                allocationPct: 100,
                description: 'Controls high-contrast arrow mesh color palette',
            },
            {
                experimentKey: 'ab_eagle_eye',
                activeVariant: 'enabled',
                variants: ['disabled', 'enabled'],
                allocationPct: 100,
                description: 'Enables Eagle Eye blocker raycast preview and praise callouts',
            },
            {
                experimentKey: 'ab_autoplay',
                activeVariant: 'enabled',
                variants: ['disabled', 'enabled'],
                allocationPct: 100,
                description: 'Triggers AutoFinishController cascade when <= 3 unblocked arrows remain',
            },
            {
                experimentKey: 'ab_boosters',
                activeVariant: 'all_4_boosters',
                variants: ['hint_only', 'all_4_boosters'],
                allocationPct: 100,
                description: 'Enables Hint, Eraser, Magic Wand, and Grid Toggle dock',
            },
            {
                experimentKey: 'ab_zoom_out_between_2_15',
                activeVariant: 'enabled',
                variants: ['disabled', 'enabled'],
                allocationPct: 100,
                description: 'Smooth camera zoom-out framing on boards larger than 10x10',
            },
            {
                experimentKey: 'ab_lives_gen',
                activeVariant: 'regen_15m_max3',
                variants: ['regen_30m_max3', 'regen_15m_max3', 'regen_10m_max5'],
                allocationPct: 100,
                description: 'Heart regeneration timer and maximum capacity',
            },
            {
                experimentKey: 'ab_iq_score',
                activeVariant: 'enabled',
                variants: ['disabled', 'enabled'],
                allocationPct: 100,
                description: 'Displays real-time Spatial IQ rating on HUD and Victory modal',
            },
            {
                experimentKey: 'ab_victory_dance',
                activeVariant: 'confetti_ripple',
                variants: ['minimal', 'confetti_ripple'],
                allocationPct: 100,
                description: 'Plays solved dot matrix ripple wave and celebratory fanfare',
            },
        ];
        for (const exp of defaultExperiments)
            this.abExperiments.set(exp.experimentKey, exp);
        const skus = [
            { skuId: 'com.nextai.technology.arrowpuzzle.noads', title: 'Remove Interstitial & Banner Ads', category: 'entitlement', priceUsd: 4.99, grantCoins: 0, grantHint: 0, grantEraser: 0, grantWand: 0, removeAds: true },
            { skuId: 'com.nextai.technology.arrowpuzzle.noads.V1', title: 'Remove Ads + 1,000 Bonus Coins', category: 'entitlement', priceUsd: 5.99, grantCoins: 1000, grantHint: 2, grantEraser: 2, grantWand: 1, removeAds: true },
            { skuId: 'com.nextai.technology.arrowpuzzle.coins_1000', title: 'Pouch of 1,000 Coins', category: 'currency', priceUsd: 1.99, grantCoins: 1000, grantHint: 0, grantEraser: 0, grantWand: 0, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.coins_2000', title: 'Satchel of 2,000 Coins', category: 'currency', priceUsd: 3.99, grantCoins: 2000, grantHint: 0, grantEraser: 0, grantWand: 0, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.coins_5000', title: 'Chest of 5,000 Coins', category: 'currency', priceUsd: 7.99, grantCoins: 5000, grantHint: 0, grantEraser: 0, grantWand: 0, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.coins_7500', title: 'Vault of 7,500 Coins', category: 'currency', priceUsd: 11.99, grantCoins: 7500, grantHint: 0, grantEraser: 0, grantWand: 0, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.coins_10000', title: 'Treasury of 10,000 Coins', category: 'currency', priceUsd: 14.99, grantCoins: 10000, grantHint: 0, grantEraser: 0, grantWand: 0, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.bundle1_small', title: 'Pathfinder Small Bundle', category: 'bundle', priceUsd: 2.99, grantCoins: 1200, grantHint: 2, grantEraser: 2, grantWand: 1, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.bundle2_medium', title: 'Architect Medium Bundle', category: 'bundle', priceUsd: 6.99, grantCoins: 3000, grantHint: 5, grantEraser: 5, grantWand: 3, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.bundle3_large', title: 'Grandmaster Large Bundle', category: 'bundle', priceUsd: 12.99, grantCoins: 6500, grantHint: 10, grantEraser: 10, grantWand: 8, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.bundle_vip', title: 'NextAI VIP Master Bundle', category: 'bundle', priceUsd: 19.99, grantCoins: 12000, grantHint: 20, grantEraser: 20, grantWand: 15, removeAds: true },
            { skuId: 'com.nextai.technology.arrowpuzzle.starter_pack', title: 'Welcome Starter Pack (80% Off)', category: 'special', priceUsd: 0.99, grantCoins: 1500, grantHint: 3, grantEraser: 3, grantWand: 2, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.crystal_pack', title: 'Crystal Caverns Expedition Pack', category: 'liveops', priceUsd: 4.99, grantCoins: 2500, grantHint: 4, grantEraser: 4, grantWand: 4, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.aurora_pack', title: 'Alpine Postcard Collector Pack', category: 'liveops', priceUsd: 8.99, grantCoins: 4500, grantHint: 8, grantEraser: 8, grantWand: 6, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.black_friday', title: 'Seasonal Mega Vault', category: 'seasonal', priceUsd: 9.99, grantCoins: 8000, grantHint: 12, grantEraser: 12, grantWand: 10, removeAds: false },
            { skuId: 'com.nextai.technology.arrowpuzzle.cyber_monday', title: 'Cyber Grid Overdrive Pack', category: 'seasonal', priceUsd: 14.99, grantCoins: 11000, grantHint: 15, grantEraser: 15, grantWand: 15, removeAds: true },
        ];
        for (const s of skus)
            this.iapCatalog.set(s.skuId, s);
        this.iapReceipts = [
            {
                receiptId: 'rcpt_nextai_0001',
                playerId: 'usr_bot_01',
                skuId: 'com.nextai.technology.arrowpuzzle.bundle_vip',
                purchaseToken: 'tok_nextai_vip_99182',
                priceUsd: 19.99,
                status: 'VERIFIED',
                verifiedAt: '2026-10-24T14:20:00Z',
            },
            {
                receiptId: 'rcpt_nextai_0002',
                playerId: 'usr_local_hero',
                skuId: 'com.nextai.technology.arrowpuzzle.starter_pack',
                purchaseToken: 'tok_nextai_start_10042',
                priceUsd: 0.99,
                status: 'VERIFIED',
                verifiedAt: '2026-10-25T09:15:00Z',
            },
        ];
        this.olapMetrics = [
            { metricDate: '2026-10-23', dau: 1685, newInstalls: 410, d1RetentionPct: 52.0, d7RetentionPct: 23.9, levelsAttempted: 12100, levelsCompleted: 10250, avgSpatialIq: 124.5, adImpressionsBanner: 33700, adImpressionsInterstitial: 3790, adImpressionsRewarded: 2490, simulatedAdRevenueUsd: 110.15, iapRevenueUsd: 89.90 },
            { metricDate: '2026-10-24', dau: 1790, newInstalls: 450, d1RetentionPct: 53.1, d7RetentionPct: 24.5, levelsAttempted: 13050, levelsCompleted: 11120, avgSpatialIq: 125.2, adImpressionsBanner: 35800, adImpressionsInterstitial: 4020, adImpressionsRewarded: 2680, simulatedAdRevenueUsd: 118.60, iapRevenueUsd: 104.70 },
            { metricDate: '2026-10-25', dau: 1860, newInstalls: 475, d1RetentionPct: 53.8, d7RetentionPct: 25.1, levelsAttempted: 13680, levelsCompleted: 11740, avgSpatialIq: 126.0, adImpressionsBanner: 37200, adImpressionsInterstitial: 4190, adImpressionsRewarded: 2850, simulatedAdRevenueUsd: 125.40, iapRevenueUsd: 118.85 },
        ];
    }
    loadBundle(filename) {
        const p = path_1.default.join(this.bundlesDir, filename);
        if (fs_1.default.existsSync(p)) {
            return JSON.parse(fs_1.default.readFileSync(p, 'utf8'));
        }
        return {};
    }
    loadSnapshot() {
        if (!fs_1.default.existsSync(this.snapshotPath)) {
            this.saveSnapshot();
            return;
        }
        try {
            const raw = JSON.parse(fs_1.default.readFileSync(this.snapshotPath, 'utf8'));
            if (Array.isArray(raw.players)) {
                for (const p of raw.players)
                    this.players.set(p.playerId, p);
            }
            if (Array.isArray(raw.iapReceipts)) {
                this.iapReceipts = raw.iapReceipts;
            }
            if (Array.isArray(raw.telemetryEvents)) {
                this.telemetryEvents = raw.telemetryEvents;
            }
        }
        catch {
            // ignore corrupted snapshot
        }
    }
    saveSnapshot() {
        const data = {
            updatedAt: new Date().toISOString(),
            players: Array.from(this.players.values()),
            abExperiments: Array.from(this.abExperiments.values()),
            iapReceipts: this.iapReceipts,
            telemetryEvents: this.telemetryEvents.slice(-500),
            olapMetrics: this.olapMetrics,
        };
        fs_1.default.writeFileSync(this.snapshotPath, JSON.stringify(data, null, 2));
    }
}
exports.NextAiDatabase = NextAiDatabase;
