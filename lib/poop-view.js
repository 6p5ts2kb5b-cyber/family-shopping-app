// うんちチェック：親のアプリの画面（今日のカード・一覧・印刷・送る）。保存先（store）は呼ぶ側が渡す。
// store.subscribe(unsubs, {map, error}) / set(date, child, slot, result, by) / clear(date, child, slot)
import { POOP, POOP_KIDS, POOP_RESULTS, POOP_SLOTS, SLOT, poopId, poopMap, poopRows, poopCounts, noneStreak, poopText, fmtDay, addDays, dowOf } from './poop.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KID_COLOR = { child1: '#5B3A8C', child2: '#0F5E66', child3: '#9A2F5A' };
const DEF = { child1: '子ども1', child2: '子ども2', child3: '子ども3' };
const WEEKS = 4, MAX_BACK = 12;   // 一覧は4週ずつ、12週前まで

const CSS = `
#poopCard .head{display:flex;align-items:center;justify-content:space-between;gap:8px}
#poopCard .head h2{margin:0;font-size:16px}
#poopCard .plink{border:0;background:none;color:var(--green);font:inherit;font-size:15px;font-weight:700;min-height:44px;padding:0 4px}
.prow{display:grid;gap:4px;padding:8px 0;border-top:1px dashed var(--line2)}
.prow:first-of-type{border-top:0}
.prow .pn{font-weight:800;font-size:15px;overflow-wrap:anywhere}
.prow .pn small{margin-left:8px;font-size:12px;font-weight:700;color:#9A1F18}
.pslot{display:grid;grid-template-columns:1.6em minmax(0,1fr);gap:4px;align-items:center}
.pslot>b{font-size:13px;color:var(--muted);text-align:center}
.pseg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.pseg button{min-height:44px;border-radius:10px;border:1px solid var(--line2);background:var(--card);font:inherit;font-size:14px;white-space:nowrap;font-weight:700;color:var(--ink);padding:0 2px;line-height:1.2}
.pseg button[aria-pressed=true]{background:var(--pc);border-color:var(--pc);color:#fff}
.ppage{position:fixed;inset:0;z-index:35;background:#F7F3EA;overflow-y:auto;overscroll-behavior:contain}
.ppage .pwrap{max-width:760px;margin:0 auto;padding:max(10px,env(safe-area-inset-top)) 16px max(32px,env(safe-area-inset-bottom));display:grid;gap:12px}
.pbar{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pbar h1{margin:0;font-size:22px;font-weight:900}
.pbar button{min-height:44px;padding:0 14px;border:0;border-radius:12px;background:#ECE7DA;font:inherit;font-size:15px;font-weight:700;color:var(--ink)}
.pnav{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pnav b{text-align:center;font-size:15px}
.pnav button{flex:none;white-space:nowrap;min-height:44px;border:0;background:none;color:var(--green);font:inherit;font-size:15px;font-weight:700;padding:0 6px}
.pnav button:disabled{color:#B9C3BC}
.pacts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pacts button{min-height:48px;border-radius:14px;border:1px solid var(--line2);background:var(--card);color:var(--green);font:inherit;font-size:15px;font-weight:800}
.psum{background:var(--card);border-radius:18px;padding:12px 14px;display:grid;gap:6px}
.psum h2{margin:0;font-size:13px;color:var(--muted);letter-spacing:.08em}
.psum table{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}
.psum th,.psum td{padding:4px 2px;text-align:center;border-bottom:1px solid #EFEBE2}
.psum thead th{font-weight:700;color:var(--muted);font-size:12px}
.psum th[scope=row]{text-align:left;font-weight:800;overflow-wrap:anywhere}
.psum td{font-weight:800;font-variant-numeric:tabular-nums}
.ptable-wrap{background:var(--card);border-radius:18px;padding:6px 8px;overflow-x:auto}
.ptable{width:100%;border-collapse:collapse;font-size:14px;table-layout:fixed}
.ptable col.pd{width:6.6em}
.ptable th,.ptable td{padding:3px 2px;text-align:center;border-bottom:1px solid #EFEBE2}
.ptable thead th{font-size:14px;padding:8px 2px;position:sticky;top:0;background:var(--card)}
.ptable th[scope=row]{text-align:left;white-space:nowrap;font-weight:700;padding-left:4px}
.ptable tr.sun th[scope=row]{color:#B3261E}.ptable tr.sat th[scope=row]{color:#1D4E82}
.ptable tr.today{background:#FFF8E3}
.pcells{display:grid;gap:2px}
.pcell{width:100%;min-height:30px;border-radius:9px;border:1px dashed #D8D2C4;background:transparent;font:inherit;font-size:13px;font-weight:800;color:#9A9384}
.pcell b{font-weight:700;color:#9A9384;margin-right:2px}.pcell.on b{color:inherit;opacity:.75}
.pcell.on{border:0;background:var(--ps);color:var(--pc)}
.pchoose{position:fixed;left:0;right:0;bottom:0;z-index:37;max-width:640px;margin:0 auto;background:var(--card);border-radius:22px 22px 0 0;padding:16px 16px max(16px,env(safe-area-inset-bottom));display:grid;gap:10px;box-shadow:0 -8px 30px rgba(0,0,0,.18)}
.pchoose h2{margin:0;font-size:18px}
.pchoose .pbig{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pchoose .pbig button{min-height:56px;border-radius:14px;border:2px solid var(--pc);background:var(--ps);color:var(--pc);font:inherit;font-size:17px;font-weight:900}
.pchoose .pbig button[aria-pressed=true]{background:var(--pc);color:#fff}
.pchoose .prow2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pchoose .prow2 button{min-height:48px;border-radius:12px;border:1px solid var(--line2);background:#fff;font:inherit;font-size:15px;font-weight:700;color:var(--ink)}
.pchoose .prow2 .pdel{color:#9A1F18}
.pveil{position:fixed;inset:0;z-index:36;background:rgba(20,28,24,.35)}
.pnote{margin:0;font-size:12px;color:var(--muted)}
#poopPrintRoot{display:none}
@media print{@page{size:A4;margin:12mm}body.pprinting>*:not(#poopPrintRoot){display:none!important}body.pprinting{background:#fff!important}body.pprinting #poopPrintRoot{display:block!important}}
.pprint{font-family:"Hiragino Sans","Noto Sans JP",system-ui,sans-serif;color:#1F2A24;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pprint h1{font-size:16pt;margin:0 0 1mm}.pprint p{font-size:9.5pt;margin:0 0 2.5mm}
.pprint table{width:100%;border-collapse:collapse;font-size:9.5pt;table-layout:fixed}.pprint th,.pprint td{border:1px solid #CFC8B8;padding:.9mm 1mm;text-align:center;line-height:1.25}
.pprint thead th{background:#F4F1EA}.pprint thead .pk{font-size:11pt;border-bottom:2px solid var(--kc)}.pprint thead .pk1{border-left:2px solid #8F887A}
.pprint .pd{width:24mm}.pprint th[scope=row]{text-align:left;white-space:nowrap;font-weight:700}
.pprint td.am{border-left:2px solid #8F887A}
.pprint td{color:#B3AC9C}.pprint td.on{background:var(--ps);color:var(--pc);font-weight:700}.pprint .psumt td{color:#1F2A24}
.pprint tr.sun th[scope=row]{color:#B42318}.pprint tr.sat th[scope=row]{color:#1F5FA8}
.pprint tr.wk td,.pprint tr.wk th{border-top:2px solid #8F887A}
.pprint h2{font-size:11pt;margin:4mm 0 1.5mm}
.pprint .psumt td,.pprint .psumt th{padding:.8mm 1.5mm}
.pprint .pfoot{margin-top:2mm;font-size:8.5pt;color:#6E6A5E}
`;

