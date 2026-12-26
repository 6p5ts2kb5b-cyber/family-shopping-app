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

// ---------- きせつの いしょう（あたまの うえ ty に かく） ----------
const HAND_TY = { doremi: 30, kenban: 26, pororisu: 38, fuepiyo: 34, taikon: 22, hamokura: 36 };
export function costume(key, ty) {
  const o = 'stroke-linejoin="round"';
  switch (key) {
    case 'santa': return `<path d="M36 ${ty + 6} C40 ${ty - 22} 74 ${ty - 30} 90 ${ty - 14} C84 ${ty - 12} 82 ${ty - 6} 84 ${ty + 6}z" fill="#E8483C" stroke="#9E2A22" stroke-width="2" ${o}/><rect x="32" y="${ty + 2}" width="56" height="10" rx="5" fill="#fff" stroke="#C8C8C8" stroke-width="1.5"/><circle cx="91" cy="${ty - 14}" r="6" fill="#fff" stroke="#C8C8C8" stroke-width="1.5"/>`;
    case 'heart': return `<path d="M60 ${ty + 2} C48 ${ty - 8} 42 ${ty - 20} 52 ${ty - 22} C56 ${ty - 23} 59 ${ty - 20} 60 ${ty - 17} C61 ${ty - 20} 64 ${ty - 23} 68 ${ty - 22} C78 ${ty - 20} 72 ${ty - 8} 60 ${ty + 2}z" fill="#8A4E2C" stroke="#5E3A22" stroke-width="2"/><path d="M52 ${ty - 16} q2 -3 5 -2" fill="none" stroke="#C88A60" stroke-width="2" stroke-linecap="round"/>`;
    case 'kagami': return `<ellipse cx="60" cy="${ty - 2}" rx="18" ry="8" fill="#fff" stroke="#C8B8A8" stroke-width="2"/><ellipse cx="60" cy="${ty - 11}" rx="12" ry="6" fill="#fff" stroke="#C8B8A8" stroke-width="2"/><circle cx="60" cy="${ty - 19}" r="5.5" fill="#FF9A3C" stroke="#A8520E" stroke-width="1.5"/><path d="M60 ${ty - 25} l3 -4" stroke="#3E7F4E" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'oni': return `<path d="M44 ${ty + 6} L40 ${ty - 12} L52 ${ty + 2}z M76 ${ty + 6} L80 ${ty - 12} L68 ${ty + 2}z" fill="#FFE07A" stroke="#B08A12" stroke-width="2" ${o}/><circle cx="34" cy="${ty + 14}" r="3" fill="#C9A27A"/><circle cx="88" cy="${ty + 16}" r="3" fill="#C9A27A"/><circle cx="96" cy="${ty + 6}" r="2.6" fill="#C9A27A"/>`;
    case 'momo': return `<circle cx="78" cy="${ty + 2}" r="6" fill="#FFB0C8" stroke="#B0527F" stroke-width="1.5"/><circle cx="86" cy="${ty - 3}" r="6" fill="#FFB0C8" stroke="#B0527F" stroke-width="1.5"/><circle cx="85" cy="${ty + 7}" r="6" fill="#FFB0C8" stroke="#B0527F" stroke-width="1.5"/><circle cx="83" cy="${ty + 2}" r="2.4" fill="#FFE07A"/>`;
    case 'candy': return `<path d="M44 ${ty - 6} l-8 -6 v12z M76 ${ty - 6} l8 -6 v12z" fill="#BFE0FF" stroke="#3C7BB5" stroke-width="1.6" ${o}/><circle cx="60" cy="${ty - 6}" r="13" fill="#fff" stroke="#3C7BB5" stroke-width="2"/><path d="M50 ${ty - 10} q10 8 20 0 M50 ${ty - 2} q10 -8 20 0" fill="none" stroke="#FF8FA3" stroke-width="2"/>`;
    case 'sakura': { let f = ''; for (let i = 0; i < 5; i++) f += `<ellipse cx="80" cy="${ty - 4}" rx="4.5" ry="7" transform="rotate(${i * 72} 80 ${ty + 2})" fill="#FFC2D6" stroke="#B0527F" stroke-width="1.2"/>`; return f + `<circle cx="80" cy="${ty + 2}" r="2.8" fill="#FFE07A"/>`; }
    case 'glasses': return `<circle cx="49" cy="${ty + 28}" r="9" fill="none" stroke="#2A2233" stroke-width="2.4"/><circle cx="71" cy="${ty + 28}" r="9" fill="none" stroke="#2A2233" stroke-width="2.4"/><path d="M58 ${ty + 27} h4" stroke="#2A2233" stroke-width="2.4"/><path d="M60 ${ty + 32} q-5 10 0 10 q5 0 0 -10" fill="#FFB0A0" stroke="#B04A3A" stroke-width="1.5"/>`;
    case 'kabuto': return `<path d="M34 ${ty + 8} L60 ${ty - 20} L86 ${ty + 8}z" fill="#E8EEF8" stroke="#3C5A8F" stroke-width="2" ${o}/><path d="M42 ${ty + 2} L60 ${ty - 12} L78 ${ty + 2}" fill="none" stroke="#7FA7F0" stroke-width="2"/><path d="M34 ${ty + 8} h52" stroke="#3C5A8F" stroke-width="2.4"/>`;
    case 'carnation': return `<path d="M82 ${ty + 14} q2 -8 0 -14" stroke="#3E7F4E" stroke-width="2.4" fill="none"/><path d="M74 ${ty} q-2 -10 6 -12 q2 -6 8 -2 q8 0 6 8 q2 8 -8 8 q-8 4 -12 -2z" fill="#FF6F8A" stroke="#B03B4A" stroke-width="1.6"/>`;
    case 'umbrella': return `<path d="M30 ${ty - 4} a30 18 0 0 1 60 0 q-7 -5 -15 0 q-7 -5 -15 0 q-7 -5 -15 0 q-8 -5 -15 0z" fill="#9A7FE0" stroke="#5E48B0" stroke-width="2" ${o}/><path d="M60 ${ty - 22} v-4" stroke="#5E48B0" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'tie': return `<path d="M56 ${ty + 50} h8 l-4 5z M56 ${ty + 55} l4 18 l4 -18 l-4 -0z" fill="#3C5A8F" stroke="#24385C" stroke-width="1.5" ${o}/>`;
    case 'star': return `<path transform="translate(60 ${ty - 10})" d="M0 -13 L3.8 -4 L13 -4 L5.6 2 L8.4 11 L0 5.6 L-8.4 11 L-5.6 2 L-13 -4 L-3.8 -4Z" fill="#FFD54A" stroke="#B08A12" stroke-width="1.6" ${o}/><rect x="80" y="${ty - 2}" width="7" height="16" fill="#FF8FA3" stroke="#B0527F" stroke-width="1.2" transform="rotate(10 83 ${ty})"/>`;
    case 'sunhat': return `<ellipse cx="60" cy="${ty + 4}" rx="34" ry="8" fill="#F2D48A" stroke="#A9740C" stroke-width="2"/><path d="M42 ${ty + 2} C42 ${ty - 16} 78 ${ty - 16} 78 ${ty + 2}z" fill="#F2D48A" stroke="#A9740C" stroke-width="2"/><path d="M43 ${ty - 2} h34" stroke="#E8483C" stroke-width="4"/>`;
    case 'hachimaki': return `<path d="M30 ${ty + 14} q30 -10 60 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M30 ${ty + 14} q30 -10 60 0" fill="none" stroke="#E8483C" stroke-width="2"/><circle cx="60" cy="${ty + 8}" r="3.6" fill="#E8483C"/><path d="M90 ${ty + 14} l8 -6 M90 ${ty + 14} l9 3" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    case 'moon': return `<path d="M84 ${ty - 16} a11 11 0 1 0 8 18 a9 9 0 1 1 -8 -18z" fill="#FFE07A" stroke="#B08A12" stroke-width="1.6"/>`;
    case 'tea': return `<path d="M76 ${ty - 4} h18 v6 a9 9 0 0 1 -18 0z" fill="#8FC07A" stroke="#4E7F2E" stroke-width="1.6"/><path d="M82 ${ty - 8} q2 -4 0 -8 M88 ${ty - 8} q2 -4 0 -8" stroke="#B8C8DA" stroke-width="1.6" fill="none"/>`;
    case 'medal': return `<path d="M52 ${ty + 44} l8 12 l8 -12" fill="none" stroke="#3C7BB5" stroke-width="3"/><circle cx="60" cy="${ty + 62}" r="7" fill="#FFD54A" stroke="#B08A12" stroke-width="1.8"/>`;
    case 'witch': return `<ellipse cx="60" cy="${ty + 4}" rx="30" ry="7" fill="#5E3A8C" stroke="#2E1C48" stroke-width="2"/><path d="M44 ${ty + 2} L64 ${ty - 30} L76 ${ty + 2}z" fill="#5E3A8C" stroke="#2E1C48" stroke-width="2" ${o}/><path d="M46 ${ty - 2} h28" stroke="#FF9A3C" stroke-width="3.6"/>`;
    case 'ame': return `<path d="M84 ${ty + 30} L96 ${ty - 14}" stroke="#E8483C" stroke-width="5" stroke-linecap="round"/><path d="M84 ${ty + 30} L96 ${ty - 14}" stroke="#fff" stroke-width="5" stroke-dasharray="3 5" stroke-linecap="round"/>`;
    case 'yuzu': return `<circle cx="60" cy="${ty - 8}" r="10" fill="#FFD24A" stroke="#A98A0C" stroke-width="1.8"/><path d="M60 ${ty - 18} q4 -6 10 -4 q-4 6 -10 4z" fill="#8FD07A" stroke="#3E7F4E" stroke-width="1.2"/><path d="M26 ${ty + 60} q8 -6 16 0 q8 -6 16 0" fill="none" stroke="#9AD2F0" stroke-width="2.4"/>`;
    case 'prop-broom': return `<path d="M96 ${ty + 74} L106 ${ty + 20}" stroke="#946A45" stroke-width="4" stroke-linecap="round"/><path d="M90 ${ty + 74} q8 -10 14 0 l6 16 h-26z" fill="#F2D48A" stroke="#A9740C" stroke-width="1.6"/>`;
    case 'prop-bubbles': return `<circle cx="96" cy="${ty + 10}" r="7" fill="#DFF4FF" stroke="#5DB7E8" stroke-width="2"/><circle cx="106" cy="${ty + 26}" r="4.5" fill="#DFF4FF" stroke="#5DB7E8" stroke-width="1.6"/><circle cx="22" cy="${ty + 18}" r="5" fill="#DFF4FF" stroke="#5DB7E8" stroke-width="1.6"/>`;
    case 'prop-cloth': return `<rect x="88" y="${ty + 52}" width="20" height="16" rx="3" fill="#A8D0F0" stroke="#3C7BB5" stroke-width="1.6" transform="rotate(-12 98 ${ty + 60})"/>`;
    case 'prop-dustpan': return `<path d="M88 ${ty + 64} h20 l-4 14 h-12z" fill="#7ED6A0" stroke="#2C7D50" stroke-width="1.6"/><path d="M98 ${ty + 64} v-14" stroke="#2C7D50" stroke-width="3" stroke-linecap="round"/>`;
    case 'prop-mop': return `<path d="M100 ${ty + 70} L108 ${ty + 14}" stroke="#946A45" stroke-width="3.6" stroke-linecap="round"/><path d="M90 ${ty + 70} q10 -6 20 0 q-2 8 -4 12 q-6 -4 -12 0z" fill="#F7F1E3" stroke="#B8C8DA" stroke-width="1.6"/>`;
    case 'prop-sponge': return `<rect x="88" y="${ty + 54}" width="20" height="12" rx="3" fill="#FFE07A" stroke="#B08A12" stroke-width="1.6"/><rect x="88" y="${ty + 62}" width="20" height="5" rx="2" fill="#7ED6A0"/>`;
    case 'prop-bucket': return `<path d="M88 ${ty + 56} h20 l-3 20 h-14z" fill="#B8BCC4" stroke="#5E6670" stroke-width="1.6"/><path d="M88 ${ty + 56} q10 -12 20 0" fill="none" stroke="#5E6670" stroke-width="1.6"/><ellipse cx="98" cy="${ty + 57}" rx="8" ry="2.5" fill="#8ED1F0"/>`;
    case 'prop-towel': return `<path d="M86 ${ty + 56} h22 v6 h-22z M86 ${ty + 62} h22 v6 h-22z" fill="#FFF6C8" stroke="#B08A12" stroke-width="1.4"/>`;
    case 'prop-sparkle': return sparkle(100, ty + 6, 1.2) + sparkle(18, ty + 30, .9) + sparkle(104, ty + 50, .7);
    case 'bell': return `<path d="M76 ${ty - 2} q0 -16 10 -16 q10 0 10 16 l3 4 h-26z" fill="#C9A27A" stroke="#7A5530" stroke-width="1.8" ${o}/><circle cx="86" cy="${ty + 5}" r="2.6" fill="#7A5530"/>`;
    default: return '';
  }
}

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
let UID = 0;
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
const brows = (ey, w) => `<path d="M${60 - w - 7} ${ey - 10} l11 4 M${60 + w + 7} ${ey - 10} l-11 4" stroke="#2A2233" stroke-width="3" stroke-linecap="round"/>`;
function accessory(g, m, ty) {
  switch (g.acc) {
    case 'phones': return `<path d="M30 ${ty + 22} C30 ${ty - 8} 90 ${ty - 8} 90 ${ty + 22}" fill="none" stroke="#3A3A4A" stroke-width="4"/><rect x="24" y="${ty + 16}" width="10" height="16" rx="4" fill="#3A3A4A"/><rect x="86" y="${ty + 16}" width="10" height="16" rx="4" fill="#3A3A4A"/>`;
    case 'star': return sparkle(60, ty - 6, 1.5);
    case 'shell': return `<path d="M48 ${ty + 2} a12 12 0 0 1 24 0z" fill="#FFD6E0" stroke="#C0607A" stroke-width="1.6"/><path d="M60 ${ty + 2} V${ty - 10} M54 ${ty + 2} L56 ${ty - 8} M66 ${ty + 2} L64 ${ty - 8}" stroke="#C0607A" stroke-width="1.2"/>`;
    case 'pearl': return `<circle cx="60" cy="${ty - 4}" r="6" fill="#FFFFFF" stroke="#9AB8D8" stroke-width="2"/><circle cx="58" cy="${ty - 6}" r="1.8" fill="#fff"/>`;
    case 'halo': return `<ellipse cx="60" cy="${ty - 10}" rx="18" ry="5" fill="none" stroke="#FFD54A" stroke-width="4"/>`;
    case 'fusion': return crown(60, ty + 2, m.dark);
    case 'costume': return costume(m.costume, ty);
    default: return crown(60, ty + 2, m.dark);
  }
}
function drawGen(m, st) {
  const g = m.g, [path, ty, ey, w] = BODY[g.body] || BODY.round;
  let s = '';
  if (m.type === 'fusion') s += `<circle cx="60" cy="66" r="56" fill="none" stroke="${m.accent}" stroke-width="5" opacity=".5"/><circle cx="60" cy="66" r="50" fill="none" stroke="${m.color}" stroke-width="3" opacity=".5" stroke-dasharray="6 6"/>`;
  s += sides(g, m, st) + bottoms(g, m, st) + tops(g, m, ty, st);
  s += `<path d="${path}" fill="${m.color}"/>`;
  // 立体感：上の つや と 下の かげ（体の 形に きりぬき）
  s += `<clipPath id="c${UID}"><path d="${path}"/></clipPath><g clip-path="url(#c${UID})"><ellipse cx="78" cy="112" rx="56" ry="34" fill="${m.dark}" opacity=".22"/><ellipse cx="44" cy="${ty + 14}" rx="22" ry="13" fill="#fff" opacity=".38"/></g>`;
  s += `<path d="${path}" fill="none" ${stroke(m.dark)}/>`;
  s += pattern(g, m, ey, st) + face(g, ey, w);
  if (m.type === 'enemy') s += brows(ey, w);
  if (m.maou) s = `<circle cx="60" cy="66" r="58" fill="#3A2A6A" opacity=".18"/><path d="M14 40 q-10 30 12 56 M106 40 q10 30 -12 56" fill="none" stroke="#C8A8FF" stroke-width="3" opacity=".7"/>` + s + `<path d="M44 ${ey + 22} h32" stroke="${m.accent}" stroke-width="2.4" opacity=".7"/>`;
  if (st >= 2 || g.acc === 'costume') s += accessory(g, m, ty);
  return s;
}
function drawGenTy(m) { return (BODY[m.g.body] || BODY.round)[1]; }

const HAND_BODY = {
  doremi: 'M60 22 C84 44 94 60 94 76 a34 30 0 0 1 -68 0 C26 60 36 44 60 22z',
  kenban: 'M22 64 a34 34 0 0 1 76 0 v8 a34 34 0 0 1 -76 0z',
  pororisu: 'M18 72 a34 36 0 1 0 68 0 a34 36 0 1 0 -68 0z',
  fuepiyo: 'M24 70 a36 38 0 1 0 72 0 a36 38 0 1 0 -72 0z',
  taikon: 'M20 80 a40 24 0 1 0 80 0 a40 24 0 1 0 -80 0z',
  hamokura: 'M22 72 C22 30 98 30 98 72 z',
};
// ---------- ようふく（体の かたちに あわせて きる） ----------
function patDef(id, it) {
  const c = it.color, d = 'rgba(0,0,0,.18)', w = '#ffffff';
  const P = {
    border: `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c}"/><rect width="8" height="3" fill="${w}" opacity=".75"/></pattern>`,
    stripe: `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${c}"/><rect width="2" height="7" fill="${w}" opacity=".7"/></pattern>`,
    dot: `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${c}"/><circle cx="4.5" cy="4.5" r="1.8" fill="${w}"/></pattern>`,
    gingham: `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${w}"/><rect width="4" height="8" fill="${c}" opacity=".6"/><rect width="8" height="4" fill="${c}" opacity=".6"/></pattern>`,
    check: `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${c}"/><path d="M0 5h10M5 0v10" stroke="${d}" stroke-width="2"/></pattern>`,
    flower: `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${c}"/><circle cx="6" cy="6" r="2.6" fill="${w}"/><circle cx="6" cy="6" r="1" fill="#FFD54A"/></pattern>`,
    star: `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${c}"/><path d="M6 2l1.2 2.6 2.8.3-2 1.9.6 2.8L6 8.2 3.4 9.6 4 6.8 2 4.9l2.8-.3z" fill="${w}" opacity=".85"/></pattern>`,
  };
  return P[it.pat] || '';
}
const fillOf = (id, it) => (it.pat && it.pat !== 'plain' ? `url(#${id})` : it.color);
function clothesSvg(m, clothes, ty) {
  if (!clothes) return '';
  const body = m.type !== 'fusion' && m.type !== 'event' && m.type !== 'souji' && HAND_BODY[m.key] ? HAND_BODY[m.key] : (BODY[m.g?.body] || BODY.round)[0];
  const ey = m.type !== 'fusion' && HAND_BODY[m.key] ? HAND_TY[m.key] + 40 : (BODY[m.g?.body] || BODY.round)[2];
  const u = 'w' + UID, ol = 'stroke="rgba(42,34,51,.55)" stroke-width="1.6"';
  let defs = `<clipPath id="${u}b"><path d="${body}"/></clipPath>`, s = '';
  const get = (k) => clothes[k] || null;
  for (const k of ['top', 'bottom', 'dress', 'hat', 'shoes', 'acc']) { const it = get(k); if (it) defs += patDef(u + k, it); }
  const y1 = ey + 12, y2 = ey + 28;
  const dr = get('dress'), tp = get('top'), bt = get('bottom');
  if (dr) {
    s += `<g clip-path="url(#${u}b)"><rect x="0" y="${y1}" width="120" height="${120 - y1}" fill="${fillOf(u + 'dress', dr)}"/></g>`;
    const flare = dr.shape === 'tiered' ? `<path d="M26 ${y2 + 14} q34 10 68 0 l6 12 q-40 10 -80 0z" fill="${fillOf(u + 'dress', dr)}" ${ol}/><path d="M24 ${y2 + 20} q36 9 72 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>` : `<path d="M30 ${y2 + 14} q30 8 60 0 l6 12 q-36 9 -72 0z" fill="${fillOf(u + 'dress', dr)}" ${ol}/>`;
    s += flare;
    if (dr.shape === 'dress' || dr.shape === 'jumper') s += `<path d="M48 ${y1} l12 8 l12 -8" fill="#fff" ${ol}/>`;
  } else {
    if (bt) {
      s += `<g clip-path="url(#${u}b)"><rect x="0" y="${y2}" width="120" height="${120 - y2}" fill="${fillOf(u + 'bottom', bt)}"/></g>`;
      if (bt.shape === 'skirt' || bt.shape === 'tutu') s += `<path d="M28 ${y2 + 8} q32 8 64 0 l6 12 q-38 9 -76 0z" fill="${bt.shape === 'tutu' ? bt.color : fillOf(u + 'bottom', bt)}" opacity="${bt.shape === 'tutu' ? .8 : 1}" ${ol}/>`;
    }
    if (tp) {
      s += `<g clip-path="url(#${u}b)"><rect x="0" y="${y1}" width="120" height="${y2 - y1 + (bt ? 0 : 6)}" fill="${fillOf(u + 'top', tp)}"/>${tp.shape === 'cardigan' || tp.shape === 'jacket' ? `<path d="M60 ${y1} v${y2 - y1}" stroke="rgba(0,0,0,.3)" stroke-width="2"/><circle cx="56" cy="${y1 + 6}" r="1.6" fill="#fff"/><circle cx="56" cy="${y1 + 12}" r="1.6" fill="#fff"/>` : ''}</g>`;
      if (tp.shape === 'shirt' || tp.shape === 'blouse') s += `<path d="M48 ${y1} l12 7 l12 -7" fill="#fff" ${ol}/>`;
      if (tp.shape === 'hoodie') s += `<path d="M40 ${y1} q20 10 40 0" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="2.4"/>`;
      if (tp.shape === 'vest' || tp.shape === 'jacket') s += `<path d="M30 ${y1} h60" stroke="#fff" stroke-width="3" opacity=".6"/>`;
    }
  }
  const sh = get('shoes');
  if (sh) s += `<path d="M34 104 a10 6 0 0 1 20 0 z M66 104 a10 6 0 0 1 20 0 z" fill="${fillOf(u + 'shoes', sh)}" ${ol}/><rect x="33" y="103" width="22" height="4" rx="2" fill="${sh.shape === 'boots' ? sh.color : '#fff'}"/><rect x="65" y="103" width="22" height="4" rx="2" fill="${sh.shape === 'boots' ? sh.color : '#fff'}"/>`;
  const h = get('hat');
  if (h) {
    const f = fillOf(u + 'hat', h);
    const H = {
      cap: `<path d="M38 ${ty + 8} Q40 ${ty - 14} 60 ${ty - 14} Q80 ${ty - 14} 82 ${ty + 8}z" fill="${f}" ${ol}/><path d="M60 ${ty + 6} Q86 ${ty + 2} 98 ${ty + 10} Q86 ${ty + 14} 60 ${ty + 10}z" fill="${h.color}" ${ol}/>`,
      beanie: `<path d="M38 ${ty + 8} Q38 ${ty - 18} 60 ${ty - 18} Q82 ${ty - 18} 82 ${ty + 8}z" fill="${f}" ${ol}/><rect x="36" y="${ty + 2}" width="48" height="8" rx="4" fill="${h.color}" ${ol}/><circle cx="60" cy="${ty - 20}" r="5" fill="#fff" ${ol}/>`,
      bucket: `<path d="M42 ${ty + 6} L46 ${ty - 12} H74 L78 ${ty + 6}z" fill="${f}" ${ol}/><ellipse cx="60" cy="${ty + 7}" rx="28" ry="5" fill="${h.color}" ${ol}/>`,
      beret: `<ellipse cx="60" cy="${ty - 2}" rx="26" ry="10" fill="${f}" ${ol}/><path d="M60 ${ty - 12} v-5" stroke="${h.color}" stroke-width="3" stroke-linecap="round"/>`,
      ribbonband: `<path d="M34 ${ty + 12} Q60 ${ty - 6} 86 ${ty + 12}" fill="none" stroke="${h.color}" stroke-width="5" stroke-linecap="round"/><path d="M74 ${ty + 2} l-10 -8 v16z M74 ${ty + 2} l10 -8 v16z" fill="${f}" ${ol}/>`,
      straw: `<ellipse cx="60" cy="${ty + 6}" rx="34" ry="7" fill="#F2D48A" stroke="#A9740C" stroke-width="1.6"/><path d="M44 ${ty + 4} C44 ${ty - 14} 76 ${ty - 14} 76 ${ty + 4}z" fill="#F2D48A" stroke="#A9740C" stroke-width="1.6"/><path d="M45 ${ty} h30" stroke="${h.color}" stroke-width="4"/>`,
      earmuff: `<path d="M30 ${ty + 24} Q30 ${ty - 10} 60 ${ty - 10} Q90 ${ty - 10} 90 ${ty + 24}" fill="none" stroke="${h.color}" stroke-width="3"/><circle cx="28" cy="${ty + 26}" r="8" fill="${f}" ${ol}/><circle cx="92" cy="${ty + 26}" r="8" fill="${f}" ${ol}/>`,
    };
    s += H[h.shape] || H.cap;
  }
  const a = get('acc');
  if (a) {
    const f = fillOf(u + 'acc', a);
    const A = {
      scarf: `<path d="M34 ${y1 - 2} q26 8 52 0 v7 q-26 8 -52 0z" fill="${f}" ${ol}/>`,
      bag: `<path d="M84 ${y1 - 6} L94 ${y2 + 10}" stroke="${a.color}" stroke-width="2"/><rect x="88" y="${y2 + 6}" width="16" height="13" rx="4" fill="${f}" ${ol}/>`,
      bow: `<path d="M60 ${y1 - 1} l-9 -6 v12z M60 ${y1 - 1} l9 -6 v12z" fill="${f}" ${ol}/><circle cx="60" cy="${y1 - 1}" r="2.6" fill="${a.color}" ${ol}/>`,
      pearl: `<path d="M44 ${y1 - 2} q16 10 32 0" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="0.1 5.4" stroke-linecap="round"/>`,
    };
    s += A[a.shape] || A.bow;
  }
  return `<defs>${defs}</defs>${s}`;
}
/** なかまの え。stage 0〜2（だんかいで 大きく なる）。silhouette：まだ つかまえて いない（かげ だけ） */
export function art(mon, stage = 0, { silhouette = false, size = 120, wear = '', clothes = null } = {}) {
  const m = typeof mon === 'number' ? MONSTERS[mon] : typeof mon === 'string' ? MONSTERS.find((x) => x.key === mon) : mon;
  const sc = [0.74, 0.88, 1][stage] || 1;
  UID++;
  const hand = m.type !== 'fusion' && m.type !== 'event' && m.type !== 'souji' && DRAW[m.key];
  let inner = (silhouette ? '' : `<ellipse cx="60" cy="110" rx="30" ry="5" fill="#2A2233" opacity=".12"/>`) + (hand ? DRAW[m.key](m, stage) : drawGen(m, stage));
  if (hand && !silhouette) inner += `<ellipse cx="44" cy="${HAND_TY[m.key] + 24}" rx="9" ry="5" transform="rotate(-25 44 ${HAND_TY[m.key] + 24})" fill="#fff" opacity=".45"/>`;
  if (clothes && !silhouette) inner += clothesSvg(m, clothes, hand ? HAND_TY[m.key] : drawGenTy(m));
  if (wear && m.type !== 'event') inner += costume(wear, m.type !== 'fusion' && DRAW[m.key] ? HAND_TY[m.key] : drawGenTy(m));
  if (stage >= 2 && !silhouette) inner += sparkle(14, 18, 1) + sparkle(106, 22, .8) + sparkle(104, 100, .7);
  const t = `translate(60 ${60 + (1 - sc) * 30}) scale(${sc}) translate(-60 -60)`;
  const sil = silhouette ? ' style="filter:brightness(0) opacity(.28)"' : '';
  return `<svg class="mon" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${silhouette ? 'まだ みつけて いない なかま' : m.names[stage]}"><g transform="${t}"${sil}>${inner}</g></svg>`;
}
/** つかまえる ための「おんぷの シャボンだま」 */
export const bubbleSvg = (size = 120) => `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="#BFE8FF" fill-opacity=".45" stroke="#5DB7E8" stroke-width="3"/><path d="M30 44 a34 34 0 0 1 22 -20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${note(66, 70, 1.6, '#3A7FC0')}</svg>`;

