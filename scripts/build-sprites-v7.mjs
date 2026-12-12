#!/usr/bin/env node
// build-sprites.mjs
// Night-museum pixel sprites: guard (+ torch beam), T-rex skeleton, Roman legionary, moai.
// Zero dependencies. Characters are drawn as character grids (one char = one pixel),
// assembled from parts, then emitted as inline-ready SVG strings plus a PNG preview sheet.
//
//   node build-sprites.mjs            -> ./sprites-out/
//   node build-sprites.mjs --out dir --scale 4
//
// Editing: change a grid, re-run. '.' is transparent. Rows may be shorter than the part
// width (they are right-padded); a row that is too long or uses an unknown char throws.

import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

const args = process.argv.slice(2);
const argVal = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const OUT = argVal('--out', 'sprites-out');
const SCALE = Number(argVal('--scale', 4));

// One navy is used for outline AND for gaps cut into shapes (rib slashes, sockets).
// On the dark theme it melts into the night, so the sprites read as lit silhouettes.
const NAVY = '#172130';

// ---------------------------------------------------------------- grid helpers
function part(name, rows, { ox = 0, oy = 0 } = {}) {
  const w = Math.max(...rows.map(r => r.length));
  return { name, w, h: rows.length, ox, oy, rows: rows.map(r => r.padEnd(w, '.')) };
}
const canvas = (w, h) => Array.from({ length: h }, () => Array(w).fill(null));

// Copy a part onto a canvas. remap swaps chars (e.g. far-side limbs go grey).
// separate: draw a 1px navy seam where the part overlaps pixels already on the canvas.
function stamp(cv, p, x, y, { remap = null, separate = false } = {}) {
  x -= p.ox; y -= p.oy;
  const filled = (r, c) => r >= 0 && r < p.h && c >= 0 && c < p.w && p.rows[r][c] !== '.';
  if (separate) {
    for (let r = -1; r <= p.h; r++) for (let c = -1; c <= p.w; c++) {
      if (filled(r, c)) continue;
      if (!(filled(r - 1, c) || filled(r + 1, c) || filled(r, c - 1) || filled(r, c + 1))) continue;
      const gy = y + r, gx = x + c;
      if (cv[gy] && cv[gy][gx] != null) cv[gy][gx] = 'k';
    }
  }
  for (let r = 0; r < p.h; r++) for (let c = 0; c < p.w; c++) {
    let ch = p.rows[r][c];
    if (ch === '.') continue;
    if (remap && remap[ch]) ch = remap[ch];
    const gy = y + r, gx = x + c;
    if (cv[gy] && gx >= 0 && gx < cv[gy].length) cv[gy][gx] = ch;
  }
  return cv;
}

// Pad by 1px and wrap the silhouette in navy (4-neighbour, so corners stay square).
function withOutline(cv) {
  const h = cv.length + 2, w = cv[0].length + 2;
  const out = canvas(w, h);
  cv.forEach((row, r) => row.forEach((ch, c) => { out[r + 1][c + 1] = ch; }));
  const add = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    if (out[r][c] != null) continue;
    const n = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
      .some(([rr, cc]) => out[rr] && out[rr][cc] != null);
    if (n) add.push([r, c]);
  }
  add.forEach(([r, c]) => { out[r][c] = 'k'; });
  return out;
}

function check(name, cv, pal) {
  cv.forEach((row, r) => row.forEach((ch, c) => {
    if (ch != null && !(ch in pal)) throw new Error(`${name}: unknown char '${ch}' at ${c},${r}`);
  }));
}

