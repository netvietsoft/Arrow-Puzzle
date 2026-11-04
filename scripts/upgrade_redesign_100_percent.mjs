import fs from 'fs';
import path from 'path';

const ROOT_DIR = 'E:/Decompiler/GAME/OFFLINE3/Arrow Puzzle';
const HTML_PATH = path.join(ROOT_DIR, 'SOURCE/Redesign/index.html');
const DESIGN_JSON_PATH = path.join(ROOT_DIR, 'SOURCE/Redesign/design_tokens_and_slots.json');

let html = fs.readFileSync(HTML_PATH, 'utf8');
const designSys = JSON.parse(fs.readFileSync(DESIGN_JSON_PATH, 'utf8'));

// 1. Inject 100% Original Unity XML Color Variables & 3D/9-Slice Sprite Layer CSS before </style>
const UNITY_EXACT_CSS = `
    /* ======================================================================
       100% ORIGINAL UNITY XML COLOR TOKENS & 9-SLICE / 3D SPRITE SYSTEM
       ====================================================================== */
    .orig-phone {
      --MainBackgroundColor: #F3F6FA;
      --HeaderColor: #F3F6FA;
      --MainColor: #2E86ED;
      --HeadlineColor: #0A2049;
      --SubtitleColor: #868D9B;
      --SurfaceCardColor: #FFFFFF;
      --SurfacePillColor: #F0F4F9;
      --DividerLineColor: #DCE1EB;
      --tab_bar_background: #FFFFFF;
      --tab_bar_enable: #2E86ED;
      --tab_bar_disable: #868D9B;
      --info_bar_body_tint: #F9F6F0;
      --back_calendar_cup: #237EE8;
      --back_calendar_month: #FFFFFF;
      --store_front_bg: #DCE8F9;
      --easykit_winscreen_background_top: #0D6FE1;
      --easykit_winscreen_background_middle: #2BBCFF;
      --easykit_winscreen_background_bottom: #0D6FE1;
      background: var(--MainBackgroundColor) !important;
      color: var(--HeadlineColor) !important;
    }
    .orig-phone.dark-theme {
      --MainBackgroundColor: #10142A;
      --HeaderColor: #10142A;
      --MainColor: #3E95FF;
      --HeadlineColor: #FFFFFF;
      --SubtitleColor: #8E97B4;
      --SurfaceCardColor: #1B2140;
      --SurfacePillColor: #202446;
      --DividerLineColor: #2A3158;
      --tab_bar_background: #181D38;
      --tab_bar_enable: #3E95FF;
      --tab_bar_disable: #687193;
      --info_bar_body_tint: #191F3C;
      --back_calendar_cup: #1859B4;
      --back_calendar_month: #181D38;
      --store_front_bg: #10142A;
    }

    /* Alpha8 White-Mask Sprite Tinting (Exact Unity Image.m_Color behavior) */
    .unity-alpha-mask {
      display: inline-block;
      background-color: var(--MainColor);
      -webkit-mask-size: contain;
      -webkit-mask-repeat: no-repeat;
      -webkit-mask-position: center;
      mask-size: contain;
      mask-repeat: no-repeat;
      mask-position: center;
      flex-shrink: 0;
    }

    /* Layered 3D Unity Sprite Button (btn_primary_full.png + uipkg_btn_shadow_50_pt@3x.png) */
    .unity-3d-btn {
      position: relative;
      height: 58px;
      border: none;
      background: transparent;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0 24px 5px;
      transition: transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1);
      z-index: 2;
    }
    .unity-3d-btn:active { transform: translateY(2px) scale(0.96); }
    .unity-3d-btn .u-btn-shadow {
      position: absolute;
      inset: -10px -12px -16px -12px;
      width: calc(100% + 24px);
      height: calc(100% + 26px);
      object-fit: fill;
      pointer-events: none;
      opacity: 0.72;
      z-index: 0;
    }
    .unity-3d-btn .u-btn-body {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: fill;
      pointer-events: none;
      z-index: 1;
    }
    .unity-3d-btn .u-btn-content {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      font-weight: 900;
      font-size: 17px;
      text-shadow: 0 1.5px 2px rgba(10, 32, 73, 0.38);
      line-height: 1.15;
    }
    .unity-3d-btn.secondary-white .u-btn-content {
      color: #2E86ED;
      text-shadow: none;
    }

    /* Layered CoinsWallet_Light (img_wallet_shadow.png + img_wallet_full.png) */
    .unity-wallet-pill {
      position: relative;
      width: 116px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 4px 0 5px;
      cursor: pointer;
      transition: transform 0.15s;
    }
    .unity-wallet-pill .w-sh {
      position: absolute;
      inset: -6px -8px -8px -8px;
      width: calc(100% + 16px);
      height: calc(100% + 14px);
      object-fit: fill;
      opacity: 0.22;
      pointer-events: none;
    }
    .unity-wallet-pill .w-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: fill;
      pointer-events: none;
    }
    .orig-phone.dark-theme .unity-wallet-pill .w-bg {
      filter: brightness(0.22) saturate(1.4);
    }

    /* Layered GameStatsBar (Img_Info_Bar_Shadow + img_info_bar_body + inner_shadow + glow) */
    .unity-stats-bar {
      position: relative;
      margin: 4px 10px 2px;
      height: 50px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      z-index: 10;
    }
    .unity-stats-bar .sb-layer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: fill;
      pointer-events: none;
    }
    .unity-stats-bar .sb-shadow {
      inset: -8px -8px -12px -8px;
      width: calc(100% + 16px);
      height: calc(100% + 20px);
      opacity: 0.25;
    }
    .orig-phone.dark-theme .unity-stats-bar .sb-body {
      filter: brightness(0.18) hue-rotate(190deg);
    }
    .unity-recessed-pill {
      position: relative;
      z-index: 2;
      background: var(--SurfacePillColor);
      border-radius: 999px;
      padding: 4px 10px;
      display: flex;
      align-items: center;
      gap: 5px;
      box-shadow: inset 0 2px 4px rgba(10, 32, 73, 0.08);
      font-size: 12.5px;
      font-weight: 900;
    }

    /* Layered 3D Circular Gameplay Booster Button */
    .unity-booster-slot {
      position: relative;
      width: 68px;
      height: 69px;
      border: none;
      background: transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .unity-booster-slot:active { transform: translateY(2px) scale(0.92); }
    .unity-booster-slot.active-tool { animation: boosterWobble 0.9s ease-in-out infinite; }
    .unity-booster-slot .b-sh {
      position: absolute;
      inset: 2px -2px -5px -2px;
      width: calc(100% + 4px);
      height: calc(100% + 3px);
      object-fit: contain;
      opacity: 0.65;
      pointer-events: none;
    }
    .unity-booster-slot .b-body {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      pointer-events: none;
    }
    .unity-booster-slot .b-ic {
      position: relative;
      z-index: 2;
      width: 34px;
      height: 34px;
      object-fit: contain;
      margin-bottom: 3px;
    }
    .unity-booster-slot .b-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      width: 26px;
      height: 25px;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 900;
    }
    .unity-booster-slot .b-badge img.bb-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: fill;
    }
    .unity-booster-slot .b-badge span { position: relative; z-index: 2; }

    /* 3D Blue Popup Frame (SecondChancePopup & GetBoosterPopup: img_get_booster_body_full.png) */
    .unity-blue-popup {
      position: relative;
      width: 336px;
      min-height: 410px;
      padding: 24px 20px 22px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      text-align: center;
      color: #FFFFFF;
      animation: popupSpringIn 0.36s cubic-bezier(0.34, 1.56, 0.64, 1);
      overflow: hidden;
      border-radius: 30px;
    }
    .unity-blue-popup .ubp-body {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: fill;
      z-index: 0;
      pointer-events: none;
    }
    .unity-blue-popup .ubp-glow {
      position: absolute;
      width: 180px;
      height: 180px;
      object-fit: contain;
      opacity: 0.55;
      pointer-events: none;
      z-index: 1;
    }
    .unity-blue-popup .ubp-rays {
      position: absolute;
      top: 58px;
      width: 250px;
      height: 250px;
      object-fit: contain;
      opacity: 0.45;
      animation: raysSpinSlow 10s linear infinite;
      pointer-events: none;
      z-index: 1;
    }

    /* Designer Slot Highlight Outline when Inspect Mode is active */
    .designer-inspect-on [data-slot-id] {
      outline: 1.5px dashed rgba(245, 158, 11, 0.85);
      outline-offset: 2px;
    }
    [data-slot-id].slot-selected {
      outline: 2.5px solid #10b981 !important;
      outline-offset: 2px;
    }
`;

html = html.replace('  </style>', UNITY_EXACT_CSS + '\n  </style>');

// 2. Add "5. 🎨 Designer Redesign & XML Inspector" button in the top studio bar
html = html.replace(
  `<button class="mode-pill" onclick="setStudioMode('nextai-only', this)">4. Giao Diện Mới (NextAI)</button>`,
  `<button class="mode-pill" onclick="setStudioMode('nextai-only', this)">4. Giao Diện Mới (NextAI)</button>
      <button class="mode-pill" id="btnToggleInspect" onclick="toggleDesignerInspectMode(this)" style="border:1px solid rgba(245,158,11,0.5); color:#fde68a;">5. 🎨 Chế Độ Redesign (Soi Slot &amp; Thay Nóng Asset/XML)</button>`
);