// ---------- れんしゅう トレーナー（子どもごとに いろを えらべる・オリジナル） ----------
export const TRAINER_COLORS = Object.freeze({
  hat: ['#E8483C', '#3C7BB5', '#2C7D50', '#7B4596', '#F2A65A', '#F28AB2'],
  shirt: ['#5DB7E8', '#FFD54A', '#9FD3A8', '#FF9FAE', '#B79AE8', '#FFFFFF'],
  hair: ['#3A2A22', '#7A5530', '#2A2233', '#B0621C'],
});
export const defaultTrainer = (child) => ({ child1: { hat: 4, shirt: 0, hair: 0 }, child2: { hat: 2, shirt: 1, hair: 1 }, child3: { hat: 5, shirt: 4, hair: 0 } }[child] || { hat: 0, shirt: 0, hair: 0 });
export function trainerSvg(t = {}, size = 96, { throwing = false } = {}) {
  const C = TRAINER_COLORS, hat = C.hat[t.hat] || C.hat[0], shirt = C.shirt[t.shirt] || C.shirt[0], hair = C.hair[t.hair] || C.hair[0];
  const arm = throwing ? `<path d="M74 70 q14 -10 18 -26" fill="none" stroke="#FFD9B8" stroke-width="8" stroke-linecap="round"/>` : `<path d="M74 72 q10 8 12 18" fill="none" stroke="#FFD9B8" stroke-width="8" stroke-linecap="round"/>`;
  return `<svg class="trainer" viewBox="0 0 120 140" width="${size}" height="${size * 140 / 120}" role="img" aria-label="トレーナー">
<ellipse cx="60" cy="134" rx="30" ry="5" fill="#2A2233" opacity=".12"/>
<rect x="44" y="104" width="12" height="26" rx="5" fill="#3C4A6A"/><rect x="64" y="104" width="12" height="26" rx="5" fill="#3C4A6A"/>
<ellipse cx="50" cy="131" rx="9" ry="5" fill="#2A2233"/><ellipse cx="70" cy="131" rx="9" ry="5" fill="#2A2233"/>
<rect x="30" y="66" width="16" height="30" rx="7" fill="#E8C3A0" stroke="#946A45" stroke-width="2"/>
<path d="M40 66 Q60 58 80 66 L82 108 Q60 114 38 108z" fill="${shirt}" stroke="#4A5468" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M60 72 l3 6 l6 1 l-4.5 4 l1 6 l-5.5 -3 l-5.5 3 l1 -6 l-4.5 -4 l6 -1z" fill="#FFD54A" stroke="#B08A12" stroke-width="1"/>
<path d="M46 72 q-10 8 -12 18" fill="none" stroke="#FFD9B8" stroke-width="8" stroke-linecap="round"/>${arm}
<circle cx="60" cy="42" r="22" fill="#FFD9B8" stroke="#C8946A" stroke-width="2"/>
<path d="M38 42 q2 -14 22 -16 q20 2 22 16 q-6 -6 -10 -6 q-4 4 -12 2 q-8 4 -14 0z" fill="${hair}"/>
<path d="M36 34 Q38 14 60 14 Q82 14 84 34z" fill="${hat}" stroke="#2A2233" stroke-width="2" stroke-linejoin="round"/>
<path d="M58 34 Q84 30 98 38 Q84 42 58 38z" fill="${hat}" stroke="#2A2233" stroke-width="2" stroke-linejoin="round"/>
<g transform="translate(55 22) scale(.55)"><ellipse cx="0" cy="0" rx="5" ry="3.8" transform="rotate(-20)" fill="#fff"/><path d="M4 -1 V-18 q6 2 8 8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>
<ellipse cx="52" cy="45" rx="3" ry="3.6" fill="#2A2233"/><ellipse cx="68" cy="45" rx="3" ry="3.6" fill="#2A2233"/>
<circle cx="51" cy="43.6" r="1.1" fill="#fff"/><circle cx="67" cy="43.6" r="1.1" fill="#fff"/>
<ellipse cx="46" cy="52" rx="4" ry="2.4" fill="#FF7FA0" opacity=".5"/><ellipse cx="74" cy="52" rx="4" ry="2.4" fill="#FF7FA0" opacity=".5"/>
<path d="M55 54 q5 5 10 0" fill="none" stroke="#2A2233" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;
}
/** つかまえる ための「メロディボール」（ほしの まどと おんぷ・オリジナル） */
export function melodyBall(size = 44, color = '#5DB7E8') {
  return `<svg class="mball" viewBox="0 0 60 60" width="${size}" height="${size}" aria-hidden="true">
<circle cx="30" cy="30" r="26" fill="${color}" stroke="#2A2233" stroke-width="2.5"/>
<circle cx="30" cy="30" r="26" fill="url(#mbg)" opacity="0"/>
<path d="M30 12 L34.6 23.6 L47 24.4 L37.4 32.2 L40.6 44.4 L30 37.6 L19.4 44.4 L22.6 32.2 L13 24.4 L25.4 23.6Z" fill="#FFF6C8" stroke="#B08A12" stroke-width="1.8" stroke-linejoin="round"/>
<g transform="translate(28 34) scale(.6)"><ellipse cx="0" cy="0" rx="5" ry="3.8" transform="rotate(-20)" fill="#B08A12"/><path d="M4 -1 V-16 q6 2 8 8" fill="none" stroke="#B08A12" stroke-width="2.6" stroke-linecap="round"/></g>
<path d="M14 18 a20 20 0 0 1 12 -9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
</svg>`;
}

// ---------- しまの ちず（10この しま ＝ 1へん） ----------
const ISLE_POS = [[70, 238], [170, 186], [270, 236], [370, 176], [470, 230], [575, 176], [680, 222], [690, 96], [560, 72], [400, 80]];
export function islandMap(chapter, cleared, current, { emojiOf = () => '', nameOf = () => '', trainer = '' } = {}) {
  const c = chapter;
  let s = `<svg class="rmap" viewBox="0 0 760 300" role="img" aria-label="${c.name}の ちず"><defs><radialGradient id="rsea" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${c.sea}" stop-opacity=".75"/><stop offset="1" stop-color="${c.sea}"/></radialGradient></defs>`;
  s += `<rect width="760" height="300" rx="22" fill="url(#rsea)"/>`;
  for (let i = 0; i < 14; i++) s += `<path d="M${(i * 131) % 740 + 10} ${(i * 67) % 280 + 12} q8 -6 16 0 q8 6 16 0" fill="none" stroke="#fff" stroke-width="2" opacity=".45"/>`;
  s += `<path d="M${ISLE_POS.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" opacity=".9"/>`;
  ISLE_POS.forEach(([x, y], k) => {
    const done = k < cleared, cur = k === current, boss = k === 9;
    const rr = boss ? 40 : 30;
    s += `<g class="risle${done ? ' done' : ''}${cur ? ' cur' : ''}" data-k="${k}">`;
    s += `<ellipse cx="${x}" cy="${y + 8}" rx="${rr + 8}" ry="${rr * .5 + 6}" fill="#F7E3B5" opacity=".9"/>`;
    s += `<path d="M${x - rr} ${y + 6} C${x - rr} ${y - rr * .9} ${x + rr} ${y - rr * .9} ${x + rr} ${y + 6} Q${x} ${y + rr * .55} ${x - rr} ${y + 6}z" fill="${c.land}" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`;
    s += `<text x="${x}" y="${y - 2}" text-anchor="middle" font-size="${boss ? 30 : 24}">${done ? '🚩' : emojiOf(k)}</text>`;
    s += `<text x="${x}" y="${y + rr * .5 + 26}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" stroke="rgba(0,0,0,.5)" stroke-width="3.4" paint-order="stroke">${nameOf(k)}</text>`;
    s += `</g>`;
  });
  if (trainer && current >= 0 && current < 10) { const [x, y] = ISLE_POS[current]; s += `<g transform="translate(${x - 18} ${y - 84})">${trainer.replace('<svg class="trainer"', '<svg class="trainer" x="0" y="0"')}</g>`; }
  return s + '</svg>';
}