// ------------------------------------------------------------------ 1. GUARD
// Stocky night guard, peaked cap, hi-vis band, torch held forward. Patrols both themes.
const GUARD_PAL = {
  k: NAVY,
  c: '#25334d', C: '#a9bfdc', b: '#e6c46c',            // cap, cap band, badge
  h: '#2b211b', S: '#e3b28a', s: '#b07c5d', e: NAVY, m: '#5b4232', // hair, skin, eye, moustache
  V: '#6a8cc0', U: '#3a5788', u: '#273f66', Z: '#dce4ee', // coat: moonlit edge, mid, shade, hi-vis band
  l: '#1d2637', L: '#e6c46c',                            // belt, buckle
  p: '#1e2a40', P: '#2e3f5e', o: '#10161f', O: '#3d495e', // trousers back/front, boots
  f: '#4d5566', F: '#fff3c4',                            // torch body, lens
};
const guardBody = part('guard.body', [
  '.......ccccccc',
  '......ccccccccc',
  '......cccccccbcc',
  '......CCCCCCCCCC',
  '.....ccccccccccccc',
  '......hsssssssss',
  '......hssssssess',
  '......hSSSSSSSSSS',
  '......hSSSSSSSSs',
  '.......sSSSSSss',
  '........ssssss',
  '....VVVVVVVVVVVVV',
  '...VUUUUUUUkuuuuuu',
  '...UUUUUUUUkuuuuuu',
  '...ZZZZZZZZkZZZZZZuuSSfffF',
  '...UUUUUUUUUkuuuuuuuSSfffF',
  '...UUUUUUUUUUkuuuuuuSSfffF',
  '...uUUUUUUUUUUUu',
  '...uUUUUUUUUUUUUu',
  '...lllllllLLlllll',
  '...uUUUUUUUUUUUuu',
  '...uuUUUUUUUUUuuu',
]);
const guardLegsStride = part('guard.legs.stride', [
  '....ppppp.PPPPP',
  '...ppppp...PPPPP',
  '...pppp.....PPPP',
  '..pppp.......PPPP',
  '..pppp.......PPPP',
  '.oooOO.......oooOOO',
  '.oooooo......oooooooo',
]);
const guardLegsPass = part('guard.legs.pass', [
  '.....pppPPPPP',
  '.....pppPPPPP',
  '.....pppPPPP',
  '......ppPPPP',
  '......ppPPPP',
  '......ppPPPP',
  '.....oooooOOO',
  '.....oooooooooo',
]);
const LENS = { x: 25, y: 15 }; // lens pixel in guardBody coords (centre row of the lens)

function guardFrame(i) {
  const cv = canvas(26, 30);
  const bodyY = i === 0 ? 1 : 0; // stride frame sits 1px lower: the bob
  if (i === 0) stamp(cv, guardLegsStride, 0, 23); else stamp(cv, guardLegsPass, 0, 22);
  stamp(cv, guardBody, 0, bodyY);
  return { grid: withOutline(cv), lens: { x: LENS.x + 1, y: LENS.y + bodyY + 1 } };
}

// Torch beam: stepped pixel cone, alpha bands, angled slightly at the floor.
function beamGrid(flicker) {
  const L = 46, slope = 0.12, spread = 0.24 + (flicker ? 0.015 : 0);
  const maxHalf = 1.2 + L * spread;
  const oy = Math.ceil(maxHalf) + 1;
  const H = Math.ceil(oy + L * slope + maxHalf) + 2;
  const g = Array.from({ length: H }, () => Array(L).fill(0));
  for (let dx = 0; dx < L; dx++) {
    const cy = oy + dx * slope, hh = 1.2 + dx * spread;
    const fall = Math.pow(1 - dx / L, 1.25) * (flicker ? 0.9 : 1);
    for (let y = 0; y < H; y++) {
      const d = Math.abs(y + 0.5 - cy) / hh;
      if (d > 1) continue;
      const v = fall * (1 - d * d);
      const a = v > 0.62 ? 0.4 : v > 0.38 ? 0.27 : v > 0.18 ? 0.16 : v > 0.05 ? 0.08 : 0;
      if (a > 0) g[y][dx] = a;
    }
  }
  return { grid: g, w: L, h: H, originY: oy };
}
const BEAM_COLOR = '#ffe9a6';

