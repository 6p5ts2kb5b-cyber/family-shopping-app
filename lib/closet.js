// なかまの ようふく（おそうじの ポイントで かう）。1000しゅるい（男の子用 334・女の子用 666）＋ きせつごとの 新作
// ぜんぶ この アプリ だけの オリジナル。トレンドは 2026年の 子ども服の けいこう（自然の がら・パステル・きれいめ・北欧ふう・ボア など）を さんこうに
export const SLOTS = Object.freeze(['hat', 'top', 'bottom', 'dress', 'shoes', 'acc']);
export const SLOT_NAME = Object.freeze({ hat: 'ぼうし・かみかざり', top: 'うえ', bottom: 'した', dress: 'ワンピース', shoes: 'くつ', acc: 'こもの' });
export const COLORS = Object.freeze([
  ['くすみピンク', '#E8A9B8', 'warm', 'pastel'], ['ミント', '#A8DCC8', 'cool', 'pastel'], ['ラベンダー', '#C4B4E8', 'cool', 'pastel'], ['クリーム', '#F6E7B8', 'warm', 'pastel'],
  ['スカイ', '#A8D0F0', 'cool', 'pastel'], ['アイボリー', '#F7F1E3', 'neutral', 'basic'], ['ベージュ', '#DCC5A4', 'neutral', 'basic'], ['グレー', '#B8BCC4', 'neutral', 'basic'],
  ['ネイビー', '#34466E', 'cool', 'basic'], ['チョコ', '#6E4A34', 'warm', 'basic'], ['からし', '#D9A93A', 'warm', 'vivid'], ['テラコッタ', '#C96A4A', 'warm', 'vivid'],
  ['セージ', '#9DB08A', 'cool', 'basic'], ['ワイン', '#8A3A4E', 'warm', 'vivid'], ['レッド', '#D9463E', 'warm', 'vivid'], ['ロイヤルブルー', '#3A62C8', 'cool', 'vivid'],
]);
export const PATTERNS = Object.freeze({ plain: 'むじ', border: 'ボーダー', dot: 'ドット', gingham: 'ギンガム', flower: '花がら', check: 'チェック', stripe: 'ストライプ', star: 'ほし' });
const ALL = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON_NAME = Object.freeze({ spring: 'はる', summer: 'なつ', autumn: 'あき', winter: 'ふゆ' });
// [なまえ, スロット, きせつ, がら の こうほ, かたち, トレンド]
const BOY = [
  ['キャップ', 'hat', ALL, ['plain', 'star'], 'cap'], ['ニットぼう', 'hat', ['autumn', 'winter'], ['plain', 'border'], 'beanie'], ['バケットハット', 'hat', ['spring', 'summer'], ['plain', 'check'], 'bucket', 1],
  ['Tシャツ', 'top', ['spring', 'summer'], ['plain', 'border', 'star'], 'tee'], ['パーカー', 'top', ['spring', 'autumn', 'winter'], ['plain', 'border'], 'hoodie'], ['えりつきシャツ', 'top', ALL, ['plain', 'check', 'stripe', 'gingham'], 'shirt', 1],
  ['ボアベスト', 'top', ['winter'], ['plain'], 'vest', 1], ['ワッフルロンT', 'top', ['spring', 'autumn'], ['plain', 'border'], 'tee', 1], ['セーター', 'top', ['autumn', 'winter'], ['plain', 'border', 'check'], 'knit'],
  ['ハーフパンツ', 'bottom', ['spring', 'summer'], ['plain', 'check'], 'shorts'], ['チノパン', 'bottom', ALL, ['plain'], 'pants', 1], ['デニム', 'bottom', ALL, ['plain'], 'pants'],
  ['カーゴパンツ', 'bottom', ['spring', 'autumn'], ['plain'], 'pants'], ['コーデュロイパンツ', 'bottom', ['autumn', 'winter'], ['plain', 'stripe'], 'pants', 1],
  ['スニーカー', 'shoes', ALL, ['plain', 'star'], 'sneaker'], ['ブーツ', 'shoes', ['autumn', 'winter'], ['plain'], 'boots'], ['サンダル', 'shoes', ['summer'], ['plain'], 'sandal'],
  ['ネックウォーマー', 'acc', ['winter'], ['plain', 'border'], 'scarf', 1], ['リュック', 'acc', ALL, ['plain', 'check'], 'bag'], ['ちょうネクタイ', 'acc', ALL, ['plain', 'dot', 'check'], 'bow'],
];
const GIRL = [
  ['ベレーぼう', 'hat', ['spring', 'autumn', 'winter'], ['plain', 'check'], 'beret', 1], ['リボンカチューシャ', 'hat', ALL, ['plain', 'dot', 'gingham'], 'ribbonband', 1], ['むぎわらぼうし', 'hat', ['summer'], ['plain'], 'straw'],
  ['ニットぼう', 'hat', ['winter'], ['plain', 'border'], 'beanie'], ['みみあて', 'hat', ['winter'], ['plain'], 'earmuff', 1],
  ['まるえりブラウス', 'top', ['spring', 'autumn'], ['plain', 'dot', 'flower'], 'blouse', 1], ['フリルブラウス', 'top', ['spring', 'summer'], ['plain', 'gingham', 'flower'], 'blouse'], ['カーディガン', 'top', ['spring', 'autumn'], ['plain', 'border', 'dot'], 'cardigan'],
  ['かぎあみベスト', 'top', ['autumn', 'winter'], ['plain', 'check'], 'vest', 1], ['ボアジャケット', 'top', ['winter'], ['plain'], 'jacket', 1], ['パーカー', 'top', ['spring', 'autumn'], ['plain', 'star'], 'hoodie'],
  ['フレアスカート', 'bottom', ALL, ['plain', 'dot', 'check', 'flower'], 'skirt'], ['チュールスカート', 'bottom', ['spring', 'summer', 'autumn'], ['plain', 'star'], 'tutu', 1], ['キュロット', 'bottom', ['spring', 'summer'], ['plain', 'gingham'], 'shorts'],
  ['デニムスカート', 'bottom', ALL, ['plain'], 'skirt'], ['レギンス', 'bottom', ['autumn', 'winter'], ['plain', 'border'], 'pants'],
  ['ティアードワンピース', 'dress', ['spring', 'summer'], ['plain', 'flower', 'gingham'], 'tiered', 1], ['ギンガムワンピース', 'dress', ['spring', 'summer'], ['gingham'], 'dress', 1], ['ニットワンピース', 'dress', ['autumn', 'winter'], ['plain', 'border'], 'knitdress'],
  ['えりつきワンピース', 'dress', ALL, ['plain', 'dot', 'check'], 'dress', 1], ['キャミワンピース', 'dress', ['summer'], ['plain', 'flower', 'dot'], 'cami'], ['ジャンパースカート', 'dress', ['autumn', 'winter', 'spring'], ['plain', 'check', 'stripe'], 'jumper', 1],
  ['フリルワンピース', 'dress', ['spring', 'summer', 'autumn'], ['plain', 'dot', 'flower'], 'tiered'], ['コーデュロイワンピース', 'dress', ['autumn', 'winter'], ['plain'], 'jumper', 1],
  ['ストラップシューズ', 'shoes', ALL, ['plain', 'dot'], 'strap'], ['ショートブーツ', 'shoes', ['autumn', 'winter'], ['plain'], 'boots'], ['スニーカー', 'shoes', ALL, ['plain', 'star'], 'sneaker'],
  ['リボン', 'acc', ALL, ['plain', 'dot', 'gingham'], 'bow', 1], ['ポシェット', 'acc', ALL, ['plain', 'check', 'flower'], 'bag'], ['パールネックレス', 'acc', ALL, ['plain'], 'pearl', 1],
];

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const costOf = (slot, trend, r) => ({ hat: 3, top: 4, bottom: 4, dress: 7, shoes: 3, acc: 2 }[slot] + (trend ? 2 : 0) + Math.floor(r() * 3));

