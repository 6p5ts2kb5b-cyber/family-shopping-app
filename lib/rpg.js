// ぼうけん（RPG）：しゅくだいを したら 1マス すすめる → しまで バトル（5もん・じかん せいげん なし・ヒントつき）→ かつと しんかの かけら
// しま 100（10へん × 10）・てき 10000しゅるい・さいごに まおう。ぜんぶ この アプリ だけの オリジナル
export const CHAPTERS = Object.freeze([
  { name: 'はじまりの そうげん編', land: '#9FD38A', sea: '#7CC7E8', emoji: '🌱' },
  { name: 'ささやきの もり編', land: '#5FA86A', sea: '#6FB8D8', emoji: '🌲' },
  { name: 'きらきら すなはま編', land: '#F2D99A', sea: '#5DC0E0', emoji: '🐚' },
  { name: 'おかしの しま編', land: '#F7C2D6', sea: '#9AD8F0', emoji: '🍭' },
  { name: 'こおりの しま編', land: '#E4F2FA', sea: '#6FA0D8', emoji: '❄️' },
  { name: 'ほのおの やま編', land: '#E8A07A', sea: '#5E8FC8', emoji: '🌋' },
  { name: 'そらとぶ くも編', land: '#FFFFFF', sea: '#A8D0F0', emoji: '☁️' },
  { name: 'ほしふる よる編', land: '#9A8AD8', sea: '#3C4A8A', emoji: '🌟' },
  { name: 'すいしょうの どうくつ編', land: '#B8E8E0', sea: '#4A7AA8', emoji: '💎' },
  { name: 'やみの おしろ編', land: '#7A6A8A', sea: '#2E2A48', emoji: '🏰' },
]);
export const ISLANDS = 100;
const ISL_A = ['ぽかぽか', 'ころころ', 'わくわく', 'ふしぎ', 'ひみつ', 'まんまる', 'にじいろ', 'ぴかぴか', 'しずか', 'げんき'];
const ISL_B = ['の しま', 'みさき', 'の おか', 'の むら', 'の いりえ', 'の とう', 'の みずうみ', 'の たに', 'の はら', 'の とりで'];
export const islandName = (i) => i === 99 ? 'まおうの しま' : i % 10 === 9 ? 'ボスの しま' : `${ISL_A[(i * 7) % 10]}${ISL_B[(i * 3 + Math.floor(i / 10)) % 10]}`;
export const islandKind = (i) => i === 99 ? 'maou' : i % 10 === 9 ? 'boss' : 'normal';
export const chapterOf = (i) => CHAPTERS[Math.floor(Math.min(i, 99) / 10)];

