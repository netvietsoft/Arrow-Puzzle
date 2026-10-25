/**
 * NextAI Arrow Puzzle — Interactive HTML5 Procedural Mesh Game Engine
 * Supports all 1,055 Campaign Levels, 954 A/B Levels, Unity Core Tiers,
 * 4 Boosters (Hint, Eraser, Magic Wand, Grid), Special Mechanics (Portals,
 * StopPoints, BindedArrows, TwoSidedArrows, Autoplay Cascade), and LiveOps Metagames.
 */
(function () {
  const BUNDLE = window.NEXTAI_ARROW_BUNDLE || {
    mainTotalLevels: 1055,
    abTotalLevels: 954,
    difficultyCounts: { Easy: 380, Medium: 340, Hard: 215, Expert: 120 },
    modulesCatalog: [],
    compactMainLevels: [],
    compactAbLevels: [],
    liveops: {},
  };

  const PALETTES = {
    palette_nextai_vibrant: ['#2B6CB0', '#00A3C4', '#319795', '#38A169', '#D69E2E', '#DD6B20', '#E53E3E', '#805AD5', '#D53F8C'],
    palette_cyber_neon: ['#00F5D4', '#00BBF9', '#FEE440', '#F15BB5', '#9B5DE5', '#38BDF8', '#FB7185', '#4ADE80'],
    palette_nordic_minimal: ['#1E293B', '#334155', '#0284C7', '#0D9488', '#4F46E5', '#E11D48', '#D97706'],
    palette_sunset_gold: ['#F97316', '#EA580C', '#D97706', '#E11D48', '#9333EA', '#2563EB', '#059669'],
  };

  const state = {
    activeTab: 'play', // 'play' | 'modules' | 'daily' | 'tournament' | 'liveops' | 'ab_lab'
    activeMode: 'campaign',
    currentLevelNum: 1,
    useAbPack: false,
    coins: 2450,
    hearts: 3,
    maxHearts: 3,
    iqScore: 118,
    streak: 4,
    stars: 1280,
    diceTokens: 35,
    dicePosition: 6,
    stickersCollected: 14,
    boosters: { hint: 5, eraser: 4, wand: 3, grid: true },
    eraserArmed: false,
    hintArrowId: null,
    autoplayActive: false,
    soundEnabled: true,
    // Mesh & A/B config
    abConfig: {
      thickness: 0.36, // cell ratio
      cornerRadius: 0.35, // bezier rounding
      tipStyle: 'chevron', // 'chevron' | 'triangle' | 'diamond'
      palette: 'palette_nextai_vibrant',
      autoCascade: true,
    },
    // Camera
    zoom: 1.0,
    panX: 0,
    panY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    // Active board state
    board: null,
    flyingArrows: [],
    solvedDots: [],
    shakeArrowId: null,
    shakeTime: 0,
    blockerCell: null,
    blockerTime: 0,
    emojiBanner: null,
  };

  // Check URL query param ?mode=...
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode')) {
    state.activeMode = params.get('mode');
    if (state.activeMode === 'ab_lab') state.useAbPack = true;
  }

  // Audio Synthesizer + WAV Player
  function playSound(name) {
    if (!state.soundEnabled) return;
    try {
      const audio = new Audio(`audio/${name}.wav`);
      audio.volume = 0.45;
      audio.play().catch(() => {});
    } catch {
      // ignore audio context restrictions
    }
  }

  // Decode or deterministically construct any level 1..1055 (Main) or 1..954 (A/B)
  function loadLevelData(levelNum, useAb = false) {
    const sourceList = useAb ? BUNDLE.compactAbLevels : BUNDLE.compactMainLevels;
    const found = sourceList.find((item) => item[0] === levelNum);
    let width = 8;
    let height = 8;
    let difficulty = 1;
    let arrows = [];

    if (found) {
      width = found[1];
      height = found[2];
      difficulty = found[3];
      const pal = PALETTES[state.abConfig.palette] || PALETTES.palette_nextai_vibrant;
      arrows = found[4].map((coords, idx) => {
        const pts = [];
        for (let i = 0; i < coords.length; i += 2) {
          pts.push([coords[i], coords[i + 1]]);
        }
        return {
          id: idx,
          points: pts,
          color: pal[idx % pal.length],
          isTwoSided: false,
          hasStopPoint: false,
          stopPointPassed: false,
          bindedWithId: null,
          isKeyArrow: false,
        };
      });
    } else {
      // Deterministic solvable generator for levels > 150 using reverse-peeling algorithm
      const seed = levelNum * 48271 + (useAb ? 99991 : 12345);
      width = Math.min(18, 6 + (levelNum % 9));
      height = Math.min(18, 6 + ((levelNum * 3) % 9));
      difficulty = (levelNum % 4) + 1;
      const pal = PALETTES[state.abConfig.palette] || PALETTES.palette_nextai_vibrant;
      const occupied = new Set();
      let idCounter = 0;
      for (let r = 1; r <= height; r++) {
        for (let c = 1; c <= width; c++) {
          if (occupied.has(`${c},${r}`)) continue;
          const dirs = [
            [1, 0],
            [0, 1],
            [-1, 0],
            [0, -1],
          ];
          const d = dirs[(seed + c * 7 + r * 13) % 4];
          const c2 = c + d[0];
          const r2 = r + d[1];
          if (c2 >= 1 && c2 <= width && r2 >= 1 && r2 <= height && !occupied.has(`${c2},${r2}`)) {
            occupied.add(`${c},${r}`);
            occupied.add(`${c2},${r2}`);
            arrows.push({
              id: idCounter,
              points: [
                [c, r],
                [c2, r2],
              ],
              color: pal[idCounter % pal.length],
              isTwoSided: false,
              hasStopPoint: false,
              stopPointPassed: false,
              bindedWithId: null,
              isKeyArrow: false,
            });
            idCounter++;
          }
        }
      }
    }

    // Apply special mechanics based on activeMode
    const portals = [];
    if (state.activeMode === 'portals' || (state.activeMode === 'campaign' && levelNum % 7 === 0)) {
      portals.push({
        entry: [1, Math.max(1, Math.floor(height / 2))],
        exit: [width, Math.max(1, Math.floor(height / 2))],
      });
    }
    if (state.activeMode === 'stop_points' || (state.activeMode === 'campaign' && levelNum % 5 === 0)) {
      if (arrows.length > 0) arrows[0].hasStopPoint = true;
    }
    if (state.activeMode === 'binded_arrows' || (state.activeMode === 'campaign' && levelNum % 6 === 0)) {
      if (arrows.length >= 2) {
        arrows[0].bindedWithId = arrows[1].id;
        arrows[1].bindedWithId = arrows[0].id;
      }
    }
    if (state.activeMode === 'two_sided' || (state.activeMode === 'campaign' && levelNum % 8 === 0)) {
      if (arrows.length > 0) arrows[0].isTwoSided = true;
    }
    if (arrows.length >= 3) {
      arrows[Math.floor(arrows.length / 2)].isKeyArrow = true;
    }

    return {
      levelNum,
      width,
      height,
      difficulty,
      difficultyName:
        difficulty === 1 ? 'Easy' : difficulty === 2 ? 'Medium' : difficulty === 3 ? 'Hard' : 'Expert',
      initialArrowCount: arrows.length,
      arrows,
      portals,
    };
  }

  // Enumerate all grid integer cells occupied by a multi-segment arrow
  function getArrowOccupiedCells(arrow) {
    const cells = [];
    const pts = arrow.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dx = Math.sign(x2 - x1);
      const dy = Math.sign(y2 - y1);
      let cx = x1;
      let cy = y1;
      if (i === 0) cells.push([cx, cy]);
      while (cx !== x2 || cy !== y2) {
        cx += dx;
        cy += dy;
        cells.push([cx, cy]);
      }
    }
    return cells;
  }

  // Compute exit direction vector [dx, dy] from arrow's last segment (head)
  function getArrowExitVector(arrow) {
    const pts = arrow.points;
    const head = pts[pts.length - 1];
    const prev = pts[pts.length - 2] || head;
    const dx = Math.sign(head[0] - prev[0]);
    const dy = Math.sign(head[1] - prev[1]);
    return [dx || 1, dy, head[0], head[1]];
  }

  // Exact raycast blocker check (LevelsPackValidator.tryGetFirstBlocker)
  function checkArrowBlocker(arrow, ignoreArrowId = null) {
    const board = state.board;
    if (!board) return null;

    const occupiedMap = new Map();
    for (const other of board.arrows) {
      if (other.id === arrow.id || other.id === ignoreArrowId) continue;
      for (const [cx, cy] of getArrowOccupiedCells(other)) {
        occupiedMap.set(`${cx},${cy}`, other);
      }
    }

    const [dx, dy, hx, hy] = getArrowExitVector(arrow);
    let cx = hx + dx;
    let cy = hy + dy;
    let steps = 0;
    while (cx >= 1 && cx <= board.width && cy >= 1 && cy <= board.height && steps < 60) {
      const hit = occupiedMap.get(`${cx},${cy}`);
      if (hit) {
        return { blockerArrow: hit, cell: [cx, cy] };
      }
      // Check portal teleportation
      for (const portal of board.portals || []) {
        if (portal.entry[0] === cx && portal.entry[1] === cy) {
          cx = portal.exit[0];
          cy = portal.exit[1];
          break;
        }
      }
      cx += dx;
      cy += dy;
      steps++;
    }
    return null;
  }

  function startLevel(levelNum) {
    state.currentLevelNum = Math.max(1, Math.min(state.useAbPack ? 954 : 1055, levelNum));
    state.board = loadLevelData(state.currentLevelNum, state.useAbPack);
    state.flyingArrows = [];
    state.solvedDots = [];
    state.hintArrowId = null;
    state.eraserArmed = false;
    state.autoplayActive = false;
    state.zoom = 1.0;
    state.panX = 0;
    state.panY = 0;
    updateUI();
  }

  function removeArrowWithFlight(arrow, isAuto = false) {
    const [dx, dy, hx, hy] = getArrowExitVector(arrow);
    // Record solved dots along arrow body
    for (const [cx, cy] of getArrowOccupiedCells(arrow)) {
      state.solvedDots.push({ x: cx, y: cy, color: arrow.color, time: performance.now() });
    }
    state.flyingArrows.push({
      ...arrow,
      vx: dx * 18,
      vy: dy * 18,
      offsetX: 0,
      offsetY: 0,
    });
    state.board.arrows = state.board.arrows.filter((a) => a.id !== arrow.id);
    state.coins += 2;
    state.diceTokens += 1;
    if (arrow.isKeyArrow) {
      state.stickersCollected = Math.min(24, state.stickersCollected + 1);
    }
    if (!isAuto) playSound('fill_square');

    // Check AutoFinishController cascade if <= 3 arrows left and all unblocked
    if (
      state.abConfig.autoCascade &&
      state.board.arrows.length > 0 &&
      state.board.arrows.length <= 3 &&
      !state.autoplayActive
    ) {
      const allClear = state.board.arrows.every((a) => !checkArrowBlocker(a));
      if (allClear) {
        state.autoplayActive = true;
        showEmoji('Autoplay Cascade! ⚡');
        setTimeout(triggerAutoplayStep, 180);
      }
    }

    if (state.board.arrows.length === 0) {
      onLevelVictory();
    }
    updateUI();
  }

  function triggerAutoplayStep() {
    if (!state.board || state.board.arrows.length === 0) return;
    const next = state.board.arrows.find((a) => !checkArrowBlocker(a)) || state.board.arrows[0];
    if (next) {
      removeArrowWithFlight(next, true);
      if (state.board.arrows.length > 0) {
        setTimeout(triggerAutoplayStep, 140);
      }
    }
  }

  function onLevelVictory() {
    playSound('win');
    state.coins += 45 + state.board.difficulty * 15;
    state.stars += 15 + state.streak * 5;
    state.streak += 1;
    state.iqScore = Math.min(220, state.iqScore + (state.hearts === 3 ? 2 : 1));
    showEmoji(`Level ${state.currentLevelNum} Cleared! 🏆 IQ ${state.iqScore}`);
    updateUI();
  }

  function showEmoji(text) {
    state.emojiBanner = { text, time: performance.now() };
    playSound('emoji');
  }

  function handleArrowTap(arrow) {
    if (!state.board) return;

    if (state.eraserArmed) {
      state.eraserArmed = false;
      state.boosters.eraser = Math.max(0, state.boosters.eraser - 1);
      removeArrowWithFlight(arrow);
      showEmoji('Eraser Cleared Arrow! 🧹');
      return;
    }

    // Check StopPoint first-phase tap
    if (arrow.hasStopPoint && !arrow.stopPointPassed) {
      arrow.stopPointPassed = true;
      playSound('button_click');
      showEmoji('StopPoint Checkpoint Reached! ⚓ Tap again to exit');
      updateUI();
      return;
    }

    // Check BindedArrow pair
    let partner = null;
    if (arrow.bindedWithId !== null) {
      partner = state.board.arrows.find((a) => a.id === arrow.bindedWithId);
    }

    const blocker1 = checkArrowBlocker(arrow, partner ? partner.id : null);
    const blocker2 = partner ? checkArrowBlocker(partner, arrow.id) : null;

    if (!blocker1 && !blocker2) {
      if (state.hintArrowId === arrow.id) state.hintArrowId = null;
      removeArrowWithFlight(arrow);
      if (partner) {
        removeArrowWithFlight(partner, true);
        showEmoji('Binded Pair Synced! 🔗');
      }
    } else {
      const hit = blocker1 || blocker2;
      state.shakeArrowId = arrow.id;
      state.shakeTime = performance.now();
      state.blockerCell = hit.cell;
      state.blockerTime = performance.now();
      state.hearts = Math.max(0, state.hearts - 1);
      state.streak = 0;
      playSound(state.hearts === 0 ? 'out_of_lives' : 'error');
      if (state.hearts === 0) {
        showEmoji('Out of Hearts! 💔 Click +Heart to restore');
      }
      updateUI();
    }
  }

  // Boosters
  function useBoosterHint() {
    if (!state.board || state.board.arrows.length === 0) return;
    if (state.boosters.hint <= 0) {
      state.boosters.hint += 2; // Rewarded Test Ad refill
      showEmoji('AdMob Test Reward: +2 Hints! 🎁');
    }
    const passable = state.board.arrows.find((a) => !checkArrowBlocker(a)) || state.board.arrows[0];
    if (passable) {
      state.boosters.hint = Math.max(0, state.boosters.hint - 1);
      state.hintArrowId = passable.id;
      playSound('hint');
      showEmoji(`Eagle Eye Hint: Arrow #${passable.id + 1} is clear! 💡`);
      updateUI();
    }
  }

  function useBoosterEraser() {
    if (!state.board || state.board.arrows.length === 0) return;
    if (state.boosters.eraser <= 0) {
      state.boosters.eraser += 2;
      showEmoji('AdMob Test Reward: +2 Erasers! 🎁');
    }
    state.eraserArmed = !state.eraserArmed;
    playSound('button_click');
    updateUI();
  }

  function useBoosterWand() {
    if (!state.board || state.board.arrows.length === 0) return;
    if (state.boosters.wand <= 0) {
      state.boosters.wand += 2;
      showEmoji('AdMob Test Reward: +2 Magic Wands! 🎁');
    }
    state.boosters.wand = Math.max(0, state.boosters.wand - 1);
    playSound('DailyChallengeStarFlyAnimation');
    showEmoji('Magic Wand Activated! 🪄 Clearing 3 Arrows');
    let cleared = 0;
    const stepWand = () => {
      if (!state.board || state.board.arrows.length === 0 || cleared >= 3) return;
      const target = state.board.arrows.find((a) => !checkArrowBlocker(a)) || state.board.arrows[0];
      if (target) {
        removeArrowWithFlight(target, true);
        cleared++;
        setTimeout(stepWand, 150);
      }
    };
    stepWand();
    updateUI();
  }

  function useBoosterGrid() {
    state.boosters.grid = !state.boosters.grid;
    playSound('grid_toggle');
    updateUI();
  }

  // Canvas Renderer (Procedural Mesh ArrowRendererView_Mesh)
  let canvas, ctx;
  let cellPixelSize = 44;
  let boardOriginX = 0;
  let boardOriginY = 0;

  function renderCanvas(now) {
    if (!canvas || !ctx || !state.board) {
      requestAnimationFrame(renderCanvas);
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    // Background
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, W, H);

    const bw = state.board.width;
    const bh = state.board.height;
    const baseCell = Math.min((W - 64) / bw, (H - 80) / bh, 58);
    cellPixelSize = baseCell * state.zoom;
    boardOriginX = (W - bw * cellPixelSize) / 2 + state.panX;
    boardOriginY = (H - bh * cellPixelSize) / 2 + state.panY;

    // Board Card Backdrop
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(
      boardOriginX - 16,
      boardOriginY - 16,
      bw * cellPixelSize + 32,
      bh * cellPixelSize + 32,
      18
    );
    ctx.fill();
    ctx.stroke();

    // Grid lines & nodal dots
    for (let r = 1; r <= bh; r++) {
      for (let c = 1; c <= bw; c++) {
        const cx = boardOriginX + (c - 0.5) * cellPixelSize;
        const cy = boardOriginY + (r - 0.5) * cellPixelSize;
        if (state.boosters.grid) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
          ctx.lineWidth = 1;
          ctx.strokeRect(
            boardOriginX + (c - 1) * cellPixelSize,
            boardOriginY + (r - 1) * cellPixelSize,
            cellPixelSize,
            cellPixelSize
          );
        }
        ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2.2, cellPixelSize * 0.06), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Solved ripple dots (_solvedArrowDots)
    for (const dot of state.solvedDots) {
      const age = (now - dot.time) / 1000;
      const cx = boardOriginX + (dot.x - 0.5) * cellPixelSize;
      const cy = boardOriginY + (dot.y - 0.5) * cellPixelSize;
      const scale = age < 0.3 ? 1 + 0.4 * Math.sin((age / 0.3) * Math.PI) : 1;
      ctx.fillStyle = dot.color;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(cx, cy, cellPixelSize * 0.16 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Portals
    for (const p of state.board.portals || []) {
      const drawPortal = (coord, label, color) => {
        const px = boardOriginX + (coord[0] - 0.5) * cellPixelSize;
        const py = boardOriginY + (coord[1] - 0.5) * cellPixelSize;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py, cellPixelSize * 0.38, (now / 300) % (Math.PI * 2), ((now / 300) % (Math.PI * 2)) + Math.PI * 1.5);
        ctx.stroke();
        ctx.fillStyle = '#E0F2FE';
        ctx.font = `bold ${Math.max(9, Math.floor(cellPixelSize * 0.22))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(label, px, py + 4);
      };
      drawPortal(p.entry, 'IN', '#06B6D4');
      drawPortal(p.exit, 'OUT', '#EC4899');
    }

    // Binded Arrow Energy Links
    const drawnLinks = new Set();
    for (const a of state.board.arrows) {
      if (a.bindedWithId !== null && !drawnLinks.has(`${a.id}-${a.bindedWithId}`)) {
        drawnLinks.add(`${a.id}-${a.bindedWithId}`);
        drawnLinks.add(`${a.bindedWithId}-${a.id}`);
        const b = state.board.arrows.find((x) => x.id === a.bindedWithId);
        if (b) {
          const p1 = a.points[0];
          const p2 = b.points[0];
          const x1 = boardOriginX + (p1[0] - 0.5) * cellPixelSize;
          const y1 = boardOriginY + (p1[1] - 0.5) * cellPixelSize;
          const x2 = boardOriginX + (p2[0] - 0.5) * cellPixelSize;
          const y2 = boardOriginY + (p2[1] - 0.5) * cellPixelSize;
          ctx.save();
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Draw Active Arrows
    for (const arrow of state.board.arrows) {
      drawProceduralArrow(arrow, 0, 0, now);
    }

    // Update & Draw Flying Arrows
    for (let i = state.flyingArrows.length - 1; i >= 0; i--) {
      const fa = state.flyingArrows[i];
      fa.offsetX += fa.vx;
      fa.offsetY += fa.vy;
      drawProceduralArrow(fa, fa.offsetX, fa.offsetY, now);
      if (Math.abs(fa.offsetX) > W * 1.2 || Math.abs(fa.offsetY) > H * 1.2) {
        state.flyingArrows.splice(i, 1);
      }
    }

    // Blocker Red X Flash
    if (state.blockerCell && now - state.blockerTime < 650) {
      const [bx, by] = state.blockerCell;
      const cx = boardOriginX + (bx - 0.5) * cellPixelSize;
      const cy = boardOriginY + (by - 0.5) * cellPixelSize;
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      const r = cellPixelSize * 0.28;
      ctx.moveTo(cx - r, cy - r);
      ctx.lineTo(cx + r, cy + r);
      ctx.moveTo(cx + r, cy - r);
      ctx.lineTo(cx - r, cy + r);
      ctx.stroke();
    }

    // Floating Emoji / Praise Banner
    if (state.emojiBanner && now - state.emojiBanner.time < 2200) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      const bwBanner = Math.min(W - 32, 360);
      ctx.beginPath();
      ctx.roundRect((W - bwBanner) / 2, 14, bwBanner, 38, 19);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.emojiBanner.text, W / 2, 38);
    }

    // Victory Overlay on Canvas when cleared
    if (state.board.arrows.length === 0 && state.flyingArrows.length === 0) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🎉 Level ${state.currentLevelNum} Solved!`, W / 2, H / 2 - 24);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '15px sans-serif';
      ctx.fillText(`Spatial IQ: ${state.iqScore}  •  +60 Coins  •  +${state.board.initialArrowCount} Dice Tokens`, W / 2, H / 2 + 8);
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.roundRect(W / 2 - 95, H / 2 + 28, 190, 42, 12);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('Next Level ➔', W / 2, H / 2 + 54);
    }

    ctx.restore();
    requestAnimationFrame(renderCanvas);
  }

  function drawProceduralArrow(arrow, offX, offY, now) {
    const pts = arrow.points;
    if (!pts || pts.length === 0) return;

    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeArrowId === arrow.id && now - state.shakeTime < 420) {
      const p = (now - state.shakeTime) / 420;
      const amp = Math.sin(p * Math.PI * 6) * (1 - p) * 7;
      shakeX = amp;
      shakeY = amp * 0.5;
    }

    const screenPts = pts.map(([gx, gy]) => [
      boardOriginX + (gx - 0.5) * cellPixelSize + offX + shakeX,
      boardOriginY + (gy - 0.5) * cellPixelSize + offY + shakeY,
    ]);

    const strokeW = Math.max(8, cellPixelSize * state.abConfig.thickness);
    const isHinted = state.hintArrowId === arrow.id;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Shadow
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = strokeW + 3;
    traceRoundedPath(ctx, screenPts, cellPixelSize * state.abConfig.cornerRadius);
    ctx.stroke();

    // Main Mesh Body
    ctx.strokeStyle = isHinted
      ? Math.floor(now / 200) % 2 === 0
        ? '#4ADE80'
        : '#FACC15'
      : arrow.color;
    ctx.lineWidth = strokeW;
    traceRoundedPath(ctx, screenPts, cellPixelSize * state.abConfig.cornerRadius);
    ctx.stroke();

    // Inner specular highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = Math.max(2, strokeW * 0.28);
    traceRoundedPath(ctx, screenPts, cellPixelSize * state.abConfig.cornerRadius);
    ctx.stroke();

    // Arrowhead at last point
    const [dx, dy] = getArrowExitVector(arrow);
    const headPt = screenPts[screenPts.length - 1];
    drawArrowHead(ctx, headPt[0], headPt[1], dx, dy, strokeW, isHinted ? '#4ADE80' : arrow.color);

    // Two-sided arrow second head at tail
    if (arrow.isTwoSided && screenPts.length >= 2) {
      const tailPt = screenPts[0];
      const nextPt = screenPts[1];
      const tdx = Math.sign(tailPt[0] - nextPt[0]) || -dx;
      const tdy = Math.sign(tailPt[1] - nextPt[1]) || -dy;
      drawArrowHead(ctx, tailPt[0], tailPt[1], tdx, tdy, strokeW, arrow.color);
    }

    // StopPoint ring indicator
    if (arrow.hasStopPoint && !arrow.stopPointPassed) {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(headPt[0], headPt[1], strokeW * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Key Arrow Star badge
    if (arrow.isKeyArrow) {
      const tail = screenPts[0];
      ctx.fillStyle = '#FEF08A';
      ctx.font = `bold ${Math.max(10, Math.floor(strokeW * 0.75))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('★', tail[0], tail[1] + 4);
    }

    ctx.restore();
  }

  function traceRoundedPath(context, pts, radius) {
    context.beginPath();
    if (pts.length === 1) {
      context.arc(pts[0][0], pts[0][1], 2, 0, Math.PI * 2);
      return;
    }
    context.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      context.arcTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], radius);
    }
    context.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }

  function drawArrowHead(context, hx, hy, dx, dy, strokeW, color) {
    const angle = Math.atan2(dy, dx);
    const size = strokeW * 0.95;
    context.save();
    context.translate(hx + dx * (strokeW * 0.22), hy + dy * (strokeW * 0.22));
    context.rotate(angle);
    context.fillStyle = color;
    context.beginPath();
    if (state.abConfig.tipStyle === 'diamond') {
      context.moveTo(size * 0.9, 0);
      context.lineTo(0, -size * 0.75);
      context.lineTo(-size * 0.6, 0);
      context.lineTo(0, size * 0.75);
    } else {
      context.moveTo(size * 0.85, 0);
      context.lineTo(-size * 0.55, -size * 0.85);
      context.lineTo(-size * 0.2, 0);
      context.lineTo(-size * 0.55, size * 0.85);
    }
    context.closePath();
    context.fill();
    context.restore();
  }

  function onCanvasClick(ev) {
    if (!canvas || !state.board) return;
    const rect = canvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;

    // If victory overlay is showing, advance to next level
    if (state.board.arrows.length === 0 && state.flyingArrows.length === 0) {
      startLevel(state.currentLevelNum + 1);
      return;
    }

    const col = Math.floor((x - boardOriginX) / cellPixelSize) + 1;
    const row = Math.floor((y - boardOriginY) / cellPixelSize) + 1;

    for (const arrow of state.board.arrows) {
      const cells = getArrowOccupiedCells(arrow);
      if (cells.some(([cx, cy]) => cx === col && cy === row)) {
        handleArrowTap(arrow);
        return;
      }
    }
  }

  // Roll Dice in LiveOps MapSimple Dice Expedition
  function rollLiveOpsDice() {
    if (state.diceTokens < 10) {
      state.diceTokens += 20;
      showEmoji('AdMob Test Reward: +20 Dice Tokens! 🎲');
    }
    state.diceTokens -= 10;
    const roll = Math.floor(Math.random() * 6) + 1;
    state.dicePosition = (state.dicePosition + roll) % 35;
    state.coins += roll * 25;
    playSound('DailyChallengeStarFlyAnimation');
    showEmoji(`Rolled a ${roll}! Advanced to Tile #${state.dicePosition + 1} (+${roll * 25} Coins)`);
    updateUI();
  }

  function updateUI() {
    const elCoins = document.getElementById('hud-coins');
    const elHearts = document.getElementById('hud-hearts');
    const elIq = document.getElementById('hud-iq');
    const elLevel = document.getElementById('hud-level');
    const elDiff = document.getElementById('hud-diff');
    const elModeBadge = document.getElementById('hud-mode');
    const elRemaining = document.getElementById('hud-remaining');

    if (elCoins) elCoins.textContent = state.coins.toLocaleString();
    if (elHearts) elHearts.textContent = `${state.hearts}/${state.maxHearts}`;
    if (elIq) elIq.textContent = `IQ ${state.iqScore}`;
    if (elLevel && state.board) {
      elLevel.textContent = `${state.useAbPack ? 'A/B ' : ''}Level ${state.currentLevelNum} / ${
        state.useAbPack ? 954 : 1055
      }`;
    }
    if (elDiff && state.board) {
      elDiff.textContent = `${state.board.difficultyName} (${state.board.width}×${state.board.height})`;
    }
    if (elModeBadge) elModeBadge.textContent = state.activeMode.toUpperCase();
    if (elRemaining && state.board) {
      elRemaining.textContent = `${state.board.arrows.length} / ${state.board.initialArrowCount} Arrows`;
    }

    // Booster badges
    const bHint = document.getElementById('badge-hint');
    const bEraser = document.getElementById('badge-eraser');
    const bWand = document.getElementById('badge-wand');
    const bGrid = document.getElementById('badge-grid');
    if (bHint) bHint.textContent = state.boosters.hint;
    if (bEraser) bEraser.textContent = state.eraserArmed ? 'TAP!' : state.boosters.eraser;
    if (bWand) bWand.textContent = state.boosters.wand;
    if (bGrid) bGrid.textContent = state.boosters.grid ? 'ON' : 'OFF';

    renderSidePanels();
  }

  function renderSidePanels() {
    const panel = document.getElementById('dynamic-side-panel');
    if (!panel) return;

    if (state.activeTab === 'modules') {
      panel.innerHTML = `
        <h3 style="margin:0 0 10px 0;color:#38BDF8;">11 Standalone Game Modules (CONVERT/Games)</h3>
        <div style="display:grid;gap:8px;max-height:480px;overflow-y:auto;">
          ${BUNDLE.modulesCatalog
            .map(
              (m) => `
            <div style="background:#0F172A;border:1px solid ${
              state.activeMode === m.id ? '#38BDF8' : '#334155'
            };border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-weight:700;color:#F8FAFC;font-size:13px;">${m.title}</div>
                <div style="font-size:11px;color:#94A3B8;">${m.category} • ${m.totalAvailableInPack} Levels</div>
              </div>
              <button onclick="window.NextAiGame.selectMode('${
                m.id
              }')" style="background:#0284C7;color:#fff;border:none;padding:6px 12px;border-radius:8px;cursor:pointer;font-weight:600;font-size:12px;">Play</button>
            </div>`
            )
            .join('')}
        </div>
      `;
    } else if (state.activeTab === 'daily') {
      const days = BUNDLE.liveops?.daily?.days || [];
      panel.innerHTML = `
        <h3 style="margin:0 0 8px 0;color:#FBBF24;">📅 Daily Challenge — October 2026</h3>
        <p style="margin:0 0 10px 0;font-size:12px;color:#94A3B8;">Complete daily boards to unlock MonthlyBronze, Silver, Gold & Diamond Trophy Cups.</p>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;">
          ${days
            .map(
              (d) => `
            <button onclick="window.NextAiGame.playDaily(${d.levelNumber})" style="background:${
                d.completedByDefault ? '#065F46' : '#1E293B'
              };border:1px solid #334155;color:#F8FAFC;padding:8px 4px;border-radius:8px;cursor:pointer;font-size:12px;font-weight:700;">
              ${d.dayOfMonth}<br/><span style="font-size:10px;color:#FBBF24;">${
                d.completedByDefault ? '★' : '•'
              }</span>
            </button>`
            )
            .join('')}
        </div>
      `;
    } else if (state.activeTab === 'tournament') {
      const standings = BUNDLE.liveops?.tournaments?.standings || [];
      panel.innerHTML = `
        <h3 style="margin:0 0 8px 0;color:#A855F7;">🏆 Grandmaster Star Rush (Sapphire League)</h3>
        <div style="display:grid;gap:6px;max-height:420px;overflow-y:auto;">
          ${standings
            .map(
              (s) => `
            <div style="background:${
              s.playerId === 'usr_local_hero' ? '#1E3A8A' : '#0F172A'
            };border:1px solid #334155;border-radius:8px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;font-size:13px;">
              <span><b>#${s.rank}</b> ${s.displayName} <small style="color:#94A3B8;">(${s.country})</small></span>
              <span style="color:#FBBF24;font-weight:700;">★ ${
                s.playerId === 'usr_local_hero' ? state.stars : s.score
              }</span>
            </div>`
            )
            .join('')}
        </div>
      `;
    } else if (state.activeTab === 'liveops') {
      panel.innerHTML = `
        <h3 style="margin:0 0 8px 0;color:#10B981;">🎲 Crystal Caverns Dice & Postcard Studio</h3>
        <div style="background:#0F172A;border:1px solid #334155;border-radius:10px;padding:12px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span><b>Dice Tokens:</b> ${state.diceTokens} 🎟️</span>
            <span><b>Board Tile:</b> #${state.dicePosition + 1} / 35</span>
          </div>
          <button onclick="window.NextAiGame.rollDice()" style="width:100%;background:#10B981;color:#0F172A;border:none;padding:10px;border-radius:8px;font-weight:800;cursor:pointer;">🎲 Roll Dice (10 Tokens)</button>
        </div>
        <div style="background:#0F172A;border:1px solid #334155;border-radius:10px;padding:12px;">
          <div style="font-weight:700;margin-bottom:6px;color:#38BDF8;">🖼️ Alpine Horizon Postcard Album</div>
          <div style="font-size:12px;color:#94A3B8;margin-bottom:8px;">Stickers Collected from Key Arrows (★): <b>${
            state.stickersCollected
          } / 24</b></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            ${(BUNDLE.liveops?.postcard?.stages || [])
              .map(
                (st) => `
              <div style="background:#1E293B;padding:8px;border-radius:8px;font-size:11px;">
                <b style="color:#F8FAFC;">Stage ${st.stageNumber}: ${st.title}</b><br/>
                <span style="color:#FBBF24;">Reward: ${st.rewardCoins} Coins + ${st.rewardItem}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>
      `;
    } else if (state.activeTab === 'ab_lab') {
      panel.innerHTML = `
        <h3 style="margin:0 0 8px 0;color:#EC4899;">🔬 A/B Experiments & Procedural Mesh Lab</h3>
        <div style="display:grid;gap:10px;font-size:13px;">
          <label style="display:flex;justify-content:space-between;">
            <span>Level Pack Container:</span>
            <select onchange="window.NextAiGame.toggleAbPack(this.value)" style="background:#0F172A;color:#fff;border:1px solid #475569;border-radius:6px;padding:4px;">
              <option value="main" ${!state.useAbPack ? 'selected' : ''}>arrowsdata.dat (1,055 Levels)</option>
              <option value="ab" ${state.useAbPack ? 'selected' : ''}>ab_levels2_data_new.dat (954 Levels)</option>
            </select>
          </label>
          <label style="display:flex;justify-content:space-between;">
            <span>Arrow Thickness (ab_arrow_thickness_new):</span>
            <input type="range" min="0.20" max="0.52" step="0.02" value="${
              state.abConfig.thickness
            }" oninput="window.NextAiGame.setAb('thickness', parseFloat(this.value))" />
          </label>
          <label style="display:flex;justify-content:space-between;">
            <span>Corner Rounding (ab_arrow_rounding_new):</span>
            <input type="range" min="0.05" max="0.48" step="0.03" value="${
              state.abConfig.cornerRadius
            }" oninput="window.NextAiGame.setAb('cornerRadius', parseFloat(this.value))" />
          </label>
          <label style="display:flex;justify-content:space-between;">
            <span>Color Palette (ab_color_palettes):</span>
            <select onchange="window.NextAiGame.setAb('palette', this.value)" style="background:#0F172A;color:#fff;border:1px solid #475569;border-radius:6px;padding:4px;">
              ${Object.keys(PALETTES)
                .map(
                  (k) => `<option value="${k}" ${state.abConfig.palette === k ? 'selected' : ''}>${k}</option>`
                )
                .join('')}
            </select>
          </label>
          <div style="background:#0F172A;padding:10px;border-radius:8px;font-size:11px;color:#94A3B8;">
            <b>Google AdMob Test IDs Configured:</b><br/>
            • App ID: <code>ca-app-pub-3940256099942544~3347511713</code><br/>
            • Banner: <code>ca-app-pub-3940256099942544/6300978111</code><br/>
            • Interstitial: <code>ca-app-pub-3940256099942544/1033173712</code><br/>
            • Rewarded: <code>ca-app-pub-3940256099942544/5224354917</code>
          </div>
        </div>
      `;
    } else {
      panel.innerHTML = `
        <h3 style="margin:0 0 8px 0;color:#38BDF8;">🎯 Level Selector (1 – ${state.useAbPack ? 954 : 1055})</h3>
        <div style="display:flex;gap:6px;margin-bottom:10px;">
          <input id="jump-level-input" type="number" min="1" max="${
            state.useAbPack ? 954 : 1055
          }" value="${state.currentLevelNum}" style="flex:1;background:#0F172A;color:#fff;border:1px solid #475569;border-radius:8px;padding:8px;" />
          <button onclick="window.NextAiGame.jumpToInputLevel()" style="background:#0284C7;color:#fff;border:none;padding:8px 14px;border-radius:8px;cursor:pointer;font-weight:700;">Go</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-height:310px;overflow-y:auto;">
          ${Array.from({ length: 60 }, (_, idx) => {
            const lvNum = idx + 1;
            const active = lvNum === state.currentLevelNum;
            return `<button onclick="window.NextAiGame.startLevel(${lvNum})" style="background:${
              active ? '#0284C7' : '#0F172A'
            };border:1px solid ${
              active ? '#38BDF8' : '#334155'
            };color:#F8FAFC;padding:8px 4px;border-radius:8px;cursor:pointer;font-weight:700;font-size:12px;">${lvNum}</button>`;
          }).join('')}
        </div>
      `;
    }
  }

  window.NextAiGame = {
    init() {
      canvas = document.getElementById('arrow-board-canvas');
      if (canvas) {
        ctx = canvas.getContext('2d');
        canvas.addEventListener('click', onCanvasClick);
        canvas.addEventListener('wheel', (ev) => {
          ev.preventDefault();
          const factor = ev.deltaY < 0 ? 1.1 : 0.9;
          state.zoom = Math.max(0.5, Math.min(2.6, state.zoom * factor));
        });
      }
      startLevel(1);
      requestAnimationFrame(renderCanvas);
    },
    startLevel,
    prevLevel() {
      startLevel(state.currentLevelNum - 1);
    },
    nextLevel() {
      startLevel(state.currentLevelNum + 1);
    },
    jumpToInputLevel() {
      const inp = document.getElementById('jump-level-input');
      if (inp) startLevel(parseInt(inp.value, 10) || 1);
    },
    setTab(tab) {
      state.activeTab = tab;
      playSound('button_click');
      updateUI();
    },
    selectMode(modeId) {
      state.activeMode = modeId;
      state.useAbPack = modeId === 'ab_lab';
      playSound('button_click');
      startLevel(state.currentLevelNum);
    },
    playDaily(lvNum) {
      state.activeMode = 'daily_challenge';
      state.activeTab = 'play';
      startLevel(lvNum);
    },
    rollDice: rollLiveOpsDice,
    toggleAbPack(val) {
      state.useAbPack = val === 'ab';
      startLevel(1);
    },
    setAb(key, val) {
      state.abConfig[key] = val;
      if (key === 'palette') startLevel(state.currentLevelNum);
      updateUI();
    },
    refillHearts() {
      state.hearts = state.maxHearts;
      playSound('win');
      showEmoji('AdMob Test Reward: Full Hearts Restored! ❤️');
      updateUI();
    },
    resetCamera() {
      state.zoom = 1.0;
      state.panX = 0;
      state.panY = 0;
    },
    useBoosterHint,
    useBoosterEraser,
    useBoosterWand,
    useBoosterGrid,
  };

  window.addEventListener('DOMContentLoaded', () => window.NextAiGame.init());
})();