// 3. Upgrade the Right Panel to include the Live Designer Redesign Slot & XML Color Editor
const DESIGNER_PANEL_HTML = `
      <div class="panel-title" style="margin-top:4px; border-top:1px solid var(--border-panel); padding-top:10px;">
        <span>🎨 Designer Redesign &amp; XML Slot</span>
        <span style="color:#10b981">Drop-In 1:1</span>
      </div>
      <div style="background:#090d16; border:1px solid var(--border-panel); border-radius:10px; padding:10px; margin-bottom:12px; font-size:11.5px;">
        <div style="display:flex; gap:6px; margin-bottom:8px;">
          <select id="slotSelectDropdown" onchange="selectDesignSlot(this.value)" style="flex:1; background:#131a2a; color:#fff; border:1px solid var(--border-panel); border-radius:7px; padding:6px 8px; font-size:11px; font-weight:700;"></select>
        </div>
        <div id="slotDetailBox" style="line-height:1.5; color:#cbd5e1;"></div>
        <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">
          <label style="flex:1; background:#3568ff; color:#fff; padding:6px 8px; border-radius:7px; font-weight:800; font-size:11px; text-align:center; cursor:pointer;">
            🖼 Thay PNG Nóng (Ốp thử)
            <input type="file" id="slotFileInput" accept="image/png,image/webp,image/jpeg" style="display:none;" onchange="handleSlotFileUpload(event)" />
          </label>
          <button onclick="resetCustomSlots()" style="background:rgba(255,255,255,0.08); color:#e2e8f0; border:1px solid var(--border-panel); padding:6px 8px; border-radius:7px; font-weight:700; font-size:11px; cursor:pointer;">↺ Reset Gốc</button>
        </div>
        <div style="margin-top:10px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.07);">
          <div style="font-weight:800; color:#93c5fd; margin-bottom:6px; display:flex; justify-content:space-between; align-items:center;">
            <span>Bảng Màu XML Chuẩn (@color/*)</span>
            <button onclick="exportUpdatedColorsXml()" style="background:#10b981; color:#052e16; border:none; padding:3px 8px; border-radius:6px; font-size:10.5px; font-weight:900; cursor:pointer;">📥 Xuất colors.xml</button>
          </div>
          <div id="xmlColorEditorList" style="display:grid; grid-template-columns:1fr 1fr; gap:5px; max-height:135px; overflow-y:auto;"></div>
        </div>
      </div>
`;

html = html.replace(
  `<div class="panel-title">\n        <span>Unity RectTransform &amp; Animator Spec</span>`,
  DESIGNER_PANEL_HTML + `\n      <div class="panel-title">\n        <span>Unity RectTransform &amp; XML Layout Spec</span>`
);

// 4. Replace renderTabBar, renderTopNavBar, and buildScreenMarkup with 100% Real Layered 3D/9-Slice Unity Sprites
const startMarker = '    // =========================================================================\n    // 6. RENDERING THE 1:1 ORIGINAL PHONE FRAME WITH FULL ANIMATIONS';
const endMarker = '    // =========================================================================\n    // 7. STUDIO CONTROLS & INSPECTOR UPDATES';

const sIdx = html.indexOf(startMarker);
const eIdx = html.indexOf(endMarker);
if (sIdx === -1 || eIdx === -1) {
  throw new Error(`Could not locate section 6 markers: sIdx=${sIdx}, eIdx=${eIdx}`);
}

