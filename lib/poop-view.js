// うんちチェック：親のアプリの画面（今日のカード・一覧・印刷・送る）。保存先（store）は呼ぶ側が渡す。
// store.subscribe(unsubs, {map, error}) / set(date, child, slot, result, by) / clear(date, child, slot)
import { ALL_SLOTS, monthDays, SECOND, OUT_RESULTS, slotText, POOP, POOP_KIDS, POOP_RESULTS, POOP_SLOTS, SLOT, poopId, poopMap, poopRows, poopCounts, noneStreak, poopText, fmtDay, addDays, dowOf, ymOf, fmtMonth, recentMonths, poopMonthRows, poopDayStats } from './poop.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KID_COLOR = { child1: '#5B3A8C', child2: '#0F5E66', child3: '#9A2F5A' };
const DEF = { child1: '子ども1', child2: '子ども2', child3: '子ども3' };
const WEEKS = 4, MAX_BACK = 12;   // 一覧は4週ずつ、12週前まで
const CARD_BACK = 31;              // カードは31日前まで「前の日」で戻れる

const CSS = `
#poopCard .head{display:flex;align-items:center;justify-content:space-between;gap:8px}
#poopCard .head h2{margin:0;font-size:16px}
.pday{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:6px;margin:2px 0 4px}
.pday button{min-height:44px;min-width:44px;border-radius:12px;border:1px solid var(--line2);background:var(--card);color:var(--green);font:inherit;font-size:14px;font-weight:800;padding:0 10px}
.pday button:disabled{opacity:.35}
.pday .pdl{text-align:center;font-size:15px;font-weight:800;line-height:1.25}
.pday .pdl small{display:block;font-size:12px;font-weight:700;color:var(--muted)}
.pday.past .pdl{background:#FFF3CD;color:#7A5200;border-radius:10px;padding:3px 6px}.pday.past .pdl small{color:#7A5200}
#poopCard .plink{border:0;background:none;color:var(--green);font:inherit;font-size:15px;font-weight:700;min-height:44px;padding:0 4px}
.prow{display:grid;gap:4px;padding:8px 0;border-top:1px dashed var(--line2)}
.prow:first-of-type{border-top:0}
.prow .pn{font-weight:800;font-size:15px;overflow-wrap:anywhere}
.prow .pn small{margin-left:8px;font-size:12px;font-weight:700;color:#9A1F18}
.pslot{display:grid;grid-template-columns:2.4em minmax(0,1fr);gap:4px;align-items:center}
.pslot>b{font-size:13px;color:var(--muted);text-align:center}
.pslot.two>b{font-size:10.5px;line-height:1.1;white-space:nowrap;letter-spacing:-.04em}
.pseg.three{grid-template-columns:repeat(3,minmax(0,1fr)) 44px}
.pseg .px{color:#9A1F18;font-size:16px}
.pslot.two{margin-top:-2px}
.pslot.two.off{opacity:.42}.pslot.two.off button{cursor:default}
.padd2{justify-self:start;margin-left:calc(1.6em + 4px);min-height:34px;border-radius:10px;border:1px dashed var(--line2);background:none;color:var(--green);font:inherit;font-size:13px;font-weight:800;padding:0 10px}
.pseg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.pseg button{min-height:44px;border-radius:10px;border:1px solid var(--line2);background:var(--card);font:inherit;font-size:clamp(12px,3.6vw,14px);word-break:keep-all;overflow-wrap:normal;font-weight:700;color:var(--ink);padding:2px 1px;line-height:1.15;min-width:0;overflow:hidden;letter-spacing:-.03em}   /* 入りきらないときは「出な／かった」の2行に */
.pseg button[aria-pressed=true]{background:var(--pc);border-color:var(--pc);color:#fff}
.ppage{position:fixed;inset:0;z-index:35;background:#F7F3EA;overflow-y:auto;overscroll-behavior:contain}
.ppage .pwrap{max-width:760px;margin:0 auto;padding:max(10px,env(safe-area-inset-top)) 16px max(32px,env(safe-area-inset-bottom));display:grid;gap:12px}
.pbar{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pbar h1{margin:0;font-size:22px;font-weight:900}
.pbar button{min-height:44px;padding:0 14px;border:0;border-radius:12px;background:#ECE7DA;font:inherit;font-size:15px;font-weight:700;color:var(--ink)}
.pview{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:var(--track,#F2F0EA)}
.pview button{min-height:44px;border:0;border-radius:11px;background:none;font:inherit;font-size:15px;font-weight:800;color:var(--muted)}
.pview button[aria-pressed=true]{background:var(--card);color:var(--green);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.pcal{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed}
.pcal th{font-size:12px;font-weight:800;color:var(--muted);padding:2px 0}.pcal th.sun{color:#B42318}.pcal th.sat{color:#1F5FA8}
.pcal td{padding:0;vertical-align:top}
.pcal .pcd{width:100%;min-height:82px;border-radius:10px;border:1px solid var(--line2);background:var(--card);padding:3px 2px;display:grid;gap:2px;align-content:start;font:inherit;color:inherit;text-align:center}
.pcal .pcd:disabled{opacity:.4}
.pcal .pcd.today{border:2px solid #F4B942;background:#FFF8E1}
.pcal .pcd .n{font-size:13px;font-weight:800;line-height:1.1}.pcal .sun .n{color:#B42318}.pcal .sat .n{color:#1F5FA8}
.pcal .pcd i{display:block;font-style:normal;height:16px;line-height:16px;border-radius:5px;font-size:11px;font-weight:900;color:#fff;background:var(--kc)}
.pcal .pcd i.none{background:#fff;color:var(--kc);box-shadow:inset 0 0 0 1.5px var(--kc)}
.pcal .pcd i.blank{background:none;color:#C9C4B8}
.pcal-legend{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;font-weight:700;color:var(--muted)}
.pcal-legend span{display:inline-flex;align-items:center;gap:4px}.pcal-legend b{display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--kc)}
.pnav{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pnav b{text-align:center;font-size:15px}
.pnav button{flex:none;white-space:nowrap;min-height:44px;border:0;background:none;color:var(--green);font:inherit;font-size:15px;font-weight:700;padding:0 6px}
.pnav button:disabled{color:#B9C3BC}
.poutput{display:grid;gap:8px;padding:12px;border-radius:16px;background:var(--card);border:1px solid var(--line2)}
.poutput label{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px;font-weight:800}
.poutput select{min-height:44px;border-radius:12px;border:1px solid var(--line2);background:#fff;font:inherit;font-size:16px;font-weight:800;padding:0 10px;color:inherit}
.pacts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.pacts button[data-p=img]{background:#06C755;border-color:#06C755;color:#fff}
.pimgv{position:fixed;inset:0;z-index:38;background:rgba(20,28,24,.92);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));color:#fff}
.pimgv[hidden]{display:none}
.pimgv p{margin:0;font-size:16px;font-weight:800;line-height:1.5;text-align:center}.pimgv p small{font-size:13px;font-weight:600;opacity:.85}
.pimgv .pimgbox{overflow:auto;-webkit-overflow-scrolling:touch;border-radius:10px;background:#fff}
.pimgv img{display:block;width:100%;height:auto;-webkit-touch-callout:default;user-select:auto}
.pimgv .pimgacts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pimgv .pimgacts a,.pimgv .pimgacts button{min-height:48px;border-radius:14px;border:0;font:inherit;font-size:16px;font-weight:800;display:grid;place-items:center;text-decoration:none}
.pimgv .pimgacts a{background:#06C755;color:#fff}.pimgv .pimgacts button{background:#fff;color:#1F2A24}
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
.pchoose h3{margin:2px 0 0;font-size:14px;color:var(--muted)}
.pchoose .pbig.three{grid-template-columns:repeat(3,minmax(0,1fr))}
.pchoose .prow2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pchoose .prow2 button{min-height:48px;border-radius:12px;border:1px solid var(--line2);background:#fff;font:inherit;font-size:15px;font-weight:700;color:var(--ink)}
.pchoose .prow2 .pdel{color:#9A1F18}
.pveil{position:fixed;inset:0;z-index:36;background:rgba(20,28,24,.35)}
.pnote{margin:0;font-size:12px;color:var(--muted)}
#poopPrintRoot{display:none}
@media print{@page{size:A4;margin:12mm}body.pprinting>*:not(#poopPrintRoot){display:none!important}body.pprinting{background:#fff!important}body.pprinting #poopPrintRoot{display:block!important}}
.pprint{font-family:"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",system-ui,sans-serif;color:#23262B;font-size:9.5pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pp-head{display:flex;justify-content:space-between;align-items:flex-end;gap:4mm;border-bottom:.7mm solid #23262B;padding-bottom:2.2mm;margin-bottom:3mm}
.pp-head small{display:block;font-size:8.5pt;font-weight:700;color:#6B6F76;letter-spacing:.12em}
.pp-head h1{margin:.5mm 0 0;font-size:21pt;font-weight:800;letter-spacing:.02em;line-height:1.1}
.pp-legend{display:flex;flex-wrap:wrap;gap:1.6mm;justify-content:flex-end;font-size:8pt}
.pp-chip{display:inline-block;padding:.5mm 2.2mm;border-radius:9mm;background:var(--ps);color:var(--pc);font-weight:800;white-space:nowrap}
.pp-chip.blank{background:#fff;color:#9AA0A6;box-shadow:inset 0 0 0 .25mm #D5D9DE}
table.pp{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed}
.pp col.cd{width:9mm}.pp col.cw{width:8mm}.pp col.gap{width:2.5mm}
.pp th,.pp td{height:6.25mm;padding:0 .5mm;text-align:center;vertical-align:middle;border-bottom:.25mm solid #ECE9E2;font-weight:600}
.pp td.gap,.pp th.gap{border:0;background:none!important}
.pp thead tr.kid th{height:7.2mm;background:var(--kc);color:#fff;font-size:11pt;font-weight:800;border:0;border-radius:2mm 2mm 0 0}
.pp thead tr.sl th{height:5.2mm;font-size:8pt;color:#6B6F76;font-weight:800;background:#F5F3EE;border-bottom:.5mm solid #23262B}
.pp thead tr.sl th.am{border-left:0}.pp td.pm,.pp th.pm{border-left:.25mm dashed #DAD6CC}
.pp td.d{font-size:10.5pt;font-weight:800;text-align:right;padding-right:1.2mm}.pp td.w{font-size:8.5pt;color:#6B6F76;text-align:left}
.pp tr.we td:not(.gap){background:#F8F6F1}
.pp tr.sat td.d,.pp tr.sat td.w{color:#1F5FA8}.pp tr.sun td.d,.pp tr.sun td.w{color:#B42318}
.pp tr.wk td:not(.gap){border-top:.45mm solid #B9B3A6}
.pp tr.today td.d{text-decoration:underline;text-decoration-thickness:.5mm;text-underline-offset:.8mm}
.pp tr.fut td{color:#C8CCD1}
.pp td i{display:block;font-style:normal;margin:0 .2mm;border-radius:1.4mm;background:var(--ps);color:var(--pc);font-weight:800;font-size:9pt;line-height:4.8mm;white-space:nowrap}
.pp td i.none{font-size:8pt;font-weight:700}
.pp td i.two{font-size:7.4pt;letter-spacing:-.02em}
.pp-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3mm;margin-top:4mm}
.pp-card{border-radius:2.5mm;padding:2.2mm 2.8mm;background:#F8F6F1;border-top:1.2mm solid var(--kc)}
.pp-card b{display:block;font-size:11pt;color:var(--kc)}
.pp-card .big{display:flex;align-items:baseline;gap:1.2mm;margin:.8mm 0 1.2mm;font-size:8.5pt;color:#6B6F76;font-weight:700}
.pp-card .big strong{font-size:17pt;color:#23262B;line-height:1}
.pp-card .cn{display:flex;flex-wrap:wrap;gap:1mm;font-size:7.8pt}
.pp-foot{margin-top:2.5mm;display:flex;justify-content:space-between;font-size:7.8pt;color:#8A8F96}
`;

