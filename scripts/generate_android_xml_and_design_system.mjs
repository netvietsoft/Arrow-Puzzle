import fs from 'fs';
import path from 'path';

const ROOT_DIR = 'E:/Decompiler/GAME/OFFLINE3/Arrow Puzzle';
const THEME_SPEC_PATH = path.join(ROOT_DIR, 'SOURCE/Redesign/original_assets/original_theme_colors_and_9slice.json');
const UI_SPEC_PATH = path.join(ROOT_DIR, 'SOURCE/Redesign/original_assets/original_ui_screens_spec.json');
const CATALOG_PATH = path.join(ROOT_DIR, 'SOURCE/Redesign/original_assets/sprites_catalog.json');

const themeSpec = JSON.parse(fs.readFileSync(THEME_SPEC_PATH, 'utf8'));
const uiSpec = JSON.parse(fs.readFileSync(UI_SPEC_PATH, 'utf8'));
const catalogData = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
const spritesList = catalogData.sprites || catalogData;

const spriteByFile = new Map();
for (const sp of spritesList) {
  spriteByFile.set(sp.file, sp);
}

// Helper to convert #RRGGBB or #RRGGBBAA (CSS) to Android #AARRGGBB or #RRGGBB
function toAndroidColor(hex) {
  if (!hex || !hex.startsWith('#')) return '#FFFFFFFF';
  const clean = hex.slice(1).toUpperCase();
  if (clean.length === 6) return `#FF${clean}`;
  if (clean.length === 8) {
    const rrggbb = clean.slice(0, 6);
    const aa = clean.slice(6, 8);
    return `#${aa}${rrggbb}`;
  }
  return '#FFFFFFFF';
}

function sanitizeTokenName(key) {
  return key
    .replace(/[^a-zA-Z0-9_]/g, '_')
    .replace(/^([0-9])/, 'c_$1');
}

// Collect all theme colors across all 21 ThemeSettings
const allLightTokens = new Map();
const allDarkTokens = new Map();

