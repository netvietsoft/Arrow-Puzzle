/**
 * Full Original Unity Asset, Texture2D (Alpha8, RGBA32, ETC1, ETC2_RGBA8),
 * SpriteAtlas, 470 Sprites, FSB5 Audio (via vgmstream-cli), and UI Hierarchy Extractor
 * for Arrow Puzzle (data.unity3d & sharedassets0.resource)
 */

import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execFileSync } from 'child_process';

const ROOT_DIR = path.resolve(process.cwd());
const UNITY3D_PATH = path.join(ROOT_DIR, 'SOURCE', 'Decompiled', 'resources', 'assets', 'bin', 'Data', 'data.unity3d');
const RESOURCE_PATH = path.join(ROOT_DIR, 'SOURCE', 'Decompiled', 'resources', 'assets', 'bin', 'Data', 'sharedassets0.resource');
const VGMSTREAM = 'C:\\Users\\ADMIN\\.gemini\\antigravity-cli\\brain\\6d6b07a7-4efb-4e90-9204-68cfbd11262f\\scratch\\tools\\vgmstream\\vgmstream-cli.exe';

const OUT_REDESIGN_ASSETS = path.join(ROOT_DIR, 'SOURCE', 'Redesign', 'original_assets');
const OUT_TEX_DIR = path.join(OUT_REDESIGN_ASSETS, 'textures');
const OUT_SPRITES_DIR = path.join(OUT_REDESIGN_ASSETS, 'sprites');
const OUT_AUDIO_DIR = path.join(OUT_REDESIGN_ASSETS, 'audio');

const OFFLINE3_ASSETS = 'E:\\Decompiler\\GAME\\OFFLINE3\\assets';
const WEB_ORIG_SPRITES = path.join(ROOT_DIR, 'CONVERT', 'WebGame', 'original_sprites');
const ANDROID_ORIG_SPRITES = path.join(ROOT_DIR, 'CONVERT', 'apps', 'android', 'src', 'main', 'assets', 'original_sprites');

for (const d of [OUT_TEX_DIR, OUT_SPRITES_DIR, OUT_AUDIO_DIR, WEB_ORIG_SPRITES, ANDROID_ORIG_SPRITES]) {
  fs.mkdirSync(d, { recursive: true });
}

// ============================================================================
// 1. LZ4 & UNITYFS UNPACKER
// ============================================================================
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
  let p = 0;
  const readStr = () => {
    const e = buf.indexOf(0, p);
    const s = buf.toString('utf8', p, e);
    p = e + 1;
    return s;
  };
  readStr();
  p += 4;
  readStr();
  readStr();
  p += 8;
  const cbi = buf.readUInt32BE(p); p += 4;
  const ubi = buf.readUInt32BE(p); p += 4;
  p += 4;
  while (p % 16 !== 0) p++;
  const bi = lz4Decompress(buf.subarray(p, p + cbi), ubi);
  p += cbi;
  while (p % 16 !== 0) p++;

  let bp = 16;
  const bCount = bi.readInt32BE(bp); bp += 4;
  const blocks = [];
  let totalU = 0;
  for (let i = 0; i < bCount; i++) {
    const u = bi.readUInt32BE(bp); bp += 4;
    const c = bi.readUInt32BE(bp); bp += 4;
    const f = bi.readUInt16BE(bp); bp += 2;
    blocks.push({ u, c, f });
    totalU += u;
  }
  const nCount = bi.readInt32BE(bp); bp += 4;
  const nodes = [];
  for (let i = 0; i < nCount; i++) {
    const off = Number(bi.readBigInt64BE(bp)); bp += 8;
    const sz = Number(bi.readBigInt64BE(bp)); bp += 8;
    const st = bi.readUInt32BE(bp); bp += 4;
    const e = bi.indexOf(0, bp);
    const name = bi.toString('utf8', bp, e);
    bp = e + 1;
    nodes.push({ off, sz, st, name });
  }

  const out = Buffer.alloc(totalU);
  let outPos = 0;
  for (const blk of blocks) {
    const chunk = buf.subarray(p, p + blk.c);
    p += blk.c;
    const bType = blk.f & 0x3f;
    const dec = bType === 0 ? chunk : lz4Decompress(chunk, blk.u);
    dec.copy(out, outPos);
    outPos += blk.u;
  }
  return { nodes, data: out };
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

