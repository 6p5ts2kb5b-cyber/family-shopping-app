// おそうじ ポイント：おそうじ すると ポイント → なかまの ようふくを かう。ポイントが たまると「おそうじの なかま」が くる
// 記録 cleaningLogs：文書ID＝日付__子ども__しごと（1日1かい）
import { itemById } from './closet.js';
export const TASKS = Object.freeze([
  { id: 'toys', name: 'おもちゃ かたづけ', emoji: '🧸', pt: 2 },
  { id: 'shoes', name: 'くつを ならべる', emoji: '👟', pt: 1 },
  { id: 'table', name: 'テーブル ふき', emoji: '🧽', pt: 2 },
  { id: 'floor', name: 'ゆかの そうじ', emoji: '🧹', pt: 3 },
  { id: 'laundry', name: 'せんたくもの たたむ', emoji: '👕', pt: 3 },
  { id: 'bath', name: 'おふろ そうじ', emoji: '🛁', pt: 3 },
  { id: 'trash', name: 'ゴミ すて', emoji: '🗑️', pt: 2 },
  { id: 'books', name: 'ほんだな せいとん', emoji: '📚', pt: 2 },
  { id: 'window', name: 'まど ふき', emoji: '🪟', pt: 3 },
  { id: 'dishes', name: 'しょっき はこび', emoji: '🍽️', pt: 1 },
  { id: 'desk', name: 'つくえの うえ', emoji: '✏️', pt: 2 },
  { id: 'plants', name: 'おはなに みず', emoji: '🪴', pt: 1 },
]);
const TASK = new Map(TASKS.map((t) => [t.id, t]));
export const logId = (date, child, task) => `${date}__${child}__${task}`;
export const logRecord = (date, child, task) => ({ date, child, task });
/** 子どもの きろく → きょう やったもの・ためた ポイント（ぜんぶ）・つかった ポイント・のこり */
export function pointsOf(child, logs, owned, today) {
  const mine = (logs || []).filter((l) => l && l.child === child && TASK.has(l.task) && /^\d{4}-\d{2}-\d{2}$/.test(l.date));
  const seen = new Set(), uniq = [];
  for (const l of mine) { const k = l.date + l.task; if (!seen.has(k)) { seen.add(k); uniq.push(l); } }
  const earned = uniq.reduce((a, l) => a + TASK.get(l.task).pt, 0);
  const spent = (owned || []).reduce((a, id) => a + (itemById(id)?.cost || 0), 0);
  return { earned, spent, left: Math.max(0, earned - spent), todayDone: new Set(uniq.filter((l) => l.date === today).map((l) => l.task)) };
}
// おそうじの なかま（ためた ポイントで くる。オリジナル）
export const SOUJI_MONS = Object.freeze([
  { id: 's:0', at: 5, name: 'ホウキッチ', color: '#F2D48A', dark: '#A9740C', prop: 'broom', g: { body: 'drop', top: 'tuft', side: 'arms', bottom: 'feet', pat: 'stripes', eyes: 'happy', mouth: 'smile' }, note: 'しっぽの ほうきで さっさっ' },
  { id: 's:1', at: 15, name: 'アワブクン', color: '#BFE8FF', dark: '#3C7BB5', prop: 'bubbles', g: { body: 'round', top: 'bubbleAnt', side: 'none', bottom: 'feet', pat: 'spots', eyes: 'sparkle', mouth: 'open' }, note: 'あわで ピカピカに する' },
  { id: 's:2', at: 30, name: 'ゾウキンヌ', color: '#F7F1E3', dark: '#946A45', prop: 'cloth', g: { body: 'squircle', top: 'roundEars', side: 'arms', bottom: 'feet', pat: 'check', eyes: 'round', mouth: 'cat' }, note: 'ぎゅっと しぼって ふきふき' },
  { id: 's:3', at: 50, name: 'チリトリン', color: '#A8DCC8', dark: '#2C7D50', prop: 'dustpan', g: { body: 'bean', top: 'pointEars', side: 'arms', bottom: 'feet', pat: 'belly', eyes: 'round', mouth: 'smile' }, note: 'ゴミを のがさない' },
  { id: 's:4', at: 80, name: 'モップル', color: '#C4B4E8', dark: '#5E48B0', prop: 'mop', g: { body: 'cloud', top: 'tuft', side: 'none', bottom: 'cloudBase', pat: 'none', eyes: 'happy', mouth: 'smile' }, note: 'ふわふわの けで ゆかを みがく' },
  { id: 's:5', at: 120, name: 'スポンジー', color: '#FFE07A', dark: '#B08A12', prop: 'sponge', g: { body: 'squircle', top: 'none', side: 'arms', bottom: 'feet', pat: 'spots', eyes: 'sparkle', mouth: 'open' }, note: 'おさらを きゅっきゅっ' },
  { id: 's:6', at: 170, name: 'バケツン', color: '#7FA7F0', dark: '#2F4FA8', prop: 'bucket', g: { body: 'round', top: 'roundEars', side: 'arms', bottom: 'feet', pat: 'stripes', eyes: 'round', mouth: 'smile' }, note: 'おみずを はこぶ ちからもち' },
  { id: 's:7', at: 230, name: 'タタミーナ', color: '#FFC2D6', dark: '#B0527F', prop: 'towel', g: { body: 'pear', top: 'bunny', side: 'arms', bottom: 'feet', pat: 'belly', eyes: 'happy', mouth: 'cat' }, note: 'せんたくものを きれいに たたむ' },
  { id: 's:8', at: 300, name: 'ツヤツヤン', color: '#FFFFFF', dark: '#7A8CA8', prop: 'sparkle', g: { body: 'drop', top: 'horn', side: 'wings', bottom: 'none', pat: 'stars', eyes: 'sparkle', mouth: 'smile' }, note: 'みがいた ところが ひかる' },
  { id: 's:9', at: 400, name: 'オソウジキング', color: '#D9A93A', dark: '#7A5530', prop: 'broom', g: { body: 'bean', top: 'pointEars', side: 'arms', bottom: 'feet', pat: 'belly', eyes: 'sparkle', mouth: 'open' }, note: 'おそうじ マスターの あかし' },
]);
export const soujiMonster = (s) => ({ id: s.id, key: 'k' + s.id.slice(2), type: 'souji', names: [s.name, s.name, s.name], color: s.color, dark: s.dark, accent: '#FFFFFF', note: s.note, g: { ...s.g, acc: 'costume' }, costume: 'prop-' + s.prop });
export const soujiEarned = (earned) => SOUJI_MONS.filter((s) => earned >= s.at);
export const soujiNext = (earned) => SOUJI_MONS.find((s) => earned < s.at) || null;
