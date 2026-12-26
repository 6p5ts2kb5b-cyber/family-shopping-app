// れんしゅう スタンプの なかま 1000しゅるい（この アプリ だけの オリジナル）
// さいしょの 6しゅるいは 手がき。のこりは 体の形・耳・羽・ヒレ・もよう・色・目・口の 組み合わせで 毎回 おなじように 作る
// type: 'oto'（おと・りく）／'umi'（うみ）／'sora'（そら）
export const TOTAL = 1000;
export const TYPES = Object.freeze({ oto: 'おと', umi: 'うみ', sora: 'そら' });

function rng(seed) {   // mulberry32：おなじ seed なら いつも おなじ
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];

// 手がきの 6しゅるい（合体の ときに つかう 形も つけておく）
const HAND = [
  { key: 'doremi', type: 'oto', names: ['ドレミィ', 'ドレミール', 'ドレミアーナ'], color: '#F28AB2', dark: '#B8487A', accent: '#FFFFFF', note: 'おんぷの アンテナで うたう', g: { body: 'drop', top: 'note', side: 'none', bottom: 'none', pat: 'belly', eyes: 'round', mouth: 'smile' } },
  { key: 'kenban', type: 'oto', names: ['ケンバン', 'ケンバリオ', 'グランケンバ'], color: '#6FA8E8', dark: '#2F5F9E', accent: '#FFFFFF', note: 'おなかの けんばんで ドレミ', g: { body: 'squircle', top: 'roundEars', side: 'arms', bottom: 'feet', pat: 'keys', eyes: 'round', mouth: 'smile' } },
  { key: 'pororisu', type: 'oto', names: ['ポロリス', 'ポロリッチ', 'ポロリシアン'], color: '#F2A65A', dark: '#B0621C', accent: '#FFF2DE', note: 'ト音きごうの しっぽ', g: { body: 'round', top: 'pointEars', side: 'none', bottom: 'curlTail', pat: 'belly', eyes: 'round', mouth: 'smile' } },
  { key: 'fuepiyo', type: 'oto', names: ['フエピヨ', 'フエピータ', 'フエフォニカ'], color: '#B9D86A', dark: '#5F8A1E', accent: '#F7E3B5', note: 'くちばしが たてぶえ', g: { body: 'round', top: 'tuft', side: 'wings', bottom: 'feet', pat: 'none', eyes: 'round', mouth: 'beak' } },
  { key: 'taikon', type: 'oto', names: ['タイコン', 'タイコドン', 'ドラムゴン'], color: '#EE7A6A', dark: '#A33A2E', accent: '#F6D7A8', note: 'こうらが たいこ', g: { body: 'bean', top: 'horn', side: 'arms', bottom: 'feet', pat: 'stripes', eyes: 'round', mouth: 'smile' } },
  { key: 'hamokura', type: 'umi', names: ['ハモクラ', 'ハモクラル', 'ハーモクラリス'], color: '#B79AE8', dark: '#6A4BB0', accent: '#FFFFFF', note: 'ごせんふの あしで ハモる', g: { body: 'dome', top: 'none', side: 'none', bottom: 'tentacles', pat: 'spots', eyes: 'round', mouth: 'smile' } },
];