// ------------------------------------------------------------- 2. T-REX SKELETON
// After the reference: one solid cream mass with navy gaps cut into it (bold rib slashes,
// notched spine, chevrons under the tail), far-side limbs flat grey. Long, low, heavy.
const REX_PAL = {
  k: NAVY,
  W: '#e8ead0', w: '#bfc2a4',   // bone, bone shade
  F: '#6f726b', f: '#575a55',   // far-side limbs
  g: '#8fe6d2',                 // a single cold glint in the eye socket
};
const rexBody = part('rex.body', [
  '..............................W..W..W..W..W..W..W..W..W',
  'WW.WWW.WWWW.WWWWW.WWWWWW.WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  '.WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  '..wwwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  '.....wwwkwwwWWWWWWWWWWWWWWWWWWWWWWWWWWWkkWWWWWkkWWWWWkkWWWWWWWWWW',
  '........wwwwwkwwwWWWWWWWWWWWWWWWWWWWWWkkWWWWWkkWWWWWkkWWWWWWWWWWw',
  '............wwwwwkwwwwwWWWWWWWWWWWWWWkkWWWWWkkWWWWWkkWWWWWWWWWWw',
  '................ww..wwwwwWWWWWWWWWWWkkWWWWWkkWWWWWkkWWWWWWWWWWw',
  '....................w.....wWWWWWWWWkkWWWWWkkWWWWWkkWWWWWWWWWww',
  '..........................wwwwwwwkkWWWWWkkWWWWWkkWWWWWWWWWw',
  '................................kkWWWWWkkWWWWWkkWWWWWWWWw',
  '...............................kkWWWWWkkWWWWWkkWWWWWWWw',
  '...............................wwwwwwkkwwwwwkkwwwwwww',
]);
const rexSkull = part('rex.skull', [
  '....WWWWWWWW',
  '..WWWWWWWWWWWWWWWWW',
  '.WWWWWWWWWWWWWWWWWWWWWWW',
  'WWkkkkWWWWWWWWWWWWWWWWWWWW',
  'WkkkkkkWWWWWWWWWWWWWWWWWWWW',
  'WkkgkkkWWWkkkkWWWWWWWWWkkWWW',
  'WWkkkkWWWkkkkkkWWWWWWWWWWWWW',
  'wWWkkWWWWWkkkkkWWWWWWWWWWWWW',
  'wwwwwwwwwwwkkkwwwwwwwwwwwwww',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwww',
  '.W.W.W.W.W.W.W.W.W.W.W.W.W',
  '..W.W.W.W.W.W.W.W.W.W.W.W',
  '.wwwwwwwwwwwwwwwwwwwwwwwww',
  '.wwwwwwwwwwwwwwwwwwwwwww',
  '..wwwwwwwwwwwwwww',
]);
const rexArm = part('rex.arm', [
  'WWw',
  '.WWw',
  '..WWw',
  '..WWWw',
  '..W.W',
]);
const rexLegFwd = part('rex.leg.fwd', [
  '.WWWWWW',
  'WWWWWWWW',
  'WWWWWWWWW',
  'WWWWWWWWWW',
  '.WWWWWWWWW',
  '..WWWWWWWW',
  '...WWWWWWW',
  '....WWWWWWw',
  '.....WWWWWw',
  '......WWWWw',
  '......kkkkk',
  '......WWWWw',
  '.....WWWWWw',
  '.....WWWWw',
  '.....WWWWw',
  '....WWWWw',
  '....WWWWw',
  '....WWWWw',
  '....WWWWw',
  '....WWWWw',
  '.....kkkk',
  '.....WWWWw',
  '......WWWWw',
  '.......WWWWWWWW',
  '......WWWWWWWWWW',
  '......WW..WW..WW',
]);
const rexLegBack = part('rex.leg.back', [
  '.....WWWWWW',
  '....WWWWWWWW',
  '....WWWWWWWWW',
  '....WWWWWWWWW',
  '....WWWWWWWWW',
  '.....WWWWWWWw',
  '.....WWWWWWw',
  '.....WWWWWw',
  '....WWWWWw',
  '....WWWWw',
  '....kkkkk',
  '...WWWWWw',
  '...WWWWw',
  '..WWWWWw',
  '..WWWWw',
  '.WWWWWw',
  '.WWWWw',
  'WWWWWw',
  'WWWWw',
  'WWWWw',
  'kkkk',
  'WWWWw',
  '.WWWWWWw',
  '..WWWWWWWWW',
  '...WWWWWWWWW',
  '...WW..WW..WW',
], { ox: 4 });
const FAR = { W: 'F', w: 'f', g: 'f' };