// ============================================================================
// 2. KHRONOS ETC1 / ETC2_RGB / ETC2_RGBA8 + ALPHA8 + RGBA32 DECODER
// ============================================================================
const ETC1_MODIFIERS = [
  [2, 8, -2, -8],
  [5, 17, -5, -17],
  [9, 29, -9, -29],
  [13, 42, -13, -42],
  [18, 60, -18, -60],
  [24, 80, -24, -80],
  [33, 106, -33, -106],
  [47, 183, -47, -183],
];

const ETC2_DISTANCE_TABLE = [3, 6, 11, 16, 23, 32, 41, 64];

const EAC_MODIFIERS = [
  [-3, -6, -9, -15, 2, 5, 8, 14],
  [-3, -7, -10, -13, 2, 6, 9, 12],
  [-2, -5, -8, -13, 1, 4, 7, 12],
  [-2, -4, -6, -13, 1, 3, 5, 12],
  [-3, -6, -8, -12, 2, 5, 7, 11],
  [-3, -7, -9, -11, 2, 6, 8, 10],
  [-4, -7, -8, -11, 3, 6, 7, 10],
  [-3, -5, -8, -11, 2, 4, 7, 10],
  [-2, -6, -8, -10, 1, 5, 7, 9],
  [-2, -5, -8, -10, 1, 4, 7, 9],
  [-2, -4, -8, -10, 1, 3, 7, 9],
  [-2, -5, -7, -10, 1, 4, 6, 9],
  [-3, -4, -7, -10, 2, 3, 6, 9],
  [-1, -2, -3, -10, 0, 1, 2, 9],
  [-4, -6, -8, -9, 3, 5, 7, 8],
  [-3, -5, -7, -9, 2, 4, 6, 8],
];

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function signExtend3(val) {
  return val & 4 ? val - 8 : val;
}