const EXACT_UNITY_RENDERERS_JS = `    // =========================================================================
    // 6. RENDERING THE 1:1 ORIGINAL PHONE FRAME WITH 100% AUTHENTIC UNITY SPRITES
    // =========================================================================
    const DESIGN_SLOTS_REGISTRY = ${JSON.stringify(designSys.designSlots)};
    const CORE_XML_COLORS = ${JSON.stringify(designSys.coreColorTokens.slice(0, 14))};
    const customSlotOverrides = {}; // spriteFile -> dataURL
    let activeSlotId = DESIGN_SLOTS_REGISTRY[0].slotId;
    let designerInspectActive = false;

    function sprUrl(fileName) {
      return customSlotOverrides[fileName] || ('original_assets/sprites/' + fileName);
    }

    function isDarkPhone() {
      return state.studioMode === 'orig-dark';
    }

    function renderUnity3dButton({ label, sub = '', variant = 'blue', slotId = 'slot_btn_primary_body', onClick = '', width = '100%', height = '58px', iconLeft = '' }) {
      const bodyFile = variant === 'green'
        ? 'img_dialog_primary_button_body_full.png'
        : variant === 'green-store'
        ? 'img_dialog_primary_button_body_full_storefront.png'
        : variant === 'white'
        ? 'img_dialog_secondary_button_body_full.png'
        : 'btn_primary_full.png';
      const shadowFile = (variant === 'green' || variant === 'green-store')
        ? 'btn_primary_shadow_soft.png'
        : 'uipkg_btn_shadow_50_pt@3x.png';

      return \`
        <button class="unity-3d-btn \${variant === 'white' ? 'secondary-white' : ''}" data-slot-id="\${slotId}" style="width:\${width}; height:\${height};" onclick="\${onClick}">
          <img class="u-btn-shadow" src="\${sprUrl(shadowFile)}" alt="" />
          <img class="u-btn-body" src="\${sprUrl(bodyFile)}" alt="" />
          <div class="u-btn-content" style="flex-direction:\${iconLeft ? 'row' : 'column'}; gap:\${iconLeft ? '8px' : '1px'};">
            \${iconLeft ? \`<img src="\${sprUrl(iconLeft)}" style="width:22px;height:22px;object-fit:contain;" alt="" />\` : ''}
            <div style="display:flex;flex-direction:column;align-items:center;">
              <span>\${label}</span>
              \${sub ? \`<span style="font-size:11px;font-weight:700;opacity:0.9;">\${sub}</span>\` : ''}
            </div>
          </div>
        </button>
      \`;
    }

    function renderTabBar(activeTab) {
      const tabs = [
        { id: 'MainMenu_InApp', label: 'Home', icon: 'uipkg_icn_tabbar_home@3x.png', badge: false },
        { id: 'DailyChallengeCalendarWindow', label: 'Daily', icon: 'uipkg_icn_tabbar_daily_challenge@3x.png', badge: true },
        { id: 'StoreFrontWindow', label: 'Shop', icon: 'icn_store.png', badge: false },
        { id: 'MeWindow', label: 'Me', icon: 'uipkg_icn_tabbar_user_profile@3x.png', badge: false }
      ];
      return \`
        <div class="orig-tabbar" style="background:var(--tab_bar_background); height:60px;">
          \${tabs.map(t => {
            const isAct = activeTab === t.id;
            const tintVar = isAct ? 'var(--tab_bar_enable)' : 'var(--tab_bar_disable)';
            return \`
              <button class="orig-tab-item \${isAct ? 'active' : ''}" style="color:\${tintVar}; position:relative;" onclick="selectScreen('\${t.id}')">
                <span class="unity-alpha-mask" style="width:24px;height:24px;background-color:\${tintVar};-webkit-mask-image:url('\${sprUrl(t.icon)}');mask-image:url('\${sprUrl(t.icon)}');"></span>
                \${t.badge ? \`<img src="\${sprUrl('img_tab_badge.png')}" style="position:absolute;top:6px;right:26px;width:10px;height:10px;" alt="!" />\` : ''}
                <span style="color:\${tintVar};font-weight:\${isAct ? '900' : '700'};">\${t.label}</span>
              </button>
            \`;
          }).join('')}
        </div>
      \`;
    }

    function renderCoinsWallet() {
      return \`
        <div class="unity-wallet-pill orig-wallet" data-slot-id="slot_wallet_body" onclick="triggerCoinFlyVfx()" title="CoinsWallet_Light (img_wallet_full.png + img_wallet_shadow.png)">
          <img class="w-sh" src="\${sprUrl('img_wallet_shadow.png')}" alt="" />
          <img class="w-bg" src="\${sprUrl('img_wallet_full.png')}" alt="" />
          <img class="coin-ic" data-slot-id="slot_wallet_coin_icon" src="\${sprUrl('uipkg_icons_colored_colored_coin@3x.png')}" style="position:relative;z-index:2;width:23px;height:23px;" alt="Coin" />
          <span class="coin-val" style="position:relative;z-index:2;font-size:13.5px;font-weight:900;color:var(--HeadlineColor);">\${state.coins}</span>
          <img class="plus-ic" data-slot-id="slot_wallet_add_btn" src="\${sprUrl('img_wallet_add_coins.png')}" style="position:relative;z-index:2;width:21px;height:21px;" alt="+" />
        </div>
      \`;
    }

    function renderTopNavBar({ showBack = false, backTarget = 'MainMenu_InApp', title = '', showWallet = true, showNoAds = true, showSettings = true, showTrophy = false }) {
      const dark = isDarkPhone();
      const settingsSprite = dark ? 'icn_settings_dark_theme.png' : 'icn_settings_light_theme.png';
      return \`
        <div class="orig-navbar" style="height:48px;">
          <div class="orig-nav-left">
            \${showBack ? \`
              <button class="orig-icon-btn" onclick="selectScreen('\${backTarget}')" title="Back (uipkg_icn_back.png)">
                <span class="unity-alpha-mask" style="width:22px;height:22px;background-color:var(--MainColor);-webkit-mask-image:url('\${sprUrl('uipkg_icn_back.png')}');mask-image:url('\${sprUrl('uipkg_icn_back.png')}');"></span>
              </button>
            \` : ''}
            \${showWallet ? renderCoinsWallet() : ''}
          </div>
          \${title ? \`<div class="orig-nav-title" style="color:var(--HeadlineColor);">\${title}</div>\` : ''}
          <div class="orig-nav-right">
            \${showTrophy ? \`
              <button class="orig-icon-btn" onclick="selectScreen('AwardsScreenPhone')" title="Awards (icn_award.png)">
                <img src="\${sprUrl('icn_award.png')}" style="width:26px;height:26px;" alt="Awards" />
              </button>
            \` : ''}
            \${showNoAds ? \`
              <button class="orig-icon-btn" onclick="selectScreen('StoreFrontWindow')" title="Remove Ads (img_remove_ad.png)">
                <img src="\${sprUrl('img_remove_ad.png')}" style="width:28px;height:28px;" alt="No Ads" />
              </button>
            \` : ''}
            \${showSettings ? \`
              <button class="orig-icon-btn" onclick="selectScreen('SettingsWindow')" title="Settings (\${settingsSprite})">
                <img src="\${sprUrl(settingsSprite)}" style="width:26px;height:26px;" alt="Settings" />
              </button>
            \` : ''}
          </div>
        </div>
      \`;
    }

    function renderBoardSvg(isCyber = false) {
      const size = 290;
      const pad = 35;
      const step = (size - pad * 2) / 4; // 5x5 grid
      const pt = (c, r) => [pad + (c - 1) * step, pad + (r - 1) * step];

      let dotsHtml = '';
      for (let r = 1; r <= 5; r++) {
        for (let c = 1; c <= 5; c++) {
          const [x, y] = pt(c, r);
          const revColor = state.revealedDots[\`\${c},\${r}\`];
          if (state.showGrid) {
            dotsHtml += \`<rect x="\${x - step/2 + 2}" y="\${y - step/2 + 2}" width="\${step - 4}" height="\${step - 4}" rx="8" fill="none" stroke="\${isCyber ? 'rgba(56,189,248,0.25)' : 'rgba(46,134,237,0.22)'}" stroke-width="1.3" stroke-dasharray="4 3"/>\`;
          }
          if (revColor) {
            dotsHtml += \`<circle cx="\${x}" cy="\${y}" r="11" fill="none" stroke="\${revColor}" stroke-width="2" opacity="0.45" />\`;
            dotsHtml += \`<circle cx="\${x}" cy="\${y}" r="5.5" fill="\${revColor}" />\`;
          } else {
            dotsHtml += \`<circle cx="\${x}" cy="\${y}" r="4.5" fill="\${isCyber || isDarkPhone() ? '#334155' : '#CBD5E1'}" />\`;
          }
        }
      }

      let arrowsHtml = '';
      let fingerOverlayHtml = '';

      state.boardArrows.forEach(a => {
        if (a.cleared) return;
        const points = a.cells.map(([c, r]) => pt(c, r));
        const d = points.map((p, idx) => \`\${idx === 0 ? 'M' : 'L'} \${p[0]} \${p[1]}\`).join(' ');
        const head = points[points.length - 1];
        const tail = points[0];
        const rot = a.dir === 'R' ? 0 : a.dir === 'D' ? 90 : a.dir === 'L' ? 180 : -90;

        const launch = state.launchingArrows[a.id];
        const isShaking = state.shakingArrowId === a.id;
        const isHinted = state.hintedArrowId === a.id;
        const strokeColor = isShaking ? '#EF4358' : a.color;

        let badgeImg = '';
        if (a.special === 'portal') {
          badgeImg = \`<g style="transform-origin:\${tail[0]}px \${tail[1]}px; animation:portalSpin 2.6s linear infinite;"><image href="\${sprUrl('Portal_blue.png')}" x="\${tail[0]-14}" y="\${tail[1]-14}" width="28" height="28"/></g>\`;
        }
        if (a.special === 'key') {
          badgeImg = \`<g style="transform-origin:\${tail[0]}px \${tail[1]}px; animation:keyFloat 1.8s ease-in-out infinite;"><image href="\${sprUrl('Key.png')}" x="\${tail[0]-12}" y="\${tail[1]-12}" width="24" height="24"/></g>\`;
        }
        if (a.special === 'lock') {
          badgeImg = \`<image href="\${sprUrl('Lock.png')}" x="\${tail[0]-12}" y="\${tail[1]-12}" width="24" height="24"/>\`;
        }
        if (a.special === 'stop') {
          badgeImg = \`<image href="\${sprUrl('Stop_Dot.png')}" x="\${tail[0]-11}" y="\${tail[1]-11}" width="22" height="22"/>\`;
        }
        if (a.special === 'magnet') {
          badgeImg = \`<g style="transform-origin:\${tail[0]}px \${tail[1]}px; animation:magnetPulse 1.6s ease-in-out infinite;"><image href="\${sprUrl('magnet.png')}" x="\${tail[0]-12}" y="\${tail[1]-12}" width="24" height="24"/></g>\`;
        }

        const animStyle = launch
          ? \`transform: translate(\${launch.dx}px, \${launch.dy}px); opacity: 0; transition: transform 0.3s cubic-bezier(0.3, 0.05, 0.9, 0.6), opacity 0.3s;\`
          : isShaking
          ? \`animation: mistakeShake 0.45s ease-in-out;\`
          : isHinted
          ? \`animation: hintArrowGlow 1.1s ease-in-out infinite;\`
          : \`transition: transform 0.15s;\`;

        arrowsHtml += \`
          <g style="cursor:pointer; \${animStyle}" onclick="tapArrowOnBoard(\${a.id})">
            <path d="\${d}" fill="none" stroke="rgba(10,32,73,0.16)" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" transform="translate(0, 3)" />
            <path d="\${d}" fill="none" stroke="\${strokeColor}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
            <g transform="translate(\${head[0]}, \${head[1]}) rotate(\${rot})">
              <polygon points="-4,-11 13,0 -4,11" fill="#FFFFFF" />
            </g>
            \${badgeImg}
          </g>
        \`;

        if ((isHinted || (state.showTutorialFinger && a.id === 1)) && !launch) {
          fingerOverlayHtml = \`
            <g transform="translate(\${head[0]}, \${head[1]})" style="pointer-events:none;">
              <image href="\${sprUrl('spine_round_wave.png')}" x="-26" y="-26" width="52" height="52" style="transform-origin:0px 0px; animation:roundWaveExpand 1.2s ease-out infinite;" />
              <image href="\${sprUrl('spine_cursor_finger.png')}" x="-6" y="-4" width="42" height="48" style="transform-origin:10px 10px; animation:cursorFingerTap 1.2s ease-in-out infinite;" />
            </g>
          \`;
        }
      });

      return \`
        <svg viewBox="0 0 \${size} \${size}" width="100%" height="100%" style="max-width:300px; max-height:300px;">
          \${dotsHtml}
          \${arrowsHtml}
          \${fingerOverlayHtml}
        </svg>
      \`;
    }

    function buildScreenMarkup(screen, isCyber = false) {
      const dark = isCyber || isDarkPhone();
      const activeMech = MECHANIC_BANNERS[state.mechanicIndex] || MECHANIC_BANNERS[0];

      // 1. MainMenu_InApp (100% Real Mechanic Banners + Streak Progress + 3D Play Button)
      if (screen === 'MainMenu_InApp') {
        return \`
          \${renderTopNavBar({ showBack: false, showWallet: true, showNoAds: true, showSettings: true, showTrophy: true })}
          <div class="orig-body" style="justify-content:space-between; padding-bottom:6px;">
            <div class="orig-bg-arrows"></div>

            <!-- Real Unity Unlockable Mechanic Widget Card (img_widget_portal.png + img_widget_hilight.png + img_portal.png) -->
            <div style="padding:4px 12px 0; z-index:5;">
              <div data-slot-id="slot_widget_portal" onclick="selectScreen('MechanicsTutorialPopup')" style="position:relative; height:102px; border-radius:20px; overflow:hidden; cursor:pointer; box-shadow:0 8px 20px rgba(10,32,73,0.14); display:flex; align-items:center; padding:12px 16px;">
                <img src="\${sprUrl(activeMech.bg)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;" alt="" />
                <img src="\${sprUrl('img_widget_hilight.png')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.65;pointer-events:none;" alt="" />
                <div style="position:relative;z-index:2;max-width:195px;color:#FFFFFF;">
                  <div style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;opacity:0.9;background:rgba(0,0,0,0.22);padding:2px 8px;border-radius:999px;width:fit-content;margin-bottom:4px;">Mechanic • \${state.mechanicIndex + 1}/6</div>
                  <div style="font-size:17px;font-weight:900;text-shadow:0 1px 3px rgba(0,0,0,0.3);">\${activeMech.title}</div>
                  <div style="font-size:11.5px;opacity:0.92;">\${activeMech.sub}</div>
                </div>
                <img src="\${sprUrl(activeMech.art)}" style="position:absolute;right:8px;bottom:2px;width:118px;height:96px;object-fit:contain;animation:widgetBob 3s ease-in-out infinite;z-index:2;" alt="\${activeMech.title}" />
              </div>
              <!-- Mini Mechanic Switcher Pills -->
              <div style="display:flex;justify-content:center;gap:5px;margin-top:6px;">
                \${MECHANIC_BANNERS.map((m, idx) => \`
                  <button onclick="state.mechanicIndex=\${idx}; renderAll();" style="border:none;height:6px;width:\${idx===state.mechanicIndex?'22px':'8px'};border-radius:999px;background:\${idx===state.mechanicIndex?'var(--MainColor)':'rgba(134,141,155,0.35)'};cursor:pointer;transition:all 0.2s;" title="\${m.title}"></button>
                \`).join('')}
              </div>
            </div>

            <!-- Center Logo + Authentic Win Streak Bar (img_streak_progress.png + icn_streak.png + icn_reward_box.png) -->
            <div class="orig-logo-area" style="padding:4px 16px; gap:10px;">
              <div class="orig-logo-wrap" style="width:104px;height:104px;">
                <img src="\${sprUrl('AppIcon.png')}" alt="Arrow Puzzle" />
              </div>
              <div class="orig-logo-title" style="font-size:26px;color:var(--HeadlineColor);">\${isCyber ? 'NEXTAI ARROW' : 'Arrow Puzzle'}</div>

              <!-- Real Streak Progress Widget -->
              <div onclick="triggerCoinFlyVfx()" style="width:100%;max-width:310px;background:var(--SurfaceCardColor);border-radius:16px;padding:8px 12px;box-shadow:0 4px 14px rgba(10,32,73,0.07);display:flex;align-items:center;gap:10px;cursor:pointer;">
                <img src="\${sprUrl('icn_streak.png')}" style="width:28px;height:28px;object-fit:contain;animation:heartBeatIdle 2.2s infinite;" alt="Streak" />
                <div style="flex:1;">
                  <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:900;margin-bottom:4px;">
                    <span>Win Streak: Level \${state.level}</span>
                    <span style="color:var(--MainColor);">7 / 10</span>
                  </div>
                  <div style="position:relative;height:10px;background:var(--SurfacePillColor);border-radius:999px;overflow:hidden;">
                    <img src="\${sprUrl('img_streak_progress.png')}" style="width:70%;height:100%;object-fit:cover;border-radius:999px;" alt="" />
                  </div>
                </div>
                <img src="\${sprUrl('icn_reward_box.png')}" style="width:30px;height:30px;object-fit:contain;animation:widgetBob 2.6s infinite;" alt="Chest" />
              </div>
            </div>

            <!-- 3D Beveled Primary & Secondary Play Buttons -->
            <div class="orig-buttons-area" style="width:265px; margin:0 auto 14px; gap:10px;">
              \${renderUnity3dButton({
                label: \`Level \${state.level}\`,
                sub: 'Tap to Play • Hard',
                variant: 'blue',
                slotId: 'slot_btn_primary_body',
                height: '62px',
                onClick: "selectScreen('GameWindow_Standard')"
              })}
              \${renderUnity3dButton({
                label: 'Daily Challenge',
                variant: 'white',
                slotId: 'slot_btn_dialog_white',
                height: '50px',
                iconLeft: 'dc_img_dc_calendar_star@3x.png',
                onClick: "selectScreen('DailyChallengeCalendarWindow')"
              })}
            </div>
          </div>
          \${renderTabBar('MainMenu_InApp')}
        \`;
      }

      // 2. GameWindow_Standard & Overlaid Authentic 3D Popups
      if (['GameWindow_Standard', 'WinScreen', 'SecondChancePopup', 'GetBoosterPopup', 'MechanicsTutorialPopup'].includes(screen)) {
        const remainingArrows = state.boardArrows.filter(a => !a.cleared).length;
        const m = activeMech;

        // WinScreen is a Full-Screen Unity Window (#0D6FE1 -> #2BBCFF -> #0D6FE1) with 24 rotating rays + LevelPreviewHolder + DoubleCoins x2
        if (screen === 'WinScreen') {
          return \`
            <div class="orig-body" style="background:linear-gradient(180deg, var(--easykit_winscreen_background_top) 0%, var(--easykit_winscreen_background_middle) 50%, var(--easykit_winscreen_background_bottom) 100%); color:#FFFFFF; align-items:center; justify-content:space-between; padding:18px 18px 24px; text-align:center;">
              <!-- 24 Rotating Sunburst Rays (uipkg_img_ray_poly_texture@3x.png) -->
              <img src="\${sprUrl('uipkg_img_ray_poly_texture@3x.png')}" style="position:absolute;top:60px;width:420px;height:420px;object-fit:contain;opacity:0.24;animation:raysSpinSlow 14s linear infinite;pointer-events:none;" alt="" />

              <div style="position:relative;z-index:2;margin-top:4px;">
                <div style="font-size:12px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;opacity:0.9;">LEVEL \${state.level - 1} COMPLETED</div>
                <h2 style="font-size:28px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,0.25);">Awesome!</h2>
              </div>

              <!-- LevelPreviewHolder Card (imgContainerShadow@3x.png + uipkg_circle_r125_100ppu__main_asset__full.png + icn_level_complited.png) -->
              <div style="position:relative;z-index:2;width:190px;height:190px;background:#FFFFFF;border-radius:28px;box-shadow:0 16px 36px rgba(6,24,68,0.35);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;color:#0A2049;">
                <img src="\${sprUrl('icn_level_complited.png')}" style="position:absolute;top:-14px;right:-14px;width:44px;height:44px;object-fit:contain;" alt="✓" />
                <div style="width:110px;height:110px;position:relative;display:flex;align-items:center;justify-content:center;">
                  <img src="\${sprUrl('Face.png')}" style="width:82px;height:82px;" alt="" />
                  <img src="\${sprUrl('imgEM7StarLeft.png')}" style="width:30px;position:absolute;top:16px;left:16px;animation:emojiStarEyeSpin 1.2s infinite;" alt="" />
                  <img src="\${sprUrl('imgEM7StarRight.png')}" style="width:30px;position:absolute;top:16px;right:16px;animation:emojiStarEyeSpin 1.2s infinite reverse;" alt="" />
                  <img src="\${sprUrl('imgEM7Mouth.png')}" style="width:36px;position:absolute;bottom:20px;" alt="" />
                </div>
                <div style="font-size:13px;font-weight:900;color:#2E86ED;margin-top:4px;">100% Accuracy</div>
              </div>

              <!-- DoubleCoinsScreen Section (img_boost_rays.png + img_boost_coins.png) -->
              <div data-slot-id="slot_win_double_coins" style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:4px;">
                <div style="position:relative;width:180px;height:110px;display:flex;align-items:center;justify-content:center;">
                  <img src="\${sprUrl('img_boost_rays.png')}" style="position:absolute;width:190px;height:190px;object-fit:contain;opacity:0.75;animation:raysSpinSlow 8s linear infinite;" alt="" />
                  <img src="\${sprUrl('img_boost_coins.png')}" style="position:relative;width:142px;height:101px;object-fit:contain;animation:logoFloatBounce 2.2s ease-in-out infinite;" alt="x2 Coins" />
                </div>
                <div style="font-size:16px;font-weight:900;color:#FDE68A;text-shadow:0 1px 3px rgba(0,0,0,0.35);">Reward: +25 Coins (x2 = +50 Coins)</div>
              </div>

              <!-- 3D Green Claim x2 Button & 3D White Next Level Button -->
              <div style="position:relative;z-index:2;width:278px;display:flex;flex-direction:column;gap:10px;">
                \${renderUnity3dButton({
                  label: 'Claim x2 Coins (+50)',
                  variant: 'green-store',
                  slotId: 'slot_btn_dialog_green',
                  height: '58px',
                  iconLeft: 'icn_watch_ad.png',
                  onClick: "triggerCoinFlyVfx(); resetPlayableBoard(); selectScreen('GameWindow_Standard')"
                })}
                \${renderUnity3dButton({
                  label: \`Next Level \${state.level}\`,
                  variant: 'white',
                  slotId: 'slot_btn_dialog_white',
                  height: '54px',
                  onClick: "resetPlayableBoard(); selectScreen('GameWindow_Standard')"
                })}
              </div>
            </div>
          \`;
        }

        let modalHtml = '';
        if (screen === 'SecondChancePopup') {
          modalHtml = \`
            <div class="orig-modal-backdrop">
              <div class="unity-blue-popup" data-slot-id="slot_popup_booster_body">
                <img class="ubp-body" src="\${sprUrl('img_get_booster_body_full.png')}" alt="" />
                <img class="ubp-glow" style="top:-20px;left:-20px;" src="\${sprUrl('img_get_booster_glow.png')}" alt="" />
                <img class="ubp-glow" style="bottom:-20px;right:-20px;" src="\${sprUrl('img_get_booster_glow.png')}" alt="" />
                <img class="ubp-rays" src="\${sprUrl('img_get_booster_ray.png')}" alt="" />

                <button class="orig-icon-btn" style="position:absolute;top:14px;right:14px;z-index:5;" onclick="resetPlayableBoard(); selectScreen('GameWindow_Standard')">
                  <img src="\${sprUrl('um_rate_close.png')}" style="width:22px;height:22px;" alt="X" />
                </button>

                <div style="position:relative;z-index:3;margin-top:4px;">
                  <h2 style="font-size:23px;font-weight:900;text-shadow:0 2px 4px rgba(0,0,0,0.3);">Out of Lives!</h2>
                  <p style="font-size:12.5px;color:#D4E9FC;margin-top:2px;">Don't lose your progress on Level \${state.level}!</p>
                </div>

                <!-- Hero Artwork: img_second_chance_heart.png + floating img_get_more_lives.png (Heart +1) -->
                <div data-slot-id="slot_second_chance_heart" style="position:relative;z-index:3;width:155px;height:145px;display:flex;align-items:center;justify-content:center;">
                  <img src="\${sprUrl('img_second_chance_heart.png')}" style="width:142px;height:142px;object-fit:contain;animation:heartBeatIdle 1.6s infinite;" alt="Heart" />
                  <img src="\${sprUrl('img_get_more_lives.png')}" style="position:absolute;top:6px;right:-6px;width:62px;height:58px;object-fit:contain;animation:logoFloatBounce 2s infinite;" alt="+1" />
                </div>

                <div style="position:relative;z-index:3;width:100%;display:flex;flex-direction:column;gap:8px;">
                  \${renderUnity3dButton({
                    label: 'Refill +1 Heart • 150',
                    variant: 'green',
                    slotId: 'slot_btn_dialog_green',
                    height: '54px',
                    iconLeft: 'uipkg_icons_colored_colored_coin@3x.png',
                    onClick: "state.lives=3; selectScreen('GameWindow_Standard')"
                  })}
                  \${renderUnity3dButton({
                    label: 'Free +1 Heart (Ad)',
                    variant: 'blue',
                    slotId: 'slot_btn_primary_body',
                    height: '52px',
                    iconLeft: 'img_get_more_lives_ad.png',
                    onClick: "state.lives=1; selectScreen('GameWindow_Standard')"
                  })}
                </div>
              </div>
            </div>
          \`;
        } else if (screen === 'GetBoosterPopup') {
          modalHtml = \`
            <div class="orig-modal-backdrop">
              <div class="unity-blue-popup" data-slot-id="slot_popup_booster_body">
                <img class="ubp-body" src="\${sprUrl('img_get_booster_body_full.png')}" alt="" />
                <img class="ubp-glow" style="top:-20px;left:-20px;" src="\${sprUrl('img_get_booster_glow.png')}" alt="" />
                <img class="ubp-rays" src="\${sprUrl('img_get_booster_ray.png')}" alt="" />

                <button class="orig-icon-btn" style="position:absolute;top:14px;right:14px;z-index:5;" onclick="selectScreen('GameWindow_Standard')">
                  <img src="\${sprUrl('um_rate_close.png')}" style="width:22px;height:22px;" alt="X" />
                </button>

                <div style="position:relative;z-index:3;">
                  <div style="font-size:11px;font-weight:800;color:#80E5FF;text-transform:uppercase;">Booster Shop</div>
                  <h2 style="font-size:22px;font-weight:900;">Magic Stick x3</h2>
                </div>

                <div style="position:relative;z-index:3;width:140px;height:140px;display:flex;align-items:center;justify-content:center;">
                  <img src="\${sprUrl('img_popup_booster_magic_stick.png')}" style="width:126px;height:126px;object-fit:contain;animation:logoFloatBounce 2.2s infinite;" alt="Magic Stick" />
                </div>

                <p style="position:relative;z-index:3;font-size:12.5px;color:#E2F2FF;line-height:1.4;">Automatically blasts 3 blocking arrows off the board with a star beam!</p>

                <div style="position:relative;z-index:3;width:100%;display:flex;flex-direction:column;gap:8px;">
                  \${renderUnity3dButton({
                    label: 'Buy x3 • 120 Coins',
                    variant: 'green',
                    slotId: 'slot_btn_dialog_green',
                    height: '54px',
                    iconLeft: 'uipkg_icons_colored_colored_coin@3x.png',
                    onClick: "state.boosters.magic+=3; selectScreen('GameWindow_Standard')"
                  })}
                  \${renderUnity3dButton({
                    label: 'Claim +1 Free (Ad)',
                    variant: 'blue',
                    slotId: 'slot_btn_primary_body',
                    height: '50px',
                    iconLeft: 'icn_watch_ad.png',
                    onClick: "state.boosters.magic+=1; selectScreen('GameWindow_Standard')"
                  })}
                </div>
              </div>
            </div>
          \`;
        } else if (screen === 'MechanicsTutorialPopup') {
          modalHtml = \`
            <div class="orig-modal-backdrop">
              <div class="unity-blue-popup" data-slot-id="slot_popup_booster_body">
                <img class="ubp-body" src="\${sprUrl('img_get_booster_body_full.png')}" alt="" />
                <img class="ubp-rays" src="\${sprUrl('img_get_booster_ray.png')}" alt="" />
                <button class="orig-icon-btn" style="position:absolute;top:14px;right:14px;z-index:5;" onclick="selectScreen('GameWindow_Standard')">
                  <img src="\${sprUrl('um_rate_close.png')}" style="width:22px;height:22px;" alt="X" />
                </button>
                <div style="position:relative;z-index:3;">
                  <span style="font-size:11px;font-weight:800;color:#80E5FF;text-transform:uppercase;">New Mechanic Unlocked</span>
                  <h2 style="font-size:22px;font-weight:900;margin-top:2px;">\${m.title}</h2>
                </div>
                <img src="\${sprUrl(m.art)}" style="position:relative;z-index:3;width:136px;height:126px;object-fit:contain;animation:logoFloatBounce 2.4s ease-in-out infinite;" alt="\${m.title}" />
                <p style="position:relative;z-index:3;font-size:12.5px;color:#E2F2FF;line-height:1.45;">\${m.desc}</p>
                <div style="position:relative;z-index:3;display:flex;gap:6px;">
                  \${MECHANIC_BANNERS.map((item, idx) => \`
                    <button onclick="state.mechanicIndex=\${idx}; renderAll();" style="padding:4px 9px;border-radius:999px;border:none;background:\${idx===state.mechanicIndex?'#FFFFFF':'rgba(255,255,255,0.2)'};color:\${idx===state.mechanicIndex?'#0A2049':'#FFF'};font-size:10.5px;font-weight:900;cursor:pointer;">
                      \${idx + 1}
                    </button>
                  \`).join('')}
                </div>
                <div style="position:relative;z-index:3;width:100%;">
                  \${renderUnity3dButton({
                    label: 'Got It! Play Now',
                    variant: 'green',
                    slotId: 'slot_btn_dialog_green',
                    height: '54px',
                    onClick: "selectScreen('GameWindow_Standard')"
                  })}
                </div>
              </div>
            </div>
          \`;
        }

        const boosterBodySprite = dark ? 'btn_booster_full_dark_theme.png' : 'btn_booster_full_light_theme.png';
        const boosterItems = [
          { key: 'hint', count: state.boosters.hint, active: !!state.hintedArrowId, icon: dark ? 'img_booster_hint_dark_theme.png' : 'img_booster_hint_light_theme.png', label: 'Hint' },
          { key: 'eraser', count: state.boosters.eraser, active: state.activeBooster === 'eraser', icon: dark ? 'img_booster_eraser_dark_theme.png' : 'img_booster_eraser_light_theme.png', label: 'Eraser' },
          { key: 'magic', count: state.boosters.magic, active: state.activeBooster === 'magic', icon: dark ? 'img_booster_magic_stick_dark_theme.png' : 'img_booster_magic_stick_light_theme.png', label: 'Magic' },
          { key: 'grid', count: state.boosters.grid, active: state.showGrid, icon: dark ? 'img_booster_grid_dark_theme.png' : 'img_booster_grid_light_theme.png', label: 'Grid' }
        ];

        return \`
          \${renderTopNavBar({ showBack: true, backTarget: 'MainMenu_InApp', title: \`Level \${state.level}\`, showWallet: true, showNoAds: false, showSettings: true })}
          <div class="orig-body">
            <!-- 100% Authentic Layered 9-Slice GameStatsBar (Img_Info_Bar_Shadow + img_info_bar_body + inner_shadow + glow) -->
            <div class="unity-stats-bar" data-slot-id="slot_info_bar_body">
              <img class="sb-layer sb-shadow" src="\${sprUrl('Img_Info_Bar_Shadow.png')}" alt="" />
              <img class="sb-layer sb-body" src="\${sprUrl('img_info_bar_body.png')}" alt="" />
              <img class="sb-layer" src="\${sprUrl('img_info_bar_inner_shadow.png')}" style="opacity:0.5;" alt="" />
              <img class="sb-layer" src="\${sprUrl('img_info_bar_glow.png')}" style="opacity:0.65;" alt="" />

              <!-- Recessed Pill 1: ArrowsCounter -->
              <div class="unity-recessed-pill" style="color:var(--MainColor);">
                <img src="\${sprUrl(dark ? 'icn_arrows_counter_dark_theme.png' : 'icn_arrows_counter_light_theme.png')}" style="width:17px;height:17px;object-fit:contain;" alt="Arrows" />
                <span>\${remainingArrows}</span>
              </div>

              <!-- Center 3 Layered Hearts (Icn_Heart_Active_Shadow + Icn_Heart_Active_Full vs Icn_Heart_Inactive_Body) -->
              <div class="orig-hearts-row" data-slot-id="slot_heart_active" style="position:relative;z-index:2;gap:7px;">
                \${[1, 2, 3].map(h => {
                  const alive = h <= state.lives;
                  return \`
                    <div style="position:relative;width:22px;height:20px;display:flex;align-items:center;justify-content:center;">
                      \${alive ? \`<img src="\${sprUrl('Icn_Heart_Active_Shadow.png')}" style="position:absolute;bottom:-3px;width:22px;height:20px;opacity:0.45;" alt="" />\` : ''}
                      <img
                        class="\${alive ? 'heart-alive' : (state.heartLostAnim && h === state.lives + 1 ? 'heart-shatter' : '')}"
                        src="\${sprUrl(alive ? 'Icn_Heart_Active_Full.png' : 'Icn_Heart_Inactive_Body.png')}"
                        style="width:20px;height:18px;position:relative;"
                        alt="Heart"
                      />
                    </div>
                  \`;
                }).join('')}
              </div>

              <!-- Recessed Pill 2: Difficulty + Replay -->
              <div style="position:relative;z-index:2;display:flex;align-items:center;gap:6px;">
                <div class="unity-recessed-pill" style="color:#F59E0B;">Hard</div>
                <button class="orig-icon-btn" style="width:28px;height:28px;" onclick="resetPlayableBoard(); renderAll();" title="Replay Level">
                  <img src="\${sprUrl(dark ? 'icn_replay_dark_theme.png' : 'icn_replay_light_theme.png')}" style="width:20px;height:20px;" alt="Replay" />
                </button>
              </div>
            </div>

            <!-- EmojiView (16 Original Composite Emojis) -->
            <div class="orig-emoji-strip">
              \${renderCompositeEmojiHtml(state.activeEmojiId)}
              <div class="orig-emoji-toast" style="background:var(--SurfaceCardColor);color:var(--HeadlineColor);">
                \${state.activeBooster ? \`Tap any arrow to use <b>\${state.activeBooster.toUpperCase()}</b>!\` : \`<b>Emoji\${state.activeEmojiId}</b> • Tap unblocked arrows!\`}
              </div>
            </div>

            <!-- GameBoard Card -->
            <div class="orig-board-card" style="background:var(--SurfaceCardColor);">
              <div class="orig-error-overlay \${state.errorFlash ? 'flash' : ''}"></div>
              \${renderBoardSvg(isCyber)}
            </div>

            <!-- 4 Authentic 3D Circular Gameplay Boosters (Btn_Booster_Shadow + btn_booster_full_light_theme + img_add_boosters_badge_body_full) -->
            <div class="orig-boosters-bar" data-slot-id="slot_booster_btn_body" style="padding:0 16px 14px; justify-content:space-around;">
              \${boosterItems.map(b => \`
                <button class="unity-booster-slot \${b.active ? 'active-tool' : ''}" onclick="triggerBooster('\${b.key}')" title="\${b.label} Booster">
                  <img class="b-sh" src="\${sprUrl('Btn_Booster_Shadow.png')}" alt="" />
                  <img class="b-body" src="\${sprUrl(boosterBodySprite)}" alt="" />
                  <img class="b-ic" src="\${sprUrl(b.icon)}" alt="\${b.label}" />
                  <div class="b-badge" data-slot-id="slot_booster_badge_body">
                    <img class="bb-bg" src="\${sprUrl('img_add_boosters_badge_body_full.png')}" alt="" />
                    <span>\${b.count}</span>
                  </div>
                </button>
              \`).join('')}
            </div>

            \${modalHtml}
          </div>
        \`;
      }

      // 3. DailyChallengeCalendarWindow (Sky-Blue #237EE8 Cup Pedestal + 24 Sparkles + White Calendar Sheet)
      if (screen === 'DailyChallengeCalendarWindow') {
        const days = Array.from({ length: 31 }, (_, i) => i + 1);
        return \`
          <div class="orig-body" style="background:var(--back_calendar_month);">
            <!-- Top Trophy Pedestal Section (#237EE8 @color/back_calendar_cup + dc_item2/3 sparkles + dailyChallengeCup1@2x.png) -->
            <div data-slot-id="slot_dc_cup_hero" style="position:relative;background:var(--back_calendar_cup);padding:10px 14px 18px;color:#FFFFFF;overflow:hidden;">
              <!-- Sparkle flares dc_item2@3x.png & dc_item3@3x.png -->
              <img src="\${sprUrl('dc_item2@3x.png')}" style="position:absolute;top:18px;left:28px;width:22px;height:22px;animation:emojiStarEyeSpin 2s infinite;" alt="" />
              <img src="\${sprUrl('dc_item3@3x.png')}" style="position:absolute;top:42px;right:34px;width:20px;height:20px;animation:emojiStarEyeSpin 2.4s infinite reverse;" alt="" />
              <img src="\${sprUrl('dc_item2@3x.png')}" style="position:absolute;bottom:22px;left:64px;width:16px;height:16px;opacity:0.8;" alt="" />
              <img src="\${sprUrl('dc_item3@3x.png')}" style="position:absolute;bottom:28px;right:68px;width:18px;height:18px;opacity:0.85;" alt="" />

              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;position:relative;z-index:2;">
                <span style="font-size:17px;font-weight:900;">Daily Challenges</span>
                <button onclick="selectScreen('DailyChallengeCupWindowArrowMaster')" style="border:none;background:rgba(255,255,255,0.22);color:#FFF;font-weight:800;font-size:11px;padding:5px 10px;border-radius:999px;cursor:pointer;">Trophy Room ▶</button>
              </div>

              <div style="display:flex;align-items:center;gap:14px;position:relative;z-index:2;">
                <img src="\${sprUrl('dailyChallengeCup1@2x.png')}" style="width:78px;height:88px;object-fit:contain;animation:logoFloatBounce 3s ease-in-out infinite;" alt="Daily Cup" />
                <div style="flex:1;">
                  <div style="font-size:15px;font-weight:900;">October Grand Cup</div>
                  <div style="font-size:12px;opacity:0.9;margin:2px 0 8px;">18 / 31 Days Completed</div>
                  <div style="position:relative;height:14px;background:rgba(0,0,0,0.22);border-radius:999px;overflow:hidden;padding:2px;">
                    <img src="\${sprUrl('dc_image_progress@3x.png')}" style="width:62%;height:100%;object-fit:cover;border-radius:999px;" alt="" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Bottom Calendar Month Card (#FFFFFF @color/back_calendar_month) -->
            <div style="flex:1;background:var(--back_calendar_month);border-radius:22px 22px 0 0;margin-top:-12px;padding:14px 16px 12px;display:flex;flex-direction:column;justify-content:space-between;position:relative;z-index:3;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:14px;color:var(--HeadlineColor);">
                <span>◀ October 2026 ▶</span>
                <span style="color:var(--MainColor);display:flex;align-items:center;gap:4px;">
                  <img src="\${sprUrl('dc_img_dc_calendar_star@3x.png')}" style="width:18px;height:18px;" alt="★" /> 18
                </span>
              </div>

              <div style="display:grid;grid-template-columns:repeat(7, 1fr);gap:5px;text-align:center;">
                \${['M','T','W','T','F','S','S'].map(d => \`<div style="font-size:10.5px;font-weight:800;color:var(--SubtitleColor);">\${d}</div>\`).join('')}
                \${days.map(d => {
                  const done = d <= 18;
                  const today = d === 19;
                  return \`
                    <div onclick="selectScreen('GameWindow_Standard')" style="position:relative;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;cursor:pointer;color:\${today ? 'var(--MainColor)' : 'var(--HeadlineColor)'};">
                      \${today ? \`<img src="\${sprUrl('dc_imgDcImageDaySelectionBorder@3x.png')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;" alt="" />\` : ''}
                      \${done ? \`<img src="\${sprUrl('dc_img_dc_calendar_star@3x.png')}" style="width:22px;height:22px;" alt="★"/>\` : d}
                    </div>
                  \`;
                }).join('')}
              </div>

              <div style="width:260px;margin:0 auto;">
                \${renderUnity3dButton({
                  label: 'Play Day 19',
                  variant: 'blue',
                  slotId: 'slot_btn_primary_body',
                  height: '56px',
                  onClick: "playOrigSfx('DailyChallengeCalendarMonthAnimation'); selectScreen('GameWindow_Standard')"
                })}
              </div>
            </div>
          </div>
          \${renderTabBar('DailyChallengeCalendarWindow')}
        \`;
      }

      // 4. DailyChallengeCupWindowArrowMaster (All 5 Tier Cups dailyChallengeCup1..5@2x.png + dc_win_ray.png)
      if (screen === 'DailyChallengeCupWindowArrowMaster') {
        const cupIdx = state.selectedCupTier || 1;
        return \`
          \${renderTopNavBar({ showBack: true, backTarget: 'DailyChallengeCalendarWindow', title: 'Grand Trophy', showWallet: true, showNoAds: false, showSettings: false })}
          <div class="orig-body" style="background:linear-gradient(180deg, var(--back_calendar_cup) 0%, var(--MainBackgroundColor) 70%); align-items:center; justify-content:space-between; padding:16px 18px 20px; text-align:center;">
            <div style="position:relative;width:210px;height:210px;display:flex;align-items:center;justify-content:center;">
              <img src="\${sprUrl('dc_win_ray.png')}" style="position:absolute;width:230px;height:230px;opacity:0.75;animation:raysSpinSlow 9s linear infinite;" alt="" />
              <img src="\${sprUrl(\`dailyChallengeCup\${cupIdx}@2x.png\`)}" style="width:142px;height:156px;object-fit:contain;position:relative;animation:logoFloatBounce 2.8s ease-in-out infinite;" alt="Cup" />
            </div>

            <!-- 5 Monthly Trophy Tiers Selector (dailyChallengeCup1..5@2x.png) -->
            <div style="display:flex;gap:8px;justify-content:center;">
              \${[1,2,3,4,5].map(tier => \`
                <button onclick="state.selectedCupTier=\${tier}; renderAll();" style="width:52px;height:56px;border-radius:12px;border:2px solid \${cupIdx===tier?'var(--MainColor)':'transparent'};background:var(--SurfaceCardColor);padding:4px;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,0.08);">
                  <img src="\${sprUrl(\`dailyChallengeCup\${tier}@2x.png\`)}" style="width:100%;height:100%;object-fit:contain;" alt="Cup \${tier}" />
                </button>
              \`).join('')}
            </div>

            <div>
              <h2 style="font-size:22px;font-weight:900;color:var(--HeadlineColor);">Tier \${cupIdx} Trophy Cup</h2>
              <p style="font-size:12.5px;color:var(--SubtitleColor);max-width:265px;margin-top:4px;">Complete 5, 10, 15, 22, and 31 daily challenges to evolve your monthly Cup from Bronze to Diamond!</p>
            </div>

            <div style="width:260px;">
              \${renderUnity3dButton({
                label: 'Celebrate Trophy 🎉',
                variant: 'blue',
                slotId: 'slot_btn_primary_body',
                height: '56px',
                onClick: "playOrigSfx('DailyChallengeCupScreenAnimation'); triggerConfettiRainVfx();"
              })}
            </div>
          </div>
          \${renderTabBar('DailyChallengeCalendarWindow')}
        \`;
      }

      // 5. StoreFrontWindow (100% Real 3D Store Cards: remove_ad_body.png + store_coins_body_full.png + img_offer_riband.png + img_sale_bage.png)
      if (screen === 'StoreFrontWindow') {
        const coinPacks = [
          { coins: '500', price: '$0.99', icon: 'coins_icon_1.png' },
          { coins: '1,200', price: '$1.99', icon: 'coins_icon_2.png' },
          { coins: '2,500', price: '$3.99', icon: 'coins_icon_3.png' },
          { coins: '5,500', price: '$7.99', icon: 'coins_icon_4.png' },
          { coins: '12,000', price: '$14.99', icon: 'coins_icon_5.png' },
          { coins: '30,000', price: '$29.99', icon: 'coins_icon_6.png' }
        ];
        return \`
          \${renderTopNavBar({ showBack: false, title: 'Shop', showWallet: true, showNoAds: false, showSettings: true })}
          <div class="orig-body" style="background:var(--store_front_bg); padding:8px 12px 12px; gap:10px; overflow-y:auto;">

            <!-- 1. Remove Ads 3D Purple Card (remove_ad_body.png + remove_ads_icon_floating.png) -->
            <div data-slot-id="slot_store_remove_ads_body" onclick="triggerCoinFlyVfx()" style="position:relative;min-height:96px;border-radius:20px;overflow:hidden;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;color:#FFFFFF;cursor:pointer;flex-shrink:0;">
              <img src="\${sprUrl('remove_ad_body.png')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;" alt="" />
              <div style="position:relative;z-index:2;display:flex;align-items:center;gap:10px;">
                <img src="\${sprUrl('remove_ads_icon_floating.png')}" style="width:68px;height:68px;object-fit:contain;animation:widgetBob 2.6s infinite;" alt="No Ads" />
                <div>
                  <div style="font-size:16px;font-weight:900;">Remove Ads</div>
                  <div style="font-size:11px;opacity:0.9;">No Pop-up &amp; Banner Ads Forever</div>
                </div>
              </div>
              <div style="position:relative;z-index:2;width:92px;">
                \${renderUnity3dButton({ label: '$4.99', variant: 'green-store', slotId: 'slot_btn_dialog_green', height: '42px', onClick: 'triggerCoinFlyVfx()' })}
              </div>
            </div>

            <!-- 2. Starter Pack & Master Offer 3D Royal Blue Cards (store_coins_body_full.png + img_offer_riband.png + img_sale_bage.png) -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;flex-shrink:0;">
              <div data-slot-id="slot_store_coins_body" onclick="triggerCoinFlyVfx()" style="position:relative;border-radius:20px;overflow:hidden;padding:12px 10px;display:flex;flex-direction:column;align-items:center;color:#FFFFFF;cursor:pointer;">
                <img src="\${sprUrl('store_coins_body_full.png')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;" alt="" />
                <img src="\${sprUrl('img_sale_bage.png')}" style="position:absolute;top:6px;right:6px;width:42px;height:22px;object-fit:contain;z-index:2;" alt="-50%" />
                <div style="position:relative;z-index:2;font-size:13.5px;font-weight:900;">Starter Pack</div>
                <img src="\${sprUrl('starter_pack_icon_floating.png')}" style="position:relative;z-index:2;width:74px;height:68px;object-fit:contain;margin:4px 0;animation:widgetBob 2.8s infinite;" alt="Starter" />
                <div style="position:relative;z-index:2;font-size:11px;font-weight:800;color:#FDE68A;margin-bottom:6px;">1,500 Coins + x3 Boosters</div>
                <div style="position:relative;z-index:2;width:100%;">
                  \${renderUnity3dButton({ label: '$2.99', variant: 'green-store', slotId: 'slot_btn_dialog_green', height: '40px', onClick: 'triggerCoinFlyVfx()' })}
                </div>
              </div>

              <div data-slot-id="slot_store_coins_body" onclick="triggerCoinFlyVfx()" style="position:relative;border-radius:20px;overflow:hidden;padding:12px 10px;display:flex;flex-direction:column;align-items:center;color:#FFFFFF;cursor:pointer;">
                <img src="\${sprUrl('store_coins_body_full.png')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;" alt="" />
                <img src="\${sprUrl('img_offer_riband.png')}" style="position:absolute;top:0;left:0;width:54px;height:54px;object-fit:contain;z-index:2;" alt="Best" />
                <div style="position:relative;z-index:2;font-size:13.5px;font-weight:900;">Master Offer</div>
                <img src="\${sprUrl('master_offer_icon_floating.png')}" style="position:relative;z-index:2;width:74px;height:68px;object-fit:contain;margin:4px 0;animation:widgetBob 2.8s infinite reverse;" alt="Master" />
                <div style="position:relative;z-index:2;font-size:11px;font-weight:800;color:#FDE68A;margin-bottom:6px;">5,000 Coins + x10 Boosters</div>
                <div style="position:relative;z-index:2;width:100%;">
                  \${renderUnity3dButton({ label: '$6.99', variant: 'green-store', slotId: 'slot_btn_dialog_green', height: '40px', onClick: 'triggerCoinFlyVfx()' })}
                </div>
              </div>
            </div>

            <!-- 3. 6 Coin Packs in 3D Blue Cards (store_coins_body_full.png + coins_icon_1..6.png) -->
            <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;flex-shrink:0;">
              \${coinPacks.map(p => \`
                <div onclick="triggerCoinFlyVfx()" style="position:relative;border-radius:18px;overflow:hidden;padding:10px 6px 8px;display:flex;flex-direction:column;align-items:center;gap:4px;color:#FFFFFF;cursor:pointer;">
                  <img src="\${sprUrl('store_coins_body_full.png')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;" alt="" />
                  <img src="\${sprUrl(p.icon)}" style="position:relative;z-index:2;width:48px;height:44px;object-fit:contain;" alt="\${p.coins}" />
                  <div style="position:relative;z-index:2;font-size:12px;font-weight:900;">\${p.coins}</div>
                  <div style="position:relative;z-index:2;width:94%;">
                    \${renderUnity3dButton({ label: p.price, variant: 'green-store', slotId: 'slot_btn_dialog_green', height: '32px', onClick: 'triggerCoinFlyVfx()' })}
                  </div>
                </div>
              \`).join('')}
            </div>
          </div>
          \${renderTabBar('StoreFrontWindow')}
        \`;
      }

      // 6. MeWindow & 7. AwardsScreenPhone
      if (screen === 'MeWindow' || screen === 'AwardsScreenPhone') {
        const awards = [
          { title: 'Gold Crown', sub: '100 Levels No Mistake', img: 'awards_leaderboard-crown-gold.png' },
          { title: 'Silver Crown', sub: '50 Levels Streak', img: 'awards_leaderboard-crown-silver.png' },
          { title: 'Bronze Crown', sub: '25 Levels Streak', img: 'awards_leaderboard-crown-bronze.png' },
          { title: 'Gold Shield', sub: 'Portal Master', img: 'awards_leaderboard-shield-gold.png' },
          { title: 'Silver Shield', sub: 'Key & Lock Solver', img: 'awards_leaderboard-shield-silver.png' },
          { title: 'October Cup', sub: 'Daily Challenge Trophy', img: 'dailyChallengeCup1@2x.png' }
        ];
        return \`
          \${renderTopNavBar({ showBack: screen === 'AwardsScreenPhone', backTarget: 'MeWindow', title: screen === 'AwardsScreenPhone' ? 'Awards' : 'Profile & Stats', showWallet: true, showNoAds: false, showSettings: true, showTrophy: true })}
          <div class="orig-body" style="padding:10px 14px; gap:10px; overflow-y:auto;">
            <div style="background:var(--SurfaceCardColor); color:var(--HeadlineColor); border-radius:20px; padding:12px 14px; display:flex; align-items:center; gap:12px; box-shadow:0 4px 14px rgba(10,32,73,0.06);">
              <img src="\${sprUrl('AppIcon.png')}" style="width:52px; height:52px; border-radius:14px;" alt="Avatar" />
              <div style="flex:1;">
                <div style="font-size:15.5px; font-weight:900;">Arrow Master Player</div>
                <div style="font-size:11.5px; color:var(--SubtitleColor);">Level \${state.level} • 18 Daily Stars • 6 Awards</div>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;">
              \${awards.map((a, idx) => \`
                <div onclick="triggerConfettiRainVfx()" style="background:var(--SurfaceCardColor); color:var(--HeadlineColor); border-radius:18px; padding:12px 10px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:4px; box-shadow:0 4px 12px rgba(10,32,73,0.05); cursor:pointer;">
                  <img src="\${sprUrl(a.img)}" style="width:56px; height:56px; object-fit:contain; animation:widgetBob \${2.5 + idx*0.2}s infinite;" alt="\${a.title}" />
                  <div style="font-size:12.5px; font-weight:900;">\${a.title}</div>
                  <div style="font-size:10.5px; color:var(--SubtitleColor);">\${a.sub}</div>
                </div>
              \`).join('')}
            </div>
          </div>
          \${renderTabBar('MeWindow')}
        \`;
      }

      // 8. SettingsWindow (100% Exact Alpha8 Settings Icons + 3D Switch Knob Shadow uipkg_img_switch_knob_sh@3x.png)
      if (screen === 'SettingsWindow') {
        const rows = [
          { label: 'Sounds', icon: 'uipkg_icons_settings_sounds@3x.png', type: 'switch', on: true },
          { label: 'Music', icon: 'uipkg_icons_settings_music@3x.png', type: 'switch', on: true },
          { label: 'Vibration', icon: 'uipkg_icons_settings_vibration@3x.png', type: 'switch', on: true },
          { label: 'Dark Theme', icon: 'uipkg_icons_settings_notifications@3x.png', type: 'switch', on: dark, action: "setStudioMode(state.studioMode==='orig-dark'?'orig-light':'orig-dark')" },
          { label: 'How To Play (Mechanics)', icon: 'uipkg_icons_settings_help@3x.png', type: 'arrow', action: "selectScreen('MechanicsTutorialPopup')" },
          { label: 'Remove Ads', icon: 'uipkg_icons_settings_remove_ads@3x.png', type: 'arrow', action: "selectScreen('StoreFrontWindow')" },
          { label: 'Share Game', icon: 'uipkg_icons_settings_native_share@3x.png', type: 'arrow', action: "triggerConfettiRainVfx()" },
          { label: 'About Game', icon: 'uipkg_icons_settings_about_game@3x.png', type: 'arrow' }
        ];
        return \`
          \${renderTopNavBar({ showBack: true, backTarget: 'MainMenu_InApp', title: 'Settings', showWallet: false, showNoAds: false, showSettings: false })}
          <div class="orig-body" style="padding:10px 14px; gap:8px; overflow-y:auto;">
            <div style="background:var(--SurfaceCardColor); border-radius:20px; padding:4px 12px; box-shadow:0 4px 14px rgba(10,32,73,0.06);">
              \${rows.map((r, idx) => \`
                <div onclick="\${r.action || "playOrigSfx('button_click')"}" style="padding:11px 4px; display:flex; align-items:center; justify-content:space-between; cursor:pointer; border-bottom:\${idx < rows.length - 1 ? '1px solid var(--DividerLineColor)' : 'none'};">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="width:32px;height:32px;border-radius:9px;background:var(--SurfacePillColor);display:flex;align-items:center;justify-content:center;">
                      <span class="unity-alpha-mask" style="width:20px;height:20px;background-color:var(--MainColor);-webkit-mask-image:url('\${sprUrl(r.icon)}');mask-image:url('\${sprUrl(r.icon)}');"></span>
                    </div>
                    <span style="font-size:14px; font-weight:800; color:var(--HeadlineColor);">\${r.label}</span>
                  </div>
                  \${r.type === 'switch' ? \`
                    <div style="position:relative;width:46px;height:26px;border-radius:999px;background:\${r.on ? 'var(--MainColor)' : '#CBD5E1'};transition:background 0.2s;">
                      <img src="\${sprUrl('uipkg_img_switch_knob_sh@3x.png')}" style="position:absolute;top:1px;left:\${r.on ? '20px' : '0px'};width:26px;height:26px;object-fit:contain;pointer-events:none;" alt="" />
                      <div style="position:absolute;top:2px;left:\${r.on ? '22px' : '2px'};width:22px;height:22px;border-radius:50%;background:#FFFFFF;transition:left 0.2s;"></div>
                    </div>
                  \` : \`
                    <span style="font-size:13px; font-weight:900; color:var(--SubtitleColor);">▶</span>
                  \`}
                </div>
              \`).join('')}
            </div>
          </div>
        \`;
      }

      return '';
    }
`;