export function installPoop(ctx) {
  const { store, toast, mount, names: getNames, today, user } = ctx;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const page = Object.assign(document.createElement('div'), { id: 'poopPage', className: 'ppage', hidden: true });
  page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true'); page.setAttribute('aria-label', 'うんちの記録');
  const printRoot = Object.assign(document.createElement('div'), { id: 'poopPrintRoot' });
  document.body.append(page, printRoot);
  const S = { map: {}, loaded: false, rulesOk: true, back: 0, choose: null };
  const nm = (c) => getNames()[c] || DEF[c];
  const by = () => 'p:' + String(user() || '').split('@')[0].slice(0, 30);

  function subscribe(unsubs) {
    S.rulesOk = true;
    store.subscribe(unsubs, {
      map: (m) => { S.map = m; S.loaded = true; S.rulesOk = true; draw(); },
      error: (e) => { console.warn('poop', e?.code); if (e?.code === 'permission-denied') { S.rulesOk = false; draw(); } },
    });
    unsubs.push(() => { S.map = {}; S.loaded = false; closePage(); });
  }
  const seg = (date, c, sl) => `<div class="pslot"><b>${SLOT[sl].label}</b><div class="pseg" role="group" aria-label="${esc(nm(c))}の${SLOT[sl].label}のうんち">${POOP_RESULTS.map((r) => `<button type="button" data-p="set" data-d="${date}" data-c="${c}" data-s="${sl}" data-r="${r}" aria-pressed="${S.map[poopId(date, c, sl)] === r}" style="--pc:${POOP[r].color}">${POOP[r].label}</button>`).join('')}</div></div>`;
  function drawCard() {
    if (!mount) return;
    const t = today();
    const head = `<div class="head"><h2 id="hPoop">うんちチェック <small style="font-size:13px;color:var(--muted);font-weight:700">${esc(fmtDay(t))}</small></h2><button type="button" class="plink" data-p="open">一覧 ›</button></div>`;
    if (!S.rulesOk) { mount.innerHTML = head + '<p class="alert">うんちチェックを使うには、Firebaseのルールの更新が必要です（設定ページの手順で1回だけ）。</p>'; return; }
    mount.innerHTML = head + POOP_KIDS.map((c) => {
      const st = noneStreak(S.map, c, t);
      return `<div class="prow"><span class="pn" style="color:${KID_COLOR[c]}">${esc(nm(c))}${st >= 2 ? `<small>${st}日 出ていません</small>` : ''}</span>${POOP_SLOTS.map((sl) => seg(t, c, sl)).join('')}</div>`;
    }).join('') + '<p class="pnote">朝と夕方に1回ずつ記録します。子ども用タブレットの「あさ」「ゆうがた」でも、子どもが自分で押せます。</p>';
  }
  function drawPage() {
    if (page.hidden) return;
    const t = today(), end = addDays(t, -S.back * 7), rows = poopRows(S.map, end, WEEKS * 7), cnt = poopCounts(rows);
    const y = page.scrollTop;
    page.innerHTML = `<div class="pwrap">
      <div class="pbar"><h1>うんちの記録</h1><button type="button" data-p="close">閉じる</button></div>
      <div class="pnav"><button type="button" data-p="older"${S.back + WEEKS > MAX_BACK ? ' disabled' : ''}>‹ 前の4週</button><b>${esc(fmtDay(rows[rows.length - 1].date))}〜${esc(fmtDay(rows[0].date))}</b><button type="button" data-p="newer"${S.back <= 0 ? ' disabled' : ''}>次の4週 ›</button></div>
      <div class="pacts"><button type="button" data-p="print">印刷</button><button type="button" data-p="share">送る（文章）</button></div>
      <section class="psum" aria-label="4週間の合計"><h2>この4週間の合計（回数・朝と夕）</h2><table><thead><tr><th scope="col"></th>${POOP_RESULTS.map((r) => `<th scope="col" style="color:${POOP[r].color}">${POOP[r].label}</th>`).join('')}<th scope="col">記録なし</th></tr></thead><tbody>${POOP_KIDS.map((c) => `<tr><th scope="row" style="color:${KID_COLOR[c]}">${esc(nm(c))}</th>${POOP_RESULTS.map((r) => `<td style="color:${POOP[r].color}">${cnt[c][r]}</td>`).join('')}<td>${cnt[c].blank}</td></tr>`).join('')}</tbody></table></section>
      <div class="ptable-wrap"><table class="ptable"><colgroup><col class="pd">${POOP_KIDS.map(() => '<col>').join('')}</colgroup><thead><tr><th scope="col">日にち</th>${POOP_KIDS.map((c) => `<th scope="col" style="color:${KID_COLOR[c]}">${esc(nm(c))}</th>`).join('')}</tr></thead><tbody>
      ${rows.map((r) => { const w = dowOf(r.date); return `<tr class="${r.date === t ? 'today' : ''}${w === 0 ? ' sun' : w === 6 ? ' sat' : ''}"><th scope="row">${esc(fmtDay(r.date))}</th>${POOP_KIDS.map((c) => `<td><div class="pcells">${POOP_SLOTS.map((sl) => { const v = r.cells[c][sl]; return `<button type="button" class="pcell${v ? ' on' : ''}" data-p="cell" data-d="${r.date}" data-c="${c}" data-s="${sl}" style="${v ? `--pc:${POOP[v].color};--ps:${POOP[v].soft}` : ''}" aria-label="${esc(fmtDay(r.date))} ${esc(nm(c))} ${SLOT[sl].label}：${v ? POOP[v].label : '記録なし'}"><b>${SLOT[sl].label}</b>${v ? POOP[v].cell : '―'}</button>`; }).join('')}</div></td>`).join('')}</tr>`; }).join('')}
      </tbody></table></div>
      <p class="pnote">「出ず」＝出なかった、「―」＝記録なし。マスを押すと、記録を直したり消したりできます。</p>
    </div>${S.choose ? chooseHtml() : ''}`;
    page.scrollTop = y;
  }
  function chooseHtml() {
    const { date, child, slot } = S.choose, cur = S.map[poopId(date, child, slot)] || '';
    return `<div class="pveil" data-p="cancel"></div><section class="pchoose" role="dialog" aria-label="うんちの記録を直す"><h2>${esc(fmtDay(date))} ${SLOT[slot].label} ${esc(nm(child))}</h2>
      <div class="pbig">${POOP_RESULTS.map((r) => `<button type="button" data-p="pick" data-r="${r}" aria-pressed="${cur === r}" style="--pc:${POOP[r].color};--ps:${POOP[r].soft}">${POOP[r].label}</button>`).join('')}</div>
      <div class="prow2"><button type="button" class="pdel" data-p="clear"${cur ? '' : ' disabled'}>記録を消す</button><button type="button" data-p="cancel">やめる</button></div></section>`;
  }
  function draw() { drawCard(); drawPage(); }
  function openPage() { page.hidden = false; document.documentElement.style.overflow = 'hidden'; S.back = 0; S.choose = null; drawPage(); page.scrollTop = 0; }
  function closePage() { page.hidden = true; page.innerHTML = ''; S.choose = null; document.documentElement.style.overflow = ''; }
  async function setResult(date, child, slot, result) {
    const k = poopId(date, child, slot), prev = S.map[k];
    if (prev === result) return;
    S.map = { ...S.map, [k]: result }; draw();
    if (!(await store.set(date, child, slot, result, by()))) { S.map = { ...S.map }; if (prev) S.map[k] = prev; else delete S.map[k]; draw(); }
  }
  async function clearResult(date, child, slot) {
    const k = poopId(date, child, slot), prev = S.map[k]; if (!prev) return;
    const m = { ...S.map }; delete m[k]; S.map = m; draw();
    if (!(await store.clear(date, child, slot))) { S.map = { ...S.map, [k]: prev }; draw(); }
  }
  function doPrint() {
    const t = today(), end = addDays(t, -S.back * 7), rows = poopRows(S.map, end, WEEKS * 7);
    // 子ども3人 × 朝・夕。古い日が上、日曜の上に太線、記録は色つき。下に合計（回数）
    const KC = { child1: '#7B5BB5', child2: '#1F8A8A', child3: '#C44E7E' };
    const cnt = poopCounts(rows);
    const cell = (v, sl) => `<td class="${sl}${v ? ' on' : ''}"${v ? ` style="--pc:${POOP[v].color};--ps:${POOP[v].soft}"` : ''}>${v ? POOP[v].label : '―'}</td>`;
    printRoot.innerHTML = `<div class="pprint"><h1>うんちの記録</h1><p>${esc(fmtDay(rows[rows.length - 1].date))}〜${esc(fmtDay(rows[0].date))}（4週間）　朝・夕それぞれ　硬い／普通／柔らかい／出なかった　（―＝記録なし）</p>` +
      `<table><colgroup><col class="pd">${POOP_KIDS.map(() => '<col><col>').join('')}</colgroup><thead><tr><th rowspan="2">日にち</th>${POOP_KIDS.map((c) => `<th colspan="2" class="pk pk1" style="--kc:${KC[c]};color:${KC[c]}">${esc(nm(c))}</th>`).join('')}</tr>` +
      `<tr>${POOP_KIDS.map(() => POOP_SLOTS.map((sl) => `<th${sl === 'am' ? ' class="pk1"' : ''}>${SLOT[sl].label}</th>`).join('')).join('')}</tr></thead>` +
      `<tbody>${[...rows].reverse().map((r, i) => { const w = dowOf(r.date); return `<tr class="${w === 0 ? 'sun' : w === 6 ? 'sat' : ''}${w === 0 && i > 0 ? ' wk' : ''}"><th scope="row">${esc(fmtDay(r.date))}</th>${POOP_KIDS.map((c) => POOP_SLOTS.map((sl) => cell(r.cells[c][sl], sl)).join('')).join('')}</tr>`; }).join('')}</tbody></table>` +
      `<h2>合計（回数・朝と夕）</h2><table class="psumt"><thead><tr><th></th>${POOP_RESULTS.map((x) => `<th>${POOP[x].label}</th>`).join('')}<th>記録なし</th></tr></thead><tbody>${POOP_KIDS.map((c) => `<tr><th scope="row" style="color:${KC[c]}">${esc(nm(c))}</th>${POOP_RESULTS.map((x) => `<td>${cnt[c][x]}</td>`).join('')}<td>${cnt[c].blank}</td></tr>`).join('')}</tbody></table>` +
      `<p class="pfoot">印刷した日：${esc(fmtDay(t))}</p></div>`;
    document.body.classList.add('pprinting');
    const done = () => { document.body.classList.remove('pprinting'); removeEventListener('afterprint', done); };
    addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); toast('印刷できませんでした'); }
    setTimeout(() => { if (!matchMedia('print').matches) done(); }, 1500);
  }
  async function doShare() {
    const t = today(), rows = poopRows(S.map, addDays(t, -S.back * 7), WEEKS * 7);
    const text = poopText(rows, getNames());
    try { if (navigator.share) { await navigator.share({ title: 'うんちの記録', text }); return; } } catch (e) { if (e?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('記録の文章をコピーしました'); } catch { toast('コピーできませんでした'); }
  }
  const onClick = (ev) => {
    const b = ev.target.closest('[data-p]'); if (!b || b.disabled) return;
    const a = b.dataset.p;
    if (a === 'set') setResult(b.dataset.d, b.dataset.c, b.dataset.s, b.dataset.r);
    else if (a === 'open') openPage();
    else if (a === 'close') closePage();
    else if (a === 'older') { S.back = Math.min(MAX_BACK - WEEKS, S.back + WEEKS); drawPage(); }
    else if (a === 'newer') { S.back = Math.max(0, S.back - WEEKS); drawPage(); }
    else if (a === 'cell') { S.choose = { date: b.dataset.d, child: b.dataset.c, slot: b.dataset.s }; drawPage(); }
    else if (a === 'pick') { const c = S.choose; S.choose = null; setResult(c.date, c.child, c.slot, b.dataset.r); drawPage(); }
    else if (a === 'clear') { const c = S.choose; S.choose = null; clearResult(c.date, c.child, c.slot); drawPage(); }
    else if (a === 'cancel') { S.choose = null; drawPage(); }
    else if (a === 'print') doPrint();
    else if (a === 'share') doShare();
  };
  mount?.addEventListener('click', onClick);
  page.addEventListener('click', onClick);
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !page.hidden) { if (S.choose) { S.choose = null; drawPage(); } else closePage(); } });
  draw();
  return { subscribe, redraw: draw, close: closePage };
}

