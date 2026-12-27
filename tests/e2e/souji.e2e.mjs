// 子ども用タブレットの「おそうじ」：ポイント → おみせ → きせかえ（コーデの アドバイス）→ でんごんの なまえの よこに なかま（偽のFirebase・テスト用の名前）
import { chromium } from 'playwright';
import fs from 'fs';
import { ITEMS } from '../../lib/closet.js';
const F = new URL('./fake-firebase', import.meta.url).pathname;
const BASE = 'http://localhost:8790/';
const SHOTS = process.env.SHOTS || '';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch();
const ts = { seconds: 1, nanoseconds: 0 };
const logs = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => { const d = `2026-12-${String(10 + i).padStart(2, '0')}`; return [`${d}__child1__floor`, { date: d, child: 'child1', task: 'floor', at: ts }]; }));
async function open(vp, extra = {}) {
  const c = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.route(/gstatic\.com\/firebasejs\/.*\/firebase-(app|auth|firestore)\.js/, (r) => { const m = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1]; r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(F + '/' + { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[m]) }); });
  const k = await c.newPage(); const errs = []; k.on('pageerror', (e) => errs.push(e.message));
  await k.clock.setFixedTime(new Date(2026, 11, 27, 9, 0));
  await k.goto(BASE + 'kids.html');
  await k.evaluate((x) => { localStorage.clear(); localStorage.setItem('fakeDB', JSON.stringify({ familyMembers: {}, kidNotices: { n1: { text: 'テストしゅくだい', targets: ['child1', 'child2', 'child3'], period: 'morning', repeat: 'daily', onDate: '', active: true, updatedAt: { seconds: 1, nanoseconds: 0 } } }, kidSettings: { board: { pause: '', eveningFrom: '15:00' } }, familySettings: { children: { child1: 'テ一', child2: 'テ二', child3: 'テ三' } }, ...x })); localStorage.setItem('ownerUid', 'tabT'); localStorage.setItem('kidsToolsOn', '1'); sessionStorage.setItem('fakeUser', JSON.stringify({ uid: 'tabT', email: 'tabT@example.com', isAnonymous: false })); }, extra);
  await k.reload(); await k.waitForTimeout(700);
  return { c, k, errs };
}
const DB = (k) => k.evaluate(() => JSON.parse(localStorage.getItem('fakeDB')));
const fits = (k) => k.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
for (const [label, vp] of [['iPad たて', { width: 820, height: 1180 }], ['iPhone SE', { width: 375, height: 667 }]]) {
  const { c, k, errs } = await open(vp, { cleaningLogs: logs(4) });   // 4日 × ゆか 3pt = 12pt
  await k.click('.tabs button[data-tool=souji]'); await k.waitForTimeout(200);
  ok(await k.isVisible('#toolSouji') && (await k.textContent('.sjpt b')).includes('12 ポイント'), `${label}：おそうじ タブ・12 ポイント`);
  ok((await k.$$eval('.sjtask', (x) => x.length)) === 12, `${label}：おそうじ 12しゅるい`);
  await k.click('.sjtask[data-task=floor]'); await k.waitForTimeout(800);
  ok((await k.textContent('.sjpt b')).includes('15 ポイント') && (await k.getAttribute('.sjtask[data-task=floor]', 'aria-pressed')) === 'true', `${label}：おすと +3`);
  ok(await k.isVisible('.pfx') && (await k.textContent('.pfx')).includes('アワブクン'), `${label}：15ポイントで おそうじの なかま`);
  await k.click('#pracFxOk');
  let db = await DB(k);
  ok(db.cleaningLogs['2026-12-27__child1__floor']?.task === 'floor', `${label}：きろく`);
  await k.click('.sjtask[data-task=floor]'); await k.waitForTimeout(200);
  ok((await k.textContent('.sjpt b')).includes('12 ポイント'), `${label}：もう1かい おすと とりけし`);
  await k.click('.sjtask[data-task=floor]'); await k.waitForTimeout(800);
  if (await k.isVisible('#pracFxOk')) await k.click('#pracFxOk');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/souji-${vp.width}-clean.png`, fullPage: true });
  // おみせ
  await k.click('.sjviews button[data-v=shop]');
  await k.click('.pfilt button[data-g=girl]'); await k.click('.pfilt button[data-slot=dress]');
  ok((await k.textContent('.sjshop')).includes('ワンピース') && (await k.textContent('#toolSouji')).includes('とおり いじょう'), `${label}：おみせ（おんなのこ・ワンピース）`);
  const first = await k.getAttribute('.sjitem button:not([disabled])', 'data-buy');
  const it = ITEMS.find((x) => x.id === first) || { cost: 0 };
  await k.click(`.sjitem button[data-buy="${first}"]`); await k.waitForTimeout(200);
  db = await DB(k);
  ok(!!db.practiceCloset[`child1__${first}`] && (await k.textContent(`.sjitem button[data-buy="${first}"]`)) === 'もってる', `${label}：かった（${first}）`);
  ok((await k.textContent('.sjpt b')).includes(`${15 - (it.cost || 0)} ポイント`) || !ITEMS.find((x) => x.id === first), `${label}：ポイントが へる`);
  await k.click('.pfilt button[data-g=new]');
  ok((await k.textContent('.sjshop')).includes('🆕'), `${label}：しんさく`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/souji-${vp.width}-shop.png`, fullPage: true });
  // きせかえ
  await k.click('.sjviews button[data-v=dress]');
  await k.click(`.sjslot button[data-wear="dress:${first}"]`); await k.waitForTimeout(200);
  db = await DB(k);
  ok(db.practiceLooks?.child1?.dress === first && (await k.textContent('.sjtips')).length > 10 && (await k.textContent('.sjstar')).includes('⭐'), `${label}：きせかえ・コーデの アドバイス`);
  await k.click('.sjmonpick button[data-mon="s:1"]'); await k.waitForTimeout(200);
  db = await DB(k);
  ok(db.practiceLooks.child1.mon === 's:1', `${label}：きせる なかまを えらべる`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/souji-${vp.width}-dress.png`, fullPage: true });
  await k.click('.tabs button[data-tool=notes]'); await k.waitForTimeout(300);
  ok(await k.isVisible('.kid[data-child=child1] h2 .lookb .mon') && !(await k.$('.kid[data-child=child2] h2 .lookb .mon')), `${label}：でんごんの なまえの よこに なかま`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/souji-${vp.width}-board.png` });
  ok(await fits(k) && errs.length === 0, `${label}：はみ出さない・エラーなし ${errs.join(' / ')}`);
  await c.close();
}
await b.close();