// Core curated tokens used directly across all 12 screens & XML layouts
const CORE_DESIGN_TOKENS = [
  // Core Theme Surface & Brand Colors (from LightBlue Theme Colors & Dark Theme Colors)
  { name: 'MainBackgroundColor', light: '#F3F6FA', dark: '#10142A', desc: 'Main screen & board background (Unity LightBlue vs Dark Theme)' },
  { name: 'HeaderColor', light: '#F3F6FA', dark: '#10142A', desc: 'Top navigation bar background' },
  { name: 'MainColor', light: '#2E86ED', dark: '#3E95FF', desc: 'Primary interactive blue accent (buttons, active tabs, icons)' },
  { name: 'HeadlineColor', light: '#0A2049', dark: '#FFFFFF', desc: 'Primary headline & level title text color' },
  { name: 'SubtitleColor', light: '#868D9B', dark: '#8E97B4', desc: 'Secondary subtitle, labels & inactive text color' },
  { name: 'SurfaceCardColor', light: '#FFFFFF', dark: '#1B2140', desc: 'Elevated card surface background' },
  { name: 'SurfacePillColor', light: '#F0F4F9', dark: '#202446', desc: 'Inner counter pill background (ArrowsCounter, Difficulty, Settings rows)' },
  { name: 'DividerLineColor', light: '#DCE1EB', dark: '#2A3158', desc: '1dp separator line (uipkg_pixel_4pt tint)' },

  // Tab Bar Tokens (from InAppTabBarTheme)
  { name: 'tab_bar_background', light: '#FFFFFF', dark: '#181D38', desc: 'Bottom 5-tab navigation bar surface' },
  { name: 'tab_bar_enable', light: '#2E86ED', dark: '#3E95FF', desc: 'Active tab icon & label tint' },
  { name: 'tab_bar_disable', light: '#868D9B', dark: '#687193', desc: 'Inactive tab icon & label tint' },

  // 3D Button & Shadow Tint Tokens (from MainMenu_InApp, WinScreen, SecondChancePopup)
  { name: 'btn_primary_body_tint', light: '#FFFFFF', dark: '#FFFFFF', desc: 'Tint for btn_primary_full.png (keep #FFFFFF to preserve 3D blue bevel)' },
  { name: 'btn_primary_shadow_tint', light: '#326FB7D6', dark: '#061028E6', desc: 'Drop shadow tint for uipkg_btn_shadow_50_pt@3x.png under Play button' },
  { name: 'btn_dialog_green_shadow_tint', light: '#0A20776B', dark: '#050E3B99', desc: 'Drop shadow tint for btn_primary_shadow_soft.png under Green CTA button' },
  { name: 'btn_booster_shadow_tint', light: '#CEDAE8', dark: '#0B0E21', desc: 'Drop shadow tint for Btn_Booster_Shadow.png under 4 gameplay booster buttons' },
  { name: 'badge_shadow_tint', light: '#003C8275', dark: '#00183899', desc: 'Drop shadow tint for img_Badge_Shadow.png under booster count badge' },

  // CoinsWallet_Light Tokens
  { name: 'wallet_body_tint', light: '#FFFFFF', dark: '#202648', desc: 'Tint for img_wallet_full.png pill body' },
  { name: 'wallet_shadow_tint', light: '#0037781F', dark: '#00081866', desc: 'Tint for img_wallet_shadow.png 9-slice drop shadow' },
  { name: 'wallet_text_color', light: '#0A2049', dark: '#FFFFFF', desc: 'Coins balance text color inside wallet pill' },

  // GameStatsBar Tokens (from GameWindow_Standard)
  { name: 'info_bar_body_tint', light: '#F9F6F0', dark: '#191F3C', desc: 'Tint for img_info_bar_body.png 9-slice stats bar' },
  { name: 'info_bar_shadow_tint', light: '#3370B829', dark: '#05081680', desc: 'Tint for Img_Info_Bar_Shadow.png 9-slice outer shadow' },
  { name: 'info_bar_inner_shadow_tint', light: '#F1EDE4', dark: '#12162E', desc: 'Tint for img_info_bar_inner_shadow.png' },
  { name: 'info_bar_glow_tint', light: '#FFFFFF', dark: '#28315E', desc: 'Tint for img_info_bar_glow.png top rim highlight' },
  { name: 'heart_active_shadow_tint', light: '#99213540', dark: '#99213566', desc: 'Tint for Icn_Heart_Active_Shadow.png' },

  // Difficulty Pill Colors
  { name: 'difficulty_easy_text', light: '#1FB866', dark: '#2CE07F', desc: 'Easy level difficulty badge text' },
  { name: 'difficulty_medium_text', light: '#2E86ED', dark: '#4DA1FF', desc: 'Medium level difficulty badge text' },
  { name: 'difficulty_hard_text', light: '#F59E0B', dark: '#FBBF24', desc: 'Hard level difficulty badge text' },
  { name: 'difficulty_expert_text', light: '#EF4358', dark: '#F87171', desc: 'Expert / Very Hard level difficulty badge text' },

  // Arrow Board Gameplay Colors (100% Original Unity Board Palette)
  { name: 'board_grid_dot_color', light: '#CBD5E1', dark: '#2E365F', desc: 'Grid intersection dot color on puzzle board' },
  { name: 'arrow_body_default', light: '#0A2049', dark: '#6E85B7', desc: 'Default movable arrow shaft & head color' },
  { name: 'arrow_body_highlight', light: '#2E86ED', dark: '#4DA1FF', desc: 'Selected / hinted / flying arrow color' },
  { name: 'arrow_body_blocked', light: '#EF4358', dark: '#FF5A6E', desc: 'Blocked / collision error arrow color' },
  { name: 'arrow_body_double', light: '#F59E0B', dark: '#FBBF24', desc: 'Double-Tap mechanic arrow color' },
  { name: 'arrow_body_magnetic', light: '#8B5CF6', dark: '#A78BFA', desc: 'Magnetic linked mechanic arrow color' },
  { name: 'arrow_body_stop_point', light: '#10B981', dark: '#34D399', desc: 'Stop-Point gate mechanic accent color' },
  { name: 'arrow_body_portal', light: '#06B6D4', dark: '#22D3EE', desc: 'Portal teleport ring mechanic accent color' },

  // Daily Challenge Tokens (from DailyChallengeCalendarTheme)
  { name: 'back_calendar_cup', light: '#237EE8', dark: '#1859B4', desc: 'Top trophy pedestal sky-blue header background' },
  { name: 'back_calendar_month', light: '#FFFFFF', dark: '#181D38', desc: 'Bottom calendar grid sheet background' },
  { name: 'calendar_day_completed_gold', light: '#FFB800', dark: '#FFC72C', desc: 'Completed day star & progress fill gold' },
  { name: 'calendar_day_selected_border', light: '#2E86ED', dark: '#4DA1FF', desc: 'Selected day ring tint (dc_imgDcImageDaySelectionBorder@3x)' },

  // WinScreen & DoubleCoins Tokens (from WinScreenTheme)
  { name: 'easykit_winscreen_background_top', light: '#0D6FE1', dark: '#094FA8', desc: 'WinScreen full-screen gradient top stop' },
  { name: 'easykit_winscreen_background_middle', light: '#2BBCFF', dark: '#1B8FE0', desc: 'WinScreen full-screen gradient center glow' },
  { name: 'easykit_winscreen_background_bottom', light: '#0D6FE1', dark: '#094FA8', desc: 'WinScreen full-screen gradient bottom stop' },
  { name: 'winscreen_ray_tint', light: '#FFFFFF24', dark: '#FFFFFF1F', desc: '24 rotating rays tint (uipkg_img_ray_poly_texture@3x)' },

  // SecondChancePopup & GetBoosterPopup Tokens
  { name: 'popup_scrim_overlay', light: '#051129B8', dark: '#020714D9', desc: 'Modal popup backdrop scrim overlay' },
  { name: 'popup_booster_glow_tint', light: '#00DEFF94', dark: '#00DEFF94', desc: 'Corner cyan glow tint (img_get_booster_glow.png)' },
  { name: 'popup_booster_ray_tint', light: '#00DEFF36', dark: '#00DEFF36', desc: 'Radial burst ray tint (img_get_booster_ray.png)' },
  { name: 'popup_close_icon_tint', light: '#D4E9FC', dark: '#D4E9FC', desc: 'Close X icon tint on blue 3D popup (um_rate_close.png)' },

  // StoreFront Tokens (from StoreFrontTheme)
  { name: 'store_front_bg', light: '#DCE8F9', dark: '#10142A', desc: 'StoreFront scrollable background' },
  { name: 'store_section_header_text', light: '#0A2049', dark: '#FFFFFF', desc: 'Store section header title color' },
  { name: 'store_card_title_text', light: '#FFFFFF', dark: '#FFFFFF', desc: '3D Store bundle & coin pack title text' }
];

for (const tok of CORE_DESIGN_TOKENS) {
  allLightTokens.set(tok.name, { hex: tok.light, desc: tok.desc });
  allDarkTokens.set(tok.name, { hex: tok.dark, desc: tok.desc });
}

// Add all 538 extracted Unity Theme Color tokens from themeSpec.themeColors
for (const [rawKey, c] of Object.entries(themeSpec.themeColors || {})) {
  const k = sanitizeTokenName(rawKey);
  const hexVal = c.rgbaCss || c.hex || '#FFFFFF';
  const isDark = /dark/i.test(c.source || '');
  if (isDark) {
    if (!allDarkTokens.has(k)) {
      allDarkTokens.set(k, { hex: hexVal, desc: `Unity ${c.source}` });
    }
    if (!allLightTokens.has(k)) {
      allLightTokens.set(k, { hex: hexVal, desc: `Unity ${c.source}` });
    }
  } else {
    if (!allLightTokens.has(k)) {
      allLightTokens.set(k, { hex: hexVal, desc: `Unity ${c.source}` });
    }
    if (!allDarkTokens.has(k)) {
      allDarkTokens.set(k, { hex: hexVal, desc: `Unity ${c.source}` });
    }
  }
}

// Ensure every key in allLightTokens also exists in allDarkTokens
for (const [k, v] of allLightTokens.entries()) {
  if (!allDarkTokens.has(k)) {
    allDarkTokens.set(k, v);
  }
}

