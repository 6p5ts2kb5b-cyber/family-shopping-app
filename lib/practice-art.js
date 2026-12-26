// れんしゅう スタンプの オリジナルの なかま（SVG）。ぜんぶ この アプリ だけの デザイン
// art(なかま, だんかい0〜2, {silhouette}) → <svg> の 文字列
import { MONSTERS } from './monsters.js';

const eyes = (x1, x2, y, r) => `<g class="eyes"><ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="#2A2233"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="#2A2233"/><circle cx="${x1 - r * .35}" cy="${y - r * .45}" r="${r * .38}" fill="#fff"/><circle cx="${x2 - r * .35}" cy="${y - r * .45}" r="${r * .38}" fill="#fff"/></g>`;
const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="5" ry="3" fill="#FF7FA0" opacity=".55"/><ellipse cx="${x2}" cy="${y}" rx="5" ry="3" fill="#FF7FA0" opacity=".55"/>`;
const smile = (x, y, w = 6) => `<path d="M${x - w} ${y} q${w} ${w * .9} ${w * 2} 0" fill="none" stroke="#2A2233" stroke-width="2.4" stroke-linecap="round"/>`;
const note = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="5" ry="3.8" transform="rotate(-20)" fill="${c}"/><path d="M4 -1 V-18 q6 2 8 8" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></g>`;
const sparkle = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z" fill="#FFD54A"/>`;
const crown = (x, y, c) => `<path d="M${x - 12} ${y} l3 -12 l6 7 l3 -10 l3 10 l6 -7 l3 12z" fill="#FFD54A" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`;

