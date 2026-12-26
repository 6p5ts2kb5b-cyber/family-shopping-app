// データの書き出し（MUSE など別のアプリへ移す・バックアップ用）。画面に依存しない関数だけ。
// 形：{ meta: {app, exportedAt, counts}, data: { 箱の名前: { ID: {項目…} } } }
// 入れないもの：家族の名簿（メールアドレス）・タブレット登録（古い方式）・しおりの写真
export const EXPORT_COLLECTIONS = Object.freeze([
  'shoppingItems', 'shoppingFavorites', 'familySchedules', 'dinnerMenus', 'dinnerDishes',
  'kidNotices', 'kidTemplates', 'kidSettings', 'familySettings',
  'outings', 'outingChecks', 'poopLogs', 'practiceStamps', 'practiceFusions', 'practiceTrades', 'cleaningLogs', 'practiceCloset', 'practiceLooks', 'rpgSaves',
]);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Firestore の時刻（Timestamp や {seconds,nanoseconds}）をミリ秒の数字に。中の配列・オブジェクトもたどる */
export function plain(v) {
  if (v == null || typeof v !== 'object') return v;
  if (typeof v.toMillis === 'function') return v.toMillis();
  if (typeof v.seconds === 'number' && typeof v.nanoseconds === 'number' && Object.keys(v).length === 2) return v.seconds * 1000 + Math.floor(v.nanoseconds / 1e6);
  if (Array.isArray(v)) return v.map(plain);
  const o = {};
  for (const [k, x] of Object.entries(v)) o[k] = plain(x);
  return o;
}

/** cols = { 箱の名前: [{id, data}] } → 書き出す JSON のもと */
export function buildExport(cols, now = new Date()) {
  const data = {}, counts = {};
  for (const c of EXPORT_COLLECTIONS) {
    const list = (cols[c] || []).slice().sort((a, b) => String(a.id).localeCompare(String(b.id)));
    data[c] = {};
    for (const d of list) data[c][d.id] = plain(d.data);
    counts[c] = list.length;
  }
  return { meta: { app: 'わが家のメモ', format: 1, exportedAt: now.toISOString(), counts, note: '箱の名前と項目の名前は、指示書「データの形」と同じです。' }, data };
}

const WHO = { family: '家族全員', husband: '夫', wife: '妻', me: '自分', child1: '子ども1', child2: '子ども2', child3: '子ども3' };
const REPEAT = { daily: '毎日', weekdays: '平日', weekends: '週末', saturdays: '土曜', sundays: '日曜', once: '1回だけ' };
const POOP = { hard: '硬い', normal: '普通', soft: '柔らかい', none: '出なかった' };
const SLOT = { am: '朝', am2: '朝2回目', pm: '夕', pm2: '夕2回目' };

/** 人が読める文章（MUSE のチャットに貼れる） */
export function exportText(exp, now = new Date()) {
  const d = exp.data, kids = d.familySettings?.children || {}, par = d.familySettings?.parents || {};
  const nm = (k) => kids[k] || par[k] || WHO[k] || k;
  const today = ymd(now), L = [];
  const head = (t) => { L.push('', `■ ${t}`); };
  L.push(`【わが家のメモ データ】${ymd(now)} 書き出し`, '件数：' + EXPORT_COLLECTIONS.map((c) => `${c} ${exp.meta.counts[c]}`).join('、'));
  head('呼び名');
  L.push(`夫：${par.husband || '（未設定）'}　妻：${par.wife || '（未設定）'}　子ども1：${kids.child1 || '（未設定）'}　子ども2：${kids.child2 || '（未設定）'}　子ども3：${kids.child3 || '（未設定）'}`);
  const items = Object.values(d.shoppingItems);
  head(`買うもの（${items.filter((x) => !x.done).length}）`);
  for (const x of items.filter((x) => !x.done).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))) L.push(`・${x.name}${(x.quantity || 1) > 1 ? ' ×' + x.quantity : ''}${x.kid ? '（子どもが入れた・確認待ち）' : ''}`);
  head(`購入済み（${items.filter((x) => x.done).length}）`);
  for (const x of items.filter((x) => x.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0))) L.push(`・${x.name}${(x.quantity || 1) > 1 ? ' ×' + x.quantity : ''}`);
  head('よく買うもの');
  L.push(Object.values(d.shoppingFavorites).map((x) => x.name).sort((a, b) => a.localeCompare(b, 'ja')).join('、') || '（なし）');
  head('夕飯のメニュー一覧');
  L.push(Object.values(d.dinnerDishes).sort((a, b) => (a.order || 0) - (b.order || 0)).map((x) => x.name).join('、') || '（なし）');
  head('夕飯の献立');
  for (const x of Object.values(d.dinnerMenus).sort((a, b) => a.date.localeCompare(b.date))) L.push(`${x.date}　${x.dish}`);
  head('予定（今日から先）');
  for (const x of Object.values(d.familySchedules).filter((x) => x.date >= today).sort((a, b) => (a.date + (a.departure || '')).localeCompare(b.date + (b.departure || '')))) L.push(`${x.date}　${x.departure ? x.departure + ' ' : ''}${x.name}（${nm(x.who)}）${x.returnTime ? ' 帰り ' + x.returnTime : ''}`);
  head('子どもへの伝言');
  for (const x of Object.values(d.kidNotices)) L.push(`・${x.text}　→ ${(x.targets || []).map(nm).join('・')}／${x.period === 'morning' ? 'あさ' : 'ゆうがた'}／${REPEAT[x.repeat] || x.repeat}${x.repeat === 'once' ? ' ' + x.onDate : ''}${x.active === false ? '（止めている）' : ''}`);
  head('伝言の定型文');
  L.push(Object.values(d.kidTemplates).sort((a, b) => (a.order || 0) - (b.order || 0)).map((x) => x.text).join('、') || '（なし）');
  head('おでかけのしおり');
  for (const x of Object.values(d.outings).sort((a, b) => a.date.localeCompare(b.date))) L.push(`・${x.date}${x.endDate ? '〜' + x.endDate : ''}　${x.title}${x.place ? '（' + x.place + '）' : ''}　流れ ${(x.steps || []).length}件・持ち物 ${(x.items || []).length}件`);
  head('うんちの記録（日ごと）');
  const byDay = {};
  for (const x of Object.values(d.poopLogs)) { const s = x.slot || 'pm'; ((byDay[x.date] ||= {})[x.child] ||= {})[s] = x.result; }
  for (const day of Object.keys(byDay).sort()) L.push(`${day}　` + ['child1', 'child2', 'child3'].filter((c) => byDay[day][c]).map((c) => `${nm(c)}：` + ['am', 'am2', 'pm', 'pm2'].filter((s) => byDay[day][c][s]).map((s) => `${SLOT[s]}${POOP[byDay[day][c][s]] || byDay[day][c][s]}`).join('・')).join('　'));
  head('れんしゅう スタンプ（ヤマハ）');
  for (const c of ['child1', 'child2', 'child3']) { const ds = Object.values(d.practiceStamps || {}).filter((x) => x.child === c).map((x) => x.date).sort(); if (ds.length) L.push(`${nm(c)}：${ds.length}こ（${ds.join('、')}）`); }
  return L.join('\n');
}
export const exportFileBase = (now = new Date()) => `わが家のメモ_データ_${ymd(now)}`;
