// 子ども用タブレットの「ぼうけん」：しゅくだい → 1マス → しまで バトル（5もん・ヒント・まほう）→ かつと かけら → しんか（偽のFirebase・テスト用の名前）
import { chromium } from 'playwright';
import fs from 'fs';
const F = new URL('./fake-firebase', import.meta.url).pathname;
const BASE = 'http://localhost:8790/';
const SHOTS = process.env.SHOTS || '';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch();
async function open(vp, extra = {}) {
  const c = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.route(/gstatic\.com\/firebasejs\/.*\/firebase-(app|auth|firestore)\.js/, (r) => { const m = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1]; r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(F + '/' + { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[m]) }); });
  const k = await c.newPage(); const errs = []; k.on('pageerror', (e) => errs.push(e.message));
  await k.clock.setFixedTime(new Date(2026, 11, 27, 16, 0));
  await k.goto(BASE + 'kids.html');
  await k.evaluate((x) => { localStorage.clear(); localStorage.setItem('fakeDB', JSON.stringify({ familyMembers: {}, kidNotices: {}, kidSettings: { board: { pause: '', eveningFrom: '15:00' } }, familySettings: { children: { child1: 'テ一', child2: 'テ二', child3: 'テ三' } }, ...x })); localStorage.setItem('ownerUid', 'tabT'); sessionStorage.setItem('fakeUser', JSON.stringify({ uid: 'tabT', email: 'tabT@example.com', isAnonymous: false })); }, extra);
  await k.reload(); await k.waitForTimeout(700);
  await k.click('.tabs button[data-tool=practice]'); await k.waitForTimeout(150);
  await k.click('#toolPractice .psw button[data-sub=rpg]'); await k.waitForTimeout(200);
  return { c, k, errs };
}
const DB = (k) => k.evaluate(() => JSON.parse(localStorage.getItem('fakeDB')));
const fits = (k) => k.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.tabs button')].every((x) => x.scrollWidth <= x.clientWidth + 1));
// せいかいを えらぶ（テストだけ：もんだいの こたえを ページから よむ）
const answerRight = async (k) => { const i = await k.evaluate(() => { const B = window.__rpTest(); return B.questions[B.q].answer; }); await k.click(`.rpch button[data-i="${i}"]`); };
const answerWrong = async (k) => { const i = await k.evaluate(() => { const B = window.__rpTest(); return (B.questions[B.q].answer + 1) % 4; }); await k.click(`.rpch button[data-i="${i}"]`); };
for (const [label, vp] of [['iPad よこ', { width: 1180, height: 820 }], ['iPad たて', { width: 820, height: 1180 }], ['iPhone SE', { width: 375, height: 667 }]]) {
  const { c, k, errs } = await open(vp);
  ok(await k.isVisible('#toolRpg') && (await k.textContent('.rpst')).includes('しま 1／100') && (await k.textContent('.rpmap h3')).includes('はじまりの そうげん編'), `${label}：ぼうけん タブ・しま 1／100・ちず`);
  ok(await fits(k), `${label}：タブが はみ出さない（9こ）`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/rpg-${vp.width}-map.png`, fullPage: true });
  ok((await k.textContent('#rpHw')).includes('ヤマハの れんしゅう スタンプ'), `${label}：ヤマハの スタンプで すすむ と でる`);
  await k.click('#rpToStamp'); await k.waitForTimeout(150);
  ok(await k.isVisible('#toolPractice') && !(await k.isVisible('#toolRpg')), `${label}：スタンプの がめんへ`);
  await k.click('#pracGo'); await k.waitForTimeout(300);
  let db = await DB(k);
  ok(db.rpgSaves?.child1?.steps === 1 && db.rpgSaves.child1.hwDate === '2026-12-27', `${label}：ヤマハの スタンプ → ぼうけん 1マス`);
  await k.click('#toolPractice .psw button[data-sub=rpg]'); await k.waitForTimeout(200);
  ok(await k.isVisible('#toolRpg') && (await k.textContent('#rpHw')).includes('1マス もらった'), `${label}：れんしゅうタブの なかの ぼうけん`);
  await k.click('#rpGo'); await k.click('.rpsg button[data-subj=m2]'); await k.waitForTimeout(200);
  ok(await k.isVisible('.rpq') && (await k.$$eval('.rpch button', (x) => x.length)) === 4, `${label}：バトル（4たく）`);
  await k.click('#rpHint');
  ok((await k.textContent('#rpHint')).length > 6 && !(await k.textContent('#rpHint')).includes('ヒントを みる'), `${label}：ヒント`);
  await k.click('.rpspells button[data-spell=power]');
  ok(await k.isDisabled('.rpspells button[data-spell=power]'), `${label}：まほう（ちから アップ）`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/rpg-${vp.width}-battle.png`, fullPage: true });
  await answerRight(k); await k.waitForTimeout(100);
  ok((await k.textContent('.rpfb')).includes('2ダメージ'), `${label}：ちから アップで 2ダメージ`);
  await k.click('#rpNext');
  await answerWrong(k);
  ok((await k.textContent('.rpfb')).includes('こたえは') && (await k.textContent('.rphearts')).startsWith('❤️❤️🤍'), `${label}：まちがえると こたえと せつめい・ハートが へる`);
  await k.click('#rpNext');
  await answerRight(k); await k.click('#rpNext'); await answerRight(k); await k.waitForTimeout(150);
  ok((await k.textContent('.rpend')).includes('たおした'), `${label}：HP 4 → かった`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/rpg-${vp.width}-win.png`, fullPage: true });
  db = await DB(k);
  const S = db.rpgSaves.child1;
  ok(S.pos === 1 && S.steps === 0 && S.shards === 1 && S.got.length === 1, `${label}：つぎの しまへ・かけら 1・ずかん 1`);
  await k.click('#rpEnd');
  ok((await k.textContent('.rpst')).includes('しま 2／100') && (await k.textContent('#rpGo')).includes('くんれん'), `${label}：マスが ないときは くんれん`);
  ok(!(await k.$('.tabs button[data-tool=rpg]')) && !(await k.$('.tabs button[data-tool=souji]')), `${label}：ぼうけん・おそうじの タブは ない`);
  ok(errs.length === 0, `${label}：エラーなし ${errs.join(' / ')}`);
  await c.close();
}
// かけら 3こ → れんしゅうの なかまが しんかに ちかづく・まおう
{
  const { c, k, errs } = await open({ width: 820, height: 1180 }, { rpgSaves: { child1: { pos: 99, steps: 1, shards: 3, boost: 3, beaten: 98, hwDate: '', got: [], round: 0, at: { seconds: 1, nanoseconds: 0 } } } });
  ok((await k.textContent('.rpnext')).includes('ノクターン') && (await k.textContent('.rpnext')).includes('さいごの たたかい'), 'まおうの しま');
  await k.click('#rpShard'); await k.waitForTimeout(300);
  ok((await k.textContent('.pfx')).includes('しんか'), 'かけら 3こで しんか（スタンプ 3こ＋1）');
  await k.click('#pracFxOk');
  let db = await DB(k);
  ok(db.rpgSaves.child1.boost === 4 && db.rpgSaves.child1.shards === 0, 'かけらを つかった');
  await k.click('#toolRpg .psw button[data-sub=stamp]'); await k.waitForTimeout(200);
  ok((await k.textContent('.pmon h3')) === 'ドレミール', 'れんしゅうの なかまが しんか した');
  await k.click('.tabs button[data-tool=practice]'); await k.waitForTimeout(200);
  await k.click('#toolPractice .psw button[data-sub=rpg]'); await k.waitForTimeout(200);
  await k.click('#rpGo'); await k.click('.rpsg button[data-subj=pe]');
  ok((await k.textContent('.rpq')).length > 5, 'とどうふけん やさしい');
  await k.click('.rpspells button[data-spell=power]'); await answerRight(k); await k.click('#rpNext');
  for (let i = 0; i < 4; i++) { await answerRight(k); if (await k.isVisible('#rpNext')) await k.click('#rpNext'); }
  await k.waitForTimeout(150);
  const endT = await k.textContent('.rpbattle'); ok(endT.includes('たおした') && endT.includes('ひかりが もどった'), 'まおうを たおした ' + (endT.includes('ひかり') ? '' : endT.slice(0, 200)));
  db = await DB(k);
  ok(db.rpgSaves.child1.pos === 0 && db.rpgSaves.child1.round === 1 && db.rpgSaves.child1.got.includes('maou') && db.rpgSaves.child1.shards === 5, 'つぎの ぼうけん（2しゅうめ）・まおうの かけら 5');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/rpg-maou.png`, fullPage: true });
  ok(errs.length === 0, 'エラーなし ' + errs.join(' / '));
  await c.close();
}
// まもりの ベール・いやしの うた・まけても また ちょうせん
{
  const { c, k, errs } = await open({ width: 820, height: 1180 });
  await k.click('#rpGo'); await k.click('.rpsg button[data-subj=sh]');
  await k.click('.rpspells button[data-spell=guard]'); await answerWrong(k);
  ok((await k.textContent('.rpfb')).includes('まもった') && (await k.textContent('.rphearts')).startsWith('❤️❤️❤️'), 'まもりの ベール');
  await k.click('#rpNext'); await answerWrong(k); await k.click('#rpNext');
  await k.click('.rpspells button[data-spell=heal]');
  ok((await k.textContent('.rphearts')).startsWith('❤️❤️❤️'), 'いやしの うた');
  await answerWrong(k); await k.click('#rpNext'); await answerWrong(k); await k.click('#rpNext'); await answerWrong(k); await k.waitForTimeout(100);
  ok((await k.textContent('.rpend')).includes('また ちょうせん') && !(await DB(k)).rpgSaves, 'まけても なにも へらない・また ちょうせん');
  await k.click('#rpEnd');
  ok(await k.isVisible('.rpq'), 'もういちど ちょうせん');
  ok(errs.length === 0, 'エラーなし ' + errs.join(' / '));
  await c.close();
}
await b.close();
