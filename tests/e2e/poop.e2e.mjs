// うんちチェック：子ども用タブレットの「あさ」「ゆうがた」・親のアプリのカードと一覧（朝・夕の2回。偽のFirebase）
import { chromium, devices } from 'playwright';
import fs from 'fs';

const F = new URL('./fake-firebase', import.meta.url).pathname;
const BASE = 'http://localhost:8790/';
const SHOTS = process.env.SHOTS || '';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch();
const EVE = new Date(2026, 11, 8, 18, 0), MORN = new Date(2026, 11, 8, 7, 0);
const route = (ctx) => ctx.route(/gstatic\.com\/firebasejs\/.*\/firebase-(app|auth|firestore)\.js/, (r) => {
  const m = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1];
  r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(F + '/' + { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[m]) });
});
const ts = { seconds: 1, nanoseconds: 0 };
const seed = () => ({
  shoppingItems: {}, familyMembers: { 'wifet2@example.com': { addedAt: 1 } }, kidSettings: { board: { pause: '', eveningFrom: '12:00' } },
  familySettings: { parents: { husband: 'テスト夫', wife: 'テスト妻' }, children: { child1: 'テ一', child2: 'テ二', child3: 'テ三' } },
  kidNotices: { n1: { text: 'テストしゅくだい', targets: ['child1', 'child2', 'child3'], period: 'evening', repeat: 'daily', onDate: '', active: true, updatedAt: ts },
    n2: { text: 'テストすいとう', targets: ['child1'], period: 'morning', repeat: 'daily', onDate: '', active: true, updatedAt: ts } },
  poopLogs: { '2026-12-06__child3__pm': { date: '2026-12-06', child: 'child3', slot: 'pm', result: 'none', by: 'child3', at: ts }, '2026-12-07__child3__pm': { date: '2026-12-07', child: 'child3', slot: 'pm', result: 'none', by: 'child3', at: ts },
    '2026-12-05__child2': { date: '2026-12-05', child: 'child2', result: 'soft', by: 'child2', at: ts } },   // 前の形（slot なし）＝夕
});
const DB = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('fakeDB')));
const noH = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// ================= タブレット：あさ・ゆうがた それぞれの やること =================
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, permissions: ['clipboard-read', 'clipboard-write'] });
await route(ctx);
const k = await ctx.newPage(); const errs = []; k.on('pageerror', (e) => errs.push(e.message));
await k.clock.setFixedTime(EVE);
await k.goto(BASE + 'kids.html');
await k.evaluate((d) => { localStorage.clear(); localStorage.setItem('ownerUid', 'ownerT1'); localStorage.setItem('fakeDB', JSON.stringify(d)); sessionStorage.setItem('fakeUser', JSON.stringify({ uid: 'ownerT1', email: 'ownerT1@example.com', isAnonymous: false })); }, seed());
await k.reload(); await k.waitForTimeout(700);
ok(await k.locator('.kid .poopli').count() === 3 && (await k.textContent('.kid[data-child=child1] .list li:first-child')).includes('ゆうがたの うんち でた？'), 'ゆうがた：3人とも、やることの一番上に「ゆうがたの うんち でた？」');
ok((await k.$$eval('.kid[data-child=child1] .poopbtns button', (x) => x.map((e) => e.textContent))).join() === 'かたい,ふつう,やわらかい,でなかった', 'かたい・ふつう・やわらかい・でなかった の4つ');
ok((await k.textContent('.kid[data-child=child1] .count')) === '0 / 2 できた', 'うんちチェックも「できた」の数に入る（0 / 2）');
const bh = await k.$$eval('.poopbtns button', (x) => Math.min(...x.map((e) => e.getBoundingClientRect().height)));
ok(bh >= 48, `ボタンは押しやすい大きさ（${Math.round(bh)}px）`);
await k.click('.kid[data-child=child1] .poopbtns button[data-poop=soft]'); await k.waitForTimeout(300);
let d = await DB(k);
const r1 = d.poopLogs['2026-12-08__child1__pm'];
ok(r1 && r1.result === 'soft' && r1.slot === 'pm' && r1.by === 'child1' && Object.keys(r1).sort().join() === 'at,by,child,date,result,slot', 'ゆうがたに押すと「夕」の記録');
ok((await k.textContent('.kid[data-child=child1] .count')) === '1 / 2 できた' && await k.getAttribute('.kid[data-child=child1] .poopbtns button[data-poop=soft]', 'aria-pressed') === 'true', '選んだボタンが色つきになり、できたが1つ増える');
await k.click('.kid[data-child=child1] .poopbtns button[data-poop=normal]'); await k.waitForTimeout(300);
d = await DB(k);
ok(d.poopLogs['2026-12-08__child1__pm'].result === 'normal' && Object.keys(d.poopLogs).filter((x) => x.startsWith('2026-12-08')).length === 1, 'まちがえても選び直せる');
await k.click('.kid[data-child=child1] .donebtn'); await k.waitForTimeout(200);
ok(await k.isVisible('.kid[data-child=child1] .all') && (await k.textContent('.kid[data-child=child1] .count')) === '2 / 2 できた', 'でんごんとうんちチェックで「ぜんぶできた！」');
ok(await noH(k), 'はみ出さない');
if (SHOTS) await k.screenshot({ path: `${SHOTS}/poop-kids.png` });
// ゆうがたに2かい：「＋もう1かい」で2かいめ
ok(await k.isVisible('.kid[data-child=child1] .p2') && !(await k.isVisible('.kid[data-child=child2] .p2')), '「でた」子には、2かいめの ぎょうが すぐ でる（おす ひつようなし）');
ok(await k.locator('.kid[data-child=child1] .p2 button[data-poop2]').count() === 3 && (await k.textContent('.kid[data-child=child1] .p2')).includes('2かいめ') && !(await k.isVisible('.kid[data-child=child1] .p2 .x')), '2かいめは かたい・ふつう・やわらかい の3つ（まだ ないときは × なし）');
await k.click('.kid[data-child=child1] .p2 button[data-poop2=hard]'); await k.waitForTimeout(300);
d = await DB(k);
ok(d.poopLogs['2026-12-08__child1__pm2']?.result === 'hard' && d.poopLogs['2026-12-08__child1__pm2'].slot === 'pm2' && (await k.textContent('.kid[data-child=child1] .poopli .pq small')) === 'ふつう＋かたい', '2かいめを記録（ふつう＋かたい）');
ok((await k.textContent('.kid[data-child=child1] .count')) === '2 / 2 できた', '2かいめは できたの数を ふやさない');
if (SHOTS) await k.screenshot({ path: `${SHOTS}/poop-kids-twice.png` });
await k.click('.kid[data-child=child1] .p2 .x'); await k.waitForTimeout(300);
ok(!(await DB(k)).poopLogs['2026-12-08__child1__pm2'] && await k.locator('.kid[data-child=child1] .p2 [aria-pressed=true]').count() === 0, '2かいめを けせる');
// あさ：べつの記録
await k.click('.period button[data-p=morning]'); await k.waitForTimeout(200);
ok(await k.locator('.kid .poopli').count() === 3 && (await k.textContent('.kid[data-child=child1] .list li:first-child')).includes('あさの うんち でた？'), 'あさにも「あさの うんち でた？」');
ok((await k.textContent('.kid[data-child=child1] .count')) === '0 / 2 できた' && await k.locator('.kid[data-child=child1] .poopbtns button[aria-pressed=true]').count() === 0, 'あさは ゆうがたと別（まだ押していない）');
await k.click('.kid[data-child=child1] .poopbtns button[data-poop=hard]'); await k.waitForTimeout(300);
d = await DB(k);
ok(d.poopLogs['2026-12-08__child1__am']?.result === 'hard' && d.poopLogs['2026-12-08__child1__am'].slot === 'am' && d.poopLogs['2026-12-08__child1__pm'].result === 'normal', 'あさに押すと「朝」の記録（夕はそのまま）');
ok((await k.textContent('.kid[data-child=child1] .count')) === '1 / 2 できた', 'あさの できたに入る');
if (SHOTS) await k.screenshot({ path: `${SHOTS}/poop-kids-morning.png` });
await k.click('.period button[data-p=evening]'); await k.waitForTimeout(200);
ok((await k.textContent('.kid[data-child=child1] .count')) === '2 / 2 できた' && await k.getAttribute('.kid[data-child=child1] .poopbtns button[data-poop=normal]', 'aria-pressed') === 'true', 'ゆうがたに戻ると、夕の記録');
// おやすみモードでも、うんちチェックだけは出す
await k.evaluate(() => { const dd = JSON.parse(localStorage.getItem('fakeDB')); dd.kidSettings.board.pause = 'on'; localStorage.setItem('fakeDB', JSON.stringify(dd)); });
await k.reload(); await k.waitForTimeout(600);
ok(await k.isVisible('#paused') && await k.isVisible('#poopPaused') && await k.locator('#poopPaused .poopli').count() === 3, 'でんごんが おやすみの日も、うんちチェックは出す');
await k.click('#poopPaused .poopli[data-child=child3] button[data-poop=hard]'); await k.waitForTimeout(300);
ok((await DB(k)).poopLogs['2026-12-08__child3__pm']?.result === 'hard', 'おやすみの日も記録できる');
await k.evaluate(() => { const dd = JSON.parse(localStorage.getItem('fakeDB')); dd.kidSettings.board.pause = ''; localStorage.setItem('fakeDB', JSON.stringify(dd)); });
ok(errs.length === 0, `タブレット：JSエラーなし ${errs.join(' | ')}`);