const POOL = {
  oto: {
    color: [['#F28AB2', '#B8487A'], ['#6FA8E8', '#2F5F9E'], ['#F2A65A', '#B0621C'], ['#B9D86A', '#5F8A1E'], ['#EE7A6A', '#A33A2E'], ['#FFC94D', '#A9740C'], ['#9FD3A8', '#3E7F4E'], ['#D7A6E8', '#7B4596'], ['#C9A27A', '#7A5530'], ['#FF9F7F', '#B45332'], ['#8ED1D9', '#2F7F88'], ['#E8C3A0', '#946A45']],
    body: ['round', 'drop', 'bean', 'pear', 'squircle'], top: ['note', 'roundEars', 'pointEars', 'horn', 'leaf', 'bunny', 'none'], side: ['arms', 'arms', 'none'], bottom: ['feet', 'curlTail', 'feet'],
    pat: ['belly', 'keys', 'stripes', 'spots', 'none'], acc: ['crown', 'phones', 'star'],
    pre: ['ドレ', 'ミファ', 'ララ', 'リズ', 'タン', 'ポロ', 'ピア', 'ベル', 'ハモ', 'メロ', 'トン', 'シャラ', 'ビブ', 'カスタ', 'ギタ', 'ラッパ', 'ポン', 'チャチャ', 'ルン', 'コロ'],
    note: ['リズムに のって おどる', 'おんぷを たべて げんきに なる', 'ハミングが じょうず', 'てびょうしが だいすき', 'ねるまえに こもりうた', 'ピアノの うえで おひるね', 'たいこの おとで おきる', 'ドレミの じゅんばんを おぼえた'],
  },
  umi: {
    color: [['#5DB7E8', '#22648F'], ['#4FC7B8', '#1D7A6E'], ['#7FA7F0', '#2F4FA8'], ['#FF8E8E', '#B03B4A'], ['#B79AE8', '#6A4BB0'], ['#8EE0F0', '#2A8099'], ['#FFB27A', '#B8601F'], ['#7ED6A0', '#2C7D50'], ['#9AB8D8', '#3F6187'], ['#F5A3C7', '#A84B7A']],
    body: ['round', 'drop', 'bean', 'dome', 'fish'], top: ['fin', 'fin', 'bubbleAnt', 'roundEars', 'none'], side: ['fins', 'fins', 'none'], bottom: ['tentacles', 'fishTail', 'none', 'fishTail'],
    pat: ['scales', 'belly', 'spots', 'stripes'], acc: ['shell', 'crown', 'pearl'],
    pre: ['マリン', 'ナミ', 'シオ', 'アワ', 'サンゴ', 'ウミ', 'カイ', 'ミナモ', 'シズク', 'パシャ', 'ブクブ', 'ヒレ', 'イソ', 'オキ', 'ルリ', 'コンブ', 'スナ', 'ラグ', 'ザブ', 'トロピ'],
    note: ['なみに のって あそぶ', 'あわで うたを うたう', 'サンゴの もりに すむ', 'しおの においが すき', 'うみの そこで ひかる', 'ヒレで リズムを とる', 'かいがらを あつめる', 'しずかな うみで ハミング'],
  },
  sora: {
    color: [['#FFE07A', '#B08A12'], ['#A8D8FF', '#3C7BB5'], ['#FFC2DE', '#B0527F'], ['#FFFFFF', '#7A8CA8'], ['#C9B8FF', '#5E48B0'], ['#FFD0A0', '#B36B26'], ['#B8F0D8', '#3E8F6A'], ['#FFB0A0', '#B04A3A'], ['#D8E8F8', '#4F6C8F'], ['#F8E8B0', '#9A8030']],
    body: ['round', 'drop', 'bean', 'cloud', 'pear'], top: ['tuft', 'pointEars', 'bunny', 'tuft', 'none'], side: ['wings', 'wings', 'wings'], bottom: ['feet', 'cloudBase', 'none', 'feet'],
    pat: ['stars', 'belly', 'none', 'spots'], acc: ['halo', 'crown', 'star'],
    pre: ['ソラ', 'クモ', 'カゼ', 'ホシ', 'ハネ', 'ニジ', 'ヒカリ', 'フワ', 'ツバ', 'ヒュー', 'アオ', 'ユウ', 'アサ', 'キラ', 'ミカ', 'ピュー', 'タカ', 'ツキ', 'ヒバ', 'オーロ'],
    note: ['くもの うえで おひるね', 'かぜに のって とぶ', 'ほしを かぞえるのが すき', 'にじの はしを わたる', 'はねで リズムを とる', 'あさひと いっしょに うたう', 'ふわふわ そらを さんぽ', 'よるに キラキラ ひかる'],
  },
};
const MID = ['', '', 'ル', 'ピ', 'ポ', 'ミ', 'ロ', 'ラ', 'リ', 'モ', 'ノ', 'ク', 'ティ', 'ン'];
const SUF = [['ン', 'ッチ', 'ピー', 'ポン', 'ル', 'コ', 'ミン', 'ット', 'ペ', 'ムー', 'ニャ', 'ポポ'], ['リオ', 'ール', 'ーナ', 'ドン', 'ルン', 'ッサ', 'ーラ', 'ピオ', 'ネル', 'ーズ', 'ミオ', 'ラン'], ['ガロン', 'ドラ', 'キング', 'ナイト', 'ティア', 'ダイン', 'グラン', 'リオン', 'ザード', 'エル', 'ロード', 'ディオ']];
// ほかの さくひんの なまえと かぶらないように（にて いそうな ものは つかわない）
const AVOID = /^(マリル|マリルリ|クラブ|ハネッコ|ポッポ|ピジョン|ホシガリス|サンゴ|ソーナノ|チルット|タマタマ|ルリリ|ナミ|ミニリュウ|キング|ピィ|ププリン|ヒトモシ|ツボツボ)$/;