function decodeEtc2RgbBlock(buf, offset, outRgb) {
  const b0 = buf[offset];
  const b1 = buf[offset + 1];
  const b2 = buf[offset + 2];
  const b3 = buf[offset + 3];
  const pixelIndicesMSB = (buf[offset + 4] << 8) | buf[offset + 5];
  const pixelIndicesLSB = (buf[offset + 6] << 8) | buf[offset + 7];

  const diffBit = (b3 & 2) !== 0;
  const flipBit = (b3 & 1) !== 0;

  let r1, r2, g1, g2, b_1, b_2;
  let mode = 'etc1';

  if (diffBit) {
    const r1_5 = (b0 >>> 3) & 0x1f;
    const dr = signExtend3(b0 & 0x07);
    const g1_5 = (b1 >>> 3) & 0x1f;
    const dg = signExtend3(b1 & 0x07);
    const b1_5 = (b2 >>> 3) & 0x1f;
    const db = signExtend3(b2 & 0x07);

    if (r1_5 + dr < 0 || r1_5 + dr > 31) {
      mode = 'T';
    } else if (g1_5 + dg < 0 || g1_5 + dg > 31) {
      mode = 'H';
    } else if (b1_5 + db < 0 || b1_5 + db > 31) {
      mode = 'planar';
    } else {
      const r2_5 = r1_5 + dr;
      const g2_5 = g1_5 + dg;
      const b2_5 = b1_5 + db;
      r1 = (r1_5 << 3) | (r1_5 >>> 2);
      g1 = (g1_5 << 3) | (g1_5 >>> 2);
      b_1 = (b1_5 << 3) | (b1_5 >>> 2);
      r2 = (r2_5 << 3) | (r2_5 >>> 2);
      g2 = (g2_5 << 3) | (g2_5 >>> 2);
      b_2 = (b2_5 << 3) | (b2_5 >>> 2);
    }
  } else {
    const r1_4 = (b0 >>> 4) & 0x0f;
    const r2_4 = b0 & 0x0f;
    const g1_4 = (b1 >>> 4) & 0x0f;
    const g2_4 = b1 & 0x0f;
    const b1_4 = (b2 >>> 4) & 0x0f;
    const b2_4 = b2 & 0x0f;
    r1 = (r1_4 << 4) | r1_4;
    r2 = (r2_4 << 4) | r2_4;
    g1 = (g1_4 << 4) | g1_4;
    g2 = (g2_4 << 4) | g2_4;
    b_1 = (b1_4 << 4) | b1_4;
    b_2 = (b2_4 << 4) | b2_4;
  }

  if (mode === 'etc1') {
    const table1 = ETC1_MODIFIERS[(b3 >>> 5) & 0x07];
    const table2 = ETC1_MODIFIERS[(b3 >>> 2) & 0x07];
    for (let i = 0; i < 16; i++) {
      const x = i >>> 2;
      const y = i & 3;
      const subBlock = flipBit ? (y >= 2 ? 1 : 0) : x >= 2 ? 1 : 0;
      const idx = (((pixelIndicesMSB >>> i) & 1) << 1) | ((pixelIndicesLSB >>> i) & 1);
      const mod = subBlock === 0 ? table1[idx] : table2[idx];
      const pIdx = (y * 4 + x) * 3;
      outRgb[pIdx] = clamp255((subBlock === 0 ? r1 : r2) + mod);
      outRgb[pIdx + 1] = clamp255((subBlock === 0 ? g1 : g2) + mod);
      outRgb[pIdx + 2] = clamp255((subBlock === 0 ? b_1 : b_2) + mod);
    }
  } else if (mode === 'T') {
    const r1a = (((b0 >>> 3) & 0x03) << 2) | (b0 & 0x03);
    const g1a = (b1 >>> 4) & 0x0f;
    const b1a = b1 & 0x0f;
    const r2a = (b2 >>> 4) & 0x0f;
    const g2a = b2 & 0x0f;
    const b2a = (b3 >>> 4) & 0x0f;
    const dist = ETC2_DISTANCE_TABLE[((b3 >>> 2) & 0x03) << 1 | (b3 & 1)];
    const c1 = [(r1a << 4) | r1a, (g1a << 4) | g1a, (b1a << 4) | b1a];
    const c2 = [(r2a << 4) | r2a, (g2a << 4) | g2a, (b2a << 4) | b2a];
    const paint = [
      c1,
      [clamp255(c2[0] + dist), clamp255(c2[1] + dist), clamp255(c2[2] + dist)],
      c2,
      [clamp255(c2[0] - dist), clamp255(c2[1] - dist), clamp255(c2[2] - dist)],
    ];
    for (let i = 0; i < 16; i++) {
      const x = i >>> 2;
      const y = i & 3;
      const idx = (((pixelIndicesMSB >>> i) & 1) << 1) | ((pixelIndicesLSB >>> i) & 1);
      const pIdx = (y * 4 + x) * 3;
      outRgb[pIdx] = paint[idx][0];
      outRgb[pIdx + 1] = paint[idx][1];
      outRgb[pIdx + 2] = paint[idx][2];
    }
  } else if (mode === 'H') {
    const r1a = (b0 >>> 3) & 0x0f;
    const g1a = ((b0 & 0x07) << 1) | ((b1 >>> 4) & 1);
    const b1a = ((b1 & 0x08) >>> 0) | ((b1 & 0x03) << 1) | ((b2 >>> 7) & 1);
    const r2a = (b2 >>> 3) & 0x0f;
    const g2a = ((b2 & 0x07) << 1) | ((b3 >>> 7) & 1);
    const b2a = (b3 >>> 3) & 0x0f;
    const c1 = [(r1a << 4) | r1a, (g1a << 4) | g1a, (b1a << 4) | b1a];
    const c2 = [(r2a << 4) | r2a, (g2a << 4) | g2a, (b2a << 4) | b2a];
    const v1 = (c1[0] << 16) | (c1[1] << 8) | c1[2];
    const v2 = (c2[0] << 16) | (c2[1] << 8) | c2[2];
    const distIdx = ((b3 & 4) | ((b3 & 1) << 1) | (v1 >= v2 ? 1 : 0)) & 7;
    const dist = ETC2_DISTANCE_TABLE[distIdx];
    const paint = [
      [clamp255(c1[0] + dist), clamp255(c1[1] + dist), clamp255(c1[2] + dist)],
      [clamp255(c1[0] - dist), clamp255(c1[1] - dist), clamp255(c1[2] - dist)],
      [clamp255(c2[0] + dist), clamp255(c2[1] + dist), clamp255(c2[2] + dist)],
      [clamp255(c2[0] - dist), clamp255(c2[1] - dist), clamp255(c2[2] - dist)],
    ];
    for (let i = 0; i < 16; i++) {
      const x = i >>> 2;
      const y = i & 3;
      const idx = (((pixelIndicesMSB >>> i) & 1) << 1) | ((pixelIndicesLSB >>> i) & 1);
      const pIdx = (y * 4 + x) * 3;
      outRgb[pIdx] = paint[idx][0];
      outRgb[pIdx + 1] = paint[idx][1];
      outRgb[pIdx + 2] = paint[idx][2];
    }
  } else {
    // Planar mode
    const ro_6 = (b0 >>> 1) & 0x3f;
    const go_7 = ((b0 & 1) << 6) | ((b1 >>> 1) & 0x3f);
    const bo_6 = ((b1 & 1) << 5) | (b2 & 0x18) | (((b2 & 0x03) << 1) | ((b3 >>> 7) & 1));
    const rh_6 = ((b3 >>> 2) & 0x1f) << 1 | (b3 & 1);
    const gh_7 = (buf[offset + 4] >>> 1) & 0x7f;
    const bh_6 = ((buf[offset + 4] & 1) << 5) | ((buf[offset + 5] >>> 3) & 0x1f);
    const rv_6 = ((buf[offset + 5] & 0x07) << 3) | ((buf[offset + 6] >>> 5) & 0x07);
    const gv_7 = ((buf[offset + 6] & 0x1f) << 2) | ((buf[offset + 7] >>> 6) & 0x03);
    const bv_6 = buf[offset + 7] & 0x3f;

    const ro = (ro_6 << 2) | (ro_6 >>> 4);
    const go = (go_7 << 1) | (go_7 >>> 6);
    const bo = (bo_6 << 2) | (bo_6 >>> 4);
    const rh = (rh_6 << 2) | (rh_6 >>> 4);
    const gh = (gh_7 << 1) | (gh_7 >>> 6);
    const bh = (bh_6 << 2) | (bh_6 >>> 4);
    const rv = (rv_6 << 2) | (rv_6 >>> 4);
    const gv = (gv_7 << 1) | (gv_7 >>> 6);
    const bv = (bv_6 << 2) | (bv_6 >>> 4);

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const pIdx = (y * 4 + x) * 3;
        outRgb[pIdx] = clamp255((x * (rh - ro) + y * (rv - ro) + 4 * ro + 2) >> 2);
        outRgb[pIdx + 1] = clamp255((x * (gh - go) + y * (gv - go) + 4 * go + 2) >> 2);
        outRgb[pIdx + 2] = clamp255((x * (bh - bo) + y * (bv - bo) + 4 * bo + 2) >> 2);
      }
    }
  }
}

