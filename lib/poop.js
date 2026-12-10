// うんちチェック（通院の記録）。親のアプリ・子ども用タブレット共通。画面に依存しない関数だけ。
// Firestore：poopLogs/{YYYY-MM-DD__childN__am|pm|am2|pm2} = { date, child, slot, result, by, at }
//   1日1人 朝・夕の2つ。朝か夕に2回出たときは am2 / pm2 に2回目（硬い・普通・柔らかいのどれか）。あとから直せる
// 前の形（YYYY-MM-DD__childN・slot なし）は「夕」として読む

export const POOP_KIDS = Object.freeze(['child1', 'child2', 'child3']);
export const POOP_RESULTS = Object.freeze(['hard', 'normal', 'soft', 'none']);
export const POOP_SLOTS = Object.freeze(['am', 'pm']);            // 1回目（朝・夕）
export const SECOND = Object.freeze({ am: 'am2', pm: 'pm2' });     // 2回目
export const ALL_SLOTS = Object.freeze(['am', 'am2', 'pm', 'pm2']);
export const OUT_RESULTS = Object.freeze(['hard', 'normal', 'soft']);   // 2回目に選べるもの
/** 親の画面の言い方・子どもの画面の言い方・色 */
export const POOP = Object.freeze({
  // cell＝一覧のマス（せまい）／ kidsWrap＝子ども用の小さいボタンで 2ぎょうに わけるところ（\u200b）
  hard:   { label: '硬い',     kids: 'かたい',     short: '硬', cell: '硬い',     kidsWrap: 'かたい',          color: '#7A4A1E', soft: '#F1E4D6' },
  normal: { label: '普通',     kids: 'ふつう',     short: '普', cell: '普通',     kidsWrap: 'ふつう',          color: '#2F7A3E', soft: '#E1F1E4' },
  soft:   { label: '柔らかい', kids: 'やわらかい', short: '柔', cell: '柔らかい', kidsWrap: 'やわら\u200bかい', color: '#B5651D', soft: '#FCEBD6' },
  none:   { label: '出なかった', kids: 'でなかった', short: '×', cell: '出ず',   kidsWrap: 'でな\u200bかった', color: '#5E6670', soft: '#ECEEF1' },
});
export const SLOT = Object.freeze({ am: { label: '朝', kids: 'あさ' }, pm: { label: '夕', kids: 'ゆうがた' } });
const pad = (n) => String(n).padStart(2, '0');
const parse = (ymd) => { const [y, m, d] = String(ymd).split('-').map(Number); return new Date(y, m - 1, d); };
export const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isYmd = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && ymdOf(parse(s)) === s;
export const addDays = (ymd, n) => { const d = parse(ymd); d.setDate(d.getDate() + n); return ymdOf(d); };
const DOW = ['日', '月', '火', '水', '木', '金', '土'];
export const fmtDay = (ymd) => { const d = parse(ymd); return `${d.getMonth() + 1}/${d.getDate()}（${DOW[d.getDay()]}）`; };
export const dowOf = (ymd) => parse(ymd).getDay();

