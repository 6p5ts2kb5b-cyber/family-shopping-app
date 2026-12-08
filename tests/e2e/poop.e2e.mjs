// うんちチェック：子ども用タブレットの「ゆうがた」・親のアプリのカードと一覧（偽のFirebase）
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
  poopLogs: { '2026-12-06__child3': { date: '2026-12-06', child: 'child3', result: 'none', by: 'child3', at: ts }, '2026-12-07__child3': { date: '2026-12-07', child: 'child3', result: 'none', by: 'child3', at: ts } },
});
const DB = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('fakeDB')));
const noH = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// ================= タブレット：ゆうがたの やること =================
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, permissions: ['clipboard-read', 'clipboard-write'] });
await route(ctx);
const k = await ctx.newPage(); const errs = []; k.on('pageerror', (e) => errs.push(e.message));
await k.clock.setFixedTime(EVE);
await k.goto(BASE + 'kids.html');
await k.evaluate((d) => { localStorage.clear(); localStorage.setItem('ownerUid', 'ownerT1'); localStorage.setItem('fakeDB', JSON.stringify(d)); sessionStorage.setItem('fakeUser', JSON.stringify({ uid: 'ownerT1', email: 'ownerT1@example.com', isAnonymous: false })); }, seed());
await k.reload(); await k.waitForTimeout(700);
ok(await k.locator('.kid .poopli').count() === 3 && (await k.textContent('.kid[data-child=child1] .list li:first-child')).includes('うんち でた？'), 'ゆうがた：3人とも、やることの一番上に「うんち でた？」');
ok((await k.$$eval('.kid[data-child=child1] .poopbtns button', (x) => x.map((e) => e.textContent))).join() === 'かたい,ふつう,やわらかい,でなかった', 'かたい・ふつう・やわらかい・でなかった を選べる');
ok((await k.textContent('.kid[data-child=child1] .count')) === '0 / 2 できた', 'うんちチェックも「できた」の数に入る（0 / 2）');
const bh = await k.$$eval('.poopbtns button', (x) => Math.min(...x.map((e) => e.getBoundingClientRect().height)));
ok(bh >= 48, `ボタンは押しやすい大きさ（${Math.round(bh)}px）`);
await k.click('.kid[data-child=child1] .poopbtns button[data-poop=soft]'); await k.waitForTimeout(300);
let d = await DB(k);
const r1 = d.poopLogs['2026-12-08__child1'];
ok(r1 && r1.result === 'soft' && r1.date === '2026-12-08' && r1.child === 'child1' && r1.by === 'child1' && Object.keys(r1).sort().join() === 'at,by,child,date,result', '押すと記録（日付・子ども・やわらかい）');
ok((await k.textContent('.kid[data-child=child1] .count')) === '1 / 2 できた' && await k.getAttribute('.kid[data-child=child1] .poopbtns button[data-poop=soft]', 'aria-pressed') === 'true', '選んだボタンが色つき・できたが1つふえる');
await k.click('.kid[data-child=child1] .poopbtns button[data-poop=normal]'); await k.waitForTimeout(300);
d = await DB(k);
ok(d.poopLogs['2026-12-08__child1'].result === 'normal' && Object.keys(d.poopLogs).filter((x) => x.startsWith('2026-12-08')).length === 1, 'まちがえても選び直せる（1日1つ）');
await k.click('.kid[data-child=child1] .donebtn'); await k.waitForTimeout(200);
ok(await k.isVisible('.kid[data-child=child1] .all') && (await k.textContent('.kid[data-child=child1] .count')) === '2 / 2 できた', 'でんごんとうんちチェックで「ぜんぶできた！」');
ok(await noH(k), 'はみ出さない');
if (SHOTS) await k.screenshot({ path: `${SHOTS}/poop-kids.png` });
// あさは出さない
await k.click('.period button[data-p=morning]'); await k.waitForTimeout(200);
ok(await k.locator('.poopli').count() === 0 && (await k.textContent('.kid[data-child=child1] .count')) === '0 / 1 できた', 'あさは うんちチェックを出さない');
await k.click('.period button[data-p=evening]');
// おやすみモードでも、うんちチェックだけは出す
await k.evaluate(() => { const dd = JSON.parse(localStorage.getItem('fakeDB')); dd.kidSettings.board.pause = 'on'; localStorage.setItem('fakeDB', JSON.stringify(dd)); });
await k.reload(); await k.waitForTimeout(600);
ok(await k.isVisible('#paused') && await k.isVisible('#poopPaused') && await k.locator('#poopPaused .poopli').count() === 3, 'でんごんが おやすみの日も、ゆうがたの うんちチェックは出す');
await k.click('#poopPaused .poopli[data-child=child3] button[data-poop=hard]'); await k.waitForTimeout(300);
ok((await DB(k)).poopLogs['2026-12-08__child3']?.result === 'hard', 'おやすみの日も記録できる');
await k.evaluate(() => { const dd = JSON.parse(localStorage.getItem('fakeDB')); dd.kidSettings.board.pause = ''; localStorage.setItem('fakeDB', JSON.stringify(dd)); });
ok(errs.length === 0, `タブレット：JSエラーなし ${errs.join(' | ')}`);