/** Firestore を使う保存先（GitHub版）。from 日以降だけ読む */
export function firestorePoopStore(db, fs, write, fromDay) {
  const { collection, doc, onSnapshot, setDoc, deleteDoc, serverTimestamp, query, where } = fs;
  let legacy = new Set();
  return {
    subscribe(unsubs, on) {
      unsubs.push(onSnapshot(query(collection(db, 'poopLogs'), where('date', '>=', fromDay())), (snap) => {
        legacy = new Set(snap.docs.filter((d) => !/__(am|pm)$/.test(d.id)).map((d) => d.id));
        on.map(poopMap(snap.docs.map((d) => d.data())));
      }, on.error));
    },
    // 前の形（slot なし＝夕）の記録があれば、夕を直したり消したりするときに一緒に消す
    set(date, child, slot, result, by) { const old = slot === 'pm' && legacy.has(`${date}__${child}`); return write(async () => { await setDoc(doc(db, 'poopLogs', poopId(date, child, slot)), { date, child, slot, result, by, at: serverTimestamp() }); if (old) await deleteDoc(doc(db, 'poopLogs', `${date}__${child}`)); }); },
    clear(date, child, slot) { const old = slot === 'pm' && legacy.has(`${date}__${child}`); return write(async () => { await deleteDoc(doc(db, 'poopLogs', poopId(date, child, slot))); if (old) await deleteDoc(doc(db, 'poopLogs', `${date}__${child}`)); }); },
  };
}