function build(tpls, gender, n, seed, prefix, extra = {}) {
  const all = [];
  for (const [name, slot, seasons, pats, shape, trend] of tpls) for (let ci = 0; ci < COLORS.length; ci++) for (const pat of pats) all.push({ name, slot, seasons, pat, shape, trend: !!trend, ci });
  const r = rng(seed);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  // スロットが かたよらないように じゅんばんに とる
  const by = {}; for (const x of all) (by[x.slot] ||= []).push(x);
  const out = [], keys = Object.keys(by);
  for (let k = 0; out.length < n; k++) { const s = keys[k % keys.length]; const x = by[s].shift(); if (x) out.push(x); else if (keys.every((q) => !by[q].length)) break; }
  return out.map((x, i) => {
    const [cn, col, tone, kind] = COLORS[x.ci];
    return Object.freeze({ id: `${prefix}${i}`, gender, slot: x.slot, shape: x.shape, color: col, colorName: cn, tone, kind, pat: x.pat, seasons: x.seasons, trend: x.trend, ...extra,
      name: `${cn}の ${x.pat === 'plain' ? '' : PATTERNS[x.pat] + ' '}${x.name}`, cost: costOf(x.slot, x.trend, r) });
  });
}
export const ITEMS = Object.freeze([...build(BOY, 'boy', 334, 7, 'b'), ...build(GIRL, 'girl', 666, 9, 'g')]);