export function installPoop(ctx) {
  const { store, toast, mount, names: getNames, today, user } = ctx;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const page = Object.assign(document.createElement('div'), { id: 'poopPage', className: 'ppage', hidden: true });
  page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true'); page.setAttribute('aria-label', 'うんちの記録');
  const printRoot = Object.assign(document.createElement('div'), { id: 'poopPrintRoot' });
  document.body.append(page, printRoot);
  const S = { map: {}, loaded: false, rulesOk: true, back: 0, choose: null, month: '', day: 0, show2: new Set(), view: 'table', cal: '' };   // view：一覧の見せ方（表／カレンダー）、cal：カレンダーの月   // day：カードで見ている日（今日から何日前）   // month：印刷・送る月（'YYYY-MM'）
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
  const WRAP = { soft: '柔ら\u200bかい', none: '出な\u200bかった' };   // せまいときに2行に分けるところ
  const seg1 = (date, c, sl) => `<div class="pslot"><b>${SLOT[sl].label}</b><div class="pseg" role="group" aria-label="${esc(nm(c))}の${SLOT[sl].label}のうんち">${POOP_RESULTS.map((r) => `<button type="button" data-p="set" data-d="${date}" data-c="${c}" data-s="${sl}" data-r="${r}" aria-pressed="${S.map[poopId(date, c, sl)] === r}" style="--pc:${POOP[r].color}">${WRAP[r] || POOP[r].label}</button>`).join('')}</div></div>`;
  // 2回目：1回目が「出た」ときだけ。「＋2回目」を押すか、もう記録があれば出す
  const seg = (date, c, sl) => {
    const first = S.map[poopId(date, c, sl)], s2 = SECOND[sl], k2 = poopId(date, c, s2), v2 = S.map[k2];
    // 2回目の行は いつも出す（1回目が 硬い・普通・柔らかい のときだけ押せる）
    const on = !!first && first !== 'none';
    return seg1(date, c, sl) + `<div class="pslot two${on ? '' : ' off'}"><b>2回目</b><div class="pseg three" role="group" aria-label="${esc(nm(c))}の${SLOT[sl].label}の2回目${on ? '' : '（1回目が出たら押せます）'}">${OUT_RESULTS.map((r) => `<button type="button" data-p="set" data-d="${date}" data-c="${c}" data-s="${s2}" data-r="${r}" aria-pressed="${v2 === r}"${on ? '' : ' disabled'} style="--pc:${POOP[r].color}">${WRAP[r] || POOP[r].label}</button>`).join('')}${v2 ? `<button type="button" class="px" data-p="del2" data-d="${date}" data-c="${c}" data-s="${s2}" aria-label="2回目を消す">×</button>` : '<span aria-hidden="true"></span>'}</div></div>`;
  };
  function drawCard() {
    if (!mount) return;
    const t = today(), d = addDays(t, -S.day);
    const rel = S.day === 0 ? '今日' : S.day === 1 ? 'きのう' : S.day === 2 ? 'おととい' : `${S.day}日前`;
    const head = `<div class="head"><h2 id="hPoop">うんちチェック</h2><button type="button" class="plink" data-p="open">一覧 ›</button></div>` +
      `<div class="pday${S.day ? ' past' : ''}"><button type="button" data-p="prevday"${S.day >= CARD_BACK ? ' disabled' : ''} aria-label="前の日">‹ 前の日</button><div class="pdl" aria-live="polite">${esc(fmtDay(d))}<small>${rel}${S.day ? 'の分を入力中' : ''}</small></div><button type="button" data-p="nextday"${S.day === 0 ? ' disabled' : ''} aria-label="次の日">次の日 ›</button></div>` +
      (S.day ? '<div class="pday-back" style="text-align:center"><button type="button" class="pday-btn" data-p="today" style="min-height:36px;border-radius:12px;border:1px dashed var(--line2);background:none;color:var(--green);font:inherit;font-size:13px;font-weight:800;padding:0 12px">今日にもどる</button></div>' : '');
    if (!S.rulesOk) { mount.innerHTML = head + '<p class="alert">うんちチェックを使うには、Firebaseのルールの更新が必要です（設定ページの手順で1回だけ）。</p>'; return; }
    mount.innerHTML = head + POOP_KIDS.map((c) => {
      const st = S.day ? 0 : noneStreak(S.map, c, t);
      return `<div class="prow"><span class="pn" style="color:${KID_COLOR[c]}">${esc(nm(c))}${st >= 2 ? `<small>${st}日 出ていません</small>` : ''}</span>${POOP_SLOTS.map((sl) => seg(d, c, sl)).join('')}</div>`;
    }).join('') + '<p class="pnote">朝と夕方に1回ずつ記録します（2回出たときは「2回目」の行も。1回目が出たら押せます）。過ぎた日の分は「‹ 前の日」で入れられます。子ども用タブレットの「あさ」「ゆうがた」でも、子どもが自分で押せます。</p>';
  }
  function drawPage() {
    if (page.hidden) return;
    const t = today(), end = addDays(t, -S.back * 7), rows = poopRows(S.map, end, WEEKS * 7), cnt = poopCounts(rows);
    const y = page.scrollTop;
    if (!S.month || !recentMonths(t, 4).includes(S.month)) S.month = ymOf(t);
    page.innerHTML = `<div class="pwrap">
      <div class="pbar"><h1>うんちの記録</h1><button type="button" data-p="close">閉じる</button></div>
      <div class="poutput"><label>月ごとに 印刷・送る<select data-p="month" aria-label="印刷・送る月">${recentMonths(t, 4).map((m) => `<option value="${m}"${m === S.month ? ' selected' : ''}>${fmtMonth(m)}</option>`).join('')}</select></label>
      <div class="pacts"><button type="button" data-p="print">印刷</button><button type="button" data-p="img">画像で送る</button><button type="button" data-p="share">文章で送る</button></div></div>
      <div class="pview" role="group" aria-label="見せ方"><button type="button" data-p="view" data-v="table" aria-pressed="${S.view === 'table'}">表（4週間）</button><button type="button" data-p="view" data-v="cal" aria-pressed="${S.view === 'cal'}">カレンダー（月）</button></div>
      ${S.view === 'cal' ? calHtml(t) : `<div class="pnav"><button type="button" data-p="older"${S.back + WEEKS > MAX_BACK ? ' disabled' : ''}>‹ 前の4週</button><b>${esc(fmtDay(rows[rows.length - 1].date))}〜${esc(fmtDay(rows[0].date))}</b><button type="button" data-p="newer"${S.back <= 0 ? ' disabled' : ''}>次の4週 ›</button></div>
      <section class="psum" aria-label="4週間の合計"><h2>この4週間の合計（回数・朝と夕）</h2><table><thead><tr><th scope="col"></th>${POOP_RESULTS.map((r) => `<th scope="col" style="color:${POOP[r].color}">${POOP[r].label}</th>`).join('')}<th scope="col">記録なし</th></tr></thead><tbody>${POOP_KIDS.map((c) => `<tr><th scope="row" style="color:${KID_COLOR[c]}">${esc(nm(c))}</th>${POOP_RESULTS.map((r) => `<td style="color:${POOP[r].color}">${cnt[c][r]}</td>`).join('')}<td>${cnt[c].blank}</td></tr>`).join('')}</tbody></table></section>
      <div class="ptable-wrap"><table class="ptable"><colgroup><col class="pd">${POOP_KIDS.map(() => '<col>').join('')}</colgroup><thead><tr><th scope="col">日にち</th>${POOP_KIDS.map((c) => `<th scope="col" style="color:${KID_COLOR[c]}">${esc(nm(c))}</th>`).join('')}</tr></thead><tbody>
      ${rows.map((r) => { const w = dowOf(r.date); return `<tr class="${r.date === t ? 'today' : ''}${w === 0 ? ' sun' : w === 6 ? ' sat' : ''}"><th scope="row">${esc(fmtDay(r.date))}</th>${POOP_KIDS.map((c) => `<td><div class="pcells">${POOP_SLOTS.map((sl) => { const v = r.cells[c][sl]; return `<button type="button" class="pcell${v ? ' on' : ''}" data-p="cell" data-d="${r.date}" data-c="${c}" data-s="${sl}" style="${v ? `--pc:${POOP[v].color};--ps:${POOP[v].soft}` : ''}" aria-label="${esc(fmtDay(r.date))} ${esc(nm(c))} ${SLOT[sl].label}：${v ? slotText(r.cells[c], sl) : '記録なし'}"><b>${SLOT[sl].label}</b>${v ? slotText(r.cells[c], sl, 'cell') : '―'}</button>`; }).join('')}</div></td>`).join('')}</tr>`; }).join('')}
      </tbody></table></div>
      <p class="pnote">「出ず」＝出なかった、「―」＝記録なし。マスを押すと、記録を直したり消したりできます。</p>`}
    </div>${S.choose ? chooseHtml() : ''}`;
    page.scrollTop = y;
  }
  // ── カレンダー（月）：子どもごとに その日 出た回数（朝・夕・2回目）／×＝出なかった。日を押すと カードの その日へ ──
  function calHtml(t) {
    const months = recentMonths(t, 4);
    if (!S.cal || !months.includes(S.cal)) S.cal = ymOf(t);
    const days = monthDays(S.cal), lead = dowOf(days[0]), cells = [];
    for (let i = 0; i < lead; i++) cells.push('<td></td>');
    for (const d of days) {
      const w = dowOf(d), fut = d > t, back = Math.round((new Date(t) - new Date(d)) / 864e5), far = back > CARD_BACK;
      const marks = POOP_KIDS.map((c) => {
        const vs = ALL_SLOTS.map((sl) => S.map[poopId(d, c, sl)]).filter(Boolean), outs = vs.filter((v) => v !== 'none').length;
        return outs ? `<i style="--kc:${KID_COLOR[c]}">${outs}</i>` : vs.length ? `<i class="none" style="--kc:${KID_COLOR[c]}">×</i>` : '<i class="blank">·</i>';
      }).join('');
      const label = `${fmtDay(d)}：` + POOP_KIDS.map((c) => { const vs = ALL_SLOTS.map((sl) => S.map[poopId(d, c, sl)]).filter(Boolean), outs = vs.filter((v) => v !== 'none').length; return `${nm(c)} ${outs ? outs + '回' : vs.length ? '出なかった' : '記録なし'}`; }).join('、');
      cells.push(`<td><button type="button" class="pcd${d === t ? ' today' : ''}${w === 0 ? ' sun' : w === 6 ? ' sat' : ''}" data-p="calday" data-d="${d}"${fut || far ? ' disabled' : ''} aria-label="${esc(label)}${fut || far ? '' : '。押すと この日を入力'}"><span class="n">${Number(d.slice(8))}</span>${marks}</button></td>`);
    }
    while (cells.length % 7) cells.push('<td></td>');
    const rowsHtml = []; for (let i = 0; i < cells.length; i += 7) rowsHtml.push('<tr>' + cells.slice(i, i + 7).join('') + '</tr>');
    const idx = months.indexOf(S.cal);
    return `<div class="pnav"><button type="button" data-p="calprev"${idx >= months.length - 1 ? ' disabled' : ''}>‹ 前の月</button><b>${esc(fmtMonth(S.cal))}</b><button type="button" data-p="calnext"${idx <= 0 ? ' disabled' : ''}>次の月 ›</button></div>
      <div class="pcal-legend">${POOP_KIDS.map((c) => `<span style="--kc:${KID_COLOR[c]}"><b></b>${esc(nm(c))}</span>`).join('')}<span>数字＝出た回数</span><span>×＝出なかった</span><span>·＝記録なし</span></div>
      <table class="pcal"><thead><tr>${'日月火水木金土'.split('').map((x, i) => `<th scope="col" class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${x}</th>`).join('')}</tr></thead><tbody>${rowsHtml.join('')}</tbody></table>
      <p class="pnote">上から ${POOP_KIDS.map((c) => esc(nm(c))).join('・')} の順です。日を押すと、その日の朝・夕を入力できます（${CARD_BACK}日前まで）。</p>`;
  }
  function chooseHtml() {
    const { date, child, slot } = S.choose, cur = S.map[poopId(date, child, slot)] || '', s2 = SECOND[slot], cur2 = S.map[poopId(date, child, s2)] || '';
    return `<div class="pveil" data-p="cancel"></div><section class="pchoose" role="dialog" aria-label="うんちの記録を直す"><h2>${esc(fmtDay(date))} ${SLOT[slot].label} ${esc(nm(child))}</h2>
      <div class="pbig">${POOP_RESULTS.map((r) => `<button type="button" data-p="pick" data-r="${r}" aria-pressed="${cur === r}" style="--pc:${POOP[r].color};--ps:${POOP[r].soft}">${POOP[r].label}</button>`).join('')}</div>
      ${cur && cur !== 'none' ? `<h3>${SLOT[slot].label}の2回目</h3><div class="pbig three">${OUT_RESULTS.map((r) => `<button type="button" data-p="pick2" data-r="${r}" aria-pressed="${cur2 === r}" style="--pc:${POOP[r].color};--ps:${POOP[r].soft}">${POOP[r].label}</button>`).join('')}</div>${cur2 ? '<div class="prow2"><button type="button" class="pdel" data-p="clear2">2回目を消す</button></div>' : ''}` : ''}
      <div class="prow2"><button type="button" class="pdel" data-p="clear"${cur ? '' : ' disabled'}>記録を消す</button><button type="button" data-p="cancel">やめる</button></div></section>`;
  }
  function draw() { drawCard(); drawPage(); }
  function openPage() { page.hidden = false; document.documentElement.style.overflow = 'hidden'; S.back = 0; S.choose = null; drawPage(); page.scrollTop = 0; }
  function closePage() { page.hidden = true; page.innerHTML = ''; S.choose = null; document.documentElement.style.overflow = ''; }
  async function setResult(date, child, slot, result) {
    const k = poopId(date, child, slot), prev = S.map[k];
    if (prev === result) return;
    S.map = { ...S.map, [k]: result }; draw();
    if (!(await store.set(date, child, slot, result, by()))) { S.map = { ...S.map }; if (prev) S.map[k] = prev; else delete S.map[k]; draw(); return; }
    if (result === 'none' && SECOND[slot]) { S.show2.delete(poopId(date, child, SECOND[slot])); await clearResult(date, child, SECOND[slot]); }   // 出なかった＝2回目も消す
  }
  async function clearResult(date, child, slot) {
    const k = poopId(date, child, slot), prev = S.map[k]; if (!prev) return;
    const m = { ...S.map }; delete m[k]; S.map = m; draw();
    if (!(await store.clear(date, child, slot))) { S.map = { ...S.map, [k]: prev }; draw(); return; }
    if (SECOND[slot]) await clearResult(date, child, SECOND[slot]);   // 1回目を消したら2回目も
  }
  // ── 月ごとの 印刷・画像・文章（中身は同じ。子ども3人 × 朝・夕） ──
  const KS = KID_COLOR, LEGEND = POOP_RESULTS;
  function monthData() {
    const t = today(), ym = S.month || ymOf(t), rows = [...poopMonthRows(S.map, ym)].reverse();   // 1日が上
    return { t, ym, rows, cnt: poopCounts(rows.filter((r) => r.date <= t)) };
  }
  function doPrint() {
    const { t, ym, rows, cnt } = monthData();
    const pill = (cell, sl) => { const v = cell[sl]; return v ? `<i class="${v === 'none' ? 'none' : cell[SECOND[sl]] ? 'two' : ''}" style="--pc:${POOP[v].color};--ps:${POOP[v].soft}">${slotText(cell, sl)}</i>` : ''; };
    const head = `<div class="pp-head"><div><small>うんちの記録</small><h1>${esc(fmtMonth(ym))}</h1></div><div class="pp-legend">${LEGEND.map((r) => `<span class="pp-chip" style="--pc:${POOP[r].color};--ps:${POOP[r].soft}">${POOP[r].label}</span>`).join('')}<span class="pp-chip blank">空白＝記録なし</span></div></div>`;
    const cols = `<colgroup><col class="cd"><col class="cw">${POOP_KIDS.map(() => '<col class="gap"><col><col>').join('')}</colgroup>`;
    const th = `<thead><tr class="kid"><th colspan="2"></th>${POOP_KIDS.map((c) => `<th class="gap"></th><th colspan="2" style="--kc:${KS[c]}">${esc(nm(c))}</th>`).join('')}</tr>` +
      `<tr class="sl"><th colspan="2">日</th>${POOP_KIDS.map(() => `<th class="gap"></th>${POOP_SLOTS.map((sl) => `<th class="${sl}">${SLOT[sl].label}</th>`).join('')}`).join('')}</tr></thead>`;
    const body = rows.map((r, i) => {
      const w = dowOf(r.date), cls = [w === 0 || w === 6 ? 'we' : '', w === 6 ? 'sat' : w === 0 ? 'sun' : '', w === 1 && i > 0 ? 'wk' : '', r.date === t ? 'today' : '', r.date > t ? 'fut' : ''].filter(Boolean).join(' ');
      return `<tr class="${cls}"><td class="d">${Number(r.date.slice(8))}</td><td class="w">${'日月火水木金土'[w]}</td>${POOP_KIDS.map((c) => `<td class="gap"></td>${POOP_SLOTS.map((sl) => `<td class="${sl}">${pill(r.cells[c], sl)}</td>`).join('')}`).join('')}</tr>`;
    }).join('');
    const cards = POOP_KIDS.map((c) => { const st = poopDayStats(rows, c, t), x = cnt[c]; return `<div class="pp-card" style="--kc:${KS[c]}"><b>${esc(nm(c))}</b><div class="big">出た日<strong>${st.out}</strong>日 ／ 出なかった日 ${st.none}日</div><div class="cn">${POOP_RESULTS.map((r) => `<span class="pp-chip" style="--pc:${POOP[r].color};--ps:${POOP[r].soft}">${POOP[r].label} ${x[r]}</span>`).join('')}</div></div>`; }).join('');
    printRoot.innerHTML = `<div class="pprint">${head}<table class="pp">${cols}${th}<tbody>${body}</tbody></table><div class="pp-sum">${cards}</div><div class="pp-foot"><span>回数は朝・夕を1回ずつ数えています（${esc(fmtDay(t))}まで）</span><span>${esc(fmtDay(t))} 作成</span></div></div>`;
    document.body.classList.add('pprinting');
    const done = () => { document.body.classList.remove('pprinting'); removeEventListener('afterprint', done); };
    addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); toast('印刷できませんでした'); }
    setTimeout(() => { if (!matchMedia('print').matches) done(); }, 1500);
  }
  // 画像（LINE など）：印刷と同じデザインを canvas に描く
  function drawImage({ t, ym, rows, cnt }) {
    const W = 760, SC = 2, PAD = 28, DC = 34, WC = 30, GAP = 10, KW = (W - PAD * 2 - DC - WC - GAP * POOP_KIDS.length) / POOP_KIDS.length, RH = 25, HK = 30, HS = 22;
    const H = PAD + 70 + HK + HS + rows.length * RH + 18 + 128 + 26 + PAD;
    const cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC;
    const g = cv.getContext('2d'); g.scale(SC, SC);
    const F = (sz, w = 700) => `${w} ${sz}px "Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",system-ui,sans-serif`;
    const txt = (s, x, y, o = {}) => { g.font = F(o.size || 13, o.weight || 700); g.fillStyle = o.color || '#23262B'; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); return g.measureText(s).width; };
    const rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
    const line = (x1, y1, x2, y2, c, w = 1, dash) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); };
    const chip = (label, x, y, r, right) => { g.font = F(11, 800); const w = g.measureText(label).width + 16; const x0 = right ? x - w : x; rr(x0, y - 9, w, 18, 9, r ? POOP[r].soft : '#fff'); if (!r) { g.strokeStyle = '#D5D9DE'; g.lineWidth = 1; g.beginPath(); g.roundRect ? g.roundRect(x0 + .5, y - 8.5, w - 1, 17, 8.5) : g.rect(x0, y - 9, w, 18); g.stroke(); } txt(label, x0 + w / 2, y + .5, { size: 11, weight: 800, color: r ? POOP[r].color : '#9AA0A6' }); return w; };
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    let y = PAD;
    txt('うんちの記録', PAD, y + 7, { size: 12, color: '#6B6F76', align: 'left' });
    txt(fmtMonth(ym), PAD, y + 34, { size: 30, weight: 800, align: 'left' });
    let lx = W - PAD; [['', 'blank'], ...[...LEGEND].reverse().map((r) => [r])].forEach(([r]) => { lx -= chip(r ? POOP[r].label : '空白＝記録なし', lx, y + 38, r || null, true) + 6; });
    y += 58; line(PAD, y, W - PAD, y, '#23262B', 2.5); y += 12;
    const kx = (k) => PAD + DC + WC + GAP * (k + 1) + KW * k;
    POOP_KIDS.forEach((c, k) => { rr(kx(k), y, KW, HK, [7, 7, 0, 0], KS[c]); txt(nm(c), kx(k) + KW / 2, y + HK / 2 + 1, { size: 15, weight: 800, color: '#fff' }); });
    y += HK;
    g.fillStyle = '#F5F3EE'; g.fillRect(PAD, y, DC + WC, HS); POOP_KIDS.forEach((c, k) => g.fillRect(kx(k), y, KW, HS));
    txt('日', PAD + (DC + WC) / 2, y + HS / 2, { size: 11, color: '#6B6F76', weight: 800 });
    POOP_KIDS.forEach((c, k) => POOP_SLOTS.forEach((sl, j) => txt(SLOT[sl].label, kx(k) + KW / 4 + j * KW / 2, y + HS / 2, { size: 11, color: '#6B6F76', weight: 800 })));
    y += HS;
    POOP_KIDS.forEach((c, k) => line(kx(k), y, kx(k) + KW, y, '#23262B', 2)); line(PAD, y, PAD + DC + WC, y, '#23262B', 2);
    rows.forEach((r, i) => {
      const w = dowOf(r.date), yy = y + i * RH, fut = r.date > t, we = w === 0 || w === 6;
      if (we) { g.fillStyle = '#F8F6F1'; g.fillRect(PAD, yy, DC + WC, RH); POOP_KIDS.forEach((c, k) => g.fillRect(kx(k), yy, KW, RH)); }
      const dc = fut ? '#C8CCD1' : w === 0 ? '#B42318' : w === 6 ? '#1F5FA8' : '#23262B';
      txt(String(Number(r.date.slice(8))), PAD + DC - 4, yy + RH / 2, { size: 14, weight: 800, align: 'right', color: dc });
      txt('日月火水木金土'[w], PAD + DC + 4, yy + RH / 2, { size: 11, weight: 600, align: 'left', color: fut ? '#C8CCD1' : w === 0 ? '#B42318' : w === 6 ? '#1F5FA8' : '#6B6F76' });
      if (r.date === t) line(PAD + DC - 22, yy + RH - 5, PAD + DC - 3, yy + RH - 5, '#23262B', 2);
      POOP_KIDS.forEach((c, k) => POOP_SLOTS.forEach((sl, j) => {
        const v = r.cells[c][sl], x = kx(k) + j * KW / 2;
        if (v) { const two = !!r.cells[c][SECOND[sl]]; rr(x + 3, yy + 3, KW / 2 - 6, RH - 6, 5, POOP[v].soft); txt(slotText(r.cells[c], sl), x + KW / 4, yy + RH / 2 + .5, { size: v === 'none' ? 11 : two ? 10 : 12.5, weight: 800, color: POOP[v].color }); }
        if (j === 1) line(x, yy + 3, x, yy + RH - 3, '#DAD6CC', 1, [2, 2]);
      }));
      const lc = w === 1 && i > 0 ? '#B9B3A6' : '#ECE9E2', lw = w === 1 && i > 0 ? 1.5 : 1;
      line(PAD, yy + RH, PAD + DC + WC, yy + RH, '#ECE9E2'); POOP_KIDS.forEach((c, k) => line(kx(k), yy + RH, kx(k) + KW, yy + RH, '#ECE9E2'));
      if (lw > 1) { line(PAD, yy, PAD + DC + WC, yy, lc, lw); POOP_KIDS.forEach((c, k) => line(kx(k), yy, kx(k) + KW, yy, lc, lw)); }
    });
    y += rows.length * RH + 18;
    const CW = (W - PAD * 2 - 20) / 3;
    POOP_KIDS.forEach((c, k) => {
      const x = PAD + k * (CW + 10), st = poopDayStats(rows, c, t), xx = cnt[c];
      rr(x, y, CW, 120, 10, '#F8F6F1'); rr(x, y, CW, 5, [10, 10, 0, 0], KS[c]);
      txt(nm(c), x + 12, y + 22, { size: 15, weight: 800, color: KS[c], align: 'left' });
      let bx = x + 12; bx += txt('出た日', bx, y + 48, { size: 11, color: '#6B6F76', align: 'left' }) + 5; bx += txt(String(st.out), bx, y + 46, { size: 24, weight: 800, align: 'left' }) + 3;
      txt(`日 ／ 出なかった日 ${st.none}日`, bx, y + 48, { size: 11, color: '#6B6F76', align: 'left' });
      let cx = x + 12, cy = y + 76; POOP_RESULTS.forEach((r) => { const lab = `${POOP[r].label} ${xx[r]}`; g.font = F(11, 800); const cw = g.measureText(lab).width + 16; if (cx + cw > x + CW - 8) { cx = x + 12; cy += 22; } chip(lab, cx, cy, r); cx += cw + 5; });
    });
    y += 128;
    txt(`回数は朝・夕を1回ずつ数えています（${fmtDay(t)}まで）`, PAD, y + 10, { size: 10.5, weight: 500, color: '#8A8F96', align: 'left' });
    txt(`${fmtDay(t)} 作成`, W - PAD, y + 10, { size: 10.5, weight: 500, color: '#8A8F96', align: 'right' });
    return cv;
  }
  const imgView = Object.assign(document.createElement('div'), { className: 'pimgv', id: 'poopImgView', hidden: true });
  imgView.setAttribute('role', 'dialog'); imgView.setAttribute('aria-label', 'うんちの記録の画像');
  document.body.append(imgView);
  imgView.addEventListener('click', (ev) => { if (ev.target.closest('[data-pi=close]')) { imgView.hidden = true; imgView.innerHTML = ''; } });
  async function doImage() {
    const md = monthData();
    let url;
    try { url = drawImage(md).toDataURL('image/png'); } catch (e) { toast('画像を作れませんでした'); return; }
    const name = `うんちの記録_${md.ym}.png`;
    // 押したすぐあとに共有の画面を出す（iPhone は時間がたつと出せないので、ここまで待たずに作る）
    try {
      const bin = atob(url.split(',')[1]), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const file = new File([u8], name, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'うんちの記録' }); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    // 共有の画面が出せないとき：画像を大きく出して、長押しで保存・共有
    imgView.innerHTML = `<p>画像を長押し →「共有」→「LINE」<br><small>または「保存」してから LINE で送れます</small></p><div class="pimgbox"><img alt="うんちの記録（${esc(fmtMonth(md.ym))}）" src="${url}"></div><div class="pimgacts"><a href="${url}" download="${esc(name)}">保存</a><button type="button" data-pi="close">閉じる</button></div>`;
    imgView.hidden = false;
  }
  async function doShare() {
    const { rows } = monthData();
    const text = poopText([...rows].reverse(), getNames());
    try { if (navigator.share) { await navigator.share({ title: 'うんちの記録', text }); return; } } catch (e) { if (e?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('記録の文章をコピーしました'); } catch { toast('コピーできませんでした'); }
  }
  const onClick = (ev) => {
    const b = ev.target.closest('[data-p]'); if (!b || b.disabled) return;
    const a = b.dataset.p;
    if (a === 'set') setResult(b.dataset.d, b.dataset.c, b.dataset.s, b.dataset.r);
    else if (a === 'open') openPage();
    else if (a === 'prevday') { S.day = Math.min(CARD_BACK, S.day + 1); drawCard(); }
    else if (a === 'nextday') { S.day = Math.max(0, S.day - 1); drawCard(); }
    else if (a === 'today') { S.day = 0; drawCard(); }
    else if (a === 'close') closePage();
    else if (a === 'view') { S.view = b.dataset.v; drawPage(); }
    else if (a === 'calprev' || a === 'calnext') { const ms = recentMonths(today(), 4), i = ms.indexOf(S.cal) + (a === 'calprev' ? 1 : -1); if (ms[i]) { S.cal = ms[i]; drawPage(); } }
    else if (a === 'calday') { const t = today(); S.day = Math.round((new Date(t) - new Date(b.dataset.d)) / 864e5); closePage(); drawCard(); mount?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    else if (a === 'older') { S.back = Math.min(MAX_BACK - WEEKS, S.back + WEEKS); drawPage(); }
    else if (a === 'newer') { S.back = Math.max(0, S.back - WEEKS); drawPage(); }
    else if (a === 'cell') { S.choose = { date: b.dataset.d, child: b.dataset.c, slot: b.dataset.s }; drawPage(); }
    else if (a === 'add2') { S.show2.add(b.dataset.k); drawCard(); }
    else if (a === 'del2') { S.show2.delete(poopId(b.dataset.d, b.dataset.c, b.dataset.s)); clearResult(b.dataset.d, b.dataset.c, b.dataset.s); drawCard(); }
    else if (a === 'pick2') { const c = S.choose; S.choose = null; setResult(c.date, c.child, SECOND[c.slot], b.dataset.r); drawPage(); }
    else if (a === 'clear2') { const c = S.choose; S.choose = null; clearResult(c.date, c.child, SECOND[c.slot]); drawPage(); }
    else if (a === 'pick') { const c = S.choose; S.choose = null; setResult(c.date, c.child, c.slot, b.dataset.r); drawPage(); }
    else if (a === 'clear') { const c = S.choose; S.choose = null; clearResult(c.date, c.child, c.slot); drawPage(); }
    else if (a === 'cancel') { S.choose = null; drawPage(); }
    else if (a === 'print') doPrint();
    else if (a === 'share') doShare();
    else if (a === 'img') doImage();
  };
  page.addEventListener('change', (ev) => { if (ev.target.matches('select[data-p=month]')) S.month = ev.target.value; });
  mount?.addEventListener('click', onClick);
  page.addEventListener('click', onClick);
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !imgView.hidden) { imgView.hidden = true; imgView.innerHTML = ''; return; } if (ev.key === 'Escape' && !page.hidden) { if (S.choose) { S.choose = null; drawPage(); } else closePage(); } });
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
        legacy = new Set(snap.docs.filter((d) => !/__(am|pm)2?$/.test(d.id)).map((d) => d.id));
        on.map(poopMap(snap.docs.map((d) => d.data())));
      }, on.error));
    },
    // 前の形（slot なし＝夕）の記録があれば、夕を直したり消したりするときに一緒に消す
    set(date, child, slot, result, by) { const old = slot === 'pm' && legacy.has(`${date}__${child}`); return write(async () => { await setDoc(doc(db, 'poopLogs', poopId(date, child, slot)), { date, child, slot, result, by, at: serverTimestamp() }); if (old) await deleteDoc(doc(db, 'poopLogs', `${date}__${child}`)); }); },
    clear(date, child, slot) { const old = slot === 'pm' && legacy.has(`${date}__${child}`); return write(async () => { await deleteDoc(doc(db, 'poopLogs', poopId(date, child, slot))); if (old) await deleteDoc(doc(db, 'poopLogs', `${date}__${child}`)); }); },
  };
}
