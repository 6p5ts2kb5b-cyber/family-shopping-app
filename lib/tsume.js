// 1手づめ しょうぎ：ばんめんの しくみ・てを つくる・つみの はんてい
// ばん：b[r][c]（r=0 が うえ＝ごて がわ、c=0 が ひだり＝9すじ）。こま：{t:'P'|'L'|'N'|'S'|'G'|'B'|'R'|'K', o:0（せんて＝こたえる がわ）|1（ごて＝玉）, p:なりごま}
// ごての もちごまは「のこり ぜんぶ」（つめしょうぎの きまり）。うちふづめ は つみに しない
export const KIND = ['P', 'L', 'N', 'S', 'G', 'B', 'R'];
export const TOTAL = { P: 18, L: 4, N: 4, S: 4, G: 4, B: 2, R: 2 };
export const NAME = { P: '歩', L: '香', N: '桂', S: '銀', G: '金', B: '角', R: '飛', K: '玉' };
export const PNAME = { P: 'と', L: '杏', N: '圭', S: '全', B: '馬', R: '龍' };
export const label = (pc) => (pc.p ? PNAME[pc.t] : pc.t === 'K' ? (pc.o ? '玉' : '王') : NAME[pc.t]);
const inB = (r, c) => r >= 0 && r < 9 && c >= 0 && c < 9;
const GOLD = (f) => [[f, -1], [f, 0], [f, 1], [0, -1], [0, 1], [-f, 0]];
function steps(pc) {
  const f = pc.o === 0 ? -1 : 1;
  if (pc.t === 'K') return { one: [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]], slide: [] };
  if (pc.p && 'PLNS'.includes(pc.t)) return { one: GOLD(f), slide: [] };
  switch (pc.t) {
    case 'G': return { one: GOLD(f), slide: [] };
    case 'S': return { one: [[f, -1], [f, 0], [f, 1], [-f, -1], [-f, 1]], slide: [] };
    case 'N': return { one: [[2 * f, -1], [2 * f, 1]], slide: [] };
    case 'L': return { one: [], slide: [[f, 0]] };
    case 'P': return { one: [[f, 0]], slide: [] };
    case 'R': return { one: pc.p ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : [], slide: [[-1, 0], [1, 0], [0, -1], [0, 1]] };
    case 'B': return { one: pc.p ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : [], slide: [[-1, -1], [-1, 1], [1, -1], [1, 1]] };
  }
  return { one: [], slide: [] };
}
/** (r,c) の こまが いける ます */
export function targets(b, r, c) {
  const pc = b[r][c], out = [], s = steps(pc);
  for (const [dr, dc] of s.one) { const y = r + dr, x = c + dc; if (inB(y, x) && (!b[y][x] || b[y][x].o !== pc.o)) out.push([y, x]); }
  for (const [dr, dc] of s.slide) { let y = r + dr, x = c + dc; while (inB(y, x)) { if (b[y][x]) { if (b[y][x].o !== pc.o) out.push([y, x]); break; } out.push([y, x]); y += dr; x += dc; } }
  return out;
}
const kingOf = (b, o) => { for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (b[r][c] && b[r][c].t === 'K' && b[r][c].o === o) return [r, c]; return null; };
/** o の こまが (r,c) を ねらって いるか */
export function attacked(b, r, c, by) {
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (b[y][x] && b[y][x].o === by) for (const [ty, tx] of targets(b, y, x)) if (ty === r && tx === c) return true;
  return false;
}
export const inCheck = (b, o) => { const k = kingOf(b, o); return !!k && attacked(b, k[0], k[1], 1 - o); };
const clone = (b) => b.map((row) => row.map((p) => (p ? { ...p } : null)));
const zone = (o, r) => (o === 0 ? r <= 2 : r >= 6);
const mustPromote = (pc, r) => !pc.p && ((pc.t === 'P' || pc.t === 'L') && (pc.o === 0 ? r === 0 : r === 8) || pc.t === 'N' && (pc.o === 0 ? r <= 1 : r >= 7));
const canPromote = (pc, r0, r1) => !pc.p && pc.t !== 'G' && pc.t !== 'K' && (zone(pc.o, r0) || zone(pc.o, r1));
const dropOk = (b, t, o, r, c) => {
  if (b[r][c]) return false;
  const last = o === 0 ? 0 : 8;
  if ((t === 'P' || t === 'L') && r === last) return false;
  if (t === 'N' && (o === 0 ? r <= 1 : r >= 7)) return false;
  if (t === 'P') for (let y = 0; y < 9; y++) { const q = b[y][c]; if (q && q.o === o && q.t === 'P' && !q.p) return false; }
  return true;
};
/** ごての もちごま（のこり ぜんぶ） */
export function goteHand(b, senteHand) {
  const h = { ...TOTAL };
  for (const row of b) for (const p of row) if (p && p.t !== 'K') h[p.t]--;
  for (const [t, n] of Object.entries(senteHand || {})) h[t] -= n;
  for (const t of KIND) if (h[t] < 0) h[t] = 0;
  return h;
}
/** o の さす て（ばんの うえ＋うつ）。mv = {from:[r,c]|null, to:[r,c], drop:t, promote:bool} */
export function moves(b, o, hand) {
  const out = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const pc = b[r][c]; if (!pc || pc.o !== o) continue;
    for (const [y, x] of targets(b, r, c)) {
      if (b[y][x] && b[y][x].t === 'K') continue;
      if (!mustPromote(pc, y)) out.push({ from: [r, c], to: [y, x], promote: false });
      if (canPromote(pc, r, y)) out.push({ from: [r, c], to: [y, x], promote: true });
    }
  }
  for (const t of KIND) if ((hand?.[t] || 0) > 0) for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (dropOk(b, t, o, r, c)) out.push({ from: null, to: [r, c], drop: t, promote: false });
  return out;
}
export function play(b, mv, o) {
  const n = clone(b);
  if (mv.drop) n[mv.to[0]][mv.to[1]] = { t: mv.drop, o, p: false };
  else { const pc = { ...n[mv.from[0]][mv.from[1]] }; if (mv.promote) pc.p = true; n[mv.from[0]][mv.from[1]] = null; n[mv.to[0]][mv.to[1]] = pc; }
  return n;
}
/** ごてが にげられるか（どれか 1つでも 王手が とけたら にげられる） */
export function canEscape(b, gHand) {
  for (const mv of moves(b, 1, gHand)) if (!inCheck(play(b, mv, 1), 1)) return true;
  return false;
}
/** せんての その てで つむか（うちふづめは だめ） */
export function mates(pz, mv) {
  const b = play(pz.b, mv, 0);
  if (!inCheck(b, 1)) return false;
  if (mv.drop === 'P') return false;
  const sh = { ...pz.hand }; if (mv.drop) sh[mv.drop]--;
  const cap = mv.drop ? null : pz.b[mv.to[0]][mv.to[1]];
  const gh = goteHand(b, sh);
  if (cap) gh[cap.t] = Math.max(0, gh[cap.t] - 1);   // とった こまは せんての もの
  return !canEscape(b, gh);
}
/** つむ て ぜんぶ（なる・ならないは 1つに まとめる） */
export function solutions(pz) {
  const out = new Map();
  for (const mv of moves(pz.b, 0, pz.hand)) if (mates(pz, mv)) { const k = `${mv.drop || mv.from.join(',')}>${mv.to.join(',')}`; if (!out.has(k)) out.set(k, mv); }
  return [...out.values()];
}
// ---------- もんだいの かたち（もじれつ）⇄ ばん ----------
// "r,c,T,o,p;…|hand" 例 "0,4,K,1,0;2,4,G,0,0|G1"
export function decode(s) {
  const [bs, hs = ''] = s.split('|');
  const b = Array.from({ length: 9 }, () => Array(9).fill(null));
  for (const it of bs.split(';').filter(Boolean)) { const [r, c, t, o, p] = it.split(','); b[+r][+c] = { t, o: +o, p: p === '1' }; }
  const hand = {}; for (const m of hs.matchAll(/([PLNSGBR])(\d+)/g)) hand[m[1]] = +m[2];
  return { b, hand };
}
export function encode(pz) {
  const it = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const p = pz.b[r][c]; if (p) it.push(`${r},${c},${p.t},${p.o},${p.p ? 1 : 0}`); }
  return it.join(';') + '|' + KIND.filter((t) => pz.hand[t]).map((t) => t + pz.hand[t]).join('');
}
/** 1手づめに なっているか（王手が かかって いない・こたえが 1つだけ） */
export function validPuzzle(pz) {
  if (!kingOf(pz.b, 1) || kingOf(pz.b, 0) || inCheck(pz.b, 1)) return false;
  return solutions(pz).length === 1;
}
export const kifu = (mv, b) => { const f = 9 - mv.to[1], r = '一二三四五六七八九'[mv.to[0]]; const pc = mv.drop ? NAME[mv.drop] : label(b[mv.from[0]][mv.from[1]]); return `${f}${r}${pc}${mv.drop ? '打' : mv.promote ? '成' : ''}`; };
