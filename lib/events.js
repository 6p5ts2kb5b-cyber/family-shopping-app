// きせつの イベント（れんしゅう スタンプ）。きかんちゅうに スタンプを あつめると、イベント げんていの なかまが くる
// 日付は まいとし おなじ（母の日など「第◯◯曜日」は その年で けいさん）。なかまも いしょうも この アプリ だけの オリジナル
const pad = (n) => String(n).padStart(2, '0');
const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const nth = (y, m, wd, n) => { const f = new Date(y, m - 1, 1).getDay(); return 1 + ((wd - f + 7) % 7) + (n - 1) * 7; };   // 第n wd曜日（0=日）
const fixed = (m1, d1, m2, d2) => (y) => [ymd(y, m1, d1), ymd(y, m2, d2)];
const before = (m, wd, n, days) => (y) => { const d = nth(y, m, wd, n); const s = new Date(y, m - 1, d - days); return [ymd(s.getFullYear(), s.getMonth() + 1, s.getDate()), ymd(y, m, d)]; };

// mon：イベントの なかま（体の形などは monsters.js と おなじ しくみ）
export const EVENTS = Object.freeze([
  { id: 'shogatsu', name: 'おしょうがつ', emoji: '🎍', range: fixed(1, 1, 1, 7), costume: 'kagami', bg: ['#FFF1E8', '#FFD9C2'], mon: { name: 'モチモッチ', color: '#FFFFFF', dark: '#B0907A', g: { body: 'round', top: 'none', side: 'arms', bottom: 'feet', pat: 'none', eyes: 'happy', mouth: 'smile' } } },
  { id: 'setsubun', name: 'せつぶん', emoji: '👹', range: fixed(2, 1, 2, 3), costume: 'oni', bg: ['#FFF4E0', '#FFE0B8'], mon: { name: 'マメオニン', color: '#FF9C8A', dark: '#B0463A', g: { body: 'squircle', top: 'none', side: 'arms', bottom: 'feet', pat: 'stripes', eyes: 'round', mouth: 'fang' } } },
  { id: 'valentine', name: 'バレンタイン', emoji: '🍫', range: fixed(2, 7, 2, 14), costume: 'heart', bg: ['#FFF0F4', '#FFD3E0'], mon: { name: 'ショコラブ', color: '#A8714E', dark: '#5E3A22', g: { body: 'drop', top: 'roundEars', side: 'arms', bottom: 'feet', pat: 'belly', eyes: 'sparkle', mouth: 'smile' } } },
  { id: 'hina', name: 'ひなまつり', emoji: '🎎', range: fixed(2, 26, 3, 3), costume: 'momo', bg: ['#FFF2F6', '#FFDCE8'], mon: { name: 'ヒナポン', color: '#FFC2D6', dark: '#B0527F', g: { body: 'pear', top: 'none', side: 'none', bottom: 'none', pat: 'belly', eyes: 'happy', mouth: 'cat' } } },
  { id: 'whiteday', name: 'ホワイトデー', emoji: '🍬', range: fixed(3, 8, 3, 14), costume: 'candy', bg: ['#F4F8FF', '#DCE8FF'], mon: { name: 'キャンディーナ', color: '#BFE0FF', dark: '#3C7BB5', g: { body: 'round', top: 'bunny', side: 'arms', bottom: 'feet', pat: 'spots', eyes: 'sparkle', mouth: 'smile' } } },
  { id: 'sakura', name: 'おはなみ', emoji: '🌸', range: fixed(3, 25, 4, 10), costume: 'sakura', bg: ['#FFF5F8', '#FFE0EA'], mon: { name: 'サクラッピ', color: '#FFD0DE', dark: '#B0527F', g: { body: 'drop', top: 'leaf', side: 'wings', bottom: 'none', pat: 'stars', eyes: 'happy', mouth: 'smile' } } },
  { id: 'aprilfool', name: 'エイプリルフール', emoji: '🎭', range: fixed(4, 1, 4, 1), costume: 'glasses', bg: ['#FFFBE6', '#FFF0B3'], mon: { name: 'ジョークン', color: '#FFE07A', dark: '#B08A12', g: { body: 'bean', top: 'pointEars', side: 'arms', bottom: 'curlTail', pat: 'spots', eyes: 'round', mouth: 'open' } } },
  { id: 'kodomo', name: 'こどもの日', emoji: '🎏', range: fixed(4, 29, 5, 5), costume: 'kabuto', bg: ['#EEF7FF', '#CFE6FF'], mon: { name: 'カブトン', color: '#7FA7F0', dark: '#2F4FA8', g: { body: 'fish', top: 'fin', side: 'fins', bottom: 'fishTail', pat: 'scales', eyes: 'round', mouth: 'smile' } } },
  { id: 'haha', name: 'ははの日', emoji: '💐', range: before(5, 0, 2, 6), costume: 'carnation', bg: ['#FFF1F1', '#FFD6D6'], mon: { name: 'カーネリー', color: '#FF9FAE', dark: '#B03B4A', g: { body: 'round', top: 'leaf', side: 'arms', bottom: 'feet', pat: 'belly', eyes: 'happy', mouth: 'smile' } } },
  { id: 'tsuyu', name: 'つゆ', emoji: '☔', range: fixed(6, 5, 6, 20), costume: 'umbrella', bg: ['#F2F0FF', '#DDD6FF'], mon: { name: 'アマガサン', color: '#B79AE8', dark: '#6A4BB0', g: { body: 'drop', top: 'none', side: 'none', bottom: 'feet', pat: 'spots', eyes: 'round', mouth: 'cat' } } },
  { id: 'chichi', name: 'ちちの日', emoji: '👔', range: before(6, 0, 3, 6), costume: 'tie', bg: ['#EEF6FF', '#D3E6FA'], mon: { name: 'ネクタン', color: '#8EC0E8', dark: '#2F5F9E', g: { body: 'squircle', top: 'roundEars', side: 'arms', bottom: 'feet', pat: 'none', eyes: 'round', mouth: 'smile' } } },
  { id: 'tanabata', name: 'たなばた', emoji: '🎋', range: fixed(7, 1, 7, 7), costume: 'star', bg: ['#EEF0FF', '#CFD6FF'], mon: { name: 'ホシタナ', color: '#C9B8FF', dark: '#5E48B0', g: { body: 'cloud', top: 'tuft', side: 'wings', bottom: 'cloudBase', pat: 'stars', eyes: 'sparkle', mouth: 'smile' } } },
  { id: 'natsuyasumi', name: 'なつやすみ', emoji: '🌻', range: fixed(7, 20, 8, 31), costume: 'sunhat', bg: ['#FFFBE0', '#FFEFA8'], mon: { name: 'ヒマワリン', color: '#FFD54A', dark: '#A9740C', g: { body: 'round', top: 'leaf', side: 'arms', bottom: 'feet', pat: 'belly', eyes: 'happy', mouth: 'open' } } },
  { id: 'matsuri', name: 'なつまつり', emoji: '🏮', range: fixed(8, 1, 8, 16), costume: 'hachimaki', bg: ['#FFF1E6', '#FFD6B8'], mon: { name: 'ハッピーナ', color: '#FF8E6E', dark: '#B0462A', g: { body: 'bean', top: 'pointEars', side: 'arms', bottom: 'feet', pat: 'stripes', eyes: 'sparkle', mouth: 'open' } } },
  { id: 'tsukimi', name: 'おつきみ', emoji: '🎑', range: fixed(9, 10, 9, 25), costume: 'moon', bg: ['#F2F1FA', '#DAD8F0'], mon: { name: 'ダンゴロン', color: '#FFF6D8', dark: '#9A8030', g: { body: 'round', top: 'bunny', side: 'none', bottom: 'feet', pat: 'none', eyes: 'happy', mouth: 'cat' } } },
  { id: 'keiro', name: 'けいろうの日', emoji: '🍵', range: before(9, 1, 3, 2), costume: 'tea', bg: ['#F1F8EE', '#D8ECCF'], mon: { name: 'オチャピー', color: '#A8D88A', dark: '#4E7F2E', g: { body: 'pear', top: 'leaf', side: 'arms', bottom: 'feet', pat: 'belly', eyes: 'happy', mouth: 'smile' } } },
  { id: 'sports', name: 'スポーツの日', emoji: '🏅', range: before(10, 1, 2, 3), costume: 'medal', bg: ['#FFF8E6', '#FFE6A8'], mon: { name: 'カケッコン', color: '#FFB27A', dark: '#B8601F', g: { body: 'drop', top: 'pointEars', side: 'arms', bottom: 'feet', pat: 'stripes', eyes: 'sparkle', mouth: 'open' } } },
  { id: 'halloween', name: 'ハロウィン', emoji: '🎃', range: fixed(10, 20, 10, 31), costume: 'witch', bg: ['#FFF0E0', '#FFD2A8'], mon: { name: 'カボチャン', color: '#FF9A3C', dark: '#A8520E', g: { body: 'bean', top: 'leaf', side: 'none', bottom: 'feet', pat: 'stripes', eyes: 'round', mouth: 'fang' } } },
  { id: 'shichigosan', name: 'しちごさん', emoji: '🍭', range: fixed(11, 10, 11, 15), costume: 'ame', bg: ['#FFF3F7', '#FFDDE8'], mon: { name: 'アメノッポ', color: '#FFB0C8', dark: '#B0527F', g: { body: 'pear', top: 'tuft', side: 'arms', bottom: 'feet', pat: 'stripes', eyes: 'happy', mouth: 'smile' } } },
  { id: 'toji', name: 'とうじ', emoji: '🍊', range: fixed(12, 20, 12, 22), costume: 'yuzu', bg: ['#FFF8E0', '#FFE9A8'], mon: { name: 'ユズポカ', color: '#FFD24A', dark: '#A98A0C', g: { body: 'round', top: 'leaf', side: 'none', bottom: 'none', pat: 'spots', eyes: 'happy', mouth: 'cat' } } },
  { id: 'christmas', name: 'クリスマス', emoji: '🎄', range: fixed(12, 18, 12, 25), costume: 'santa', bg: ['#F0F8F2', '#D2EBD8'], mon: { name: 'ホーリーン', color: '#FFFFFF', dark: '#3E7F4E', g: { body: 'round', top: 'pointEars', side: 'wings', bottom: 'feet', pat: 'stars', eyes: 'sparkle', mouth: 'smile' } } },
  { id: 'omisoka', name: 'おおみそか', emoji: '🔔', range: fixed(12, 31, 12, 31), costume: 'bell', bg: ['#F4F2EC', '#E2DCCB'], mon: { name: 'トシコシン', color: '#C9A27A', dark: '#7A5530', g: { body: 'squircle', top: 'roundEars', side: 'arms', bottom: 'feet', pat: 'belly', eyes: 'happy', mouth: 'smile' } } },
]);