// きせつの 新作（まいシーズン じどうで 24こ・女の子 16／男の子 8。ワンピース おおめ）
export const seasonOf = (date) => { const m = +date.slice(5, 7); return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; };
const seasonYear = (date) => { const y = +date.slice(0, 4), m = +date.slice(5, 7); return m <= 2 ? y - 1 : y; };   // 12〜2月の ふゆは 12月の 年
const THEME = { spring: ['おにわの', 'ガーデン'], summer: ['マリンの', 'サマー'], autumn: ['もりの', 'フォークロア'], winter: ['ほっこり', 'ノルディック'] };
export function seasonDrop(year, season) {
  const only = (t) => t.filter((x) => x[2].includes(season));
  const girlT = only(GIRL).sort((a, b) => (b[1] === 'dress') - (a[1] === 'dress')), boyT = only(BOY);
  const seed = year * 10 + ALL.indexOf(season);
  const tag = `${year}${SCODE[season]}`;
  const mk = (list, g, n, p) => build(list, g, n, seed + p, `n${tag}${g[0]}`, { drop: tag, dropName: `${year} ${SEASON_NAME[season]}の 新作「${THEME[season][1]}」` })
    .map((x) => Object.freeze({ ...x, name: `${THEME[season][0]} ${x.name}`, trend: true, cost: x.cost + 1 }));
  return [...mk(girlT, 'girl', 16, 1), ...mk(boyT, 'boy', 8, 2)];
}
// 新作の じゅんばん：2026ふゆ(12〜2月) → 2027はる → なつ → あき → 2027ふゆ …
const SCODE = { winter: 'w', spring: 'p', summer: 'u', autumn: 'a' }, SFROM = { w: 'winter', p: 'spring', u: 'summer', a: 'autumn' };
const dropIndex = (date) => { const s = seasonOf(date), sy = seasonYear(date); return s === 'winter' ? (sy - 2026) * 4 : (sy - 1 - 2026) * 4 + { spring: 1, summer: 2, autumn: 3 }[s]; };
const dropAt = (k) => { const n = Math.floor(k / 4), r = k % 4; return r === 0 ? [2026 + n, 'winter'] : [2027 + n, ['', 'spring', 'summer', 'autumn'][r]]; };
/** その日までに でた 新作（2026年ふゆ から。あたらしい じゅん） */
export function dropsUntil(date) {
  const out = [];
  for (let k = dropIndex(date); k >= 0; k--) out.push(...seasonDrop(...dropAt(k)));
  return out;
}
const INDEX = new Map(ITEMS.map((x) => [x.id, x]));
/** id から ふく（新作も） */
export function itemById(id) {
  if (INDEX.has(id)) return INDEX.get(id);
  const m = /^n(\d{4})([wpua])/.exec(id || '');
  if (!m) return null;
  return seasonDrop(+m[1], SFROM[m[2]]).find((x) => x.id === id) || null;
}
/** くみあわせの かず（ぼうし×（うえ×した＋ワンピース）×くつ×こもの。「なし」も 1つと かぞえる） */
export function comboCount(items = ITEMS) {
  const c = (s) => items.filter((x) => x.slot === s).length + 1;
  return c('hat') * (c('top') * c('bottom') + c('dress') - 1) * c('shoes') * c('acc');
}

// ---------- コーデの アドバイス（ほし 1〜5 と ひとこと） ----------
export function coordTips(outfit, date) {
  const it = SLOTS.map((s) => outfit[s] && itemById(outfit[s])).filter(Boolean);
  const season = seasonOf(date), tips = [];
  let score = 3;
  if (!it.length) return { score: 0, tips: ['すきな ふくを えらんでみよう！ まずは「うえ と した」か「ワンピース」から。'] };
  const cols = [...new Set(it.map((x) => x.colorName))];
  if (cols.length <= 3) { score++; tips.push('いろが 3しょく いないで まとまっているよ。おしゃれの きほん！'); }
  else { score--; tips.push(`いろが ${cols.length}しょく あるよ。3しょく までに すると すっきり みえるよ。`); }
  const pats = it.filter((x) => x.pat !== 'plain');
  if (pats.length >= 2) { score--; tips.push('がらものが 2つ いじょう あるね。がらは 1つに して、ほかは むじに すると がらが ひきたつよ。'); }
  else if (pats.length === 1) tips.push(`「${PATTERNS[pats[0].pat]}」が ポイントに なっているね。`);
  const tones = new Set(it.map((x) => x.tone).filter((t) => t !== 'neutral'));
  if (tones.size === 1) tips.push(tones.has('warm') ? 'あたたかい いろで そろえて やさしい ふんいき。' : 'すずしい いろで そろえて さわやか！');
  if (it.some((x) => x.kind === 'basic')) tips.push('ネイビー・ベージュ・グレーなどの ベーシックカラーは どんな いろとも なかよし。');
  const off = it.filter((x) => !x.seasons.includes(season));
  if (off.length) { score--; tips.push(`${off.map((x) => x.name.split(' ').pop()).join('・')}は いまの きせつ（${SEASON_NAME[season]}）とは ちがうかも。`); }
  else { score++; tips.push(`${SEASON_NAME[season]}に ぴったりの ふくだね。`); }
  const hat = outfit.hat && itemById(outfit.hat), shoes = outfit.shoes && itemById(outfit.shoes);
  if (hat && shoes && hat.colorName === shoes.colorName) { score++; tips.push('ぼうしと くつの いろを そろえると、コーデが ぎゅっと まとまるよ。'); }
  if (outfit.dress) tips.push(season === 'winter' || season === 'autumn' ? 'ワンピースに ブーツや みみあてを あわせると あったか かわいい。' : 'ワンピースは 1まいで きまる！ くつや リボンで いろを たそう。');
  if (it.some((x) => x.trend)) tips.push('いま はやりの アイテムが はいっているよ！');
  return { score: Math.max(1, Math.min(5, score)), tips };
}