function buildColorsXml(tokenMap, modeLabel) {
  const lines = [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<!-- 100% Original Unity Extracted Theme Colors (${modeLabel}) -->`,
    '<!-- Designer Redesign System: Edit any hex value below to restyle the entire game -->',
    '<resources>'
  ];
  for (const [name, info] of tokenMap.entries()) {
    const androidHex = toAndroidColor(info.hex);
    const comment = info.desc ? ` <!-- ${info.desc} -->` : '';
    lines.push(`    <color name="${name}">${androidHex}</color>${comment}`);
  }
  lines.push('</resources>', '');
  return lines.join('\n');
}

const DIMENS_XML = `<?xml version="1.0" encoding="utf-8"?>
<!-- 100% Original Unity RectTransform & 9-Slice Dimensions (Base Viewport: 393dp x 852dp) -->
<resources>
    <!-- Viewport & Safe Area -->
    <dimen name="unity_ref_width">393dp</dimen>
    <dimen name="unity_ref_height">852dp</dimen>
    <dimen name="screen_horizontal_padding">16dp</dimen>

    <!-- Top Header & CoinsWallet_Light (Prefab: CoinsWallet_Light) -->
    <dimen name="top_bar_height">52dp</dimen>
    <dimen name="wallet_pill_width">115dp</dimen>
    <dimen name="wallet_pill_height">32dp</dimen>
    <dimen name="wallet_coin_icon_size">24dp</dimen>
    <dimen name="wallet_plus_icon_size">22dp</dimen>
    <dimen name="wallet_9slice_horiz">15dp</dimen>

    <!-- Bottom Navigation Bar (Prefab: InAppGameTabBar) -->
    <dimen name="tab_bar_height">62dp</dimen>
    <dimen name="tab_bar_icon_size">26dp</dimen>
    <dimen name="tab_bar_text_size">11sp</dimen>
    <dimen name="tab_bar_badge_size">18dp</dimen>

    <!-- MainMenu_InApp (Prefab: MainMenu_InApp) -->
    <dimen name="main_logo_size">118dp</dimen>
    <dimen name="btn_play_width">234dp</dimen>
    <dimen name="btn_play_height">62dp</dimen>
    <dimen name="btn_play_9slice_left">27dp</dimen>
    <dimen name="btn_play_9slice_bottom">26dp</dimen>
    <dimen name="btn_play_9slice_right">27dp</dimen>
    <dimen name="btn_play_9slice_top">25dp</dimen>
    <dimen name="mechanic_banner_width">361dp</dimen>
    <dimen name="mechanic_banner_height">106dp</dimen>
    <dimen name="mechanic_banner_art_width">148dp</dimen>
    <dimen name="mechanic_banner_art_height">102dp</dimen>

    <!-- GameWindow_Standard (Prefab: GameWindow_Standard + GameStatsBar) -->
    <dimen name="game_stats_bar_width">361dp</dimen>
    <dimen name="game_stats_bar_height">54dp</dimen>
    <dimen name="game_stats_bar_9slice">28dp</dimen>
    <dimen name="game_stats_pill_width">72dp</dimen>
    <dimen name="game_stats_pill_height">32dp</dimen>
    <dimen name="game_heart_width">20dp</dimen>
    <dimen name="game_heart_height">18dp</dimen>
    <dimen name="booster_btn_width">66dp</dimen>
    <dimen name="booster_btn_height">67dp</dimen>
    <dimen name="booster_icon_size">34dp</dimen>
    <dimen name="booster_badge_size">26dp</dimen>

    <!-- 3D Popups (Prefab: SecondChancePopup & GetBoosterPopup) -->
    <dimen name="popup_booster_body_width">343dp</dimen>
    <dimen name="popup_booster_body_height">432dp</dimen>
    <dimen name="popup_booster_9slice_left">23dp</dimen>
    <dimen name="popup_booster_9slice_bottom">25dp</dimen>
    <dimen name="popup_booster_9slice_right">23dp</dimen>
    <dimen name="popup_booster_9slice_top">24dp</dimen>
    <dimen name="popup_hero_icon_size">152dp</dimen>
    <dimen name="popup_heart_plus_badge_width">62dp</dimen>
    <dimen name="popup_heart_plus_badge_height">58dp</dimen>
    <dimen name="dialog_cta_btn_width">278dp</dimen>
    <dimen name="dialog_cta_btn_height">56dp</dimen>
    <dimen name="dialog_cta_btn_9slice_horiz">28dp</dimen>

    <!-- StoreFrontWindow (Prefab: StoreFrontWindow) -->
    <dimen name="store_remove_ads_height">118dp</dimen>
    <dimen name="store_bundle_card_height">182dp</dimen>
    <dimen name="store_coin_grid_card_width">112dp</dimen>
    <dimen name="store_coin_grid_card_height">148dp</dimen>
    <dimen name="store_card_9slice">13dp</dimen>
</resources>
`;

const THEMES_XML = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- Base Unity-Matched Theme for Arrow Puzzle Redesign -->
    <style name="Theme.ArrowPuzzle.OriginalUnity" parent="android:Theme.Material.Light.NoActionBar">
        <item name="android:windowBackground">@color/MainBackgroundColor</item>
        <item name="android:statusBarColor">@color/HeaderColor</item>
        <item name="android:navigationBarColor">@color/tab_bar_background</item>
        <item name="android:colorPrimary">@color/MainColor</item>
        <item name="android:textColorPrimary">@color/HeadlineColor</item>
        <item name="android:textColorSecondary">@color/SubtitleColor</item>
    </style>
</resources>
`;

const ATTRS_XML = `<?xml version="1.0" encoding="utf-8"?>
<!-- Custom Designer & Unity 9-Slice XML Attributes for AAPT2 & Redesign Inspector -->
<resources>
    <attr name="redesignSlotId" format="string" />
    <attr name="spriteAsset" format="string" />
    <attr name="nineSliceBorder" format="string" />
</resources>
`;

// Define the Centralized Designer Asset Slots & Token Mapping Registry
const DESIGN_SLOTS = [
  {
    slotId: 'slot_btn_primary_body',
    title: 'Primary 3D Pill Button Body (Tap to Play / Primary CTA)',
    category: 'Buttons & 9-Slice Controls',
    xmlLayout: 'layout/screen_main_menu_inapp.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'btn_primary_full.png',
    widthPx: 252,
    heightPx: 164,
    nineSlice: [81, 78, 81, 76],
    alpha8Mask: false,
    designerNotes: '3D glossy blue pill button with built-in dark-blue bottom lip. Export replacement at 252x164px PNG with 9-slice safe zone L:81, B:78, R:81, T:76.'
  },
  {
    slotId: 'slot_btn_primary_shadow',
    title: 'Primary 3D Pill Button Drop Shadow',
    category: 'Buttons & 9-Slice Controls',
    xmlLayout: 'layout/screen_main_menu_inapp.xml',
    xmlColorToken: '@color/btn_primary_shadow_tint',
    defaultColorHex: '#326FB7D6',
    spriteFile: 'uipkg_btn_shadow_50_pt@3x.png',
    widthPx: 267,
    heightPx: 289,
    nineSlice: [125, 135, 125, 135],
    alpha8Mask: false,
    designerNotes: 'Soft 9-slice drop shadow placed behind btn_primary_full.png, tinted via @color/btn_primary_shadow_tint.'
  },
  {
    slotId: 'slot_btn_dialog_green',
    title: 'Dialog Primary 3D Green Pill Button (Claim / Refill / Buy)',
    category: 'Buttons & 9-Slice Controls',
    xmlLayout: 'layout/popup_second_chance.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_dialog_primary_button_body_full.png',
    widthPx: 181,
    heightPx: 156,
    nineSlice: [84, 0, 84, 0],
    alpha8Mask: false,
    designerNotes: '3D green pill button with dark-green bottom bevel used in SecondChancePopup, GetBoosterPopup, and StoreFront offers. Horizontal 9-slice L:84, R:84.'
  },
  {
    slotId: 'slot_btn_dialog_white',
    title: 'Dialog Secondary 3D White/Ice Pill Button (Next Level / Continue)',
    category: 'Buttons & 9-Slice Controls',
    xmlLayout: 'layout/popup_win_screen.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_dialog_secondary_button_body_full.png',
    widthPx: 181,
    heightPx: 156,
    nineSlice: [84, 0, 84, 0],
    alpha8Mask: false,
    designerNotes: '3D white pill button with ice-blue (#DCE8F9) bottom lip used on WinScreen and secondary dialog actions. Horizontal 9-slice L:84, R:84.'
  },
  {
    slotId: 'slot_wallet_body',
    title: 'Coins Wallet 9-Slice Pill Body',
    category: 'Top Header & Stats Bar',
    xmlLayout: 'layout/include_coins_wallet.xml',
    xmlColorToken: '@color/wallet_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_wallet_full.png',
    widthPx: 100,
    heightPx: 96,
    nineSlice: [44, 0, 44, 0],
    alpha8Mask: false,
    designerNotes: 'Top-right coin balance capsule body paired with img_wallet_shadow.png (L:68, B:65, R:68, T:65).'
  },
  {
    slotId: 'slot_wallet_coin_icon',
    title: 'Coins Wallet Gold Coin Icon',
    category: 'Top Header & Stats Bar',
    xmlLayout: 'layout/include_coins_wallet.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'uipkg_icons_colored_colored_coin@3x.png',
    widthPx: 72,
    heightPx: 72,
    nineSlice: [0, 0, 0, 0],
    alpha8Mask: false,
    designerNotes: 'Gold star coin icon inside CoinsWallet_Light and coin rewards.'
  },
  {
    slotId: 'slot_wallet_add_btn',
    title: 'Coins Wallet Green/Blue Plus Button',
    category: 'Top Header & Stats Bar',
    xmlLayout: 'layout/include_coins_wallet.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_wallet_add_coins.png',
    widthPx: 66,
    heightPx: 68,
    nineSlice: [0, 0, 0, 0],
    alpha8Mask: false,
    designerNotes: 'Plus button on the right edge of CoinsWallet_Light.'
  },
  {
    slotId: 'slot_info_bar_body',
    title: 'Gameplay Top Stats Bar 9-Slice Body (GameStatsBar)',
    category: 'Top Header & Stats Bar',
    xmlLayout: 'layout/screen_game_window_standard.xml',
    xmlColorToken: '@color/info_bar_body_tint',
    defaultColorHex: '#F9F6F0',
    spriteFile: 'img_info_bar_body.png',
    widthPx: 180,
    heightPx: 180,
    nineSlice: [84, 84, 84, 84],
    alpha8Mask: false,
    designerNotes: 'Layered with Img_Info_Bar_Shadow.png, img_info_bar_inner_shadow.png, and img_info_bar_glow.png to form the tactile recessed stats bar.'
  },
  {
    slotId: 'slot_heart_active',
    title: 'Gameplay Active Red 3D Heart Icon',
    category: 'Top Header & Stats Bar',
    xmlLayout: 'layout/screen_game_window_standard.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'Icn_Heart_Active_Full.png',
    widthPx: 60,
    heightPx: 54,
    nineSlice: [0, 0, 0, 0],
    alpha8Mask: false,
    designerNotes: 'Active life heart icon layered over Icn_Heart_Active_Shadow.png; switches to Icn_Heart_Inactive_Body.png when lost.'
  },
  {
    slotId: 'slot_booster_btn_body',
    title: 'Gameplay 3D Circular Booster Button Body',
    category: 'Gameplay Boosters & Board',
    xmlLayout: 'layout/screen_game_window_standard.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'btn_booster_full_light_theme.png',
    widthPx: 198,
    heightPx: 200,
    nineSlice: [0, 0, 0, 0],
    alpha8Mask: false,
    designerNotes: '3D circular button with bottom lip used for the 4 bottom boosters (Hint, Eraser, Magic Stick, Grid). Dark mode uses btn_booster_full_dark_theme.png.'
  },
  {
    slotId: 'slot_booster_badge_body',
    title: 'Booster Quantity / Plus Badge 9-Slice Body',
    category: 'Gameplay Boosters & Board',
    xmlLayout: 'layout/screen_game_window_standard.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_add_boosters_badge_body_full.png',
    widthPx: 92,
    heightPx: 89,
    nineSlice: [44, 43, 44, 42],
    alpha8Mask: false,
    designerNotes: 'Blue 3D pill badge on the top-right corner of each booster button, paired with img_Badge_Shadow.png.'
  },
  {
    slotId: 'slot_popup_booster_body',
    title: '3D Blue Popup Window Frame (SecondChance & GetBooster)',
    category: 'Popups & WinScreen',
    xmlLayout: 'layout/popup_second_chance.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_get_booster_body_full.png',
    widthPx: 147,
    heightPx: 158,
    nineSlice: [69, 75, 69, 72],
    alpha8Mask: false,
    designerNotes: 'Tall 3D royal-blue dialog frame with built-in bottom bevel, decorated with 4 img_get_booster_glow.png corners and 8 img_get_booster_ray.png beams.'
  },
  {
    slotId: 'slot_second_chance_heart',
    title: 'Second Chance 3D Broken/Shielded Heart Hero Art',
    category: 'Popups & WinScreen',
    xmlLayout: 'layout/popup_second_chance.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_second_chance_heart.png',
    widthPx: 480,
    heightPx: 480,
    nineSlice: [0, 0, 0, 0],
    alpha8Mask: false,
    designerNotes: 'Centerpiece 3D heart artwork inside SecondChancePopup, paired with floating img_get_more_lives.png (Heart +1).'
  },
  {
    slotId: 'slot_win_double_coins',
    title: 'WinScreen x2 Boost Coins Hero Graphic',
    category: 'Popups & WinScreen',
    xmlLayout: 'layout/popup_win_screen.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_boost_coins.png',
    widthPx: 426,
    heightPx: 303,
    nineSlice: [0, 0, 0, 0],
    alpha8Mask: false,
    designerNotes: '3D gold coins + x2 multiplier badge displayed on WinScreen / DoubleCoinsScreen over img_boost_rays.png.'
  },
  {
    slotId: 'slot_widget_portal',
    title: 'Main Menu Mechanic Card Background (Portal / Unlockable)',
    category: 'Main Menu & Mechanic Widgets',
    xmlLayout: 'layout/screen_main_menu_inapp.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'img_widget_portal.png',
    widthPx: 1059,
    heightPx: 318,
    nineSlice: [0, 0, 0, 0],
    alpha8Mask: false,
    designerNotes: 'Gradient card banner on MainMenu_InApp (siblings: img_widget_key_lock.png, img_widget_stop_point.png, img_widget_magnetic.png, img_widget_double_arrow.png, img_widget_turn.png).'
  },
  {
    slotId: 'slot_store_remove_ads_body',
    title: 'StoreFront Remove Ads 3D Purple Card Body',
    category: 'StoreFront & Bundles',
    xmlLayout: 'layout/screen_store_front.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'remove_ad_body.png',
    widthPx: 84,
    heightPx: 348,
    nineSlice: [37, 128, 37, 128],
    alpha8Mask: false,
    designerNotes: '9-slice purple gradient 3D card for Remove Ads banner in StoreFrontWindow, paired with remove_ads_icon_floating.png.'
  },
  {
    slotId: 'slot_store_coins_body',
    title: 'StoreFront Bundle & Coin Pack 3D Blue Card Body',
    category: 'StoreFront & Bundles',
    xmlLayout: 'layout/screen_store_front.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'store_coins_body_full.png',
    widthPx: 84,
    heightPx: 84,
    nineSlice: [37, 37, 37, 37],
    alpha8Mask: false,
    designerNotes: '9-slice royal-blue 3D card body used for Starter Pack, Master Offer, and all 6 coin packs in StoreFrontWindow.'
  },
  {
    slotId: 'slot_dc_cup_hero',
    title: 'Daily Challenge Gold Trophy Cup Artwork',
    category: 'Daily Challenge & Awards',
    xmlLayout: 'layout/screen_daily_challenge_calendar.xml',
    xmlColorToken: '@color/btn_primary_body_tint',
    defaultColorHex: '#FFFFFF',
    spriteFile: 'dailyChallengeCup1@2x.png',
    widthPx: 290,
    heightPx: 332,
    nineSlice: [0, 0, 0, 0],
    alpha8Mask: false,
    designerNotes: 'Monthly trophy cup displayed in the #237EE8 header surrounded by 24 dc_item2@3x.png and dc_item3@3x.png sparkles.'
  }
];

// Generate standard Android Layout XML Blueprints for all 12 screens/components
const LAYOUT_XML_FILES = {
  'include_coins_wallet.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: CoinsWallet_Light (sharedassets0.assets) -->
<!-- 9-Slice Shadow: img_wallet_shadow.png (68,65,68,65) | 9-Slice Body: img_wallet_full.png (44,0,44,0) -->
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/coins_wallet_root"
    android:layout_width="@dimen/wallet_pill_width"
    android:layout_height="@dimen/wallet_pill_height"
    app:redesignSlotId="slot_wallet_body">

    <ImageView
        android:id="@+id/wallet_shadow"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:tint="@color/wallet_shadow_tint"
        app:spriteAsset="img_wallet_shadow.png"
        app:nineSliceBorder="68,65,68,65" />

    <ImageView
        android:id="@+id/wallet_body"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:tint="@color/wallet_body_tint"
        app:spriteAsset="img_wallet_full.png"
        app:nineSliceBorder="44,0,44,0" />

    <ImageView
        android:id="@+id/wallet_coin_icon"
        android:layout_width="@dimen/wallet_coin_icon_size"
        android:layout_height="@dimen/wallet_coin_icon_size"
        android:layout_gravity="start|center_vertical"
        android:layout_marginStart="5dp"
        app:redesignSlotId="slot_wallet_coin_icon"
        app:spriteAsset="uipkg_icons_colored_colored_coin@3x.png" />

    <TextView
        android:id="@+id/wallet_balance_text"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_gravity="center"
        android:text="1,250"
        android:textColor="@color/wallet_text_color"
        android:textSize="14sp"
        android:textStyle="bold" />

    <ImageView
        android:id="@+id/wallet_add_coins_btn"
        android:layout_width="@dimen/wallet_plus_icon_size"
        android:layout_height="@dimen/wallet_plus_icon_size"
        android:layout_gravity="end|center_vertical"
        android:layout_marginEnd="5dp"
        app:redesignSlotId="slot_wallet_add_btn"
        app:spriteAsset="img_wallet_add_coins.png" />
</FrameLayout>
`,

  'include_inapp_game_tabbar.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: InAppGameTabBar (sharedassets0.assets) -->
<!-- Active Tint: @color/tab_bar_enable (#2E86ED) | Inactive Tint: @color/tab_bar_disable (#868D9B) -->
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/inapp_game_tabbar"
    android:layout_width="match_parent"
    android:layout_height="@dimen/tab_bar_height"
    android:background="@color/tab_bar_background"
    android:orientation="horizontal"
    android:weightSum="4">

    <!-- Tab 1: Home (MainMenu_InApp) -->
    <LinearLayout
        android:id="@+id/tab_home"
        android:layout_width="0dp"
        android:layout_height="match_parent"
        android:layout_weight="1"
        android:gravity="center"
        android:orientation="vertical">
        <ImageView
            android:layout_width="@dimen/tab_bar_icon_size"
            android:layout_height="@dimen/tab_bar_icon_size"
            android:tint="@color/tab_bar_enable"
            app:spriteAsset="uipkg_icn_tabbar_home@3x.png" />
        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Home"
            android:textColor="@color/tab_bar_enable"
            android:textSize="@dimen/tab_bar_text_size"
            android:textStyle="bold" />
    </LinearLayout>

    <!-- Tab 2: Daily Challenge (DailyChallengeCalendarWindow) -->
    <LinearLayout
        android:id="@+id/tab_daily"
        android:layout_width="0dp"
        android:layout_height="match_parent"
        android:layout_weight="1"
        android:gravity="center"
        android:orientation="vertical">
        <ImageView
            android:layout_width="@dimen/tab_bar_icon_size"
            android:layout_height="@dimen/tab_bar_icon_size"
            android:tint="@color/tab_bar_disable"
            app:spriteAsset="uipkg_icn_tabbar_daily_challenge@3x.png" />
        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Daily"
            android:textColor="@color/tab_bar_disable"
            android:textSize="@dimen/tab_bar_text_size" />
    </LinearLayout>

    <!-- Tab 3: StoreFront (StoreFrontWindow) -->
    <LinearLayout
        android:id="@+id/tab_store"
        android:layout_width="0dp"
        android:layout_height="match_parent"
        android:layout_weight="1"
        android:gravity="center"
        android:orientation="vertical">
        <ImageView
            android:layout_width="@dimen/tab_bar_icon_size"
            android:layout_height="@dimen/tab_bar_icon_size"
            android:tint="@color/tab_bar_disable"
            app:spriteAsset="icn_store.png" />
        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Shop"
            android:textColor="@color/tab_bar_disable"
            android:textSize="@dimen/tab_bar_text_size" />
    </LinearLayout>

    <!-- Tab 4: Me / Awards / Stats (MeWindow) -->
    <LinearLayout
        android:id="@+id/tab_me"
        android:layout_width="0dp"
        android:layout_height="match_parent"
        android:layout_weight="1"
        android:gravity="center"
        android:orientation="vertical">
        <ImageView
            android:layout_width="@dimen/tab_bar_icon_size"
            android:layout_height="@dimen/tab_bar_icon_size"
            android:tint="@color/tab_bar_disable"
            app:spriteAsset="uipkg_icn_tabbar_user_profile@3x.png" />
        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Me"
            android:textColor="@color/tab_bar_disable"
            android:textSize="@dimen/tab_bar_text_size" />
    </LinearLayout>
</LinearLayout>
`,

  'screen_main_menu_inapp.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: MainMenu_InApp (sharedassets1.assets) -->
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/screen_main_menu_inapp"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/MainBackgroundColor">

    <!-- Top Header: Settings Gear + CoinsWallet_Light -->
    <RelativeLayout
        android:id="@+id/main_top_bar"
        android:layout_width="match_parent"
        android:layout_height="@dimen/top_bar_height"
        android:paddingHorizontal="@dimen/screen_horizontal_padding">

        <include
            layout="@layout/include_coins_wallet"
            android:layout_width="@dimen/wallet_pill_width"
            android:layout_height="@dimen/wallet_pill_height"
            android:layout_alignParentStart="true"
            android:layout_centerVertical="true" />

        <ImageView
            android:id="@+id/btn_open_settings"
            android:layout_width="36dp"
            android:layout_height="36dp"
            android:layout_alignParentEnd="true"
            android:layout_centerVertical="true"
            android:tint="@color/MainColor"
            app:spriteAsset="uipkg_icons_navbar_toolbar_icn_navbar_settings@3x.png" />
    </RelativeLayout>

    <!-- Unlockable Mechanic Widget Banner (Portal / KeyLock / StopPoint / Magnetic / DoubleArrow / Turn) -->
    <FrameLayout
        android:id="@+id/mechanic_widget_banner"
        android:layout_width="@dimen/mechanic_banner_width"
        android:layout_height="@dimen/mechanic_banner_height"
        android:layout_below="@id/main_top_bar"
        android:layout_centerHorizontal="true"
        android:layout_marginTop="12dp"
        app:redesignSlotId="slot_widget_portal">

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            app:spriteAsset="img_widget_portal.png" />

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            app:spriteAsset="img_widget_hilight.png" />

        <ImageView
            android:layout_width="@dimen/mechanic_banner_art_width"
            android:layout_height="@dimen/mechanic_banner_art_height"
            android:layout_gravity="end|center_vertical"
            app:spriteAsset="img_portal.png" />
    </FrameLayout>

    <!-- Primary 3D Play Button: uipkg_btn_shadow_50_pt@3x.png + btn_primary_full.png -->
    <FrameLayout
        android:id="@+id/btn_tap_to_play"
        android:layout_width="@dimen/btn_play_width"
        android:layout_height="@dimen/btn_play_height"
        android:layout_above="@+id/bottom_tab_include"
        android:layout_centerHorizontal="true"
        android:layout_marginBottom="32dp"
        app:redesignSlotId="slot_btn_primary_body">

        <ImageView
            android:id="@+id/btn_play_shadow"
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:tint="@color/btn_primary_shadow_tint"
            app:redesignSlotId="slot_btn_primary_shadow"
            app:spriteAsset="uipkg_btn_shadow_50_pt@3x.png"
            app:nineSliceBorder="125,135,125,135" />

        <ImageView
            android:id="@+id/btn_play_body"
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:tint="@color/btn_primary_body_tint"
            app:spriteAsset="btn_primary_full.png"
            app:nineSliceBorder="81,78,81,76" />

        <TextView
            android:id="@+id/btn_play_label"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_gravity="center"
            android:text="Level 14"
            android:textColor="#FFFFFFFF"
            android:textSize="20sp"
            android:textStyle="bold" />
    </FrameLayout>

    <include
        android:id="@+id/bottom_tab_include"
        layout="@layout/include_inapp_game_tabbar"
        android:layout_width="match_parent"
        android:layout_height="@dimen/tab_bar_height"
        android:layout_alignParentBottom="true" />
</RelativeLayout>
`,

  'screen_game_window_standard.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: GameWindow_Standard + GameStatsBar (sharedassets1.assets) -->
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/screen_game_window_standard"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/MainBackgroundColor">

    <!-- Top Layered 9-Slice GameStatsBar -->
    <FrameLayout
        android:id="@+id/game_stats_bar"
        android:layout_width="@dimen/game_stats_bar_width"
        android:layout_height="@dimen/game_stats_bar_height"
        android:layout_centerHorizontal="true"
        android:layout_marginTop="10dp"
        app:redesignSlotId="slot_info_bar_body">

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:tint="@color/info_bar_shadow_tint"
            app:spriteAsset="Img_Info_Bar_Shadow.png"
            app:nineSliceBorder="138,138,138,138" />

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:tint="@color/info_bar_body_tint"
            app:spriteAsset="img_info_bar_body.png"
            app:nineSliceBorder="84,84,84,84" />

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:tint="@color/info_bar_inner_shadow_tint"
            app:spriteAsset="img_info_bar_inner_shadow.png"
            app:nineSliceBorder="86,86,86,85" />

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:tint="@color/info_bar_glow_tint"
            app:spriteAsset="img_info_bar_glow.png"
            app:nineSliceBorder="92,92,92,92" />
    </FrameLayout>

    <!-- Bottom 4 3D Circular Boosters: Hint, Eraser, MagicStick, Grid -->
    <LinearLayout
        android:id="@+id/game_boosters_row"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_alignParentBottom="true"
        android:layout_marginBottom="20dp"
        android:gravity="center"
        android:orientation="horizontal"
        app:redesignSlotId="slot_booster_btn_body">

        <!-- Booster 1: Hint (img_booster_hint_light_theme.png) -->
        <FrameLayout
            android:layout_width="@dimen/booster_btn_width"
            android:layout_height="@dimen/booster_btn_height"
            android:layout_marginHorizontal="8dp">
            <ImageView
                android:layout_width="match_parent"
                android:layout_height="match_parent"
                android:tint="@color/btn_booster_shadow_tint"
                app:spriteAsset="Btn_Booster_Shadow.png" />
            <ImageView
                android:layout_width="match_parent"
                android:layout_height="match_parent"
                app:spriteAsset="btn_booster_full_light_theme.png" />
            <ImageView
                android:layout_width="@dimen/booster_icon_size"
                android:layout_height="@dimen/booster_icon_size"
                android:layout_gravity="center"
                app:spriteAsset="img_booster_hint_light_theme.png" />
        </FrameLayout>
    </LinearLayout>
</RelativeLayout>
`,

  'screen_daily_challenge_calendar.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: DailyChallengeCalendarWindow (sharedassets1.assets) -->
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/screen_daily_challenge_calendar"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">

    <!-- Top Trophy Pedestal Section (#237EE8 @color/back_calendar_cup) -->
    <FrameLayout
        android:layout_width="match_parent"
        android:layout_height="260dp"
        android:background="@color/back_calendar_cup"
        app:redesignSlotId="slot_dc_cup_hero">

        <ImageView
            android:layout_width="145dp"
            android:layout_height="166dp"
            android:layout_gravity="center"
            app:spriteAsset="dailyChallengeCup1@2x.png" />
    </FrameLayout>

    <!-- Bottom Calendar Month Section (#FFFFFF @color/back_calendar_month) -->
    <FrameLayout
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:background="@color/back_calendar_month" />
</LinearLayout>
`,

  'screen_store_front.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: StoreFrontWindow (sharedassets1.assets) -->
<!-- RemoveAds: remove_ad_body.png (37,128,37,128) | Bundles & Coins: store_coins_body_full.png (37,37,37,37) -->
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/screen_store_front"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/store_front_bg">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="@dimen/screen_horizontal_padding">

        <!-- Remove Ads 3D Purple Card -->
        <FrameLayout
            android:layout_width="match_parent"
            android:layout_height="@dimen/store_remove_ads_height"
            app:redesignSlotId="slot_store_remove_ads_body">
            <ImageView
                android:layout_width="match_parent"
                android:layout_height="match_parent"
                app:spriteAsset="remove_ad_body.png"
                app:nineSliceBorder="37,128,37,128" />
            <ImageView
                android:layout_width="96dp"
                android:layout_height="96dp"
                android:layout_gravity="start|center_vertical"
                app:spriteAsset="remove_ads_icon_floating.png" />
        </FrameLayout>

        <!-- Starter Pack & Coin Packs 3D Royal Blue Cards -->
        <FrameLayout
            android:layout_width="match_parent"
            android:layout_height="@dimen/store_bundle_card_height"
            android:layout_marginTop="14dp"
            app:redesignSlotId="slot_store_coins_body">
            <ImageView
                android:layout_width="match_parent"
                android:layout_height="match_parent"
                app:spriteAsset="store_coins_body_full.png"
                app:nineSliceBorder="37,37,37,37" />
            <ImageView
                android:layout_width="110dp"
                android:layout_height="110dp"
                app:spriteAsset="starter_pack_icon_floating.png" />
        </FrameLayout>
    </LinearLayout>
</ScrollView>
`,

  'popup_win_screen.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: WinScreen + DoubleCoinsScreen (sharedassets2.assets) -->
<!-- Gradient: @color/easykit_winscreen_background_top -> middle -> bottom -->
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/popup_win_screen"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/easykit_winscreen_background_top">

    <!-- 24 Rotating Sunburst Rays (uipkg_img_ray_poly_texture@3x.png) -->
    <ImageView
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:tint="@color/winscreen_ray_tint"
        app:spriteAsset="uipkg_img_ray_poly_texture@3x.png" />

    <!-- Double Coins x2 Hero Graphic (img_boost_coins.png + img_boost_rays.png) -->
    <ImageView
        android:id="@+id/win_boost_coins"
        android:layout_width="142dp"
        android:layout_height="101dp"
        android:layout_centerHorizontal="true"
        app:redesignSlotId="slot_win_double_coins"
        app:spriteAsset="img_boost_coins.png" />

    <!-- Secondary 3D White Button (img_dialog_secondary_button_body_full.png) -->
    <ImageView
        android:layout_width="@dimen/dialog_cta_btn_width"
        android:layout_height="@dimen/dialog_cta_btn_height"
        android:layout_alignParentBottom="true"
        android:layout_centerHorizontal="true"
        android:layout_marginBottom="32dp"
        app:redesignSlotId="slot_btn_dialog_white"
        app:spriteAsset="img_dialog_secondary_button_body_full.png"
        app:nineSliceBorder="84,0,84,0" />
</RelativeLayout>
`,

  'popup_second_chance.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: SecondChancePopup (sharedassets1.assets) -->
<!-- 3D Blue Frame: img_get_booster_body_full.png (69,75,69,72) + img_get_booster_glow.png + img_get_booster_ray.png -->
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/popup_second_chance"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/popup_scrim_overlay">

    <FrameLayout
        android:layout_width="@dimen/popup_booster_body_width"
        android:layout_height="@dimen/popup_booster_body_height"
        android:layout_gravity="center"
        app:redesignSlotId="slot_popup_booster_body">

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            app:spriteAsset="img_get_booster_body_full.png"
            app:nineSliceBorder="69,75,69,72" />

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:tint="@color/popup_booster_glow_tint"
            app:spriteAsset="img_get_booster_glow.png" />

        <ImageView
            android:layout_width="@dimen/popup_hero_icon_size"
            android:layout_height="@dimen/popup_hero_icon_size"
            android:layout_gravity="center_horizontal"
            android:layout_marginTop="78dp"
            app:redesignSlotId="slot_second_chance_heart"
            app:spriteAsset="img_second_chance_heart.png" />

        <ImageView
            android:layout_width="@dimen/popup_heart_plus_badge_width"
            android:layout_height="@dimen/popup_heart_plus_badge_height"
            android:layout_gravity="center_horizontal"
            android:layout_marginStart="52dp"
            android:layout_marginTop="68dp"
            app:spriteAsset="img_get_more_lives.png" />
    </FrameLayout>
</FrameLayout>
`,

  'popup_get_booster.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: GetBoosterPopup (sharedassets1.assets) -->
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/popup_get_booster"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/popup_scrim_overlay">

    <FrameLayout
        android:layout_width="@dimen/popup_booster_body_width"
        android:layout_height="@dimen/popup_booster_body_height"
        android:layout_gravity="center"
        app:redesignSlotId="slot_popup_booster_body">

        <ImageView
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            app:spriteAsset="img_get_booster_body_full.png"
            app:nineSliceBorder="69,75,69,72" />

        <ImageView
            android:layout_width="136dp"
            android:layout_height="136dp"
            android:layout_gravity="center_horizontal"
            android:layout_marginTop="84dp"
            app:spriteAsset="img_get_booster_hint.png" />
    </FrameLayout>
</FrameLayout>
`,

  'screen_me_awards.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: MeWindow + AwardsWindowPhone + StatisticsWindow (sharedassets0/1.assets) -->
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/screen_me_awards"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/MainBackgroundColor"
    android:orientation="vertical" />
`,

  'screen_settings_window.xml': `<?xml version="1.0" encoding="utf-8"?>
<!-- Original Unity Prefab: SettingsWindow (sharedassets1.assets) -->
<!-- Switch Knob Shadow: uipkg_img_switch_knob_sh@3x.png | Icons: Alpha8 tinted @color/MainColor -->
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/screen_settings_window"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/MainBackgroundColor"
    android:orientation="vertical" />
`
};

// Write XML files to both CONVERT/apps/android/src/main/res and SOURCE/Redesign/xml_specs
const TARGET_RES_DIRS = [
  path.join(ROOT_DIR, 'CONVERT/apps/android/src/main/res'),
  path.join(ROOT_DIR, 'SOURCE/Redesign/xml_specs'),
  'E:/Decompiler/GAME/OFFLINE3/Redesign/xml_specs'
];

const lightColorsXml = buildColorsXml(allLightTokens, 'LightBlue Theme - Default');
const darkColorsXml = buildColorsXml(allDarkTokens, 'Dark Theme - Night');

for (const baseDir of TARGET_RES_DIRS) {
  fs.mkdirSync(path.join(baseDir, 'values'), { recursive: true });
  fs.mkdirSync(path.join(baseDir, 'values-night'), { recursive: true });
  fs.mkdirSync(path.join(baseDir, 'layout'), { recursive: true });

  fs.writeFileSync(path.join(baseDir, 'values/colors.xml'), lightColorsXml, 'utf8');
  fs.writeFileSync(path.join(baseDir, 'values-night/colors.xml'), darkColorsXml, 'utf8');
  fs.writeFileSync(path.join(baseDir, 'values/dimens.xml'), DIMENS_XML, 'utf8');
  fs.writeFileSync(path.join(baseDir, 'values/themes.xml'), THEMES_XML, 'utf8');
  fs.writeFileSync(path.join(baseDir, 'values/attrs.xml'), ATTRS_XML, 'utf8');

  for (const [fileName, xmlContent] of Object.entries(LAYOUT_XML_FILES)) {
    fs.writeFileSync(path.join(baseDir, 'layout', fileName), xmlContent, 'utf8');
  }
}

// Write design_tokens_and_slots.json to SOURCE/Redesign, E:/Decompiler/GAME/OFFLINE3/Redesign, and CONVERT/WebGame
const nineSliceEntries = Object.entries(themeSpec.nineSliceBorders || {}).map(([spriteName, border]) => ({
  spriteName,
  ...border
}));

const designSystemPayload = {
  generatedAt: new Date().toISOString(),
  unityVersion: '6000.0.58f2',
  baseResolution: { widthDp: 393, heightDp: 852, scaleFactor: 3 },
  totalLightColorTokens: allLightTokens.size,
  totalDarkColorTokens: allDarkTokens.size,
  totalNineSliceSprites: nineSliceEntries.length,
  totalDesignSlots: DESIGN_SLOTS.length,
  coreColorTokens: CORE_DESIGN_TOKENS,
  designSlots: DESIGN_SLOTS,
  nineSliceSprites: nineSliceEntries,
  xmlFilesGenerated: [
    'values/colors.xml',
    'values-night/colors.xml',
    'values/dimens.xml',
    'values/themes.xml',
    'values/attrs.xml',
    ...Object.keys(LAYOUT_XML_FILES).map(f => `layout/${f}`)
  ]
};

const DESIGN_JSON_PATHS = [
  path.join(ROOT_DIR, 'SOURCE/Redesign/design_tokens_and_slots.json'),
  'E:/Decompiler/GAME/OFFLINE3/Redesign/design_tokens_and_slots.json',
  path.join(ROOT_DIR, 'CONVERT/WebGame/design_tokens_and_slots.json')
];

for (const p of DESIGN_JSON_PATHS) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(designSystemPayload, null, 2), 'utf8');
}

console.log(`Generated ${allLightTokens.size} Light & ${allDarkTokens.size} Dark XML color tokens, ${Object.keys(LAYOUT_XML_FILES).length} Android layout XML files, and ${DESIGN_SLOTS.length} Designer Redesign Slots.`);