const days = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
export const rangeOf = (ev, year) => ev.range(year);
/** その日の イベント（みじかい じゅん＝こまかい イベントが さき） */
export function eventsOn(date) {
  const y = +date.slice(0, 4);
  return EVENTS.filter((ev) => { const [s, e] = ev.range(y); return s <= date && date <= e; })
    .sort((a, b) => days(...a.range(y)) - days(...b.range(y)));
}
/** つぎに はじまる イベント と あと なん日 */
export function nextEvent(date) {
  const y = +date.slice(0, 4);
  let best = null;
  for (const yy of [y, y + 1]) for (const ev of EVENTS) { const [s] = ev.range(yy); if (s > date) { const d = days(date, s); if (!best || d < best.days) best = { ev, days: d, start: s }; } }
  return best;
}
/** いる スタンプの かず（みじかい イベントは すくなく） */
export const needFor = (ev, year) => Math.min(3, days(...ev.range(year)) + 1);
/** ある年の イベントで あつめた スタンプ */
export function eventProgress(ev, year, dates) {
  const [s, e] = ev.range(year), need = needFor(ev, year);
  const count = dates.filter((d) => s <= d && d <= e).length;
  return { count, need, earned: count >= need, start: s, end: e };
}
/** もらった イベントの なかま：[{ev, years:[2026,…]}] */
export function earnedEvents(dates) {
  const ys = [...new Set(dates.map((d) => +d.slice(0, 4)))];
  const out = [];
  for (const ev of EVENTS) { const years = ys.filter((y) => eventProgress(ev, y, dates).earned); if (years.length) out.push({ ev, years }); }
  return out;
}
/** イベントの なかま（え を かく ための かたち） */
export const eventMonster = (ev) => ({ id: 'e:' + ev.id, key: 'e' + ev.id, type: 'event', names: [ev.mon.name, ev.mon.name, ev.mon.name], color: ev.mon.color, dark: ev.mon.dark, accent: '#FFFFFF', note: `${ev.name}の げんてい`, g: { ...ev.mon.g, acc: 'costume' }, costume: ev.costume });
export const md = (s) => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`;
