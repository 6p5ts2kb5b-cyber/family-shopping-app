// ヤマハの れんしゅう スタンプ（画面に依存しない計算だけ）
// 1日1人1つ（文書ID＝日付__子ども）。10こで カード1まい＝なかまが さいごまで しんかして ずかんに はいる
export const CARD = 10;
export const EVOLVE_AT = [0, 4, 8];   // この こすうで しんか（1→2→3だんかい）
export const PRACTICE_CHILDREN = ['child1', 'child2', 'child3'];

// なかまは 1000しゅるい（lib/monsters.js）。子どもごとに であう じゅんばんが ちがう
import { MONSTERS, TOTAL, TYPES, orderFor, fusion } from './monsters.js';
export { MONSTERS, TOTAL, TYPES, fusion };

export const stampId = (date, child) => `${date}__${child}`;
export const validChild = (c) => PRACTICE_CHILDREN.includes(c);
export const stampRecord = (date, child, by) => ({ date, child, by: String(by || child).slice(0, 40) });

/** stamps（{date, child}の配列）→ 子ども → 日付の ならび（ふるい じゅん・おなじ日は1つ） */
export function byChild(stamps) {
  const m = {};
  for (const c of PRACTICE_CHILDREN) m[c] = [];
  for (const s of stamps || []) if (s && validChild(s.child) && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && !m[s.child].includes(s.date)) m[s.child].push(s.date);
  for (const c of PRACTICE_CHILDREN) m[c].sort();
  return m;
}
export const monsterAt = (child, k) => MONSTERS[orderFor(child)[k % TOTAL]];
export const stageOf = (p) => (p >= EVOLVE_AT[2] ? 2 : p >= EVOLVE_AT[1] ? 1 : 0);

/** こすう n → いまの なかま・だんかい・カードの すすみ・ずかん */
export function progress(child, n) {
  const k = Math.floor(n / CARD), p = n % CARD, stage = stageOf(p);
  const mon = monsterAt(child, k);
  const dex = [];
  for (let i = 0; i < k; i++) dex.push(monsterAt(child, i));   // TOTAL を こえたら また はじめから（2かいめ）
  const nextEvolve = stage < 2 ? EVOLVE_AT[stage + 1] - p : CARD - p;   // つぎの しんか（さいごは カード かんせい）まで
  return { n, card: k + 1, inCard: p, stage, mon, name: mon.names[stage], dex, nextEvolve };
}

/** 1こ ふえた ときに おきること：'evolve'（しんか）・'complete'（カード かんせい＝ずかんへ）・''（ふつう） */
export function eventFor(before, after) {
  if (after <= before) return '';
  if (Math.floor(after / CARD) > Math.floor(before / CARD)) return 'complete';
  return stageOf(after % CARD) > stageOf(before % CARD) ? 'evolve' : '';
}

/** れんぞく なん日（きょう または きのうまで つづいている ぶん） */
export function streak(dates, today) {
  const set = new Set(dates);
  const d = new Date(today + 'T00:00:00');
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  for (;;) {
    const y = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!set.has(y)) return n;
    n++; d.setDate(d.getDate() - 1);
  }
}

// ---------- がったい しんか ----------
// カードを 1まい かんせい するごとに がったいけん 1まい。ずかんの ちがう 2ひきを えらんで がったい（記録 practiceFusions）
export const fusionId = (child, a, b) => `${child}__${a}__${b}`;
export const fusionRecord = (child, a, b) => ({ child, a, b });
/** fusions（{child,a,b}の配列）と ずかん → つかえる けん・つくった がったい */
export function fusionState(child, dexIds, fusions) {
  const mine = (fusions || []).filter((f) => f && f.child === child && Number.isInteger(f.a) && Number.isInteger(f.b) && f.a !== f.b);
  const seen = new Set(), list = [];
  for (const f of mine) { const k = f.a + 'x' + f.b; if (!seen.has(k)) { seen.add(k); list.push(f); } }
  const kinds = new Set(dexIds);
  const tickets = Math.max(0, dexIds.length - list.length);
  return { list, tickets, canFuse: tickets > 0 && kinds.size >= 2, made: seen };
}
/** えらんだ 2ひきで がったい できるか */
export function canFusePair(child, dexIds, fusions, a, b) {
  const st = fusionState(child, dexIds, fusions);
  return st.canFuse && a !== b && dexIds.includes(a) && dexIds.includes(b) && !st.made.has(a + 'x' + b);
}

// ---------- こうかん（きょうだいで ずかんの なかまを 1ぴきずつ とりかえる） ----------
// 記録 practiceTrades：{a, b（子ども）, am, bm（なかまの 番号）}。文書ID＝ミリ秒_a_b（じゅんばんに あてはめる）
export const tradeId = (ms, a, b) => `${String(ms).padStart(13, '0')}_${a}_${b}`;
export const tradeRecord = (a, b, am, bm) => ({ a, b, am, bm });
/** dex（子ども → なかまの 番号の ならび）に こうかんを あてはめる。もって いない ものの こうかんは むし */
export function applyTrades(dex, trades) {
  const out = {};
  for (const c of PRACTICE_CHILDREN) out[c] = [...(dex[c] || [])];
  const list = (trades || []).filter((t) => t && validChild(t.a) && validChild(t.b) && t.a !== t.b && Number.isInteger(t.am) && Number.isInteger(t.bm))
    .sort((x, y) => String(x._id || '').localeCompare(String(y._id || '')));
  for (const t of list) {
    const ia = out[t.a].indexOf(t.am), ib = out[t.b].indexOf(t.bm);
    if (ia < 0 || ib < 0) continue;
    out[t.a][ia] = t.bm; out[t.b][ib] = t.am;
  }
  return out;
}