export const isSlot = (s) => ALL_SLOTS.includes(s);
export const isSecond = (s) => s === 'am2' || s === 'pm2';
export const poopId = (date, child, slot = 'pm') => `${date}__${child}__${slot}`;
export const isPoopResult = (r) => POOP_RESULTS.includes(r);
/** 時間帯（'morning'|'evening'）→ 'am'|'pm' */
export const slotOf = (period) => (period === 'morning' ? 'am' : 'pm');
/** 記録 → { 'YYYY-MM-DD__childN__am': result }（slot の無い前の形は pm） */
export function poopMap(docs) {
  const m = {};
  const legacy = [];
  for (const d of docs || []) {
    if (!isYmd(d?.date) || !POOP_KIDS.includes(d?.child) || !isPoopResult(d?.result)) continue;
    if (isSlot(d.slot)) { if (!(isSecond(d.slot) && d.result === 'none')) m[poopId(d.date, d.child, d.slot)] = d.result; } else legacy.push(d);
  }
  for (const d of legacy) { const k = poopId(d.date, d.child, 'pm'); if (!(k in m)) m[k] = d.result; }
  return m;
}
/** 保存する形（おかしければ null）。at は呼ぶ側でサーバーの時刻を入れる */
export function poopDoc(date, child, slot, result, by = '') {
  if (!isYmd(date) || !POOP_KIDS.includes(child) || !isSlot(slot) || !isPoopResult(result) || (isSecond(slot) && result === 'none')) return null;
  return { date, child, slot, result, by: String(by || '').slice(0, 40) };
}
/** 1日のまとめ：'out'＝出た（朝か夕のどちらか）／ 'none'＝記録はあるが出ていない ／ ''＝記録なし */
export function dayResult(cell) {
  const v = [cell?.am, cell?.pm].filter(Boolean);
  if (v.some((r) => r !== 'none')) return 'out';
  return v.length ? 'none' : '';
}
/** 新しい日が上：[{date, cells:{childN: {am, am2, pm, pm2}}}]（days 日ぶん、end の日から前へ） */
export function poopRows(map, end, days = 28) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(end, -i), cells = {};
    for (const c of POOP_KIDS) { cells[c] = {}; for (const s of ALL_SLOTS) cells[c][s] = map[poopId(date, c, s)] || ''; }
    out.push({ date, cells });
  }
  return out;
}
/** 子どもごとの回数（朝・夕それぞれ1回、2回目も数える。記録なしは朝・夕の1回目だけ）：{childN: {hard, normal, soft, none, blank}} */
export function poopCounts(rows) {
  const out = {};
  for (const c of POOP_KIDS) {
    out[c] = { hard: 0, normal: 0, soft: 0, none: 0, blank: 0 };
    for (const r of rows) { for (const s of POOP_SLOTS) out[c][r.cells[c][s] || 'blank']++; for (const s of Object.values(SECOND)) if (r.cells[c][s]) out[c][r.cells[c][s]]++; }
  }
  return out;
}
/** 何日つづけて出ていないか（today から前へ。記録なしの日で止める。今日がまだ記録なしなら昨日から） */
export function noneStreak(map, child, today) {
  let n = 0;
  for (let i = 0; i < 60; i++) {
    const date = addDays(today, -i);
    const r = dayResult({ am: map[poopId(date, child, 'am')], pm: map[poopId(date, child, 'pm')] });
    if (r === 'none') n++; else if (i === 0 && !r) continue; else break;
  }
  return n;
}
/** 月：'YYYY-MM' */
export const ymOf = (ymd) => String(ymd).slice(0, 7);
export const fmtMonth = (ym) => { const [y, m] = ym.split('-').map(Number); return `${y}年${m}月`; };
export function monthDays(ym) { const [y, m] = ym.split('-').map(Number); const n = new Date(y, m, 0).getDate(); return Array.from({ length: n }, (_, i) => `${ym}-${pad(i + 1)}`); }
/** 今月から前へ n か月：['2026-12', '2026-11', …] */
export function recentMonths(today, n = 4) { const [y, m] = today.split('-').map(Number); return Array.from({ length: n }, (_, i) => { const d = new Date(y, m - 1 - i, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; }); }
/** その月の行（新しい日が上。poopRows と同じ形） */
export function poopMonthRows(map, ym) { const days = monthDays(ym); return poopRows(map, days[days.length - 1], days.length); }
/** 子どもごとの まとめ：出た日・出なかった日・記録した日（未来の日は数えない） */
export function poopDayStats(rows, child, today = '9999-12-31') {
  const st = { out: 0, none: 0, recorded: 0, days: 0 };
  for (const r of rows) { if (r.date > today) continue; st.days++; const d = dayResult(r.cells[child]); if (d) st.recorded++; if (d === 'out') st.out++; if (d === 'none') st.none++; }
  return st;
}
/** 朝・夕の1マスの言い方：「普通」／2回なら「普通＋硬い」／記録なしは '' */
export const slotText = (cell, s, key = 'label') => (cell[s] ? POOP[cell[s]][key] + (cell[SECOND[s]] ? '＋' + POOP[cell[SECOND[s]]][key] : '') : '');
const cellText = (cell) => POOP_SLOTS.map((s) => `${SLOT[s].label}${slotText(cell, s) || '―'}`).join('・');
/** お医者さんに見せる文章（古い日が上） */
export function poopText(rows, names = {}, kids = POOP_KIDS) {
  const nm = (c) => names[c] || { child1: '子ども1', child2: '子ども2', child3: '子ども3' }[c];
  const L = [`【うんちの記録】${fmtDay(rows[rows.length - 1].date)}〜${fmtDay(rows[0].date)}（朝・夕）`];
  for (const r of [...rows].reverse()) L.push(`${fmtDay(r.date)}　` + kids.map((c) => `${nm(c)}：${cellText(r.cells[c])}`).join('　'));
  const cnt = poopCounts(rows);
  L.push('', '■ 合計（回数）');
  for (const c of kids) { const x = cnt[c]; L.push(`${nm(c)}：硬い ${x.hard}・普通 ${x.normal}・柔らかい ${x.soft}・出なかった ${x.none}・記録なし ${x.blank}`); }
  return L.join('\n');
}