const DRAW = {
  // まるい しずく＋おんぷの アンテナ
  doremi(m, s) {
    let g = '';
    if (s >= 2) g += `<path d="M22 70 q-14 -18 2 -30 q2 16 14 22z M98 70 q14 -18 -2 -30 q-2 16 -14 22z" fill="#fff" stroke="${m.dark}" stroke-width="2"/>`;
    g += `<path d="M60 22 C84 44 94 60 94 76 a34 30 0 0 1 -68 0 C26 60 36 44 60 22z" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/>`;
    g += note(60, 24, s >= 1 ? 1.15 : .85, m.dark);
    if (s >= 1) g += note(36, 40, .6, m.dark);
    g += `<ellipse cx="60" cy="88" rx="16" ry="10" fill="#fff" opacity=".45"/>`;
    g += eyes(49, 71, 70, 5.2) + cheeks(40, 80, 80) + smile(60, 83, 5);
    if (s >= 2) g += crown(60, 32, m.dark);
    return g;
  },
  // けんばんの おなか＋まるい みみ
  kenban(m, s) {
    let g = `<circle cx="34" cy="34" r="${s ? 12 : 9}" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/><circle cx="86" cy="34" r="${s ? 12 : 9}" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/>`;
    g += `<rect x="22" y="30" width="76" height="76" rx="34" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/>`;
    const keys = s >= 1 ? 7 : 5, w = 40 / keys;
    g += `<rect x="40" y="76" width="40" height="20" rx="4" fill="#fff" stroke="${m.dark}" stroke-width="1.5"/>`;
    for (let i = 1; i < keys; i++) g += `<line x1="${40 + i * w}" y1="76" x2="${40 + i * w}" y2="96" stroke="${m.dark}" stroke-width="1"/>`;
    for (let i = 1; i < keys; i++) if (i % 3 !== 0) g += `<rect x="${40 + i * w - 2}" y="76" width="4" height="11" fill="#2A2233"/>`;
    g += eyes(48, 72, 56, 5) + cheeks(38, 82, 66) + smile(60, 66, 4);
    if (s >= 2) g += `<path d="M30 40 q-16 -24 6 -26 M90 40 q16 -24 -6 -26" fill="none" stroke="${m.dark}" stroke-width="3" stroke-linecap="round"/>` + crown(60, 30, m.dark);
    return g;
  },
  // ト音きごうの しっぽ
  pororisu(m, s) {
    let g = `<path d="M86 96 C112 90 112 54 92 48 C76 44 74 64 88 66 C${s >= 1 ? '104 70 106 34 86 22' : '98 66 96 40 84 36'}" fill="none" stroke="${m.dark}" stroke-width="${s >= 1 ? 8 : 6}" stroke-linecap="round"/>`;
    g += `<path d="M32 40 l-6 -18 l14 10z M72 40 l6 -18 l-14 10z" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5" stroke-linejoin="round"/>`;
    g += `<ellipse cx="52" cy="72" rx="34" ry="36" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/>`;
    g += `<ellipse cx="52" cy="86" rx="18" ry="14" fill="#FFF2DE"/>`;
    g += eyes(42, 62, 64, 5) + cheeks(32, 72, 74) + smile(52, 76, 4);
    if (s >= 1) g += note(18, 64, .7, m.dark);
    if (s >= 2) g += crown(52, 42, m.dark) + `<circle cx="86" cy="22" r="5" fill="#FFD54A"/>`;
    return g;
  },
  // たてぶえの くちばし
  fuepiyo(m, s) {
    let g = '';
    if (s >= 1) g += `<path d="M24 74 q-16 -4 -14 -22 q10 8 20 6z M96 74 q16 -4 14 -22 q-10 8 -20 6z" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5" stroke-linejoin="round"/>`;
    g += `<path d="M52 26 q4 -12 10 -2 q6 -8 8 4" fill="none" stroke="${m.dark}" stroke-width="2.5" stroke-linecap="round"/>`;
    g += `<ellipse cx="60" cy="70" rx="36" ry="38" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/>`;
    g += `<rect x="54" y="68" width="${s >= 1 ? 40 : 28}" height="9" rx="4.5" fill="#F7E3B5" stroke="#9A6B2A" stroke-width="1.5"/>`;
    for (let i = 0; i < (s >= 1 ? 4 : 2); i++) g += `<circle cx="${66 + i * 8}" cy="72.5" r="1.8" fill="#9A6B2A"/>`;
    g += eyes(48, 70, 56, 4.8) + cheeks(38, 80, 66);
    if (s >= 1) g += note(100, 52, .6, m.dark);
    if (s >= 2) g += note(18, 40, .7, m.dark) + crown(60, 34, m.dark);
    return g;
  },
  // たいこの こうら
  taikon(m, s) {
    let g = `<ellipse cx="34" cy="100" rx="10" ry="7" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/><ellipse cx="86" cy="100" rx="10" ry="7" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/>`;
    g += `<ellipse cx="60" cy="80" rx="40" ry="24" fill="#F6D7A8" stroke="#9A6B2A" stroke-width="2.5"/>`;
    for (let i = 0; i < 5; i++) g += `<path d="M${30 + i * 15} 66 l7 26" stroke="#9A6B2A" stroke-width="1.5"/>`;
    g += `<ellipse cx="60" cy="68" rx="40" ry="10" fill="#fff" stroke="#9A6B2A" stroke-width="2"/>`;
    g += `<circle cx="60" cy="44" r="${s >= 1 ? 24 : 21}" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5"/>`;
    g += eyes(51, 69, 42, 4.6) + cheeks(43, 77, 52) + smile(60, 52, 4);
    if (s >= 1) g += `<path d="M96 50 l12 -14 M24 50 l-12 -14" stroke="#9A6B2A" stroke-width="3" stroke-linecap="round"/><circle cx="108" cy="36" r="4" fill="${m.dark}"/><circle cx="12" cy="36" r="4" fill="${m.dark}"/>`;
    if (s >= 2) g += `<path d="M44 26 l-6 -12 l12 6z M76 26 l6 -12 l-12 6z" fill="#FFD54A" stroke="${m.dark}" stroke-width="1.5"/>`;
    return g;
  },
  // ごせんふの あし
  hamokura(m, s) {
    let g = '';
    const legs = s >= 1 ? 5 : 3;
    for (let i = 0; i < legs; i++) { const x = 60 + (i - (legs - 1) / 2) * 12; g += `<path d="M${x} 72 q-8 14 0 24 q8 10 0 20" fill="none" stroke="${m.dark}" stroke-width="2.2" stroke-linecap="round"/>`; }
    if (s >= 1) g += note(60 + (legs - 1) * 6 + 6, 104, .5, m.dark);
    g += `<path d="M22 72 C22 30 98 30 98 72 q-9 7 -19 0 q-9 7 -19 0 q-9 7 -19 0 q-10 7 -19 0z" fill="${m.color}" stroke="${m.dark}" stroke-width="2.5" stroke-linejoin="round"/>`;
    g += `<ellipse cx="46" cy="44" rx="10" ry="6" fill="#fff" opacity=".45"/>`;
    g += eyes(49, 71, 56, 4.8) + cheeks(40, 80, 64) + smile(60, 64, 4);
    if (s >= 2) g += crown(60, 34, m.dark);
    return g;
  },
};