function decodeEacAlphaBlock(buf, offset, outAlpha) {
  const baseCodeword = buf[offset];
  const multiplier = (buf[offset + 1] >>> 4) & 0x0f;
  const tableIdx = buf[offset + 1] & 0x0f;
  const table = EAC_MODIFIERS[tableIdx];

  let bits = 0n;
  for (let i = 2; i < 8; i++) {
    bits = (bits << 8n) | BigInt(buf[offset + i]);
  }

  for (let i = 0; i < 16; i++) {
    const x = i >>> 2;
    const y = i & 3;
    const bitShift = BigInt(45 - i * 3);
    const pIdx = Number((bits >> bitShift) & 7n);
    const val = baseCodeword + table[pIdx] * multiplier;
    outAlpha[y * 4 + x] = clamp255(val);
  }
}

function decodeTextureToRgbaBottomUp(width, height, fmt, pixelData) {
  const out = Buffer.alloc(width * height * 4);
  if (fmt === 4) {
    // RGBA32
    const len = Math.min(out.length, pixelData.length);
    pixelData.copy(out, 0, 0, len);
    return out;
  }
  if (fmt === 1) {
    // Alpha8 -> White RGB + Alpha so UI masks/icons are crisp & visible
    const count = Math.min(width * height, pixelData.length);
    for (let i = 0; i < count; i++) {
      const a = pixelData[i];
      const idx = i * 4;
      out[idx] = 255;
      out[idx + 1] = 255;
      out[idx + 2] = 255;
      out[idx + 3] = a;
    }
    return out;
  }
  if (fmt === 34 || fmt === 47) {
    // fmt=34: ETC_RGB4 (8B/block), fmt=47: ETC2_RGBA8 (16B/block)
    const bw = Math.ceil(width / 4);
    const bh = Math.ceil(height / 4);
    const blockBytes = fmt === 47 ? 16 : 8;
    const blockRgb = new Uint8Array(48);
    const blockAlpha = new Uint8Array(16);
    blockAlpha.fill(255);

    let srcOff = 0;
    for (let by = 0; by < bh; by++) {
      for (let bx = 0; bx < bw; bx++) {
        if (srcOff + blockBytes > pixelData.length) break;
        if (fmt === 47) {
          decodeEacAlphaBlock(pixelData, srcOff, blockAlpha);
          decodeEtc2RgbBlock(pixelData, srcOff + 8, blockRgb);
        } else {
          decodeEtc2RgbBlock(pixelData, srcOff, blockRgb);
        }
        srcOff += blockBytes;

        for (let py = 0; py < 4; py++) {
          const dstY = by * 4 + py;
          if (dstY >= height) continue;
          for (let px = 0; px < 4; px++) {
            const dstX = bx * 4 + px;
            if (dstX >= width) continue;
            const dstIdx = (dstY * width + dstX) * 4;
            const bIdx = py * 4 + px;
            out[dstIdx] = blockRgb[bIdx * 3];
            out[dstIdx + 1] = blockRgb[bIdx * 3 + 1];
            out[dstIdx + 2] = blockRgb[bIdx * 3 + 2];
            out[dstIdx + 3] = blockAlpha[bIdx];
          }
        }
      }
    }
    return out;
  }
  return null;
}

