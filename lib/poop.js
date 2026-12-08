// うんちチェック（通院の記録）。親のアプリ・子ども用タブレット共通。画面に依存しない関数だけ。
// Firestore：poopLogs/{YYYY-MM-DD__childN} = { date, child, result, by, at }（1日1人1つ。あとから直せる）

export const POOP_KIDS = Object.freeze(['child1', 'child2', 'child3']);
export const POOP_RESULTS = Object.freeze(['hard', 'normal', 'soft', 'none']);
/** 親の画面の言い方・子どもの画面の言い方・色 */
export const POOP = Object.freeze({
  hard:   { label: '硬い',     kids: 'かたい',     short: '硬', color: '#7A4A1E', soft: '#F1E4D6' },
  normal: { label: '普通',     kids: 'ふつう',     short: '普', color: '#2F7A3E', soft: '#E1F1E4' },
  soft:   { label: '柔らかい', kids: 'やわらかい', short: '柔', color: '#B5651D', soft: '#FCEBD6' },
  none:   { label: '出なかった', kids: 'でなかった', short: '×', color: '#5E6670', soft: '#ECEEF1' },
});
const pad = (n) => String(n).padStart(2, '0');
const parse = (ymd) => { const [y, m, d] = String(ymd).split('-').map(Number); return new Date(y, m - 1, d); };
export const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isYmd = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && ymdOf(parse(s)) === s;
export const addDays = (ymd, n) => { const d = parse(ymd); d.setDate(d.getDate() + n); return ymdOf(d); };
const DOW = ['日', '月', '火', '水', '木', '金', '土'];
export const fmtDay = (ymd) => { const d = parse(ymd); return `${d.getMonth() + 1}/${d.getDate()}（${DOW[d.getDay()]}）`; };
export const dowOf = (ymd) => parse(ymd).getDay();

export const poopId = (date, child) => `${date}__${child}`;
export const isPoopResult = (r) => POOP_RESULTS.includes(r);
/** 記録 → { 'YYYY-MM-DD__childN': result } */
export function poopMap(docs) {
  const m = {};
  for (const d of docs || []) if (isYmd(d?.date) && POOP_KIDS.includes(d?.child) && isPoopResult(d?.result)) m[poopId(d.date, d.child)] = d.result;
  return m;
}
/** 保存する形（おかしければ null）。at は呼ぶ側でサーバーの時刻を入れる */
export function poopDoc(date, child, result, by = '') {
  if (!isYmd(date) || !POOP_KIDS.includes(child) || !isPoopResult(result)) return null;
  return { date, child, result, by: String(by || '').slice(0, 40) };
}
/** 新しい日が上：[{date, cells:{childN: result|''}}]（days 日ぶん、end の日から前へ） */
export function poopRows(map, end, days = 28) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(end, -i), cells = {};
    for (const c of POOP_KIDS) cells[c] = map[poopId(date, c)] || '';
    out.push({ date, cells });
  }
  return out;
}
/** 子どもごとの数：{childN: {hard, normal, soft, none, blank}} */
export function poopCounts(rows) {
  const out = {};
  for (const c of POOP_KIDS) {
    out[c] = { hard: 0, normal: 0, soft: 0, none: 0, blank: 0 };
    for (const r of rows) out[c][r.cells[c] || 'blank']++;
  }
  return out;
}
/** 何日つづけて出ていないか（today から前へ。記録なしの日で止める） */
export function noneStreak(map, child, today) {
  let n = 0;
  for (let i = 0; i < 60; i++) { const r = map[poopId(addDays(today, -i), child)]; if (r === 'none') n++; else if (i === 0 && !r) continue; else break; }
  return n;
}
/** お医者さんに見せる文章（古い日が上） */
export function poopText(rows, names = {}, kids = POOP_KIDS) {
  const nm = (c) => names[c] || { child1: '子ども1', child2: '子ども2', child3: '子ども3' }[c];
  const L = [`【うんちの記録】${fmtDay(rows[rows.length - 1].date)}〜${fmtDay(rows[0].date)}`];
  for (const r of [...rows].reverse()) L.push(`${fmtDay(r.date)}　` + kids.map((c) => `${nm(c)}：${r.cells[c] ? POOP[r.cells[c]].label : '―'}`).join('　'));
  const cnt = poopCounts(rows);
  L.push('', '■ 合計');
  for (const c of kids) { const x = cnt[c]; L.push(`${nm(c)}：硬い ${x.hard}・普通 ${x.normal}・柔らかい ${x.soft}・出なかった ${x.none}・記録なし ${x.blank}`); }
  return L.join('\n');
}