// ---------- 組み合わせで かく なかま ----------
const BODY = {   // 体（まんなか 60,68）。[path, 体の 上の y, 目の y, 目の はば]
  round: ['M60 34 a34 34 0 1 1 -0.1 0z', 34, 62, 11],
  drop: ['M60 24 C84 46 94 62 94 76 a34 30 0 0 1 -68 0 C26 62 36 46 60 24z', 30, 70, 11],
  bean: ['M20 70 C20 44 40 36 60 36 C80 36 100 44 100 70 C100 92 82 102 60 102 C38 102 20 92 20 70z', 36, 64, 12],
  pear: ['M60 30 C76 30 82 44 80 56 C96 64 98 84 90 94 C80 106 40 106 30 94 C22 84 24 64 40 56 C38 44 44 30 60 30z', 30, 52, 9],
  squircle: ['M26 64 C26 40 36 32 60 32 C84 32 94 40 94 64 C94 92 84 104 60 104 C36 104 26 92 26 64z', 32, 60, 11],
  dome: ['M22 74 C22 32 98 32 98 74 q-9 7 -19 0 q-9 7 -19 0 q-9 7 -19 0 q-10 7 -19 0z', 40, 58, 11],
  fish: ['M18 68 C26 44 50 36 66 38 C88 40 100 56 100 68 C100 82 88 96 66 98 C50 100 26 92 18 68z', 38, 62, 10],
  cloud: ['M30 96 C14 96 12 76 26 72 C22 56 40 46 50 54 C54 38 80 36 84 54 C100 50 108 68 98 78 C110 88 100 100 88 96z', 44, 70, 11],
};
const stroke = (d) => `stroke="${d}" stroke-width="2.5" stroke-linejoin="round"`;
function tops(g, m, ty, st) {
  const c = m.color, d = m.dark, a = m.accentDark ? m.accent : c, ad = m.accentDark || d;
  switch (g.top) {
    case 'note': return note(60, ty - 2, st ? 1.1 : .85, d);
    case 'roundEars': return `<circle cx="36" cy="${ty + 4}" r="${st ? 11 : 9}" fill="${a}" ${stroke(ad)}/><circle cx="84" cy="${ty + 4}" r="${st ? 11 : 9}" fill="${a}" ${stroke(ad)}/>`;
    case 'pointEars': return `<path d="M34 ${ty + 12} l-6 -${st ? 22 : 16} l18 ${st ? 12 : 8}z M86 ${ty + 12} l6 -${st ? 22 : 16} l-18 ${st ? 12 : 8}z" fill="${a}" ${stroke(ad)}/>`;
    case 'horn': return `<path d="M54 ${ty + 4} L60 ${ty - (st ? 18 : 12)} L66 ${ty + 4}z" fill="#FFE9A8" ${stroke(ad)}/>`;
    case 'leaf': return `<path d="M60 ${ty + 2} q-2 -10 -14 -14 q4 14 14 14z M60 ${ty + 2} q2 -12 16 -16 q-4 16 -16 16z" fill="#8FD07A" ${stroke('#3E7F4E')}/>`;
    case 'bunny': return `<ellipse cx="46" cy="${ty - 10}" rx="7" ry="${st ? 18 : 14}" transform="rotate(-12 46 ${ty})" fill="${a}" ${stroke(ad)}/><ellipse cx="74" cy="${ty - 10}" rx="7" ry="${st ? 18 : 14}" transform="rotate(12 74 ${ty})" fill="${a}" ${stroke(ad)}/>`;
    case 'fin': return `<path d="M48 ${ty + 6} C52 ${ty - 14} 70 ${ty - 18} 78 ${ty - (st ? 20 : 12)} C74 ${ty - 4} 72 ${ty + 2} 72 ${ty + 6}z" fill="${a}" ${stroke(ad)}/>`;
    case 'bubbleAnt': return `<path d="M60 ${ty + 2} q-2 -10 4 -16" fill="none" stroke="${ad}" stroke-width="2.4"/><circle cx="66" cy="${ty - 18}" r="${st ? 7 : 5}" fill="#DFF4FF" stroke="#5DB7E8" stroke-width="2"/>`;
    case 'tuft': return `<path d="M52 ${ty + 4} q-2 -14 6 -16 q0 8 2 10 q2 -12 10 -12 q-4 8 -2 18z" fill="${a}" ${stroke(ad)}/>`;
    default: return '';
  }
}
function sides(g, m, st) {
  if (!st || g.side === 'none') return '';
  const a = m.accentDark ? m.accent : m.color, ad = m.accentDark || m.dark;
  if (g.side === 'arms') return `<ellipse cx="22" cy="76" rx="8" ry="11" transform="rotate(25 22 76)" fill="${m.color}" ${stroke(m.dark)}/><ellipse cx="98" cy="76" rx="8" ry="11" transform="rotate(-25 98 76)" fill="${m.color}" ${stroke(m.dark)}/>`;
  if (g.side === 'fins') return `<path d="M24 72 l-16 -4 l10 16z M96 72 l16 -4 l-10 16z" fill="${a}" ${stroke(ad)}/>`;
  if (g.side === 'wings') { const w = st >= 2 ? 1.25 : 1; return `<path d="M26 66 C${26 - 22 * w} ${50 - 8 * w} ${10 - 8 * w} ${76} 24 84 C18 76 22 72 30 74z M94 66 C${94 + 22 * w} ${50 - 8 * w} ${110 + 8 * w} 76 96 84 C102 76 98 72 90 74z" fill="#FFFFFF" ${stroke(ad)}/>`; }
  return '';
}
function bottoms(g, m, st) {
  const c = m.color, d = m.dark, a = m.accentDark ? m.accent : c, ad = m.accentDark || d;
  switch (g.bottom) {
    case 'feet': return `<ellipse cx="44" cy="104" rx="10" ry="6" fill="${c}" ${stroke(d)}/><ellipse cx="76" cy="104" rx="10" ry="6" fill="${c}" ${stroke(d)}/>`;
    case 'curlTail': return `<path d="M88 92 C108 88 110 62 94 58 C82 56 82 72 92 72" fill="none" stroke="${ad}" stroke-width="${st ? 8 : 6}" stroke-linecap="round"/>`;
    case 'tentacles': { let s = ''; const n = st ? 5 : 3; for (let i = 0; i < n; i++) { const x = 60 + (i - (n - 1) / 2) * 12; s += `<path d="M${x} 94 q-7 10 0 16 q6 6 0 10" fill="none" stroke="${ad}" stroke-width="3" stroke-linecap="round"/>`; } return s; }
    case 'fishTail': return `<path d="M96 70 l18 -14 l-4 14 l4 14z" fill="${a}" ${stroke(ad)}/>`;
    case 'cloudBase': return `<path d="M30 104 q-8 -8 2 -12 q4 -8 14 -4 q6 -6 14 0 q8 -6 14 0 q10 -4 14 4 q10 4 2 12z" fill="#FFFFFF" stroke="#B8C8DA" stroke-width="2"/>`;
    default: return '';
  }
}
function pattern(g, m, ey, st) {
  const pc = m.accentDark ? m.accent : '#FFFFFF', d = m.dark;
  switch (g.pat) {
    case 'belly': return `<ellipse cx="60" cy="${ey + 22}" rx="16" ry="11" fill="${pc}" opacity=".6"/>`;
    case 'keys': { let s = `<rect x="44" y="${ey + 16}" width="32" height="14" rx="3" fill="#fff" stroke="${d}" stroke-width="1.4"/>`; for (let i = 1; i < 5; i++) s += `<line x1="${44 + i * 6.4}" y1="${ey + 16}" x2="${44 + i * 6.4}" y2="${ey + 30}" stroke="${d}" stroke-width="1"/>`; for (const i of [1, 2, 4]) s += `<rect x="${44 + i * 6.4 - 1.6}" y="${ey + 16}" width="3.2" height="8" fill="#2A2233"/>`; return s; }
    case 'stripes': return `<path d="M42 ${ey - 26} q18 -6 36 0 M38 ${ey - 18} q22 -6 44 0" fill="none" stroke="${m.accentDark || d}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
    case 'spots': return `<circle cx="38" cy="${ey + 14}" r="4" fill="${pc}" opacity=".7"/><circle cx="84" cy="${ey + 10}" r="3" fill="${pc}" opacity=".7"/><circle cx="78" cy="${ey + 26}" r="3.6" fill="${pc}" opacity=".7"/>`;
    case 'scales': return st ? `<path d="M44 ${ey + 22} a6 6 0 0 0 12 0 a6 6 0 0 0 12 0 a6 6 0 0 0 12 0 M50 ${ey + 30} a6 6 0 0 0 12 0 a6 6 0 0 0 12 0" fill="none" stroke="${pc}" stroke-width="2" opacity=".8"/>` : '';
    case 'stars': return sparkle(40, ey + 20, .7) + sparkle(80, ey + 18, .55);
    default: return '';
  }
}
function face(g, ey, w) {
  const x1 = 60 - w, x2 = 60 + w;
  let e;
  if (g.eyes === 'happy') e = `<path d="M${x1 - 5} ${ey + 1} q5 -7 10 0 M${x2 - 5} ${ey + 1} q5 -7 10 0" fill="none" stroke="#2A2233" stroke-width="2.8" stroke-linecap="round"/>`;
  else if (g.eyes === 'sparkle') e = eyes(x1, x2, ey, 5.6) + `<circle cx="${x1 + 2}" cy="${ey + 2.5}" r="1.4" fill="#fff"/><circle cx="${x2 + 2}" cy="${ey + 2.5}" r="1.4" fill="#fff"/>`;
  else e = eyes(x1, x2, ey, 5);
  let mo;
  const my = ey + 12;
  if (g.mouth === 'open') mo = `<path d="M54 ${my - 2} q6 9 12 0z" fill="#7A2E3A"/><path d="M57 ${my + 1.5} q3 3 6 0" fill="#FF8FA3"/>`;
  else if (g.mouth === 'cat') mo = `<path d="M54 ${my - 2} q3 4 6 0 q3 4 6 0" fill="none" stroke="#2A2233" stroke-width="2.2" stroke-linecap="round"/>`;
  else if (g.mouth === 'fang') mo = smile(60, my - 2, 5) + `<path d="M63 ${my} l1.5 4 l1.5 -4z" fill="#fff" stroke="#2A2233" stroke-width="1"/>`;
  else if (g.mouth === 'beak') mo = `<path d="M54 ${my - 4} L60 ${my + 4} L66 ${my - 4}z" fill="#FFB43C" stroke="#A9740C" stroke-width="1.6" stroke-linejoin="round"/>`;
  else mo = smile(60, my - 2, 4.5);
  return e + cheeks(x1 - 8, x2 + 8, ey + 9) + mo;
}
function accessory(g, m, ty) {
  switch (g.acc) {
    case 'phones': return `<path d="M30 ${ty + 22} C30 ${ty - 8} 90 ${ty - 8} 90 ${ty + 22}" fill="none" stroke="#3A3A4A" stroke-width="4"/><rect x="24" y="${ty + 16}" width="10" height="16" rx="4" fill="#3A3A4A"/><rect x="86" y="${ty + 16}" width="10" height="16" rx="4" fill="#3A3A4A"/>`;
    case 'star': return sparkle(60, ty - 6, 1.5);
    case 'shell': return `<path d="M48 ${ty + 2} a12 12 0 0 1 24 0z" fill="#FFD6E0" stroke="#C0607A" stroke-width="1.6"/><path d="M60 ${ty + 2} V${ty - 10} M54 ${ty + 2} L56 ${ty - 8} M66 ${ty + 2} L64 ${ty - 8}" stroke="#C0607A" stroke-width="1.2"/>`;
    case 'pearl': return `<circle cx="60" cy="${ty - 4}" r="6" fill="#FFFFFF" stroke="#9AB8D8" stroke-width="2"/><circle cx="58" cy="${ty - 6}" r="1.8" fill="#fff"/>`;
    case 'halo': return `<ellipse cx="60" cy="${ty - 10}" rx="18" ry="5" fill="none" stroke="#FFD54A" stroke-width="4"/>`;
    case 'fusion': return crown(60, ty + 2, m.dark);
    default: return crown(60, ty + 2, m.dark);
  }
}
function drawGen(m, st) {
  const g = m.g, [path, ty, ey, w] = BODY[g.body] || BODY.round;
  let s = '';
  if (m.type === 'fusion') s += `<circle cx="60" cy="66" r="56" fill="none" stroke="${m.accent}" stroke-width="5" opacity=".5"/><circle cx="60" cy="66" r="50" fill="none" stroke="${m.color}" stroke-width="3" opacity=".5" stroke-dasharray="6 6"/>`;
  s += sides(g, m, st) + bottoms(g, m, st) + tops(g, m, ty, st);
  s += `<path d="${path}" fill="${m.color}" ${stroke(m.dark)}/>`;
  s += pattern(g, m, ey, st) + face(g, ey, w);
  if (st >= 2) s += accessory(g, m, ty);
  return s;
}

/** なかまの え。stage 0〜2（だんかいで 大きく なる）。silhouette：まだ つかまえて いない（かげ だけ） */
export function art(mon, stage = 0, { silhouette = false, size = 120 } = {}) {
  const m = typeof mon === 'number' ? MONSTERS[mon] : typeof mon === 'string' ? MONSTERS.find((x) => x.key === mon) : mon;
  const sc = [0.74, 0.88, 1][stage] || 1;
  let inner = m.type !== 'fusion' && DRAW[m.key] ? DRAW[m.key](m, stage) : drawGen(m, stage);
  if (stage >= 2 && !silhouette) inner += sparkle(14, 18, 1) + sparkle(106, 22, .8) + sparkle(104, 100, .7);
  const t = `translate(60 ${60 + (1 - sc) * 30}) scale(${sc}) translate(-60 -60)`;
  const sil = silhouette ? ' style="filter:brightness(0) opacity(.28)"' : '';
  return `<svg class="mon" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${silhouette ? 'まだ みつけて いない なかま' : m.names[stage]}"><g transform="${t}"${sil}>${inner}</g></svg>`;
}
/** つかまえる ための「おんぷの シャボンだま」 */
export const bubbleSvg = (size = 120) => `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="#BFE8FF" fill-opacity=".45" stroke="#5DB7E8" stroke-width="3"/><path d="M30 44 a34 34 0 0 1 22 -20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${note(66, 70, 1.6, '#3A7FC0')}</svg>`;
