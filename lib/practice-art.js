// れんしゅう スタンプの オリジナルの なかま（SVG）。ぜんぶ この アプリ だけの デザイン
// art(なかま, だんかい0〜2, {silhouette}) → <svg> の 文字列
import { MONSTERS } from './practice.js';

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

/** なかまの え。stage 0〜2（だんかいで 大きく なる）。silhouette：まだ つかまえて いない（かげ だけ） */
export function art(mon, stage = 0, { silhouette = false, size = 120 } = {}) {
  const m = typeof mon === 'string' ? MONSTERS.find((x) => x.key === mon) : mon;
  const sc = [0.74, 0.88, 1][stage] || 1;
  let inner = DRAW[m.key](m, stage);
  if (stage >= 2 && !silhouette) inner += sparkle(14, 18, 1) + sparkle(106, 22, .8) + sparkle(104, 100, .7);
  const t = `translate(60 ${60 + (1 - sc) * 30}) scale(${sc}) translate(-60 -60)`;
  const sil = silhouette ? ' style="filter:brightness(0) opacity(.28)"' : '';
  return `<svg class="mon" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${silhouette ? 'まだ みつけて いない なかま' : m.names[stage]}"><g transform="${t}"${sil}>${inner}</g></svg>`;
}
/** つかまえる ための「おんぷの シャボンだま」 */
export const bubbleSvg = (size = 120) => `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="#BFE8FF" fill-opacity=".45" stroke="#5DB7E8" stroke-width="3"/><path d="M30 44 a34 34 0 0 1 22 -20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${note(66, 70, 1.6, '#3A7FC0')}</svg>`;