function rexFrame(i) {
  const cv = canvas(92, 42);
  const by = i === 0 ? 1 : 0; // stride frame drops the body 1px
  const [near, far] = i === 0 ? [rexLegFwd, rexLegBack] : [rexLegBack, rexLegFwd];
  stamp(cv, far, 19, 12, { remap: FAR });
  stamp(cv, rexArm, 54, 14 + by, { remap: FAR });
  stamp(cv, rexBody, 0, 6 + by);
  stamp(cv, rexSkull, 58, 1 + by, { separate: true });
  stamp(cv, rexArm, 57, 15 + by, { separate: true });
  stamp(cv, near, 23, 12, { separate: true });
  return { grid: withOutline(trim(cv)) };
}

// ------------------------------------------------------------ 3. ROMAN LEGIONARY
// Squared-off soldier behind a face-on scutum, pilum upright. Flat colour, no fuss.
const LEG_PAL = {
  k: NAVY,
  r: '#9c2c26', R: '#c4433a',                       // crest
  H: '#b9bfc8', h: '#848c99', n: '#4f5561',         // helmet light, mid, dark
  S: '#e3b28a', s: '#b07c5d', e: NAVY,
  A: '#aeb5bf', a: '#858d99', z: '#4f5561',         // lorica plates, bands
  T: '#9a2d26', t: '#681f1b',                       // tunic
  c: '#8b4a22', C: '#5f3318',                       // leather (belt, greaves, caligae)
  Q: '#922b25', q: '#6a1f1b', G: '#dca843', g: '#3d434d', O: '#8c95a2', // scutum
  I: '#d3d9e1', i: '#858d99', P: '#7a5330',          // pilum tip, shank, shaft
};
const legBody = part('legionary.body', [
  '........rRRRRr......I',
  '.......rRRRRRRr.....I',
  '......rrrrrrrrrr....i',
  '.......HHHHHHHH.....i',
  '......hHHHHHHHHH....i',
  '.....nhhhhhhhhhhhh..i',
  '....nnhhhhhhsssss...i',
  '....nnhhhhhhSSeSS...i',
  '.....nhhhhhhSSSSS...i',
  '......nhhhhhsSSSs...P',
  '.......nnnnnssss....P',
  '....aAAAAAAaa......SPS',
  '...aAAAAAAAaggggggggggg',
  '...aaaaaaaaagQGQQQQQGQg',
  '...zzzzzzzzzgQGQQQQQGQg',
  '...AAAAAAAAagQGQQQQQGQg',
  '...aaaaaaaaagQGQOOOQGQg',
  '...zzzzzzzzzgQGGOOOGGQg',
  '...AAAAAAAAagQGQOOOQGQg',
  '...ccccccCccgQGQQQQQGQg',
  '...TTTTTTTTTgQGQQQQQGQg',
  '...tTTTTTTTTgQGQQQQQGQg',
  '....tTTTTTTTgqqqqqqqqqg',
  '.....tTTTTTTggggggggggg',
]);
const legLegsStride = part('legionary.legs.stride', [
  '....ssss....SSSs',
  '...ssss......SSSs',
  '...CsCC.......cScc',
  '..CsCC.........cScc',
  '.CCCCC.........cccccc',
  '.CCCC..........ccccccc',
]);
const legLegsPass = part('legionary.legs.pass', [
  '......ssssSSSs',
  '......ssssSSSs',
  '......sssSSSs',
  '......CsCcSc',
  '......CsCcSc',
  '.....CCCCcccccc',
  '.....CCCCccccccc',
]);
function legionaryFrame(i) {
  const cv = canvas(26, 31);
  if (i === 0) { stamp(cv, legLegsStride, 0, 25); stamp(cv, legBody, 0, 1); }
  else { stamp(cv, legLegsPass, 0, 24); stamp(cv, legBody, 0, 0); }
  return { grid: withOutline(cv) };
}

