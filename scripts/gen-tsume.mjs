// 1手づめ しょうぎの もんだいを つくって、たしかめて lib/tsume-data.js に かく（node scripts/gen-tsume.mjs）
import fs from 'fs';
import { validPuzzle, encode, decode, solutions, TOTAL } from '../lib/tsume.js';
let a = 20261227;
const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = (x, y) => x + Math.floor(r() * (y - x + 1));
const pick = (xs) => xs[Math.floor(r() * xs.length)];
const out = [], seen = new Set();
const N = +(process.argv[2] || 300);
let tries = 0;
while (out.length < N && tries < 400000) {
  tries++;
  const b = Array.from({ length: 9 }, () => Array(9).fill(null));
  const kr = ri(0, 1), kc = ri(0, 8);
  b[kr][kc] = { t: 'K', o: 1, p: false };
  const near = () => [Math.min(8, Math.max(0, kr + ri(-1, 3))), Math.min(8, Math.max(0, kc + ri(-2, 2)))];
  const used = { P: 0, L: 0, N: 0, S: 0, G: 0, B: 0, R: 0 };
  const put = (t, o, p, sq) => { const [y, x] = sq; if (b[y][x] || used[t] >= TOTAL[t]) return; b[y][x] = { t, o, p }; used[t]++; };
  // ごての まもり 0〜3
  for (let i = ri(0, 3); i > 0; i--) put(pick(['G', 'S', 'P', 'P', 'G', 'L', 'N']), 1, false, near());
  // せんての こま 1〜3（とおくの 飛・角・香も）
  for (let i = ri(1, 3); i > 0; i--) {
    const t = pick(['G', 'S', 'P', 'N', 'L', 'R', 'B', 'G', 'S', 'R']);
    const far = t === 'R' || t === 'B' || t === 'L';
    const sq = far ? [ri(kr + 2, 8), ri(0, 8)] : near();
    put(t, 0, (t === 'R' || t === 'B') && r() < 0.25, sq);
  }
  const hand = {};
  for (let i = ri(0, 2); i > 0; i--) { const t = pick(['G', 'S', 'G', 'N', 'R', 'B', 'L']); if (used[t] < TOTAL[t]) { hand[t] = (hand[t] || 0) + 1; used[t]++; } }
  // ごての こまが ルールいはん（いけない ばしょ）でないか
  let bad = false;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const p = b[y][x]; if (!p || p.p) continue; if (p.o === 1 && ((p.t === 'P' || p.t === 'L') && y === 8 || p.t === 'N' && y >= 7)) bad = true; if (p.o === 0 && ((p.t === 'P' || p.t === 'L') && y === 0 || p.t === 'N' && y <= 1)) bad = true; }
  for (const o of [0, 1]) for (let x = 0; x < 9; x++) { let n = 0; for (let y = 0; y < 9; y++) { const p = b[y][x]; if (p && p.o === o && p.t === 'P' && !p.p) n++; } if (n > 1) bad = true; }
  if (bad) continue;
  const pz = { b, hand };
  const key = encode(pz);
  if (seen.has(key)) continue;
  if (!validPuzzle(pz)) continue;
  // こたえが「玉の すぐ そば」に なる ものを おおめに（子ども むけ）
  const s = solutions(pz)[0];
  const dist = Math.max(Math.abs(s.to[0] - kr), Math.abs(s.to[1] - kc));
  if (dist > 2 && r() < 0.7) continue;
  seen.add(key); out.push(key);
}
// ためしに もどして たしかめる
for (const k of out) if (!validPuzzle(decode(k))) throw new Error('bad ' + k);
fs.writeFileSync(new URL('../lib/tsume-data.js', import.meta.url), `// 1手づめ しょうぎ ${out.length}もん（scripts/gen-tsume.mjs で つくって、つむ ことと こたえが 1つ だけ なことを たしかめた もの）\nexport const PUZZLES = Object.freeze(${JSON.stringify(out, null, 0).replace(/","/g, '",\n"')});\n`);
console.log(out.length, 'puzzles', tries, 'tries');
