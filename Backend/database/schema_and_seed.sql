-- ============================================================================
-- NextAI Arrow Puzzle (com.nextai.technology.arrowpuzzle)
-- Relational (OLTP) & Analytical (OLAP) Database Schema + Realistic Seed Data
-- ============================================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS player_profiles (
    player_id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    country_code TEXT NOT NULL DEFAULT 'VN',
    current_level INTEGER NOT NULL DEFAULT 1,
    ab_pack_variant TEXT NOT NULL DEFAULT 'new_954',
    coins INTEGER NOT NULL DEFAULT 2450,
    hearts INTEGER NOT NULL DEFAULT 3,
    max_hearts INTEGER NOT NULL DEFAULT 3,
    spatial_iq INTEGER NOT NULL DEFAULT 118,
    win_streak INTEGER NOT NULL DEFAULT 4,
    tournament_stars INTEGER NOT NULL DEFAULT 1280,
    dice_tokens INTEGER NOT NULL DEFAULT 35,
    dice_tile_index INTEGER NOT NULL DEFAULT 6,
    postcard_stickers INTEGER NOT NULL DEFAULT 14,
    booster_hint INTEGER NOT NULL DEFAULT 5,
    booster_eraser INTEGER NOT NULL DEFAULT 4,
    booster_wand INTEGER NOT NULL DEFAULT 3,
    no_ads_entitled INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ab_experiments (
    experiment_key TEXT PRIMARY KEY,
    active_variant TEXT NOT NULL,
    variants_json TEXT NOT NULL,
    allocation_pct INTEGER NOT NULL DEFAULT 100,
    description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS iap_catalog (
    sku_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    price_usd REAL NOT NULL,
    grant_coins INTEGER NOT NULL DEFAULT 0,
    grant_hint INTEGER NOT NULL DEFAULT 0,
    grant_eraser INTEGER NOT NULL DEFAULT 0,
    grant_wand INTEGER NOT NULL DEFAULT 0,
    remove_ads INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS iap_receipts (
    receipt_id TEXT PRIMARY KEY,
    player_id TEXT NOT NULL,
    sku_id TEXT NOT NULL,
    purchase_token TEXT NOT NULL,
    price_usd REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'VERIFIED',
    verified_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS telemetry_events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id TEXT NOT NULL,
    event_name TEXT NOT NULL,
    level_number INTEGER NOT NULL DEFAULT 0,
    pack_type TEXT NOT NULL DEFAULT 'main_1055',
    duration_ms INTEGER NOT NULL DEFAULT 0,
    mistakes_count INTEGER NOT NULL DEFAULT 0,
    payload_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS olap_daily_metrics (
    metric_date TEXT PRIMARY KEY,
    dau INTEGER NOT NULL,
    new_installs INTEGER NOT NULL,
    d1_retention_pct REAL NOT NULL,
    d7_retention_pct REAL NOT NULL,
    levels_attempted INTEGER NOT NULL,
    levels_completed INTEGER NOT NULL,
    avg_spatial_iq REAL NOT NULL,
    ad_impressions_banner INTEGER NOT NULL,
    ad_impressions_interstitial INTEGER NOT NULL,
    ad_impressions_rewarded INTEGER NOT NULL,
    simulated_ad_revenue_usd REAL NOT NULL,
    iap_revenue_usd REAL NOT NULL
);

-- Seed Player Profiles
INSERT OR REPLACE INTO player_profiles (player_id, display_name, country_code, current_level, ab_pack_variant, coins, hearts, max_hearts, spatial_iq, win_streak, tournament_stars, dice_tokens, dice_tile_index, postcard_stickers, booster_hint, booster_eraser, booster_wand, no_ads_entitled)
VALUES
('usr_local_hero', 'You (NextAI Pro)', 'VN', 42, 'main_1055', 2450, 3, 3, 128, 6, 1280, 35, 6, 14, 5, 4, 3, 0),
('usr_bot_01', 'Elena_Vortex', 'DE', 318, 'main_1055', 14200, 3, 3, 164, 19, 1420, 80, 28, 24, 12, 9, 8, 1),
('usr_bot_02', 'Kenji_Solver', 'JP', 275, 'new_954', 9850, 3, 3, 158, 14, 1315, 50, 21, 20, 8, 7, 6, 1),
('usr_bot_03', 'Sophia_Grid', 'FR', 194, 'main_1055', 6100, 2, 3, 145, 5, 1190, 25, 15, 16, 4, 3, 2, 0),
('usr_bot_04', 'Marcus_Arrow', 'US', 156, 'new_954', 4320, 3, 3, 139, 8, 1110, 40, 12, 12, 6, 5, 4, 0);

-- Seed 12 A/B Experiments
INSERT OR REPLACE INTO ab_experiments (experiment_key, active_variant, variants_json, allocation_pct, description)
VALUES
('ab_levels2', 'new', '["control_1055","new_954"]', 50, 'Switches between arrowsdata.dat (1,055 levels) and ab_levels2_data_new.dat (954 levels)'),
('ab_arrow_thickness_new', 'thick_v2', '["standard","thick_v2","ultra_bold"]', 100, 'Controls procedural mesh stroke width ratio relative to grid cell'),
('ab_arrow_tip_new', 'sleek_chevron', '["classic_triangle","sleek_chevron","diamond_head"]', 100, 'Controls procedural arrowhead geometry'),
('ab_arrow_rounding_new', 'smooth_bezier', '["sharp_90","smooth_bezier","high_arc"]', 100, 'Controls quadratic bezier corner radius on 90-degree bends'),
('ab_color_palettes', 'palette_nextai_vibrant', '["palette_nextai_vibrant","palette_cyber_neon","palette_nordic_minimal","palette_sunset_gold"]', 100, 'Controls high-contrast arrow mesh color palette'),
('ab_eagle_eye', 'enabled', '["disabled","enabled"]', 100, 'Enables Eagle Eye blocker raycast preview and praise callouts'),
('ab_autoplay', 'enabled', '["disabled","enabled"]', 100, 'Triggers AutoFinishController cascade when <= 3 unblocked arrows remain'),
('ab_boosters', 'all_4_boosters', '["hint_only","all_4_boosters"]', 100, 'Enables Hint, Eraser, Magic Wand, and Grid Toggle dock'),
('ab_zoom_out_between_2_15', 'enabled', '["disabled","enabled"]', 100, 'Smooth camera zoom-out framing on boards larger than 10x10'),
('ab_lives_gen', 'regen_15m_max3', '["regen_30m_max3","regen_15m_max3","regen_10m_max5"]', 100, 'Heart regeneration timer and maximum capacity'),
('ab_iq_score', 'enabled', '["disabled","enabled"]', 100, 'Displays real-time Spatial IQ rating on HUD and Victory modal'),
('ab_victory_dance', 'confetti_ripple', '["minimal","confetti_ripple"]', 100, 'Plays solved dot matrix ripple wave and celebratory fanfare');

-- Seed 16 Sanitized NextAI IAP SKUs
INSERT OR REPLACE INTO iap_catalog (sku_id, title, category, price_usd, grant_coins, grant_hint, grant_eraser, grant_wand, remove_ads)
VALUES
('com.nextai.technology.arrowpuzzle.noads', 'Remove Interstitial & Banner Ads', 'entitlement', 4.99, 0, 0, 0, 0, 1),
('com.nextai.technology.arrowpuzzle.noads.V1', 'Remove Ads + 1,000 Bonus Coins', 'entitlement', 5.99, 1000, 2, 2, 1, 1),
('com.nextai.technology.arrowpuzzle.coins_1000', 'Pouch of 1,000 Coins', 'currency', 1.99, 1000, 0, 0, 0, 0),
('com.nextai.technology.arrowpuzzle.coins_2000', 'Satchel of 2,000 Coins', 'currency', 3.99, 2000, 0, 0, 0, 0),
('com.nextai.technology.arrowpuzzle.coins_5000', 'Chest of 5,000 Coins', 'currency', 7.99, 5000, 0, 0, 0, 0),
('com.nextai.technology.arrowpuzzle.coins_7500', 'Vault of 7,500 Coins', 'currency', 11.99, 7500, 0, 0, 0, 0),
('com.nextai.technology.arrowpuzzle.coins_10000', 'Treasury of 10,000 Coins', 'currency', 14.99, 10000, 0, 0, 0, 0),
('com.nextai.technology.arrowpuzzle.bundle1_small', 'Pathfinder Small Bundle', 'bundle', 2.99, 1200, 2, 2, 1, 0),
('com.nextai.technology.arrowpuzzle.bundle2_medium', 'Architect Medium Bundle', 'bundle', 6.99, 3000, 5, 5, 3, 0),
('com.nextai.technology.arrowpuzzle.bundle3_large', 'Grandmaster Large Bundle', 'bundle', 12.99, 6500, 10, 10, 8, 0),
('com.nextai.technology.arrowpuzzle.bundle_vip', 'NextAI VIP Master Bundle', 'bundle', 19.99, 12000, 20, 20, 15, 1),
('com.nextai.technology.arrowpuzzle.starter_pack', 'Welcome Starter Pack (80% Off)', 'special', 0.99, 1500, 3, 3, 2, 0),
('com.nextai.technology.arrowpuzzle.crystal_pack', 'Crystal Caverns Expedition Pack', 'liveops', 4.99, 2500, 4, 4, 4, 0),
('com.nextai.technology.arrowpuzzle.aurora_pack', 'Alpine Postcard Collector Pack', 'liveops', 8.99, 4500, 8, 8, 6, 0),
('com.nextai.technology.arrowpuzzle.black_friday', 'Seasonal Mega Vault', 'seasonal', 9.99, 8000, 12, 12, 10, 0),
('com.nextai.technology.arrowpuzzle.cyber_monday', 'Cyber Grid Overdrive Pack', 'seasonal', 14.99, 11000, 15, 15, 15, 1);

-- Seed Sample Verified Receipts
INSERT OR REPLACE INTO iap_receipts (receipt_id, player_id, sku_id, purchase_token, price_usd, status)
VALUES
('rcpt_nextai_0001', 'usr_bot_01', 'com.nextai.technology.arrowpuzzle.bundle_vip', 'tok_nextai_vip_99182', 19.99, 'VERIFIED'),
('rcpt_nextai_0002', 'usr_bot_02', 'com.nextai.technology.arrowpuzzle.noads.V1', 'tok_nextai_noads_44120', 5.99, 'VERIFIED'),
('rcpt_nextai_0003', 'usr_local_hero', 'com.nextai.technology.arrowpuzzle.starter_pack', 'tok_nextai_start_10042', 0.99, 'VERIFIED');

-- Seed Sample Telemetry Events
INSERT INTO telemetry_events (player_id, event_name, level_number, pack_type, duration_ms, mistakes_count, payload_json)
VALUES
('usr_local_hero', 'level_complete', 40, 'main_1055', 34200, 0, '{"iq_after":126,"arrows_cleared":28,"autoplay_used":true}'),
('usr_local_hero', 'level_complete', 41, 'main_1055', 41800, 1, '{"iq_after":128,"arrows_cleared":34,"booster":"hint"}'),
('usr_bot_01', 'level_complete', 317, 'main_1055', 29500, 0, '{"iq_after":164,"arrows_cleared":46,"portal_jumps":3}'),
('usr_bot_02', 'level_complete', 274, 'new_954', 38100, 0, '{"iq_after":158,"arrows_cleared":39,"binded_pairs":2}');

-- Seed 7-Day OLAP Analytical Rollup
INSERT OR REPLACE INTO olap_daily_metrics (metric_date, dau, new_installs, d1_retention_pct, d7_retention_pct, levels_attempted, levels_completed, avg_spatial_iq, ad_impressions_banner, ad_impressions_interstitial, ad_impressions_rewarded, simulated_ad_revenue_usd, iap_revenue_usd)
VALUES
('2026-10-19', 1420, 310, 48.2, 21.4, 9840, 8120, 121.4, 28400, 3120, 1890, 84.50, 42.90),
('2026-10-20', 1495, 340, 49.1, 22.0, 10450, 8690, 122.1, 29900, 3290, 2040, 91.20, 56.80),
('2026-10-21', 1530, 295, 50.4, 22.8, 10890, 9110, 123.0, 30600, 3410, 2180, 96.40, 61.75),
('2026-10-22', 1610, 380, 51.2, 23.1, 11420, 9640, 123.8, 32200, 3580, 2310, 102.80, 74.85),
('2026-10-23', 1685, 410, 52.0, 23.9, 12100, 10250, 124.5, 33700, 3790, 2490, 110.15, 89.90),
('2026-10-24', 1790, 450, 53.1, 24.5, 13050, 11120, 125.2, 35800, 4020, 2680, 118.60, 104.70),
('2026-10-25', 1860, 475, 53.8, 25.1, 13680, 11740, 126.0, 37200, 4190, 2850, 125.40, 118.85);