// ------------------------------------------------------------------- 4. MOAI
// Front-on monolith with a red-scoria pukao. Slides, never walks. Eyes: shut / left / right.
const MOAI_PAL = {
  k: NAVY,
  M: '#8e8a86', m: '#6c6966', n: '#4b4947', N: '#2a2a2c', l: '#5f6b52', // stone, moss
  P: '#9a5238', p: '#6e3a29',                                            // pukao
  E: '#ece6d2', K: '#0c0d12',                                            // eye white, obsidian pupil
};
const moaiBase = part('moai.base', [
  '......pPPPPPpppp',
  '.....pPPPPPPPpppp',
  '.....ppPPPPPppppp',
  '.....pppppppppppp',
  '....mlMlMMMmmmmmmn',
  '....mMMMMMMmmmmmmn',
  '....mMMMMMMmmmmmnn',
  '....MMMMMMMMMMMMmn',
  '..Mnnnnnnnnnnnnnnnn',
  '..MnnNNNNNMnNNNNNnnN',
  '..MnnNEEENMnNEEENnnN',
  '..MnnNEEENMnNEEENnnN',
  '..MnmmmmmmMnmmmmmnnN',
  '..MnmmmmmmMnmmmmmnnN',
  '..MnmmmmmmMnmmmmmnnN',
  '..MnmmmmmMMnnmmmmnnN',
  '..MnmmmmmMMnnmmmmnnN',
  '..MnmmmmMMMnnnmmmnnN',
  '..nnmmmmNNNNNNmmmnnN',
  '..nnmmmmmmmmmmmmmnnN',
  '....mmmmmmmmmmmmmn',
  '....mmmnnNNNNnnmmn',
  '....mmmmnnnnnnmmmn',
  '....mmmmmmmmmmmmmn',
  '....mmmMMMMMMMmmmn',
  '....nmMMMMMMMMMmnn',
  '.....nnnnnnnnnnnn',
  '..nMlMMMMmmmmmmmmmmn',
  '..lMMMMMMmmmmmmmmmmn',
  '..MnMMMMMmmmmmmmmnmn',
  '..MnMMMMmmmmmmmmmnmn',
  '..MnMMMmmmmmmmmmmnmn',
  '..MnnnnnnmmmmnnnnnNn',
  '..MMnNnNnmmmmnNnNnmn',
  '..MMMMMmmmmmmmmmmmmn',
  '..nnnnnnnnnnnnnnnnnn',
]);
const EYES = { // two 3x2 eyes at (6,10) and (13,10)
  shut: ['mmm', 'NNN'],
  left: ['KEE', 'KEE'],
  right: ['EEK', 'EEK'],
};
function moaiFrame(state) {
  const cv = canvas(22, 36);
  stamp(cv, moaiBase, 0, 0);
  const eye = part('moai.eye.' + state, EYES[state]);
  stamp(cv, eye, 6, 10); stamp(cv, eye, 13, 10);
  return { grid: withOutline(cv) };
}

// ------------------------------------------------------------------ utilities
function trim(cv) { // drop empty columns/rows round the edge
  let t = 0, b = cv.length - 1, l = cv[0].length, r = -1;
  cv.forEach((row, y) => row.forEach((ch, x) => { if (ch != null) { l = Math.min(l, x); r = Math.max(r, x); } }));
  while (cv[t].every(c => c == null)) t++;
  while (cv[b].every(c => c == null)) b--;
  return cv.slice(t, b + 1).map(row => row.slice(l, r + 1));
}

