/**
 * Extract Exact Original Unity UI Prefab / Window Hierarchies
 * (GameObject + RectTransform anchors/offsets/sizes + Image sprite & m_Color tint)
 * from data.unity3d (sharedassets0.assets, sharedassets1.assets, sharedassets2.assets)
 */

import fs from 'fs';
import path from 'path';

const ROOT_DIR = path.resolve(process.cwd());
const UNITY3D_PATH = path.join(ROOT_DIR, 'SOURCE', 'Decompiled', 'resources', 'assets', 'bin', 'Data', 'data.unity3d');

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
  return { types, objects };
}

const bundle = unpackUnityBundle(fs.readFileSync(UNITY3D_PATH));
const nodeMap = new Map(bundle.nodes.map(n => [n.name, n]));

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

for (const assetName of ['sharedassets0.assets', 'sharedassets1.assets', 'sharedassets2.assets']) {
  const aNode = nodeMap.get(assetName);
  if (!aNode) continue;
  const cab = bundle.data.subarray(aNode.off, aNode.off + aNode.sz);
  const sf = parseSerializedFile(cab);

  // Build Sprite map: pathId -> spriteName
  const spriteNames = new Map();
  for (const obj of sf.objects.filter(x => x.classId === 213)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    if (nLen > 0 && nLen < 200) {
      spriteNames.set(obj.pathId, b.toString('utf8', 4, 4 + nLen));
    }
  }

  // Build GameObject map: pathId -> { name, components: [pathId], isActive }
  const goMap = new Map();
  for (const obj of sf.objects.filter(x => x.classId === 1)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const cCount = b.readInt32LE(0);
    let q = 4;
    const comps = [];
    for (let c = 0; c < cCount && q + 12 <= b.length; c++) {
      const pId = b.readBigInt64LE(q + 4).toString();
      comps.push(pId);
      q += 12;
    }
    q += 4; // m_Layer
    const nLen = b.readInt32LE(q); q += 4;
    const name = nLen > 0 && nLen < 256 && q + nLen <= b.length ? b.toString('utf8', q, q + nLen) : '';
    goMap.set(obj.pathId, { name, comps });
  }

  // Build RectTransform map: pathId -> { goId, localRot, localPos, localScale, children, father, anchorMin, anchorMax, anchoredPos, sizeDelta, pivot }
  const rtMap = new Map();
  for (const obj of sf.objects.filter(x => x.classId === 224)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    if (b.length < 96) continue;
    const goId = b.readBigInt64LE(4).toString();
    // Transform part:
    // +12: localRotation (16B), +28: localPosition (12B), +40: localScale (12B)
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

  // Scan MonoBehaviours (classId = 114) attached to GameObjects to find sprite references, colors, and strings
  const compDetails = new Map();
  for (const obj of sf.objects.filter(x => x.classId === 114)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    if (b.length < 28) continue;
    const goId = b.readBigInt64LE(4).toString();
    // MonoBehaviour header: m_GameObject(12B), m_Enabled(4B), m_Script(12B), m_Name(aligned string)
    const nLen = b.readInt32LE(28);
    let q = (32 + Math.max(0, nLen) + 3) & ~3;
    if (q >= b.length) continue;

    // Heuristic 1: UnityEngine.UI.Image has m_Color (4 floats RGBA at q..q+16), m_RaycastTarget, m_RaycastPadding, m_Maskable, m_OnCullStateChanged, then m_Sprite PPtr (fileId=0, pathId in spriteNames)
    let foundSprite = null;
    let colorHex = null;
    if (q + 16 <= b.length) {
      const r = b.readFloatLE(q);
      const g = b.readFloatLE(q + 4);
      const bl = b.readFloatLE(q + 8);
      const a = b.readFloatLE(q + 12);
      if (r >= 0 && r <= 1 && g >= 0 && g <= 1 && bl >= 0 && bl <= 1 && a >= 0 && a <= 1) {
        const toHex = v => Math.round(v * 255).toString(16).padStart(2, '0');
        colorHex = `#${toHex(r)}${toHex(g)}${toHex(bl)}${a < 0.99 ? toHex(a) : ''}`.toUpperCase();
      }
    }
    // Search for any PPtr referencing a known Sprite pathId in this asset file
    for (let off = q; off + 12 <= b.length; off += 4) {
      const fId = b.readInt32LE(off);
      if (fId === 0) {
        const pId = b.readBigInt64LE(off + 4).toString();
        if (spriteNames.has(pId)) {
          foundSprite = spriteNames.get(pId);
          break;
        }
      }
    }

    // Also scan for readable ASCII text strings (e.g., TextMeshPro m_text)
    let foundText = null;
    for (let off = q; off + 8 <= b.length; off += 4) {
      const sLen = b.readInt32LE(off);
      if (sLen >= 2 && sLen <= 120 && off + 4 + sLen <= b.length) {
        const candidate = b.subarray(off + 4, off + 4 + sLen);
        let printable = true;
        for (let k = 0; k < candidate.length; k++) {
          const ch = candidate[k];
          if (ch < 32 && ch !== 10 && ch !== 13) { printable = false; break; }
          if (ch > 126) { printable = false; break; }
        }
        if (printable) {
          const str = candidate.toString('utf8').trim();
          if (str.length >= 2 && /[A-Za-z0-9]/.test(str)) {
            foundText = str;
            break;
          }
        }
      }
    }

    if (foundSprite || colorHex || foundText) {
      compDetails.set(obj.pathId, { sprite: foundSprite, color: colorHex, text: foundText });
    }
  }

  function buildTree(rtId, depth = 0) {
    const rt = rtMap.get(rtId);
    if (!rt || depth > 10) return null;
    const go = goMap.get(rt.goId) || { name: `RT_${rtId}`, comps: [] };
    const sprites = [];
    const colors = [];
    const texts = [];
    for (const cId of go.comps) {
      const d = compDetails.get(cId);
      if (d) {
        if (d.sprite && !sprites.includes(d.sprite)) sprites.push(d.sprite);
        if (d.color && !colors.includes(d.color)) colors.push(d.color);
        if (d.text && !texts.includes(d.text)) texts.push(d.text);
      }
    }
    const node = {
      name: go.name,
      anchorMin: rt.anchorMin,
      anchorMax: rt.anchorMax,
      pos: rt.anchoredPos,
      size: rt.sizeDelta,
      pivot: rt.pivot,
    };
    if (sprites.length) node.sprites = sprites;
    if (colors.length) node.colors = colors;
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

const outPath = path.join(ROOT_DIR, 'SOURCE', 'Redesign', 'original_assets', 'original_ui_screens_spec.json');
fs.writeFileSync(outPath, JSON.stringify(extractedScreens, null, 2));
console.log(`[UI Prefab Spec Extractor] Extracted ${Object.keys(extractedScreens).length} original UI screens/prefabs to ${outPath}`);
for (const k of Object.keys(extractedScreens)) {
  console.log(` - ${k} (${extractedScreens[k].assetFile})`);
}