// ---------- てき 10000しゅるい ----------
export const ENEMY_TOTAL = 10000;
const ELEM = [['ほのお', '#F2785A', '#A3341E'], ['みず', '#5DA8E8', '#1F5A9A'], ['かみなり', '#F2C94A', '#8A6A0A'], ['かぜ', '#9FD8B8', '#2C7D5A'], ['つち', '#C9A27A', '#6E4A2A'], ['こおり', '#A8E0F0', '#2A7A99'], ['やみ', '#8A7AB8', '#3A2A6A'], ['ひかり', '#FFF0A8', '#9A8A2A'], ['くさ', '#A8D880', '#4A7A2A'], ['どく', '#C88AD8', '#6A2A7A']];
const EA = ['ゴロ', 'ブル', 'ガジ', 'モク', 'ズン', 'ギザ', 'ポコ', 'ドロ', 'バサ', 'ニョロ', 'ゴツ', 'チク', 'ムニ', 'ボコ', 'ザラ', 'ペタ', 'グル', 'トゲ', 'フガ', 'ベロ'];
const EB = ['ンガ', 'ドン', 'ゴラ', 'ジャ', 'ボー', 'ザウ', 'ムン', 'ガル', 'ノス', 'ブー', 'ギル', 'ダマ', 'モス', 'ゾー', 'ペン', 'リン', 'バル', 'ドラ', 'ガメ', 'ポン', 'キン', 'ゴン', 'ネロ', 'ズラ', 'チョ'];
const BODIES = ['round', 'drop', 'bean', 'pear', 'squircle', 'dome', 'fish', 'cloud'];
const TOPS = ['horn', 'pointEars', 'roundEars', 'fin', 'tuft', 'leaf', 'none', 'bunny'];
const SIDES = ['arms', 'wings', 'fins', 'none'];
const BOTS = ['feet', 'curlTail', 'tentacles', 'fishTail', 'none'];
const PATS = ['spots', 'stripes', 'belly', 'scales', 'none', 'stars'];
const RANK = ['', 'ミニ', '', 'でか', '', 'キング'];
/** てき n（0〜9999）。おなじ n なら いつも おなじ */
export function enemy(n) {
  n = ((n % ENEMY_TOTAL) + ENEMY_TOTAL) % ENEMY_TOTAL;
  let x = n * 2654435761 >>> 0;
  const nx = (m) => { x = (x * 1103515245 + 12345) >>> 0; return (x >>> 8) % m; };
  const el = ELEM[n % ELEM.length], a = EA[Math.floor(n / 10) % EA.length], b = EB[Math.floor(n / 200) % EB.length], rank = RANK[Math.floor(n / 5000) * 3 + nx(3)] || '';
  const g = { body: BODIES[nx(BODIES.length)], top: TOPS[nx(TOPS.length)], side: SIDES[nx(SIDES.length)], bottom: BOTS[nx(BOTS.length)], pat: PATS[nx(PATS.length)], eyes: 'round', mouth: ['fang', 'open', 'smile', 'cat'][nx(4)], acc: nx(5) === 0 ? 'crown' : 'star' };
  return { id: 'x' + n, n, key: 'x' + n, type: 'enemy', elem: el[0], names: Array(3).fill(`${rank}${a}${b}`), color: el[1], dark: el[2], accent: '#FFFFFF', note: `${el[0]}タイプの てき`, g };
}
// ボスと まおう（オリジナル）
export const BOSSES = Object.freeze(CHAPTERS.map((c, i) => ({ ...enemy(9000 + i * 37), id: 'boss' + i, names: Array(3).fill(['ドンゴラス', 'モリノヌシ', 'サバクジャ', 'アメダマオ', 'ヒョウガロン', 'ボルカドン', 'クモノオウ', 'ヨゾラガミ', 'クリスタロス', 'カゲノキシ'][i]), boss: true })));
export const MAOU = Object.freeze({ id: 'maou', key: 'maou', type: 'enemy', boss: true, maou: true, names: Array(3).fill('やみの まおう ノクターン'), color: '#4A3A6A', dark: '#1E1430', accent: '#C8A8FF', note: 'しまを くらく した まおう', g: { body: 'squircle', top: 'horn', side: 'wings', bottom: 'feet', pat: 'stars', eyes: 'round', mouth: 'fang', acc: 'crown' } });
/** しま i（ラウンド round）の てき */
export const enemyAt = (i, round = 0) => islandKind(i) === 'maou' ? MAOU : islandKind(i) === 'boss' ? BOSSES[Math.floor(i / 10)] : enemy((round * 97 + i) * 101 + round);
export const hpOf = (i) => ({ normal: 4, boss: 5, maou: 6 }[islandKind(i)]);