// ================= 親のアプリ：カード・一覧 =================
const p = await ctx.newPage(); const perrs = []; p.on('pageerror', (e) => perrs.push(e.message));
await p.setViewportSize({ width: 390, height: 844 });
await p.clock.setFixedTime(EVE);
await p.goto(BASE + 'app.html'); await p.evaluate(() => sessionStorage.setItem('nextUid', 'ownerT1')); await p.reload(); await p.click('#login'); await p.waitForTimeout(600);
const card = await p.textContent('#poopCard');
ok(card.includes('うんちチェック') && card.includes('12/8（火）') && card.includes('テ一') && card.includes('テ三'), '今日の画面に「うんちチェック」（3人）');
ok(await p.getAttribute('#poopCard [data-c=child1][data-r=normal]', 'aria-pressed') === 'true' && await p.getAttribute('#poopCard [data-c=child3][data-r=hard]', 'aria-pressed') === 'true', 'タブレットで押した記録が親のアプリに出る');
await p.click('#poopCard [data-c=child2][data-r=none]'); await p.waitForTimeout(300);
d = await DB(p);
ok(d.poopLogs['2026-12-08__child2']?.result === 'none' && d.poopLogs['2026-12-08__child2'].by === 'p:ownerT1', '親のアプリからも押せる');
await k.waitForTimeout(300);
ok(await k.getAttribute('#poopPaused .poopli[data-child=child2] button[data-poop=none]', 'aria-pressed') === 'true' || await k.getAttribute('.kid[data-child=child2] button[data-poop=none]', 'aria-pressed') === 'true', '親が押した記録がタブレットにも出る');
ok(await noH(p), 'スマホ：はみ出さない');
if (SHOTS) { await p.locator('#poopCard').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${SHOTS}/poop-card.png` }); }
// 一覧
await p.click('#poopCard [data-p=open]');
const rows = await p.$$eval('.ptable tbody tr', (x) => x.length);
ok(await p.isVisible('#poopPage') && rows === 28 && (await p.textContent('.ptable tbody tr:first-child')).includes('12/8（火）'), '一覧：4週間（新しい日が上）');
ok((await p.textContent('.ptable tbody tr:nth-child(2)')).includes('12/7（月）') && (await p.textContent('.ptable tbody tr:nth-child(2) td:nth-child(4)')).includes('出なかった'), '一覧：前の日の記録');
ok((await p.textContent('.psum')).replace(/\s/g, '').includes('テ三100225'), '一覧：4週間の合計（テ三：硬い1・出なかった2・記録なし25）');
// マスを押して直す・消す
await p.click('.ptable tbody tr:nth-child(3) td:nth-child(2) .pcell');
ok(await p.isVisible('.pchoose') && (await p.textContent('.pchoose h2')).includes('12/6（日） テ一'), 'マスを押すと、その日を直す画面');
await p.click('.pchoose [data-r=hard]'); await p.waitForTimeout(300);
d = await DB(p);
ok(d.poopLogs['2026-12-06__child1']?.result === 'hard' && (await p.textContent('.ptable tbody tr:nth-child(3) td:nth-child(2)')).includes('硬い'), '前の日の記録を、あとから入れられる');
await p.click('.ptable tbody tr:nth-child(3) td:nth-child(2) .pcell'); await p.click('.pchoose [data-p=clear]'); await p.waitForTimeout(300);
ok(!(await DB(p)).poopLogs['2026-12-06__child1'], '記録を消せる');
// 前の4週
await p.click('[data-p=older]');
ok((await p.textContent('.ptable tbody tr:first-child')).includes('11/10（火）') && await p.isEnabled('[data-p=newer]'), '「前の4週」で さかのぼれる');
await p.click('[data-p=newer]');
// 送る・印刷
await p.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
await p.click('[data-p=share]'); await p.waitForTimeout(200);
const clip = await p.evaluate(() => navigator.clipboard.readText());
ok(clip.startsWith('【うんちの記録】11/11（水）〜12/8（火）') && clip.includes('12/8（火）　テ一：普通　テ二：出なかった　テ三：硬い'), '「送る」：お医者さんに見せる文章');
await p.evaluate(() => { window.print = () => { window.__pp = document.body.classList.contains('pprinting'); }; });
await p.click('[data-p=print]');
ok(await p.evaluate(() => window.__pp === true) && (await p.textContent('#poopPrintRoot')).includes('うんちの記録'), '「印刷」：表を印刷');
if (SHOTS) await p.screenshot({ path: `${SHOTS}/poop-list.png` });
await p.click('[data-p=close]');
ok(await p.isHidden('#poopPage'), '閉じる');
// 2日出ていないお知らせ
await k.evaluate(() => { const dd = JSON.parse(localStorage.getItem('fakeDB')); delete dd.poopLogs['2026-12-08__child3']; localStorage.setItem('fakeDB', JSON.stringify(dd)); });   // 別の端末で消した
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