html = html.slice(0, sIdx) + EXACT_UNITY_RENDERERS_JS + '\n' + html.slice(eIdx);

// 5. Fix loadSpritesCatalog() so data.sprites is read properly AND add Designer Slot / XML Color Editor functions
const oldLoadCatalog = `        const res = await fetch('original_assets/sprites_catalog.json');
        const data = await res.json();
        const seen = new Set(spineExtras.map(s => s.file));
        ALL_SPRITES = [...spineExtras, ...data.filter(s => {`;

const newLoadCatalog = `        const res = await fetch('original_assets/sprites_catalog.json');
        const rawData = await res.json();
        const data = Array.isArray(rawData) ? rawData : (rawData.sprites || []);
        const seen = new Set(spineExtras.map(s => s.file));
        ALL_SPRITES = [...spineExtras, ...data.filter(s => {`;

html = html.replace(oldLoadCatalog, newLoadCatalog);

const DESIGNER_JS_FUNCTIONS = `
    // =========================================================================
    // 9. INTERACTIVE DESIGNER REDESIGN SLOT & XML COLOR INSPECTOR
    // =========================================================================
    function initDesignerRedesignPanel() {
      const sel = document.getElementById('slotSelectDropdown');
      if (sel) {
        sel.innerHTML = DESIGN_SLOTS_REGISTRY.map(s => \`
          <option value="\${s.slotId}" \${s.slotId === activeSlotId ? 'selected' : ''}>
            [\${s.spriteFile}] — \${s.title}
          </option>
        \`).join('');
      }
      renderSlotDetailBox();
      renderXmlColorEditorList();

      // Click-to-inspect any [data-slot-id] element inside the phone frames
      document.addEventListener('click', (e) => {
        if (!designerInspectActive) return;
        const slotEl = e.target.closest('[data-slot-id]');
        if (slotEl) {
          const sid = slotEl.getAttribute('data-slot-id');
          if (sid) {
            selectDesignSlot(sid);
          }
        }
      }, true);
    }

    function toggleDesignerInspectMode(btnEl) {
      designerInspectActive = !designerInspectActive;
      document.body.classList.toggle('designer-inspect-on', designerInspectActive);
      if (btnEl) {
        btnEl.style.background = designerInspectActive ? '#f59e0b' : 'transparent';
        btnEl.style.color = designerInspectActive ? '#090d16' : '#fde68a';
      }
      renderSlotDetailBox();
    }

    function selectDesignSlot(slotId) {
      activeSlotId = slotId;
      const sel = document.getElementById('slotSelectDropdown');
      if (sel) sel.value = slotId;
      document.querySelectorAll('[data-slot-id]').forEach(el => {
        el.classList.toggle('slot-selected', el.getAttribute('data-slot-id') === slotId);
      });
      renderSlotDetailBox();
    }

    function renderSlotDetailBox() {
      const box = document.getElementById('slotDetailBox');
      if (!box) return;
      const slot = DESIGN_SLOTS_REGISTRY.find(s => s.slotId === activeSlotId) || DESIGN_SLOTS_REGISTRY[0];
      const ns = slot.nineSlice || [0,0,0,0];
      const hasOverride = !!customSlotOverrides[slot.spriteFile];
      box.innerHTML = \`
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
          <div style="width:46px;height:46px;border-radius:8px;background:#161f33;display:flex;align-items:center;justify-content:center;padding:4px;flex-shrink:0;">
            <img src="\${sprUrl(slot.spriteFile)}" style="max-width:100%;max-height:100%;object-fit:contain;" alt="" />
          </div>
          <div style="flex:1;overflow:hidden;">
            <div style="font-weight:900;color:#fff;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${slot.spriteFile} \${hasOverride ? '<span style="color:#10b981;">(Đã ốp mới)</span>' : ''}</div>
            <div style="font-size:10.5px;color:#93c5fd;">XML: <code>\${slot.xmlLayout}</code></div>
            <div style="font-size:10.5px;color:#fcd34d;">Size: <b>\${slot.widthPx}×\${slot.heightPx}px</b> • 9-Slice: <b>[\${ns.join(', ')}]</b></div>
          </div>
        </div>
        <div style="font-size:10.5px;color:#94a3b8;">\${slot.designerNotes}</div>
      \`;
    }

    function handleSlotFileUpload(ev) {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const slot = DESIGN_SLOTS_REGISTRY.find(s => s.slotId === activeSlotId) || DESIGN_SLOTS_REGISTRY[0];
      const reader = new FileReader();
      reader.onload = () => {
        customSlotOverrides[slot.spriteFile] = reader.result;
        renderAll();
        renderSlotDetailBox();
      };
      reader.readAsDataURL(file);
    }

    function resetCustomSlots() {
      Object.keys(customSlotOverrides).forEach(k => delete customSlotOverrides[k]);
      document.querySelectorAll('.orig-phone').forEach(p => p.removeAttribute('style'));
      renderAll();
      renderSlotDetailBox();
    }

    function renderXmlColorEditorList() {
      const box = document.getElementById('xmlColorEditorList');
      if (!box) return;
      box.innerHTML = CORE_XML_COLORS.map(tok => \`
        <label style="display:flex;align-items:center;gap:5px;background:#131a2a;padding:4px 6px;border-radius:6px;cursor:pointer;font-size:10px;">
          <input type="color" value="\${tok.light.slice(0, 7)}" onchange="updateXmlColorToken('\${tok.name}', this.value)" style="width:18px;height:18px;border:none;background:none;cursor:pointer;" />
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="@color/\${tok.name} (\${tok.desc})">\${tok.name}</span>
        </label>
      \`).join('');
    }

    function updateXmlColorToken(tokenName, hexValue) {
      const tok = CORE_XML_COLORS.find(t => t.name === tokenName);
      if (tok) tok.light = hexValue.toUpperCase();
      document.querySelectorAll('.orig-phone').forEach(phone => {
        phone.style.setProperty('--' + tokenName, hexValue);
      });
    }

    function exportUpdatedColorsXml() {
      const lines = [
        '<?xml version="1.0" encoding="utf-8"?>',
        '<!-- Exported from Arrow Puzzle Designer Redesign Studio -->',
        '<resources>',
        ...CORE_XML_COLORS.map(t => \`    <color name="\${t.name}">#FF\${t.light.replace('#','').slice(0,6).toUpperCase()}</color> <!-- \${t.desc} -->\`),
        '</resources>'
      ];
      const blob = new Blob([lines.join('\\n')], { type: 'application/xml' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'colors.xml';
      a.click();
    }
`;