// ---------- バトル（5もん。こたえると てきに ダメージ、まちがえると なかまの ハートが へる） ----------
// まほう（1バトル 1かいずつ）：いやしの うた（ハート＋1）・ちから アップ（つぎ 2ばい）・まもりの ベール（つぎ まちがえても へらない）
export const SPELLS = Object.freeze([
  { id: 'heal', name: 'いやしの うた', emoji: '💚', desc: 'ハートが 1つ ふえる' },
  { id: 'power', name: 'ちから アップ', emoji: '💪', desc: 'つぎに せいかい すると 2ばい ダメージ' },
  { id: 'guard', name: 'まもりの ベール', emoji: '🛡️', desc: 'つぎに まちがえても ハートが へらない' },
]);
export const HEARTS = 3;
export function newBattle(i, round, questions) {
  return { i, round, hp: hpOf(i), maxHp: hpOf(i), hearts: HEARTS, q: 0, questions, used: [], power: false, guard: false, log: [], done: '', hinted: [] };
}
export function cast(b, id) {
  if (b.done || b.used.includes(id)) return b;
  const n = { ...b, used: [...b.used, id] };
  if (id === 'heal') n.hearts = Math.min(HEARTS + 1, b.hearts + 1);
  if (id === 'power') n.power = true;
  if (id === 'guard') n.guard = true;
  return n;
}
/** こたえる。かち：てきの HP 0。まけ：ハート 0。5もん おわって HP が のこったら まけ（もういちど ちょうせん できる） */
export function answer(b, choice) {
  if (b.done) return b;
  const Q = b.questions[b.q], right = choice === Q.answer;
  const n = { ...b, log: [...b.log, { q: b.q, right }] };
  if (right) { n.hp = Math.max(0, b.hp - (b.power ? 2 : 1)); n.power = false; }
  else { if (!b.guard) n.hearts = b.hearts - 1; n.guard = false; }
  n.q = b.q + 1;
  if (n.hp <= 0) n.done = 'win';
  else if (n.hearts <= 0 || n.q >= b.questions.length) n.done = 'lose';
  return n;
}
export const rightCount = (b) => b.log.filter((x) => x.right).length;

// ---------- セーブ（rpgSaves/子ども） ----------
export const emptySave = () => ({ pos: 0, steps: 0, shards: 0, boost: 0, beaten: 0, hwDate: '', got: [], round: 0 });
export function fixSave(s) {
  const e = emptySave(), o = { ...e, ...(s || {}) };
  for (const k of ['pos', 'steps', 'shards', 'boost', 'beaten', 'round']) o[k] = Number.isInteger(o[k]) && o[k] >= 0 ? o[k] : 0;
  o.pos = Math.min(o.pos, ISLANDS); o.hwDate = typeof o.hwDate === 'string' ? o.hwDate : '';
  o.got = Array.isArray(o.got) ? o.got.filter((x) => typeof x === 'string').slice(-1500) : [];
  return o;
}
/** しゅくだい できた（1日 1かい）→ 1マス すすめる けん */
export function homework(s, today) { const o = fixSave(s); if (o.hwDate === today) return o; return { ...o, steps: Math.min(o.steps + 1, 30), hwDate: today }; }
/** かった とき */
export function winBattle(s, i, enemyKey) {
  const adv = i === fixSave(s).pos && fixSave(s).steps > 0;
  const o = fixSave(s);
  const next = { ...o, beaten: o.beaten + 1, shards: o.shards + (adv ? (islandKind(i) === 'maou' ? 5 : islandKind(i) === 'boss' ? 2 : 1) : 0), got: o.got.includes(enemyKey) ? o.got : [...o.got, enemyKey] };
  if (adv) { next.pos = o.pos + 1; next.steps = o.steps - 1; }
  if (next.pos >= ISLANDS) { next.pos = 0; next.round = o.round + 1; }   // まおうを たおしたら つぎの ぼうけん（あたらしい てき）
  return next;
}
export const SHARDS_PER_EVOLVE = 3;
/** しんかの かけら 3こ → いまの なかまに スタンプ 1こぶんの ちから（しんかが ちかづく） */
export function useShards(s) { const o = fixSave(s); return o.shards < SHARDS_PER_EVOLVE ? o : { ...o, shards: o.shards - SHARDS_PER_EVOLVE, boost: o.boost + 1 }; }
