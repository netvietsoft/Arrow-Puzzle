import fs from 'fs';
import path from 'path';

const ROOT_DIR = 'E:/Decompiler/GAME/OFFLINE3/Arrow Puzzle';
const HTML_PATH = path.join(ROOT_DIR, 'SOURCE/Redesign/index.html');

let html = fs.readFileSync(HTML_PATH, 'utf8');

const REPLACEMENTS = [
  ["'icn_award.png'", "'uipkg_icons_colored_icn_colored_cup@3x.png'"],
  ["'icn_streak.png'", "'icn_offer_riband_heart.png'"],
  ["'img_streak_progress.png'", "'dc_image_progress@3x.png'"],
  ["'icn_reward_box.png'", "'img_daily_gift.png'"],
  ["'icn_level_complited.png'", "'awards_icn-gallery-badge-done@3x.png'"],
  ["'img_popup_booster_magic_stick.png'", "'img_get_booster_magic_stick.png'"],
  ["'uipkg_icons_settings_sounds@3x.png'", "'uipkg_icons_settings_icn_settings_sound@3x.png'"],
  ["'uipkg_icons_settings_music@3x.png'", "'uipkg_icons_settings_icn_settings_music@3x.png'"],
  ["'uipkg_icons_settings_vibration@3x.png'", "'uipkg_icons_settings_icn_settings_vibration@3x.png'"],
  ["'uipkg_icons_settings_notifications@3x.png'", "'uipkg_icons_settings_icn_settings_sleep@3x.png'"],
  ["'uipkg_icons_settings_help@3x.png'", "'uipkg_icons_settings_icn_settings_how_to_play@3x.png'"],
  ["'uipkg_icons_settings_remove_ads@3x.png'", "'uipkg_icons_settings_icn_settings_remove_ads@3x.png'"],
  ["'uipkg_icons_settings_native_share@3x.png'", "'uipkg_icons_navbar_toolbar_icn_navbar_share@3x.png'"],
  ["'uipkg_icons_settings_about_game@3x.png'", "'uipkg_icons_settings_icn_settings_about@3x.png'"],
  ["'icn_watch_ad.png'", "'img_boost_ad.png'"],
  [
    "const settingsSprite = dark ? 'icn_settings_dark_theme.png' : 'icn_settings_light_theme.png';",
    "const settingsSprite = 'uipkg_icons_navbar_toolbar_icn_navbar_settings@3x.png';"
  ],
  [
    `<img src="\${sprUrl(settingsSprite)}" style="width:26px;height:26px;" alt="Settings" />`,
    `<span class="unity-alpha-mask" style="width:24px;height:24px;background-color:var(--MainColor);-webkit-mask-image:url('\${sprUrl(settingsSprite)}');mask-image:url('\${sprUrl(settingsSprite)}');"></span>`
  ],
  [
    "const boosterBodySprite = dark ? 'btn_booster_full_dark_theme.png' : 'btn_booster_full_light_theme.png';",
    "const boosterBodySprite = 'btn_booster_full_light_theme.png';"
  ],
  [
    "icon: dark ? 'img_booster_hint_dark_theme.png' : 'img_booster_hint_light_theme.png'",
    "icon: 'img_booster_hint_light_theme.png'"
  ],
  [
    "icon: dark ? 'img_booster_eraser_dark_theme.png' : 'img_booster_eraser_light_theme.png'",
    "icon: 'img_booster_eraser_light_theme.png'"
  ],
  [
    "icon: dark ? 'img_booster_magic_stick_dark_theme.png' : 'img_booster_magic_stick_light_theme.png'",
    "icon: 'img_booster_magic_stick_light_theme.png'"
  ],
  [
    "icon: dark ? 'img_booster_grid_dark_theme.png' : 'img_booster_grid_light_theme.png'",
    "icon: 'img_booster_grid_light_theme.png'"
  ],
  [
    "dark ? 'icn_arrows_counter_dark_theme.png' : 'icn_arrows_counter_light_theme.png'",
    "'imgArrowCounter.png'"
  ],
  [
    "dark ? 'icn_replay_dark_theme.png' : 'icn_replay_light_theme.png'",
    "'uipkg_icons_settings_icn_settings_restore@3x.png'"
  ],
  [
    `<img src="\${sprUrl('uipkg_icons_settings_icn_settings_restore@3x.png')}" style="width:20px;height:20px;" alt="Replay" />`,
    `<span class="unity-alpha-mask" style="width:20px;height:20px;background-color:var(--MainColor);-webkit-mask-image:url('\${sprUrl('uipkg_icons_settings_icn_settings_restore@3x.png')}');mask-image:url('\${sprUrl('uipkg_icons_settings_icn_settings_restore@3x.png')}');"></span>`
  ],
  [
    "const cupIdx = state.selectedCupTier || 1;",
    "const cupSprites = ['dailyChallengeCup1@2x.png', 'awards_leaderboard-crown-gold.png', 'awards_leaderboard-crown-silver.png', 'awards_leaderboard-shield-gold.png', 'uipkg_icons_colored_icn_colored_cup@3x.png'];\n        const cupIdx = state.selectedCupTier || 1;\n        const activeCupSprite = cupSprites[cupIdx - 1] || cupSprites[0];"
  ],
  [
    "sprUrl(`dailyChallengeCup${cupIdx}@2x.png`)",
    "sprUrl(activeCupSprite)"
  ],
  [
    "sprUrl(`dailyChallengeCup${tier}@2x.png`)",
    "sprUrl(cupSprites[tier - 1])"
  ]
];

for (const [target, replacement] of REPLACEMENTS) {
  html = html.split(target).join(replacement);
}

const HTML_TARGETS = [
  path.join(ROOT_DIR, 'SOURCE/Redesign/index.html'),
  'E:/Decompiler/GAME/OFFLINE3/Redesign/index.html',
  path.join(ROOT_DIR, 'CONVERT/WebGame/index.html')
];

for (const p of HTML_TARGETS) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html, 'utf8');
}

// Strict verification of EVERY .png string anywhere in index.html
const allPngTokens = [...html.matchAll(/['"`]([a-zA-Z0-9_@.-]+\.png)['"`]/g)].map(m => m[1]);
const uniquePngs = [...new Set(allPngTokens)];
const missingPngs = uniquePngs.filter(f => !fs.existsSync(path.join(ROOT_DIR, 'SOURCE/Redesign/original_assets/sprites', f)));

console.log(`[Strict Sprite Audit] Total unique .png filenames in index.html: ${uniquePngs.length}`);
console.log(`[Strict Sprite Audit] Missing .png files: ${missingPngs.length}`);
if (missingPngs.length > 0) {
  console.error('Missing:', missingPngs);
  process.exit(1);
}

const ktPath = path.join(ROOT_DIR, 'CONVERT/apps/android/src/main/java/com/nextai/technology/arrowpuzzle/ui/NextAiArrowPuzzleApp.kt');
const ktTxt = fs.readFileSync(ktPath, 'utf8');
const ktPngs = [...new Set([...ktTxt.matchAll(/"([a-zA-Z0-9_@.-]+\.png)"/g)].map(m => m[1]))];
const ktMissing = ktPngs.filter(f => !fs.existsSync(path.join(ROOT_DIR, 'CONVERT/apps/android/src/main/assets/original_sprites', f)));
console.log(`[Strict Kotlin Sprite Audit] Total unique .png filenames in NextAiArrowPuzzleApp.kt: ${ktPngs.length}, Missing: ${ktMissing.length}`);
if (ktMissing.length > 0) {
  console.error('Kotlin Missing:', ktMissing);
  process.exit(1);
}