function encodeRgbaBottomUpToPng(width, height, rgbaBottomUp) {
  const rowBytes = width * 4 + 1;
  const rawData = Buffer.alloc(rowBytes * height);
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y;
    const dstRow = y * rowBytes;
    rawData[dstRow] = 0;
    rgbaBottomUp.copy(rawData, dstRow + 1, srcY * width * 4, (srcY + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(rawData);
  function crc32(b) {
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) {
      c ^= b[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
    return (c ^ 0xffffffff) >>> 0;
  }
  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  }
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

function cropBottomUpToPng(texInfo, rx, ry, rw, rh) {
  const ix = Math.max(0, Math.round(rx));
  const iy = Math.max(0, Math.round(ry));
  const iw = Math.min(texInfo.width - ix, Math.max(1, Math.round(rw)));
  const ih = Math.min(texInfo.height - iy, Math.max(1, Math.round(rh)));
  if (iw <= 0 || ih <= 0) return null;

  const subBottomUp = Buffer.alloc(iw * ih * 4);
  for (let row = 0; row < ih; row++) {
    const srcStart = ((iy + row) * texInfo.width + ix) * 4;
    texInfo.rgbaBottomUp.copy(subBottomUp, row * iw * 4, srcStart, srcStart + iw * 4);
  }
  return encodeRgbaBottomUpToPng(iw, ih, subBottomUp);
}

// ============================================================================
// MAIN EXTRACTION
// ============================================================================
console.log('[Original Unity UI Extractor] Unpacking data.unity3d...');
const bundle = unpackUnityBundle(fs.readFileSync(UNITY3D_PATH));
const nodeMap = new Map(bundle.nodes.map(n => [n.name, n]));

const assetPairs = [
  ['sharedassets0.assets', 'sharedassets0.assets.resS'],
  ['sharedassets1.assets', 'sharedassets1.assets.resS'],
  ['sharedassets2.assets', 'sharedassets2.assets.resS'],
  ['resources.assets', 'resources.assets.resS'],
];

const allDecodedTextures = new Map(); // key: `${assetFile}:${pathId}` -> { name, width, height, fmt, rgbaBottomUp, file }
const allSpritesCatalog = [];

for (const [assetName, resSName] of assetPairs) {
  const aNode = nodeMap.get(assetName);
  const rNode = nodeMap.get(resSName);
  if (!aNode) continue;

  const cab = bundle.data.subarray(aNode.off, aNode.off + aNode.sz);
  const resS = rNode ? bundle.data.subarray(rNode.off, rNode.off + rNode.sz) : null;
  const sf = parseSerializedFile(cab);

  // 1. Decode all Texture2D (classId=28)
  for (const obj of sf.objects.filter(x => x.classId === 28)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const name = b.toString('utf8', 4, 4 + nLen);
    let q = (4 + nLen + 3) & ~3;
    const width = b.readInt32LE(q + 4);
    const height = b.readInt32LE(q + 8);
    const completeImageSize = b.readInt32LE(q + 12);
    const fmt = b.readInt32LE(q + 20);
    if (width <= 0 || height <= 0) continue;

    let pixelData = null;
    const inlineSize21 = b.readInt32LE(q + 21 * 4);
    const inlineSize22 = b.readInt32LE(q + 22 * 4);
    if (inlineSize21 > 0 && inlineSize21 === completeImageSize && q + 22 * 4 + inlineSize21 <= b.length) {
      pixelData = b.subarray(q + 22 * 4, q + 22 * 4 + inlineSize21);
    } else if (inlineSize22 > 0 && inlineSize22 === completeImageSize && q + 23 * 4 + inlineSize22 <= b.length) {
      pixelData = b.subarray(q + 23 * 4, q + 23 * 4 + inlineSize22);
    } else {
      const streamOffset = b.readUInt32LE(q + 23 * 4);
      const streamSize = b.readUInt32LE(q + 25 * 4);
      if (streamSize > 0 && resS && streamOffset + streamSize <= resS.length) {
        pixelData = resS.subarray(streamOffset, streamOffset + streamSize);
      }
    }
    if (!pixelData) continue;

    const rgbaBottomUp = decodeTextureToRgbaBottomUp(width, height, fmt, pixelData);
    if (!rgbaBottomUp) continue;

    const safeName = name.replace(/[^a-zA-Z0-9_@-]/g, '_');
    const outFile = `${safeName}_${obj.pathId}.png`;
    const pngBuf = encodeRgbaBottomUpToPng(width, height, rgbaBottomUp);
    fs.writeFileSync(path.join(OUT_TEX_DIR, outFile), pngBuf);

    allDecodedTextures.set(`${assetName}:${obj.pathId}`, {
      name,
      pathId: obj.pathId,
      assetName,
      width,
      height,
      fmt,
      file: outFile,
      rgbaBottomUp,
    });
  }

  // 2. Parse SpriteAtlas (classId=687078895) -> Map spritePathId & GUID to (texPathId, textureRect)
  const atlasSpriteMap = new Map(); // spritePathId -> { texPathId, x, y, w, h, atlasName }
  const guidToAtlasRect = new Map(); // 16-byte hex GUID -> { texPathId, x, y, w, h, atlasName }

  for (const obj of sf.objects.filter(x => x.classId === 687078895)) {
    const ab = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const anLen = ab.readInt32LE(0);
    const atlasName = ab.toString('utf8', 4, 4 + anLen);
    let ap = (4 + anLen + 3) & ~3;
    const packedCount = ab.readInt32LE(ap); ap += 4;
    const packedPathIds = [];
    for (let i = 0; i < packedCount; i++) {
      const fId = ab.readInt32LE(ap);
      const pId = ab.readBigInt64LE(ap + 4).toString();
      packedPathIds.push({ fId, pId });
      ap += 12;
    }
    const namesCount = ab.readInt32LE(ap); ap += 4;
    for (let i = 0; i < namesCount; i++) {
      const sl = ab.readInt32LE(ap); ap += 4;
      ap = (ap + sl + 3) & ~3;
    }
    const mapCount = ab.readInt32LE(ap); ap += 4;
    for (let i = 0; i < mapCount && ap + 108 <= ab.length; i++) {
      const guidHex = ab.subarray(ap, ap + 16).toString('hex');
      const texPathId = ab.readBigInt64LE(ap + 28).toString();
      const rx = ab.readFloatLE(ap + 48);
      const ry = ab.readFloatLE(ap + 52);
      const rw = ab.readFloatLE(ap + 56);
      const rh = ab.readFloatLE(ap + 60);
      const settingsRaw = ab.readUInt32LE(ap + 100);
      ap += 108;
      // Skip any secondaryTextures if size > 0
      const secCount = ab.readInt32LE(ap - 4);
      if (secCount > 0 && secCount < 10) {
        // each SecondarySpriteTexture is PPtr(12) + string
        for (let s = 0; s < secCount; s++) {
          ap += 12;
          const sl = ab.readInt32LE(ap); ap += 4;
          ap = (ap + sl + 3) & ~3;
        }
      }

      const rectInfo = { texPathId, x: rx, y: ry, w: rw, h: rh, settingsRaw, atlasName };
      guidToAtlasRect.set(guidHex, rectInfo);
      if (i < packedPathIds.length) {
        atlasSpriteMap.set(packedPathIds[i].pId, rectInfo);
      }
    }
  }

  // 3. Extract & Crop all Sprites (classId=213)
  for (const obj of sf.objects.filter(x => x.classId === 213)) {
    const sb = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = sb.readInt32LE(0);
    const sName = sb.toString('utf8', 4, 4 + nLen);
    let q = (4 + nLen + 3) & ~3;
    const rectX = sb.readFloatLE(q);
    const rectY = sb.readFloatLE(q + 4);
    const rectW = sb.readFloatLE(q + 8);
    const rectH = sb.readFloatLE(q + 12);
    const pixelsToUnits = sb.readFloatLE(q + 40);
    const pivotX = sb.readFloatLE(q + 44);
    const pivotY = sb.readFloatLE(q + 48);
    const guidHex = sb.subarray(q + 60, q + 76).toString('hex');

    // Check if mapped via SpriteAtlas first
    let atlasEntry = atlasSpriteMap.get(obj.pathId) || guidToAtlasRect.get(guidHex);
    let texInfo = null;
    let cropX = rectX, cropY = rectY, cropW = rectW, cropH = rectH;

    if (atlasEntry && atlasEntry.texPathId !== '0') {
      texInfo = allDecodedTextures.get(`${assetName}:${atlasEntry.texPathId}`);
      cropX = atlasEntry.x;
      cropY = atlasEntry.y;
      cropW = atlasEntry.w;
      cropH = atlasEntry.h;
    } else {
      // Standalone sprite -> find m_RD.texture PPtr after m_SpriteAtlas
      const tagCount = sb.readInt32LE(q + 84);
      let rp = q + 88;
      if (tagCount > 0 && tagCount < 10) {
        for (let t = 0; t < tagCount; t++) {
          const tl = sb.readInt32LE(rp); rp += 4;
          rp = (rp + tl + 3) & ~3;
        }
      }
      // rp is now at m_SpriteAtlas PPtr (12 bytes), followed by m_RD.texture PPtr (12 bytes)
      const rdTexFileId = sb.readInt32LE(rp + 12);
      const rdTexPathId = sb.readBigInt64LE(rp + 16).toString();
      const targetAsset = rdTexFileId === 0 ? assetName : 'resources.assets';
      texInfo = allDecodedTextures.get(`${targetAsset}:${rdTexPathId}`) || allDecodedTextures.get(`${assetName}:${rdTexPathId}`);
    }

    if (!texInfo || cropW <= 0 || cropH <= 0) continue;

    const croppedPng = cropBottomUpToPng(texInfo, cropX, cropY, cropW, cropH);
    if (!croppedPng) continue;

    const safeSpriteName = sName.replace(/[^a-zA-Z0-9_@-]/g, '_');
    const outSpriteFile = `${safeSpriteName}.png`;
    fs.writeFileSync(path.join(OUT_SPRITES_DIR, outSpriteFile), croppedPng);
    fs.writeFileSync(path.join(WEB_ORIG_SPRITES, outSpriteFile), croppedPng);
    fs.writeFileSync(path.join(ANDROID_ORIG_SPRITES, outSpriteFile), croppedPng);

    allSpritesCatalog.push({
      name: sName,
      file: outSpriteFile,
      assetName,
      pathId: obj.pathId,
      width: Math.round(cropW),
      height: Math.round(cropH),
      pivot: [Math.round(pivotX * 100) / 100, Math.round(pivotY * 100) / 100],
      pixelsToUnits: Math.round(pixelsToUnits),
      sourceTexture: texInfo.name,
      sourceFormat: texInfo.fmt === 47 ? 'ETC2_RGBA8' : texInfo.fmt === 4 ? 'RGBA32' : texInfo.fmt === 1 ? 'Alpha8' : 'ETC_RGB4',
    });
  }
}

console.log(`[Original Unity UI Extractor] Decoded ${allDecodedTextures.size} Texture2D images & cropped ${allSpritesCatalog.length} individual Sprites!`);

// Also copy to E:\Decompiler\GAME\OFFLINE3\assets\images if present
if (fs.existsSync(OFFLINE3_ASSETS)) {
  const oTex = path.join(OFFLINE3_ASSETS, 'images', 'textures');
  const oSpr = path.join(OFFLINE3_ASSETS, 'images', 'sprites_extracted');
  fs.mkdirSync(oTex, { recursive: true });
  fs.mkdirSync(oSpr, { recursive: true });
  for (const f of fs.readdirSync(OUT_TEX_DIR)) {
    fs.copyFileSync(path.join(OUT_TEX_DIR, f), path.join(oTex, f));
  }
  for (const f of fs.readdirSync(OUT_SPRITES_DIR)) {
    fs.copyFileSync(path.join(OUT_SPRITES_DIR, f), path.join(oSpr, f));
  }
}

// ============================================================================
// 4. DECODE REAL FSB5 VORBIS AUDIO VIA VGMSTREAM-CLI
// ============================================================================
const SOUND_CLIPS = [
  { name: 'hint', offset: 0x0000, size: 2208 },
  { name: 'grid_toggle', offset: 0x0900, size: 800 },
  { name: 'emoji', offset: 0x0c80, size: 8160 },
  { name: 'fill_square', offset: 0x2cc0, size: 576 },
  { name: 'win', offset: 0x2f60, size: 41984 },
  { name: 'button_click', offset: 0xd3e0, size: 896 },
  { name: 'DailyChallengeStarFlyAnimation', offset: 0xd7c0, size: 26976 },
  { name: 'out_of_lives', offset: 0x14180, size: 2240 },
  { name: 'error', offset: 0x14aa0, size: 1088 },
  { name: 'DailyChallengeCalendarMonthAnimation', offset: 0x14f40, size: 19168 },
  { name: 'DailyChallengeCupScreenAnimation', offset: 0x19a80, size: 45792 },
];

if (fs.existsSync(VGMSTREAM) && fs.existsSync(RESOURCE_PATH)) {
  const resBuf = fs.readFileSync(RESOURCE_PATH);
  let decodedAudioCount = 0;
  for (const clip of SOUND_CLIPS) {
    const fsbPath = path.join(OUT_AUDIO_DIR, `${clip.name}.fsb`);
    const wavPath = path.join(OUT_AUDIO_DIR, `${clip.name}.wav`);
    const sampleHdrSz = resBuf.readUInt32LE(clip.offset + 12);
    const nameTblSz = resBuf.readUInt32LE(clip.offset + 16);
    const dataSz = resBuf.readUInt32LE(clip.offset + 20);
    const totalFsbSize = 60 + sampleHdrSz + nameTblSz + dataSz;
    fs.writeFileSync(fsbPath, resBuf.subarray(clip.offset, clip.offset + totalFsbSize));
    try {
      execFileSync(VGMSTREAM, ['-o', wavPath, fsbPath], { stdio: 'pipe' });
      fs.copyFileSync(wavPath, path.join(ROOT_DIR, 'CONVERT', 'WebGame', 'audio', `${clip.name}.wav`));
      fs.copyFileSync(wavPath, path.join(ROOT_DIR, 'CONVERT', 'apps', 'android', 'src', 'main', 'assets', 'audio', `${clip.name}.wav`));
      decodedAudioCount++;
    } catch {
      // Keep fallback WAV if vgmstream fails
    }
  }
  console.log(`[Original Unity UI Extractor] Decoded ${decodedAudioCount}/11 original FSB5 Vorbis clips via vgmstream-cli.exe!`);
}

fs.writeFileSync(
  path.join(OUT_REDESIGN_ASSETS, 'sprites_catalog.json'),
  JSON.stringify(
    {
      totalTexturesDecoded: allDecodedTextures.size,
      totalSpritesCropped: allSpritesCatalog.length,
      sprites: allSpritesCatalog,
    },
    null,
    2
  )
);
