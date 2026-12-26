// ヤマハの れんしゅう スタンプ（画面に依存しない計算だけ）
// 1日1人1つ（文書ID＝日付__子ども）。10こで カード1まい＝なかまが さいごまで しんかして ずかんに はいる
export const CARD = 10;
export const EVOLVE_AT = [0, 4, 8];   // この こすうで しんか（1→2→3だんかい）
export const PRACTICE_CHILDREN = ['child1', 'child2', 'child3'];

// オリジナルの なかま（音楽モチーフ）。names[だんかい]
export const MONSTERS = Object.freeze([
  { key: 'doremi', names: ['ドレミィ', 'ドレミール', 'ドレミアーナ'], color: '#F28AB2', dark: '#B8487A', note: 'おんぷの アンテナで うたう' },
  { key: 'kenban', names: ['ケンバン', 'ケンバリオ', 'グランケンバ'], color: '#6FA8E8', dark: '#2F5F9E', note: 'おなかの けんばんで ドレミ' },
  { key: 'pororisu', names: ['ポロリス', 'ポロリッチ', 'ポロリシアン'], color: '#F2A65A', dark: '#B0621C', note: 'ト音きごうの しっぽ' },
  { key: 'fuepiyo', names: ['フエピヨ', 'フエピータ', 'フエフォニカ'], color: '#B9D86A', dark: '#5F8A1E', note: 'くちばしが たてぶえ' },
  { key: 'taikon', names: ['タイコン', 'タイコドン', 'ドラムゴン'], color: '#EE7A6A', dark: '#A33A2E', note: 'こうらが たいこ' },
  { key: 'hamokura', names: ['ハモクラ', 'ハモクラル', 'ハーモクラリス'], color: '#B79AE8', dark: '#6A4BB0', note: 'ごせんふの あしで ハモる' },
]);
const START = { child1: 0, child2: 2, child3: 4 };   // 子どもごとに さいしょの なかまを かえる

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
export const monsterAt = (child, k) => MONSTERS[((START[child] || 0) + k) % MONSTERS.length];
export const stageOf = (p) => (p >= EVOLVE_AT[2] ? 2 : p >= EVOLVE_AT[1] ? 1 : 0);

/** こすう n → いまの なかま・だんかい・カードの すすみ・ずかん */
export function progress(child, n) {
  const k = Math.floor(n / CARD), p = n % CARD, stage = stageOf(p);
  const mon = monsterAt(child, k);
  const dex = [];
  for (let i = 0; i < k; i++) dex.push(monsterAt(child, i));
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