// ================= 親のアプリ：カード・一覧 =================
const p = await ctx.newPage(); const perrs = []; p.on('pageerror', (e) => perrs.push(e.message));
await p.setViewportSize({ width: 390, height: 844 });
await p.clock.setFixedTime(EVE);
await p.goto(BASE + 'app.html'); await p.evaluate(() => sessionStorage.setItem('nextUid', 'ownerT1')); await p.reload(); await p.click('#login'); await p.waitForTimeout(600);
const card = await p.textContent('#poopCard');
ok(card.includes('うんちチェック') && card.includes('12/8（火）') && card.includes('テ一') && card.includes('テ三') && await p.locator('#poopCard .pslot:not(.two)').count() === 6, '今日の画面に「うんちチェック」（3人 × 朝・夕）');
ok(await p.getAttribute('#poopCard [data-c=child1][data-s=am][data-r=hard]', 'aria-pressed') === 'true' && await p.getAttribute('#poopCard [data-c=child1][data-s=pm][data-r=normal]', 'aria-pressed') === 'true' && await p.getAttribute('#poopCard [data-c=child3][data-s=pm][data-r=hard]', 'aria-pressed') === 'true', 'タブレットで押した朝・夕の記録が親のアプリに出る');
await p.click('#poopCard [data-c=child2][data-s=pm][data-r=none]'); await p.waitForTimeout(300);
d = await DB(p);
ok(d.poopLogs['2026-12-08__child2__pm']?.result === 'none' && d.poopLogs['2026-12-08__child2__pm'].by === 'p:ownerT1', '親のアプリからも押せる');
await k.waitForTimeout(300);
ok(await k.getAttribute('.kid[data-child=child2] button[data-poop=none]', 'aria-pressed') === 'true', '親が押した記録がタブレットにも出る');
ok(await noH(p), 'スマホ：はみ出さない');
if (SHOTS) { await p.locator('#poopCard').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${SHOTS}/poop-card.png` }); }
// 過ぎた日：カードの「‹ 前の日」で、一覧を開かずに入れられる
ok(await p.isDisabled('#poopCard [data-p=nextday]') && (await p.textContent('#poopCard .pdl')).includes('12/8（火）今日'), 'カード：はじめは今日（次の日は押せない）');
await p.click('#poopCard [data-p=prevday]');
ok((await p.textContent('#poopCard .pdl')).includes('12/7（月）きのうの分を入力中') && await p.isVisible('#poopCard [data-p=today]') && await p.getAttribute('#poopCard [data-c=child3][data-s=pm][data-r=none]', 'aria-pressed') === 'true', 'カード：「前の日」で きのうの記録が出る');
await p.click('#poopCard [data-c=child1][data-s=am][data-r=soft]'); await p.waitForTimeout(300);
d = await DB(p);
ok(d.poopLogs['2026-12-07__child1__am']?.result === 'soft' && d.poopLogs['2026-12-07__child1__am'].by === 'p:ownerT1' && (await p.textContent('#poopCard .pdl')).includes('12/7'), 'カード：きのうの朝を親が入れられる（そのまま きのうのまま）');
await p.click('#poopCard [data-p=prevday]');
ok((await p.textContent('#poopCard .pdl')).includes('12/6（日）おととい'), 'カード：さらに前の日へ');
await p.click('#poopCard [data-p=today]');
ok((await p.textContent('#poopCard .pdl')).includes('12/8（火）今日') && !(await p.isVisible('#poopCard [data-p=today]')), 'カード：「今日にもどる」');
await p.click('#poopCard [data-p=prevday]');
if (SHOTS) { await p.locator('#poopCard').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${SHOTS}/poop-card-past.png` }); }
await p.click('#poopCard [data-p=nextday]');
ok(await noH(p), 'カード：はみ出さない');
await p.evaluate((id) => { const dd = JSON.parse(localStorage.getItem('fakeDB')); delete dd.poopLogs[id]; localStorage.setItem('fakeDB', JSON.stringify(dd)); }, '2026-12-07__child1__am'); // あとの数のため元に戻す
await p.reload(); await p.click('#login').catch(() => {}); await p.waitForTimeout(600);
// 一覧
await p.click('#poopCard [data-p=open]');
const rows = await p.$$eval('.ptable tbody tr', (x) => x.length);
ok(await p.isVisible('#poopPage') && rows === 28 && (await p.textContent('.ptable tbody tr:first-child')).includes('12/8（火）') && await p.locator('.ptable tbody tr:first-child .pcell').count() === 6, '一覧：4週間（新しい日が上・1マスに朝と夕）');
ok((await p.textContent('.ptable tbody tr:nth-child(2) td:nth-child(4) [data-s=pm]')).includes('出ず'), '一覧：前の日の記録（せまいマスは「出ず」）');
ok((await p.textContent('.ptable tbody tr:nth-child(4) td:nth-child(3) [data-s=pm]')).includes('柔らかい'), '一覧：前の形の記録は「夕」に出る');
ok((await p.textContent('.psum')).replace(/\s/g, '').includes('テ三100253'), '一覧：4週間の合計（回数。テ三：硬い1・出なかった2・記録なし53）');
ok(await noH(p), '一覧：スマホではみ出さない');
// カレンダー（月）
await p.click('#poopPage [data-p=view][data-v=cal]');
const calTxt = await p.evaluate(() => { const b = document.querySelector('.pcal [data-d="2026-12-08"]'); return b ? [...b.querySelectorAll('i')].map((e) => e.textContent).join('|') : ''; });
ok(await p.locator('.pcal [data-p=calday]').count() === 31 && (await p.textContent('#poopPage .pnav b')) === '2026年12月', 'カレンダー：12月の31日ぶん');
ok(calTxt === '2|×|1', `カレンダー：子どもごとに 出た回数・×（12/8：${calTxt}）`);
ok(await p.isDisabled('.pcal [data-d="2026-12-09"]') && await p.isEnabled('.pcal [data-d="2026-12-07"]'), 'カレンダー：これからの日は押せない');
ok(await noH(p), 'カレンダー：スマホではみ出さない');
if (SHOTS) await p.screenshot({ path: `${SHOTS}/poop-cal.png` });
await p.click('#poopPage [data-p=calprev]');
ok((await p.textContent('#poopPage .pnav b')) === '2026年11月' && await p.locator('.pcal [data-p=calday]').count() === 30, 'カレンダー：前の月へ');
await p.click('#poopPage [data-p=calnext]');
await p.click('.pcal [data-d="2026-12-06"]'); await p.waitForTimeout(400);
ok(await p.isHidden('#poopPage') && (await p.textContent('#poopCard .pdl')).includes('12/6（日）おととい'), 'カレンダー：日を押すと カードの その日へ（入力できる）');
await p.click('#poopCard [data-p=today]');
await p.click('#poopCard [data-p=open]'); await p.click('#poopPage [data-p=view][data-v=table]');
// マスを押して直す・消す
await p.click('.ptable tbody tr:nth-child(3) td:nth-child(2) [data-s=am]');
ok(await p.isVisible('.pchoose') && (await p.textContent('.pchoose h2')).includes('12/6（日） 朝 テ一'), 'マスを押すと、その日のその時間を直す画面');
await p.click('.pchoose [data-r=hard]'); await p.waitForTimeout(300);
d = await DB(p);
ok(d.poopLogs['2026-12-06__child1__am']?.result === 'hard' && (await p.textContent('.ptable tbody tr:nth-child(3) td:nth-child(2) [data-s=am]')).includes('硬い'), '前の日の記録を、あとから入れられる');
await p.click('.ptable tbody tr:nth-child(3) td:nth-child(2) [data-s=am]'); await p.click('.pchoose [data-p=clear]'); await p.waitForTimeout(300);
ok(!(await DB(p)).poopLogs['2026-12-06__child1__am'], '記録を消せる');
await p.click('.ptable tbody tr:nth-child(4) td:nth-child(3) [data-s=pm]'); await p.click('.pchoose [data-r=normal]'); await p.waitForTimeout(400);
d = await DB(p);
ok(d.poopLogs['2026-12-05__child2__pm']?.result === 'normal' && !d.poopLogs['2026-12-05__child2'], '前の形の記録を直すと、新しい形に置きかわる');
// 前の4週
await p.click('[data-p=older]');
ok((await p.textContent('.ptable tbody tr:first-child')).includes('11/10（火）') && await p.isEnabled('[data-p=newer]'), '「前の4週」で さかのぼれる');
await p.click('[data-p=newer]');
// 月ごとに 送る・印刷（今月がはじめに選ばれている）
ok(await p.inputValue('select[data-p=month]') === '2026-12' && (await p.$$eval('select[data-p=month] option', (x) => x.map((e) => e.textContent))).join() === '2026年12月,2026年11月,2026年10月,2026年9月', '印刷・送る月を選べる（今月から4か月）');
await p.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); });
await p.click('[data-p=share]'); await p.waitForTimeout(200);
const clip = await p.evaluate(() => navigator.clipboard.readText());
ok(clip.startsWith('【うんちの記録】12/1（火）〜12/31（木）（朝・夕）') && clip.includes('12/8（火）　テ一：朝硬い・夕普通　テ二：朝―・夕出なかった　テ三：朝―・夕硬い'), '「文章で送る」：その月の文章（朝・夕）');
// 画像で送る：共有の画面（LINE など）に PNG を渡す
await p.evaluate(() => { window.__sh = null; Object.defineProperty(navigator, 'canShare', { value: (d) => !!d?.files?.length, configurable: true }); Object.defineProperty(navigator, 'share', { value: async (d) => { const f = d.files[0]; const bmp = await createImageBitmap(f); window.__sh = { name: f.name, type: f.type, size: f.size, w: bmp.width, h: bmp.height }; }, configurable: true }); });
await p.click('[data-p=img]'); await p.waitForTimeout(800);
const sh = await p.evaluate(() => window.__sh);
ok(sh && sh.type === 'image/png' && sh.name === 'うんちの記録_2026-12.png' && sh.w === 1520 && sh.h > 2000 && sh.size > 20000, `「画像で送る」：その月の PNG を共有の画面へ（${sh && `${sh.w}×${sh.h}・${Math.round(sh.size / 1024)}KB`}）`);
// 共有の画面が出せないとき（GAS の中など）：画像を大きく出して長押しで共有
await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); });
await p.click('[data-p=img]'); await p.waitForTimeout(500);
ok(await p.isVisible('#poopImgView img') && (await p.textContent('#poopImgView')).includes('長押し') && (await p.getAttribute('#poopImgView a', 'download')) === 'うんちの記録_2026-12.png', '共有の画面が出せないときは、画像を出して「長押し」「保存」');
ok(await noH(p), '画像の画面：はみ出さない');
if (SHOTS) { await p.screenshot({ path: `${SHOTS}/poop-img-view.png` }); const src = await p.getAttribute('#poopImgView img', 'src'); (await import('fs')).writeFileSync(`${SHOTS}/poop-img.png`, Buffer.from(src.split(',')[1], 'base64')); }
await p.click('#poopImgView [data-pi=close]');
ok(await p.isHidden('#poopImgView') && await p.isVisible('#poopPage'), '閉じると一覧に戻る');
// 印刷（月ごと）
await p.evaluate(() => { window.print = () => { window.__pp = document.body.classList.contains('pprinting'); }; });
await p.click('[data-p=print]');
ok(await p.evaluate(() => window.__pp === true), '「印刷」：印刷する');
const readPrint = () => p.evaluate(() => { const R = document.getElementById('poopPrintRoot'); const t = R.querySelector('table.pp'); const tr = [...t.querySelectorAll('tbody tr')]; return {
  h1: R.querySelector('h1').textContent, kids: [...t.querySelectorAll('thead tr.kid th[colspan="2"]')].map((e) => e.textContent).slice(1).join(), slots: [...t.querySelectorAll('thead tr.sl th.am, thead tr.sl th.pm')].map((e) => e.textContent).join(''),
  rows: tr.length, d8: [...tr[7].querySelectorAll('td')].map((e) => e.textContent).join('|'), sat: tr[4].className, cards: [...R.querySelectorAll('.pp-card')].map((e) => e.textContent.replace(/\s/g, '')) }; });