html = html.replace(
  '    initAudioPanel();\n    initEmojiPicker();\n    renderAll();\n    loadSpritesCatalog();',
  DESIGNER_JS_FUNCTIONS + '\n    initAudioPanel();\n    initEmojiPicker();\n    initDesignerRedesignPanel();\n    renderAll();\n    loadSpritesCatalog();'
);

// Write updated HTML to SOURCE/Redesign/index.html, E:/Decompiler/GAME/OFFLINE3/Redesign/index.html, and CONVERT/WebGame/index.html
const HTML_TARGETS = [
  path.join(ROOT_DIR, 'SOURCE/Redesign/index.html'),
  'E:/Decompiler/GAME/OFFLINE3/Redesign/index.html',
  path.join(ROOT_DIR, 'CONVERT/WebGame/index.html')
];

for (const p of HTML_TARGETS) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html, 'utf8');
}

// Verify 0 missing sprite files across all literal sprite references in HTML
const spriteRefs = [
  ...html.matchAll(/original_assets\/sprites\/([a-zA-Z0-9_@.-]+\.png)/g),
  ...html.matchAll(/sprUrl\('([a-zA-Z0-9_@.-]+\.png)'\)/g),
  ...html.matchAll(/spr: '([a-zA-Z0-9_@.-]+\.png)'/g),
  ...html.matchAll(/icon: '([a-zA-Z0-9_@.-]+\.png)'/g),
  ...html.matchAll(/bg: '([a-zA-Z0-9_@.-]+\.png)'/g),
  ...html.matchAll(/art: '([a-zA-Z0-9_@.-]+\.png)'/g),
  ...html.matchAll(/img: '([a-zA-Z0-9_@.-]+\.png)'/g)
].map(m => m[1]);

const uniqueRefs = [...new Set(spriteRefs)];
const missingRefs = uniqueRefs.filter(f => !fs.existsSync(path.join(ROOT_DIR, 'SOURCE/Redesign/original_assets/sprites', f)));

console.log(`Updated all 3 Redesign Studio index.html files. Unique direct sprite references: ${uniqueRefs.length}, Missing files: ${missingRefs.length}`);
if (missingRefs.length > 0) {
  console.error('Missing sprites:', missingRefs);
  process.exit(1);
}