function generate() {
  const list = HAND.map((m, i) => ({ ...m, id: i }));
  const seen = new Set(list.map((m) => JSON.stringify(m.g) + m.color));
  const names = new Set(list.flatMap((m) => m.names));
  const r = rng(20261227);
  const order = ['umi', 'sora', 'oto'];
  let i = list.length, guard = 0;
  while (list.length < TOTAL && guard++ < 200000) {
    const type = order[i % 3], P = POOL[type];
    const [color, dark] = pick(r, P.color);
    const g = { body: pick(r, P.body), top: pick(r, P.top), side: pick(r, P.side), bottom: pick(r, P.bottom), pat: pick(r, P.pat), eyes: pick(r, ['round', 'round', 'happy', 'sparkle']), mouth: type === 'sora' && r() < 0.4 ? 'beak' : pick(r, ['smile', 'smile', 'open', 'cat', 'fang']), acc: pick(r, P.acc) };
    const sig = JSON.stringify(g) + color;
    if (seen.has(sig)) continue;
    const pre = pick(r, P.pre);
    const nm = [0, 1, 2].map((s) => pre + pick(r, MID) + pick(r, SUF[s]));
    if (nm.some((n) => names.has(n) || AVOID.test(n) || /モン$/.test(n) || n.length < 3) || new Set(nm).size < 3) continue;
    seen.add(sig); nm.forEach((n) => names.add(n));
    list.push({ id: list.length, key: 'm' + list.length, type, names: nm, color, dark, accent: '#FFFFFF', note: pick(r, P.note), g });
    i++;
  }
  return Object.freeze(list.map(Object.freeze));
}
export const MONSTERS = generate();

/** 子どもごとの であう じゅんばん（さいしょは 手がきの なかま、あとは まぜる） */
const FIRST = { child1: 0, child2: 2, child3: 4 };
const ORDERS = {};
export function orderFor(child) {
  if (ORDERS[child]) return ORDERS[child];
  const r = rng(({ child1: 11, child2: 22, child3: 33 }[child]) || 44);
  const rest = MONSTERS.map((m) => m.id).filter((id) => id !== FIRST[child]);
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  return (ORDERS[child] = [FIRST[child] ?? 0, ...rest]);
}

/** がったい しんか：2ひきの さいごの すがたを あわせた なかま（A の 体 ＋ B の 耳・足・口・色） */
export function fusion(aId, bId) {
  const A = MONSTERS[aId], B = MONSTERS[bId];
  const an = A.names[2], bn = B.names[2];
  const name = an.slice(0, Math.max(2, Math.ceil(an.length / 2))) + bn.slice(Math.floor(bn.length / 2));
  const g = { ...A.g, top: B.g.top !== 'none' ? B.g.top : A.g.top, side: A.g.side !== 'none' ? A.g.side : B.g.side, bottom: B.g.bottom !== 'none' ? B.g.bottom : A.g.bottom, mouth: B.g.mouth, acc: 'fusion' };
  return { id: `${aId}x${bId}`, key: `f${aId}x${bId}`, type: 'fusion', fusion: [aId, bId], names: [name, name, name], color: A.color, dark: A.dark, accent: B.color, accentDark: B.dark, note: `${an}と ${bn}が がったい`, g };
}
