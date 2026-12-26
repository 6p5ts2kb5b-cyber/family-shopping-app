// ヤマハの スタンプの あとの 1手づめ しょうぎ（偽のFirebase・テスト用の名前）
import { chromium } from 'playwright';
import fs from 'fs';
import { PUZZLES } from '../../lib/tsume-data.js';
import { decode, solutions } from '../../lib/tsume.js';
const F = new URL('./fake-firebase', import.meta.url).pathname;
const BASE = 'http://localhost:8790/';
const SHOTS = process.env.SHOTS || '';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const tsIndex = (c, date) => { let h = 2166136261; for (const ch of date + c) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h % PUZZLES.length; };
const b = await chromium.launch();
for (const [label, vp] of [['iPad たて', { width: 820, height: 1180 }], ['iPhone SE', { width: 375, height: 667 }]]) {
  const c = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.route(/gstatic\.com\/firebasejs\/.*\/firebase-(app|auth|firestore)\.js/, (r) => { const m = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1]; r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(F + '/' + { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[m]) }); });
  const k = await c.newPage(); const errs = []; k.on('pageerror', (e) => errs.push(e.message));
  await k.clock.setFixedTime(new Date(2026, 11, 27, 18, 0));
  await k.goto(BASE + 'kids.html');
  await k.evaluate(() => { localStorage.clear(); localStorage.setItem('fakeDB', JSON.stringify({ familyMembers: {}, kidNotices: {}, kidSettings: { board: { pause: '', eveningFrom: '15:00' } }, familySettings: { children: { child1: 'テ一', child2: 'テ二', child3: 'テ三' } } })); localStorage.setItem('ownerUid', 'tabT'); sessionStorage.setItem('fakeUser', JSON.stringify({ uid: 'tabT', email: 'tabT@example.com', isAnonymous: false })); });
  await k.reload(); await k.waitForTimeout(700);
  await k.click('.tabs button[data-tool=practice]'); await k.waitForTimeout(200);
  ok(!(await k.$('#tsOpen')), `${label}：ヤマハの まえは つめしょうぎ なし`);
  await k.click('#pracGo'); await k.waitForTimeout(300);
  ok(await k.isVisible('#tsOpen'), `${label}：スタンプの あとに つめしょうぎ`);
  await k.click('#tsOpen');
  ok((await k.$$eval('.tsc', (x) => x.length)) === 81 && await k.isVisible('.tsc.gote .pc'), `${label}：9×9の ばん・玉`);
  const pz = decode(PUZZLES[tsIndex('child1', '2026-12-27')]), sol = solutions(pz)[0];
  await k.click('#tsHint');
  ok(await k.isVisible('.tsc.hint, .tsh.hint'), `${label}：ヒントで こまが ひかる`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/tsume-${vp.width}.png`, fullPage: true });
  // まちがい：ほかの ます（つまない て）を ためす
  const pick = sol.drop ? `.tsh[data-hand=${sol.drop}]` : `.tsc[data-sq="${sol.from.join(',')}"]`;
  await k.click(pick);
  ok((await k.$$eval('.tsc.tgt', (x) => x.length)) > 0, `${label}：いける ますが でる`);
  const wrongSq = await k.$$eval('.tsc.tgt', (x, ans) => x.map((e) => e.dataset.sq).find((q) => q !== ans), sol.to.join(','));
  if (wrongSq) { await k.click(`.tsc[data-sq="${wrongSq}"]`); if (await k.isVisible('button[data-promote]')) await k.click('button[data-promote=false]'); await k.waitForTimeout(100); ok((await k.textContent('.tsmsg')).includes('おしい'), `${label}：まちがうと「おしい」`); await k.click(pick); }
  await k.click(`.tsc[data-sq="${sol.to.join(',')}"]`);
  if (await k.isVisible('button[data-promote]')) await k.click(`button[data-promote=${sol.promote}]`);
  await k.waitForTimeout(900);
  ok((await k.textContent('.tsmsg')).includes('せいかい') && await k.isVisible('.pfx'), `${label}：つみ！ せいかい`);
  await k.click('#pracFxOk');
  ok(JSON.parse(await k.evaluate(() => localStorage.getItem('kidsPractice'))).tsume.child1.count === 1 && (await k.textContent('.tsume h3')).includes('✅'), `${label}：とけた かず 1`);
  ok(await k.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1) && errs.length === 0, `${label}：はみ出さない・エラーなし ${errs.join(' / ')}`);
  await c.close();
}
await b.close();
// はじめての しょうぎ クイズ（こまの うごき・ルール）
{
  const b2 = await chromium.launch();
  const c = await b2.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.route(/gstatic\.com\/firebasejs\/.*\/firebase-(app|auth|firestore)\.js/, (r) => { const m = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1]; r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(F + '/' + { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[m]) }); });
  const k = await c.newPage(); const errs = []; k.on('pageerror', (e) => errs.push(e.message));
  await k.clock.setFixedTime(new Date(2026, 11, 27, 18, 0));
  await k.goto(BASE + 'kids.html');
  await k.evaluate(() => { localStorage.clear(); localStorage.setItem('fakeDB', JSON.stringify({ familyMembers: {}, kidNotices: {}, kidSettings: { board: { pause: '', eveningFrom: '15:00' } }, familySettings: { children: { child1: 'テ一', child2: 'テ二', child3: 'テ三' } } })); localStorage.setItem('ownerUid', 'tabT'); sessionStorage.setItem('fakeUser', JSON.stringify({ uid: 'tabT', email: 'tabT@example.com', isAnonymous: false })); });
  await k.reload(); await k.waitForTimeout(700);
  await k.click('.tabs button[data-tool=practice]'); await k.click('#pracGo'); await k.waitForTimeout(300);
  await k.click('#tsQuiz');
  ok(await k.isVisible('.tsq') && (await k.$$eval('.tsquiz .rpch button', (x) => x.length)) === 4, 'しょうぎ クイズ：4つから えらぶ');
  await k.click('#sqHint'); ok(!(await k.textContent('#sqHint')).includes('ヒントを みる'), 'しょうぎ クイズ：ヒント');
  for (let i = 0; i < 5; i++) { const a = await k.evaluate(() => { const Z = window.__sqTest(); return Z.qs[Z.i].answer; }); await k.click(`.tsquiz .rpch button[data-i="${a}"]`); ok((await k.textContent('.tsquiz .tsmsg')).includes('せいかい'), `しょうぎ クイズ：${i + 1}もんめ せいかい`); await k.click('#sqNext'); }
  ok((await k.textContent('.tsquiz')).includes('5もん ちゅう 5もん せいかい'), 'しょうぎ クイズ：けっか');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/shogi-quiz.png`, fullPage: true });
  ok(errs.length === 0, 'しょうぎ クイズ：エラーなし ' + errs.join(' / '));
  await b2.close();
}