let pr = await readPrint();
ok(pr.h1 === '2026年12月' && pr.kids === 'テ一,テ二,テ三' && pr.slots === '朝夕朝夕朝夕' && pr.rows === 31, `印刷：12月の1日〜31日、3人 × 朝・夕（${pr.kids}）`);
ok(pr.d8 === '8|火||硬い|普通|||出なかった|||硬い' && /\bsat\b/.test(pr.sat), `印刷：日・曜日、朝と夕の記録（${pr.d8}）`);
ok(pr.cards[2].includes('テ三出た日1日／出なかった日2日') && pr.cards[2].includes('硬い1') && pr.cards[2].includes('出なかった2'), `印刷：子どもごとのまとめ（${pr.cards[2]}）`);
if (SHOTS) { await p.evaluate(() => document.body.classList.add('pprinting')); await p.emulateMedia({ media: 'print' }); await p.pdf({ path: `${SHOTS}/poop-print.pdf`, format: 'A4' }).catch(() => {}); await p.emulateMedia({ media: 'screen' }); await p.evaluate(() => document.body.classList.remove('pprinting')); }
await p.selectOption('select[data-p=month]', '2026-11');
await p.click('[data-p=print]');
pr = await readPrint();
ok(pr.h1 === '2026年11月' && pr.rows === 30, '月を変えると、その月を印刷（11月＝30日）');
if (SHOTS) await p.screenshot({ path: `${SHOTS}/poop-list.png` });
await p.click('[data-p=close]');
ok(await p.isHidden('#poopPage'), '閉じる');
// 親：朝・夕に2回
ok(await p.locator('#poopCard .pslot.two').count() === 6 && await p.locator('#poopCard .pslot.two [data-c=child1][data-s=am2][data-p=set]').count() === 3, '親：朝・夕それぞれに「2回目」の行が いつも ある（3人 × 2）');
ok(await p.isEnabled('#poopCard [data-c=child1][data-s=am2][data-r=normal]') && await p.isDisabled('#poopCard [data-c=child2][data-s=am2][data-r=normal]') && await p.isDisabled('#poopCard [data-c=child2][data-s=pm2][data-r=normal]'), '親：2回目は 1回目が出たときだけ押せる（まだ・出なかった は押せない）');
await p.click('#poopCard .pslot.two [data-s=am2][data-r=normal]'); await p.waitForTimeout(300);
d = await DB(p);
ok(d.poopLogs['2026-12-08__child1__am2']?.result === 'normal' && d.poopLogs['2026-12-08__child1__am2'].by === 'p:ownerT1', '親：朝の2回目を記録');
if (SHOTS) { await p.locator('#poopCard').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${SHOTS}/poop-card-twice.png` }); }
await p.click('#poopCard [data-p=open]');
ok((await p.textContent('.ptable tbody tr:first-child td:nth-child(2) [data-s=am]')).includes('硬い＋普通'), '一覧：2回は「硬い＋普通」');
await p.click('.ptable tbody tr:first-child td:nth-child(2) [data-s=pm]');
ok(await p.locator('.pchoose [data-p=pick2]').count() === 3, '一覧のマスからも2回目を入れられる');
await p.click('.pchoose [data-p=pick2][data-r=soft]'); await p.waitForTimeout(300);
ok((await DB(p)).poopLogs['2026-12-08__child1__pm2']?.result === 'soft' && (await p.textContent('.ptable tbody tr:first-child td:nth-child(2) [data-s=pm]')).includes('普通＋柔らかい'), '一覧：夕の2回目');
await p.evaluate(() => { window.print = () => {}; }); await p.selectOption('select[data-p=month]', '2026-12'); await p.click('[data-p=print]');
ok((await p.evaluate(() => [...document.querySelectorAll('#poopPrintRoot tbody tr')[7].querySelectorAll('td')].map((e) => e.textContent).slice(3, 5).join('|'))) === '硬い＋普通|普通＋柔らかい', '印刷にも2回目');
await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
await p.click('[data-p=share]'); await p.waitForTimeout(200);
ok((await p.evaluate(() => navigator.clipboard.readText())).includes('テ一：朝硬い＋普通・夕普通＋柔らかい'), '文章にも2回目');
await p.click('[data-p=close]');
await p.click('#poopCard [data-c=child1][data-s=am][data-r=none]'); await p.waitForTimeout(400);
d = await DB(p);
ok(d.poopLogs['2026-12-08__child1__am']?.result === 'none' && !d.poopLogs['2026-12-08__child1__am2'] && await p.isDisabled('#poopCard [data-c=child1][data-s=am2][data-r=normal]'), '1回目を「出なかった」にすると、2回目は消えて押せなくなる');
// 2日出ていないお知らせ
await k.evaluate(() => { const dd = JSON.parse(localStorage.getItem('fakeDB')); delete dd.poopLogs['2026-12-08__child3__pm']; localStorage.setItem('fakeDB', JSON.stringify(dd)); });   // 別の端末で消した
await p.waitForTimeout(400);
ok((await p.textContent('#poopCard')).includes('2日 出ていません'), '2日つづけて出ていないと、親のカードに出る');
ok(perrs.length === 0, `親：JSエラーなし ${perrs.join(' | ')}`);
// ルールがまだ
await p.evaluate(() => localStorage.setItem('fakeNoPoopRules', '1'));
await p.reload(); await p.click('#login').catch(() => {}); await p.waitForTimeout(500);
ok((await p.textContent('#poopCard')).includes('ルールの更新が必要'), 'ルールが古いまま：カードに案内（ほかは使える）');
await k.reload(); await k.waitForTimeout(500);
ok((await k.textContent('body')).includes('ルールの こうしんが ひつようです'), 'ルールが古いまま：タブレットにも案内');
await ctx.close();
// 名簿外
{
  const c = await b.newContext(); await route(c); const s = await c.newPage();
  await s.goto(BASE + 'app.html'); await s.evaluate((dd) => { localStorage.setItem('ownerUid', 'ownerT1'); localStorage.setItem('fakeDB', JSON.stringify(dd)); }, seed());
  await s.evaluate(() => sessionStorage.setItem('nextUid', 'strangerT9')); await s.reload(); await s.click('#login'); await s.waitForTimeout(500);
  ok(!(await s.textContent('body')).includes('出なかった'), '名簿外のアカウントには出さない');
  await c.close();
}
await b.close();