// Grid -> compact SVG: one <path> per colour, horizontal runs merged.
function gridToSVG(grid, pal) {
  const h = grid.length, w = grid[0].length, d = {};
  grid.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      const ch = row[x];
      if (ch == null) { x++; continue; }
      let n = 1; while (x + n < w && row[x + n] === ch) n++;
      (d[ch] ||= []).push(`M${x} ${y}h${n}v1h-${n}z`);
      x += n;
    }
  });
  const paths = Object.entries(d).map(([ch, p]) => `<path fill="${pal[ch]}" d="${p.join('')}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges">${paths}</svg>`;
}
function beamToSVG(b) {
  const byA = {};
  b.grid.forEach((row, y) => {
    let x = 0;
    while (x < b.w) {
      const a = row[x];
      if (!a) { x++; continue; }
      let n = 1; while (x + n < b.w && row[x + n] === a) n++;
      (byA[a] ||= []).push(`M${x} ${y}h${n}v1h-${n}z`);
      x += n;
    }
  });
  const paths = Object.entries(byA).map(([a, p]) => `<path fill="${BEAM_COLOR}" fill-opacity="${a}" d="${p.join('')}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.w} ${b.h}" width="${b.w}" height="${b.h}" shape-rendering="crispEdges">${paths}</svg>`;
}

// ------------------------------------------------------------------ build
const guardFrames = [0, 1].map(guardFrame);
const beams = [0, 1].map(i => beamGrid(i === 1));
// Beam placement relative to the guard sprite's top-left, in sprite pixels (facing right).
const beamOffsets = guardFrames.map((f, i) => ({ x: f.lens.x + 1, y: f.lens.y - beams[i].originY }));

const sheet = {
  guard: { pal: GUARD_PAL, frames: guardFrames.map(f => f.grid), themes: ['light', 'dark'] },
  trex: { pal: REX_PAL, frames: [0, 1].map(i => rexFrame(i).grid), themes: ['dark'] },
  legionary: { pal: LEG_PAL, frames: [0, 1].map(i => legionaryFrame(i).grid), themes: ['dark'] },
  moai: { pal: MOAI_PAL, frames: ['shut', 'left', 'right'].map(s => moaiFrame(s).grid), themes: ['dark'], eyes: ['shut', 'left', 'right'] },
};
for (const [k, v] of Object.entries(sheet)) v.frames.forEach((g, i) => check(`${k}[${i}]`, g, v.pal));

mkdirSync(join(OUT, 'svg'), { recursive: true });
const mod = {};
for (const [name, s] of Object.entries(sheet)) {
  const svgs = s.frames.map(g => gridToSVG(g, s.pal));
  const keys = s.eyes || svgs.map((_, i) => `walk${i}`);
  svgs.forEach((svg, i) => writeFileSync(join(OUT, 'svg', `${name}-${keys[i]}.svg`), svg));
  mod[name] = {
    w: s.frames[0][0].length, h: s.frames[0].length, themes: s.themes,
    ...(s.eyes ? { eyes: Object.fromEntries(keys.map((k, i) => [k, svgs[i]])) } : { frames: svgs }),
  };
}
const beamSVGs = beams.map(beamToSVG);
beamSVGs.forEach((svg, i) => writeFileSync(join(OUT, 'svg', `guard-beam${i}.svg`), svg));
mod.guard.beam = { w: beams[0].w, h: beams[0].h, frames: beamSVGs, offsets: beamOffsets };
writeFileSync(join(OUT, 'sprites.js'),
  '// Generated by build-sprites.mjs. Do not edit by hand.\n' +
  '// Sizes are in sprite pixels; render at an integer multiple (e.g. width = w * 4).\n' +
  `export const SPRITES = ${JSON.stringify(mod, null, 2)};\n`);

// ------------------------------------------------------------------ preview PNG
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// 3x5 label font for the preview sheet
const FONT = Object.fromEntries(Object.entries({
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'], M: ['#.#', '###', '###', '#.#', '#.#'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'], '-': ['...', '...', '###', '...', '...'], ' ': ['...', '...', '...', '...', '...'],
}).map(([k, rows]) => [k, rows.join('')]));

function render() {
  const rows = [
    [
      { label: 'GUARD 1', grid: sheet.guard.frames[0], pal: GUARD_PAL, beam: beams[0], bo: beamOffsets[0] },
      { label: 'GUARD 2', grid: sheet.guard.frames[1], pal: GUARD_PAL, beam: beams[1], bo: beamOffsets[1] },
      { label: 'LEGIONARY 1', grid: sheet.legionary.frames[0], pal: LEG_PAL },
      { label: 'LEGIONARY 2', grid: sheet.legionary.frames[1], pal: LEG_PAL },
    ],
    [
      { label: 'T-REX 1', grid: sheet.trex.frames[0], pal: REX_PAL },
      { label: 'T-REX 2', grid: sheet.trex.frames[1], pal: REX_PAL },
    ],
    [
      { label: 'MOAI SHUT', grid: sheet.moai.frames[0], pal: MOAI_PAL },
      { label: 'MOAI LEFT', grid: sheet.moai.frames[1], pal: MOAI_PAL },
      { label: 'MOAI RIGHT', grid: sheet.moai.frames[2], pal: MOAI_PAL },
    ],
  ];
  const GAP = 12, PAD = 10, LABEL = 12;
  const box = it => {
    let x0 = 0, y0 = 0, x1 = it.grid[0].length, y1 = it.grid.length;
    if (it.beam) { x1 = Math.max(x1, it.bo.x + it.beam.w); y0 = Math.min(y0, it.bo.y); y1 = Math.max(y1, it.bo.y + it.beam.h); }
    return { x0, y0, w: Math.max(x1 - x0, it.label.length * 4), h: y1 - y0, spriteH: it.grid.length };
  };
  const rowDims = rows.map(r => {
    const bs = r.map(box);
    return { w: bs.reduce((a, b) => a + b.w, 0) + GAP * (r.length - 1), h: Math.max(...bs.map(b => b.spriteH)), bs };
  });
  const panelW = Math.max(...rowDims.map(d => d.w)) + PAD * 2;
  const panelH = PAD + 8 + rowDims.reduce((a, d) => a + d.h + LABEL + GAP, 0) + 2;
  const W = panelW, H = panelH * 2;
  const px = new Float32Array(W * H * 3);
  const put = (x, y, rgb, a = 1) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 3;
    for (let k = 0; k < 3; k++) px[i + k] = px[i + k] * (1 - a) + rgb[k] * a;
  };
  const text = (s, x, y, rgb) => {
    for (const ch of s) {
      const g = FONT[ch] || FONT[' '];
      for (let i = 0; i < 15; i++) if (g[i] === '#') put(x + (i % 3), y + Math.floor(i / 3), rgb);
      x += 4;
    }
  };
  const themes = [
    { name: 'LIGHT', top: '#efe8cf', bot: '#e6dec2', floor: '#cfc5a2', floorLine: '#a99d79', ink: '#8a7f62' },
    { name: 'DARK', top: '#1c2a36', bot: '#0f1720', floor: '#0b1119', floorLine: '#243344', ink: '#4f6278' },
  ];
  themes.forEach((t, ti) => {
    const oy = ti * panelH;
    const a = hex(t.top), b = hex(t.bot);
    for (let y = 0; y < panelH; y++) {
      const f = y / panelH, c = a.map((v, k) => v + (b[k] - v) * f);
      for (let x = 0; x < W; x++) put(x, oy + y, c);
    }
    text(t.name, PAD, oy + 4, hex(t.ink));
    let y = oy + PAD + 8;
    rows.forEach((r, ri) => {
      const d = rowDims[ri], base = y + d.h;
      for (let yy = base; yy < base + 3; yy++) for (let x = 0; x < W; x++) put(x, yy, hex(yy === base ? t.floorLine : t.floor));
      let x = PAD;
      r.forEach((it, ii) => {
        const bx = d.bs[ii], sx = x - bx.x0, sy = base - it.grid.length;
        // soft contact shadow
        const gw = it.grid[0].length;
        for (let k = 2; k < gw - 2; k++) put(sx + k, base, [0, 0, 0], 0.18);
        if (it.beam) it.beam.grid.forEach((row, by) => row.forEach((al, bxx) => {
          if (al) put(sx + it.bo.x + bxx, sy + it.bo.y + by, hex(BEAM_COLOR), al);
        }));
        it.grid.forEach((row, gy) => row.forEach((ch, gx) => { if (ch != null) put(sx + gx, sy + gy, hex(it.pal[ch])); }));
        text(it.label, x, base + 5, hex(t.ink));
        x += bx.w + GAP;
      });
      y += d.h + LABEL + GAP;
    });
  });
  // upscale + encode
  const S = SCALE, OW = W * S, OH = H * S;
  const raw = Buffer.alloc((OW * 3 + 1) * OH);
  for (let y = 0; y < OH; y++) {
    raw[y * (OW * 3 + 1)] = 0;
    for (let x = 0; x < OW; x++) {
      const i = ((Math.floor(y / S)) * W + Math.floor(x / S)) * 3, o = y * (OW * 3 + 1) + 1 + x * 3;
      raw[o] = px[i]; raw[o + 1] = px[i + 1]; raw[o + 2] = px[i + 2];
    }
  }
  return png(OW, OH, raw);
}

function png(w, h, raw) {
  const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

writeFileSync(join(OUT, 'sprite-sheet.png'), render());
console.log(`Built ${OUT}/sprites.js, ${OUT}/svg/*.svg, ${OUT}/sprite-sheet.png`);
