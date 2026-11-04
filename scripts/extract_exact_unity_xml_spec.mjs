/**
 * 100% Complete Cross-Asset Unity UI Prefab, Sprite (with m_Externals), 9-Slice m_Border,
 * Image m_Color (after m_Material PPtr), and ThemeSettings Palette Extractor
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');
const UNITY3D_PATH = path.join(ROOT_DIR, 'SOURCE', 'Decompiled', 'resources', 'assets', 'bin', 'Data', 'data.unity3d');
const OUT_SPEC_PATH = path.join(ROOT_DIR, 'SOURCE', 'Redesign', 'original_assets', 'original_ui_screens_spec.json');
const OUT_THEME_PATH = path.join(ROOT_DIR, 'SOURCE', 'Redesign', 'original_assets', 'original_theme_colors_and_9slice.json');

function lz4Decompress(src, uSize) {
  const dst = Buffer.alloc(uSize);
  let s = 0, d = 0;
  while (s < src.length && d < uSize) {
    const token = src[s++];
    let litLen = token >>> 4;
    if (litLen === 15) {
      let b;
      do { b = src[s++]; litLen += b; } while (b === 255 && s < src.length);
    }
    if (litLen > 0) {
      src.copy(dst, d, s, s + litLen);
      s += litLen;
      d += litLen;
    }
    if (s >= src.length || d >= uSize) break;
    const offset = src.readUInt16LE(s);
    s += 2;
    let matchLen = (token & 0x0f) + 4;
    if (matchLen === 19) {
      let b;
      do { b = src[s++]; matchLen += b; } while (b === 255 && s < src.length);
    }
    let m = d - offset;
    for (let i = 0; i < matchLen && d < uSize; i++) dst[d++] = dst[m++];
  }
  return dst;
}

function unpackUnityBundle(buf) {
  let pos = 0;
  function rCStr() {
    const start = pos;
    while (buf[pos] !== 0) pos++;
    const s = buf.toString('utf8', start, pos);
    pos++;
    return s;
  }
  rCStr();
  buf.readUInt32BE(pos); pos += 4;
  rCStr();
  rCStr();
  pos += 8;
  const cSize = buf.readUInt32BE(pos); pos += 4;
  const uSize = buf.readUInt32BE(pos); pos += 4;
  const flags = buf.readUInt32BE(pos); pos += 4;
  if ((flags & 0x80) === 0 && (flags & 0x200) !== 0) pos = (pos + 15) & ~15;
  const blocksInfo = lz4Decompress(buf.subarray(pos, pos + cSize), uSize);
  pos += cSize;
  if ((flags & 0x200) !== 0) pos = (pos + 15) & ~15;

  let bp = 16;
  const bCount = blocksInfo.readInt32BE(bp); bp += 4;
  const blocks = [];
  let totalSize = 0;
  for (let i = 0; i < bCount; i++) {
    const bu = blocksInfo.readUInt32BE(bp); bp += 4;
    const bc = blocksInfo.readUInt32BE(bp); bp += 4;
    const bf = blocksInfo.readUInt16BE(bp); bp += 2;
    blocks.push({ bu, bc, bf });
    totalSize += bu;
  }
  const nCount = blocksInfo.readInt32BE(bp); bp += 4;
  const nodes = [];
  for (let i = 0; i < nCount; i++) {
    const off = Number(blocksInfo.readBigInt64BE(bp)); bp += 8;
    const sz = Number(blocksInfo.readBigInt64BE(bp)); bp += 8;
    const st = blocksInfo.readUInt32BE(bp); bp += 4;
    const ns = bp;
    while (blocksInfo[bp] !== 0) bp++;
    const name = blocksInfo.toString('utf8', ns, bp); bp++;
    nodes.push({ off, sz, st, name });
  }
  const data = Buffer.alloc(totalSize);
  let dOff = 0;
  for (const blk of blocks) {
    const chunk = buf.subarray(pos, pos + blk.bc);
    pos += blk.bc;
    if ((blk.bf & 0x3f) === 0) chunk.copy(data, dOff);
    else lz4Decompress(chunk, blk.bu).copy(data, dOff);
    dOff += blk.bu;
  }
  return { nodes, data };
}

function parseSerializedFile(cabBuf) {
  const headerVer = cabBuf.readUInt32BE(8);
  const dataOffset = headerVer >= 22 ? Number(cabBuf.readBigInt64BE(32)) : cabBuf.readUInt32BE(12);
  let pos = headerVer >= 22 ? 48 : 20;
  const e = cabBuf.indexOf(0, pos);
  pos = e + 1 + 4;
  const enableTypeTree = cabBuf.readUInt8(pos); pos += 1;
  const typeCount = cabBuf.readInt32LE(pos); pos += 4;
  const types = [];
  for (let i = 0; i < typeCount; i++) {
    const classId = cabBuf.readInt32LE(pos); pos += 4;
    const isStripped = cabBuf.readUInt8(pos); pos += 1;
    const scriptTypeIdx = cabBuf.readInt16LE(pos); pos += 2;
    let scriptIdHex = null;
    if (classId === 114) {
      scriptIdHex = cabBuf.subarray(pos, pos + 16).toString('hex');
      pos += 16;
    }
    pos += 16;
    if (enableTypeTree) {
      const nodeCount = cabBuf.readInt32LE(pos); pos += 4;
      const strBufSize = cabBuf.readInt32LE(pos); pos += 4;
      pos += nodeCount * 32 + strBufSize;
      if (headerVer >= 21) {
        const depCount = cabBuf.readInt32LE(pos); pos += 4;
        pos += depCount * 4;
      }
    }
    types.push({ classId, isStripped, scriptTypeIdx, scriptIdHex });
  }
  const objCount = cabBuf.readInt32LE(pos); pos += 4;
  const objects = [];
  for (let i = 0; i < objCount; i++) {
    while (pos % 4 !== 0) pos++;
    const pathId = cabBuf.readBigInt64LE(pos).toString(); pos += 8;
    const byteStart = headerVer >= 22 ? Number(cabBuf.readBigInt64LE(pos)) : cabBuf.readUInt32BE(pos);
    pos += headerVer >= 22 ? 8 : 4;
    const byteSize = cabBuf.readUInt32LE(pos); pos += 4;
    const typeIdx = cabBuf.readInt32LE(pos); pos += 4;
    const classId = types[typeIdx] ? types[typeIdx].classId : -1;
    objects.push({ pathId, byteStart: dataOffset + byteStart, byteSize, typeIdx, classId });
  }
  // Parse m_ScriptTypes and m_Externals!
  const scriptCount = cabBuf.readInt32LE(pos); pos += 4;
  for (let i = 0; i < scriptCount; i++) {
    pos += 4;
    while (pos % 4 !== 0) pos++;
    pos += 8;
  }
  const extCount = cabBuf.readInt32LE(pos); pos += 4;
  const externals = []; // index 0 corresponds to fileId = 1
  for (let i = 0; i < extCount; i++) {
    // tempEmpty cstr
    const e0 = cabBuf.indexOf(0, pos);
    pos = e0 + 1;
    // guid 16B + type 4B
    pos += 20;
    const e1 = cabBuf.indexOf(0, pos);
    const pathName = cabBuf.toString('utf8', pos, e1);
    pos = e1 + 1;
    externals.push(path.basename(pathName));
  }
  return { types, objects, externals };
}

const bundle = unpackUnityBundle(fs.readFileSync(UNITY3D_PATH));
const nodeMap = new Map(bundle.nodes.map(n => [n.name, n]));

const ASSET_FILES = ['resources.assets', 'sharedassets0.assets', 'sharedassets1.assets', 'sharedassets2.assets'];
const parsedAssets = new Map();

// Global Sprite Registry: key `${assetName}:${pathId}` -> { name, file, border, width, height, pivot }
const globalSprites = new Map();
const spriteBorders = {};

for (const assetName of ASSET_FILES) {
  const aNode = nodeMap.get(assetName);
  if (!aNode) continue;
  const cab = bundle.data.subarray(aNode.off, aNode.off + aNode.sz);
  const sf = parseSerializedFile(cab);
  parsedAssets.set(assetName, { cab, sf });

  for (const obj of sf.objects.filter(x => x.classId === 213)) {
    const sb = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = sb.readInt32LE(0);
    if (nLen <= 0 || nLen > 200) continue;
    const sName = sb.toString('utf8', 4, 4 + nLen);
    const q = (4 + nLen + 3) & ~3;
    const w = Math.round(sb.readFloatLE(q + 8));
    const h = Math.round(sb.readFloatLE(q + 12));
    const borderL = Math.round(sb.readFloatLE(q + 24));
    const borderB = Math.round(sb.readFloatLE(q + 28));
    const borderR = Math.round(sb.readFloatLE(q + 32));
    const borderT = Math.round(sb.readFloatLE(q + 36));
    const safeFile = `${sName.replace(/[^a-zA-Z0-9_@-]/g, '_')}.png`;
    const border = (borderL || borderB || borderR || borderT)
      ? { left: borderL, bottom: borderB, right: borderR, top: borderT }
      : null;
    if (border) spriteBorders[sName] = border;
    globalSprites.set(`${assetName}:${obj.pathId}`, {
      name: sName,
      file: safeFile,
      width: w,
      height: h,
      border
    });
  }
}

console.log(`[Global Sprite Registry] Indexed ${globalSprites.size} sprites across ${ASSET_FILES.length} asset files.`);
for (const [assetName, { sf }] of parsedAssets.entries()) {
  console.log(` - ${assetName} externals:`, sf.externals);
}

// Extract all Theme Color Palettes into a unified lookup table
const themeColors = {};
const themePalettesByObject = {};
for (const [assetName, { cab, sf }] of parsedAssets.entries()) {
  for (const obj of sf.objects.filter(x => x.classId === 114)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    if (b.length < 36) continue;
    if (b.readBigInt64LE(4) !== 0n) continue;
    const nLen = b.readInt32LE(28);
    if (nLen <= 0 || nLen > 200 || 32 + nLen > b.length) continue;
    const name = b.toString('utf8', 32, 32 + nLen);
    if (!/theme|style/i.test(name)) continue;

    const entries = {};
    let q = (32 + nLen + 3) & ~3;
    for (let off = q; off + 24 <= b.length; off += 4) {
      const sLen = b.readInt32LE(off);
      if (sLen >= 2 && sLen <= 64 && off + 4 + sLen <= b.length) {
        const strBuf = b.subarray(off + 4, off + 4 + sLen);
        if (strBuf.every(ch => (ch >= 48 && ch <= 57) || (ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122) || ch === 95)) {
          const key = strBuf.toString('utf8');
          const afterStr = (off + 4 + sLen + 3) & ~3;
          if (afterStr + 16 <= b.length) {
            const r = b.readFloatLE(afterStr);
            const g = b.readFloatLE(afterStr + 4);
            const bl = b.readFloatLE(afterStr + 8);
            const a = b.readFloatLE(afterStr + 12);
            if (r >= 0 && r <= 1 && g >= 0 && g <= 1 && bl >= 0 && bl <= 1 && a >= 0 && a <= 1) {
              const toHex = v => Math.round(v * 255).toString(16).padStart(2, '0').toUpperCase();
              const colorObj = {
                hex: `#${toHex(r)}${toHex(g)}${toHex(bl)}`,
                alpha: Math.round(a * 100) / 100,
                argbXml: `#${toHex(a)}${toHex(r)}${toHex(g)}${toHex(bl)}`,
                rgbaCss: a < 0.999 ? `rgba(${Math.round(r*255)}, ${Math.round(g*255)}, ${Math.round(bl*255)}, ${Math.round(a*100)/100})` : `#${toHex(r)}${toHex(g)}${toHex(bl)}`
              };
              if (!entries[key]) entries[key] = colorObj;
              if (!themeColors[key] && !/Ios/i.test(name)) {
                themeColors[key] = { ...colorObj, source: name };
              }
            }
          }
        }
      }
    }
    if (Object.keys(entries).length > 0) {
      themePalettesByObject[name] = entries;
    }
  }
}

console.log(`[Theme Palette Extractor] Extracted ${Object.keys(themeColors).length} unique Android Theme Color tokens!`);

const TARGET_SCREENS = [
  'MainMenu_InApp',
  'MainMenu',
  'InAppGameTabBar',
  'GameTabBar',
  'GameWindow_Standard',
  'WinScreen',
  'DoubleCoinsScreen',
  'DailyChallengeCalendarWindow',
  'DailyChallengeCupWindowArrowMaster',
  'AwardsScreenPhone',
  'StoreFrontWindow',
  'StoreFrontTabbedWindow',
  'MeWindow',
  'SettingsWindow',
  'SecondChancePopup',
  'GetBoosterPopup',
  'MechanicsTutorialPopup',
  'Emoji1', 'Emoji2', 'Emoji3', 'Emoji4', 'Emoji5', 'Emoji6', 'Emoji7', 'Emoji8',
  'Emoji9', 'Emoji10', 'Emoji11', 'Emoji12', 'Emoji13', 'Emoji14', 'Emoji15', 'Emoji16',
];

const extractedScreens = {};

for (const [assetName, { cab, sf }] of parsedAssets.entries()) {
  if (assetName === 'resources.assets') continue;

  const goMap = new Map();
  for (const obj of sf.objects.filter(x => x.classId === 1)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const cCount = b.readInt32LE(0);
    let q = 4;
    const comps = [];
    for (let c = 0; c < cCount && q + 12 <= b.length; c++) {
      comps.push(b.readBigInt64LE(q + 4).toString());
      q += 12;
    }
    q += 4;
    const nLen = b.readInt32LE(q); q += 4;
    const name = nLen > 0 && nLen < 256 && q + nLen <= b.length ? b.toString('utf8', q, q + nLen) : '';
    const isActive = q + nLen < b.length ? b.readUInt8(q + nLen) !== 0 : true;
    goMap.set(obj.pathId, { name, comps, isActive });
  }

  const rtMap = new Map();
  for (const obj of sf.objects.filter(x => x.classId === 224)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    if (b.length < 96) continue;
    const goId = b.readBigInt64LE(4).toString();
    const childCount = b.readInt32LE(52);
    let q = 56;
    const children = [];
    for (let c = 0; c < childCount && q + 12 <= b.length; c++) {
      children.push(b.readBigInt64LE(q + 4).toString());
      q += 12;
    }
    if (q + 52 > b.length) continue;
    const father = b.readBigInt64LE(q + 4).toString();
    q += 12;
    const anchorMin = [Math.round(b.readFloatLE(q) * 1000) / 1000, Math.round(b.readFloatLE(q + 4) * 1000) / 1000];
    const anchorMax = [Math.round(b.readFloatLE(q + 8) * 1000) / 1000, Math.round(b.readFloatLE(q + 12) * 1000) / 1000];
    const anchoredPos = [Math.round(b.readFloatLE(q + 16) * 10) / 10, Math.round(b.readFloatLE(q + 20) * 10) / 10];
    const sizeDelta = [Math.round(b.readFloatLE(q + 24) * 10) / 10, Math.round(b.readFloatLE(q + 28) * 10) / 10];
    const pivot = [Math.round(b.readFloatLE(q + 32) * 100) / 100, Math.round(b.readFloatLE(q + 36) * 100) / 100];

    rtMap.set(obj.pathId, {
      rtId: obj.pathId,
      goId,
      father,
      children,
      anchorMin,
      anchorMax,
      anchoredPos,
      sizeDelta,
      pivot,
    });
  }

  // Scan MonoBehaviours (classId = 114) and resolve cross-asset Sprite PPtrs via sf.externals!
  const compDetails = new Map();
  for (const obj of sf.objects.filter(x => x.classId === 114)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    if (b.length < 32) continue;
    const goId = b.readBigInt64LE(4).toString();
    if (goId === '0') continue;
    const nLen = b.readInt32LE(28);
    let q = (32 + Math.max(0, nLen) + 3) & ~3;
    if (q >= b.length) continue;

    // Resolve all PPtrs (fileId, pathId) that point to a Sprite in globalSprites!
    const foundSprites = [];
    let imageColor = null;

    for (let off = q; off + 12 <= b.length; off += 4) {
      const fId = b.readInt32LE(off);
      const pId = b.readBigInt64LE(off + 4).toString();
      let targetAsset = null;
      if (fId === 0) targetAsset = assetName;
      else if (fId > 0 && fId <= sf.externals.length) {
        targetAsset = sf.externals[fId - 1];
      }
      if (targetAsset) {
        const sprInfo = globalSprites.get(`${targetAsset}:${pId}`);
        if (sprInfo) {
          foundSprites.push(sprInfo);
          // In UnityEngine.UI.Image, m_Material PPtr is at q+0..q+12, and m_Color (16B RGBA) is at q+12..q+28!
          if (!imageColor && q + 28 <= b.length) {
            const r = b.readFloatLE(q + 12);
            const g = b.readFloatLE(q + 16);
            const bl = b.readFloatLE(q + 20);
            const a = b.readFloatLE(q + 24);
            if (r >= 0 && r <= 1 && g >= 0 && g <= 1 && bl >= 0 && bl <= 1 && a >= 0 && a <= 1) {
              const toHex = v => Math.round(v * 255).toString(16).padStart(2, '0').toUpperCase();
              imageColor = `#${toHex(r)}${toHex(g)}${toHex(bl)}${a < 0.99 ? toHex(a) : ''}`;
            }
          }
        }
      }
    }

    // Also scan for strings (either ThemeColor keys in themeColors, or UI texts)
    const foundThemeKeys = [];
    const foundTexts = [];
    for (let off = q; off + 8 <= b.length; off += 4) {
      const sLen = b.readInt32LE(off);
      if (sLen >= 2 && sLen <= 120 && off + 4 + sLen <= b.length) {
        const candidate = b.subarray(off + 4, off + 4 + sLen);
        if (candidate.every(ch => (ch >= 32 && ch <= 126) || ch === 10 || ch === 13)) {
          const str = candidate.toString('utf8').trim();
          if (str.length >= 2 && /[A-Za-z0-9]/.test(str)) {
            if (themeColors[str]) {
              foundThemeKeys.push({ key: str, ...themeColors[str] });
            } else {
              foundTexts.push(str);
            }
          }
        }
      }
    }

    if (foundSprites.length || imageColor || foundThemeKeys.length || foundTexts.length) {
      compDetails.set(obj.pathId, {
        sprites: foundSprites,
        imageColor,
        themeKeys: foundThemeKeys,
        texts: foundTexts
      });
    }
  }

  function buildTree(rtId, depth = 0) {
    const rt = rtMap.get(rtId);
    if (!rt || depth > 12) return null;
    const go = goMap.get(rt.goId) || { name: `RT_${rtId}`, comps: [], isActive: true };
    const sprites = [];
    const spriteFilesList = [];
    const borders = [];
    const colors = [];
    const themeKeys = [];
    const texts = [];

    for (const cId of go.comps) {
      const d = compDetails.get(cId);
      if (!d) continue;
      for (const sp of d.sprites) {
        if (!sprites.includes(sp.name)) {
          sprites.push(sp.name);
          spriteFilesList.push(sp.file);
          if (sp.border) borders.push({ sprite: sp.name, ...sp.border });
        }
      }
      if (d.imageColor && !colors.includes(d.imageColor)) colors.push(d.imageColor);
      for (const tk of d.themeKeys) {
        if (!themeKeys.some(x => x.key === tk.key)) themeKeys.push(tk);
      }
      for (const tx of d.texts) {
        if (!texts.includes(tx)) texts.push(tx);
      }
    }

    const node = {
      name: go.name,
      active: go.isActive,
      anchorMin: rt.anchorMin,
      anchorMax: rt.anchorMax,
      pos: rt.anchoredPos,
      size: rt.sizeDelta,
      pivot: rt.pivot,
    };
    if (sprites.length) {
      node.sprites = sprites;
      node.spriteFiles = spriteFilesList;
    }
    if (borders.length) node.borders = borders;
    if (colors.length) node.colors = colors;
    if (themeKeys.length) node.themeKeys = themeKeys;
    if (texts.length) node.texts = texts;
    if (rt.children.length) {
      node.children = rt.children.map(cid => buildTree(cid, depth + 1)).filter(Boolean);
    }
    return node;
  }

  for (const [rtId, rt] of rtMap.entries()) {
    const go = goMap.get(rt.goId);
    if (!go) continue;
    if (TARGET_SCREENS.includes(go.name)) {
      const key = extractedScreens[go.name] ? `${go.name}_${assetName}` : go.name;
      extractedScreens[key] = {
        assetFile: assetName,
        rtPathId: rtId,
        hierarchy: buildTree(rtId),
      };
    }
  }
}

fs.writeFileSync(OUT_SPEC_PATH, JSON.stringify(extractedScreens, null, 2));
fs.writeFileSync(
  OUT_THEME_PATH,
  JSON.stringify(
    {
      totalThemeColors: Object.keys(themeColors).length,
      total9SliceSprites: Object.keys(spriteBorders).length,
      themeColors,
      themePalettesByObject,
      spriteBorders
    },
    null,
    2
  )
);

// Print summary of sprites discovered per screen now that m_Externals is resolved!
for (const [screenName, data] of Object.entries(extractedScreens)) {
  if (screenName.startsWith('Emoji')) continue;
  let spriteNodeCount = 0;
  const sampleSprites = [];
  function countWalk(n) {
    if (!n) return;
    if (n.sprites && n.sprites.length) {
      spriteNodeCount++;
      sampleSprites.push(`${n.name}:[${n.sprites.join(',')}]`);
    }
    (n.children || []).forEach(countWalk);
  }
  countWalk(data.hierarchy);
  console.log(`[Screen ${screenName}] (${data.assetFile}) -> ${spriteNodeCount} Sprite Nodes! Sample: ${sampleSprites.slice(0, 8).join(' | ')}`);
}
