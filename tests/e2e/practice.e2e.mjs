// 子ども用タブレットの「れんしゅう」：スタンプ → しんか → カード かんせい → ずかん → あたらしい なかまを つかまえる（偽のFirebase・テスト用の名前）
// SHOTS=フォルダ を指定すると、スクリーンショットを保存
import { chromium } from 'playwright';
import fs from 'fs';
import { monsterAt, fusion } from '../../lib/practice.js';
const M1 = monsterAt('child1', 1), M2 = monsterAt('child1', 2);
const F = new URL('./fake-firebase', import.meta.url).pathname;
const BASE = 'http://localhost:8790/';
const SHOTS = process.env.SHOTS || '';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch();
const route = (ctx) => ctx.route(/gstatic\.com\/firebasejs\/.*\/firebase-(app|auth|firestore)\.js/, (r) => { const m = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1]; r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(F + '/' + { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[m]) }); });
const ts = { seconds: 1, nanoseconds: 0 };
const days = (n, endDay) => Array.from({ length: n }, (_, i) => `2026-12-${String(endDay - n + 1 + i).padStart(2, '0')}`);
const seed = (stamps) => ({
  familyMembers: {}, kidNotices: {}, kidSettings: { board: { pause: '', eveningFrom: '12:00' } },
  familySettings: { children: { child1: 'テ一', child2: 'テ二', child3: 'テ三' } },
  practiceStamps: Object.fromEntries(stamps.map(([d, c]) => [`${d}__${c}`, { date: d, child: c, by: c, at: ts }])),
});
const DB = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('fakeDB')));
async function open(vp, stamps, extra = {}, at = new Date(2026, 11, 26, 18, 0), more = {}) {
  const c = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); await route(c);
  const k = await c.newPage(); const errs = []; k.on('pageerror', (e) => errs.push(e.message));
  await k.clock.setFixedTime(at);
  await k.goto(BASE + 'kids.html');
  await k.evaluate(([d, x]) => { localStorage.clear(); localStorage.setItem('fakeDB', JSON.stringify(d)); localStorage.setItem('ownerUid', 'tabT'); for (const [a, v] of Object.entries(x)) localStorage.setItem(a, v); sessionStorage.setItem('fakeUser', JSON.stringify({ uid: 'tabT', email: 'tabT@example.com', isAnonymous: false })); }, [{ ...seed(stamps), ...more }, extra]);
  await k.reload(); await k.waitForSelector('#board .kid, #board', { timeout: 10000 }); await k.waitForTimeout(500);
  await k.click('.tabs button[data-tool=practice]'); await k.waitForTimeout(200);
  return { c, k, errs };
}
const fits = (k) => k.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.tabs button')].every((x) => x.scrollWidth <= x.clientWidth + 1));
for (const [label, vp] of [['iPad よこ', { width: 1180, height: 820 }], ['iPad たて', { width: 820, height: 1180 }], ['iPhone SE', { width: 375, height: 667 }]]) {
  // 1) さいしょ：3こ → 1こ おすと しんか
  let { c, k, errs } = await open(vp, days(3, 25).map((d) => [d, 'child1']));
  ok(await k.isVisible('#toolPractice') && (await k.$$eval('#pracWho button', (x) => x.map((e) => e.textContent))).join() === 'テ一,テ二,テ三', `${label}：れんしゅう タブ・だれの スタンプ`);
  ok((await k.textContent('.pmon h3')) === 'ドレミィ' && (await k.textContent('.pnext')).includes('あと 1こで しんか'), `${label}：いまの なかま・あと 1こで しんか`);
  ok((await k.$$eval('.pcard .st.on', (x) => x.length)) === 3 && (await k.textContent('.pmon')).includes('3にち れんぞく'), `${label}：スタンプ 3こ・れんぞく`);
  ok(await fits(k), `${label}：はみ出さない`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-${vp.width}-a.png`, fullPage: true });
  await k.click('#pracGo'); await k.waitForTimeout(800);
  ok(await k.isVisible('.pfx') && (await k.textContent('.pfx')).includes('ドレミィは ドレミールに しんか'), `${label}：しんかの おいわい`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-${vp.width}-evo.png` });
  await k.click('#pracFxOk');
  ok((await k.textContent('.pmon h3')) === 'ドレミール' && await k.isVisible('.pdone') && !(await k.$('#pracGo')), `${label}：しんかした・きょうは もらった`);
  let db = await DB(k);
  ok(db.practiceStamps['2026-12-26__child1']?.child === 'child1' && db.practiceStamps['2026-12-26__child1'].date === '2026-12-26', `${label}：きろくが のこる`);
  // まちがえた → けす
  await k.click('#pracUndo'); await k.waitForTimeout(300);
  db = await DB(k);
  ok(!db.practiceStamps['2026-12-26__child1'] && await k.isVisible('#pracGo') && (await k.textContent('.pmon h3')) === 'ドレミィ', `${label}：まちがえた → けせる`);
  // ほかの子：さいしょの なかまが ちがう・きのうの ぶん
  await k.click('#pracWho button[data-child=child2]'); await k.waitForTimeout(200);
  ok((await k.textContent('.pmon h3')) === 'ポロリス' && await k.isVisible('#pracYd'), `${label}：テ二は べつの なかま・きのうの ぶんを おせる`);
  await k.click('#pracYd'); await k.waitForTimeout(300);
  db = await DB(k);
  ok(!!db.practiceStamps['2026-12-25__child2'] && !(await k.$('#pracYd')), `${label}：きのうの ぶん`);
  ok(errs.length === 0, `${label}：エラーなし ${errs.join(' / ')}`);
  await c.close();
  // 2) 9こ → カード かんせい → ずかん → つかまえる
  ({ c, k, errs } = await open(vp, days(9, 25).map((d) => [d, 'child1'])));
  await k.click('#pracGo'); await k.waitForTimeout(800);
  ok((await k.textContent('.pfx')).includes('ドレミアーナが ずかんに はいった'), `${label}：カード かんせい → ずかんへ`);
  await k.click('#pracFxOk');
  ok(await k.isVisible('.pwild') && (await k.textContent('.pwild h3')).includes(M1.names[0]) && !(await k.$('#pracGo')), `${label}：あたらしい なかまが でてくる`);
  ok(await k.isVisible('.pwild .trainer') && await k.isVisible('.pwild .mball'), `${label}：トレーナーと メロディボール`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-${vp.width}-wild.png`, fullPage: true });
  await k.click('#pracCatch'); await k.waitForTimeout(2600);
  ok((await k.textContent('.pfx')).includes(`${M1.names[0]}を つかまえた`), `${label}：つかまえた`);
  await k.click('#pracFxOk');
  ok((await k.textContent('.pmon h3')) === M1.names[0] && (await k.textContent('.pdex h3')).includes('みつけた 2／1000') && (await k.textContent('.pdexg')).includes('ドレミアーナ'), `${label}：ずかんに 1ひき・いっしょに れんしゅう`);
  ok(JSON.parse(await k.evaluate(() => localStorage.getItem('kidsPractice'))).caught.child1.includes(1), `${label}：つかまえたことは タブレットに おぼえる`);
  ok(await fits(k), `${label}：はみ出さない（ずかん）`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-${vp.width}-dex.png`, fullPage: true });
  ok(errs.length === 0, `${label}：エラーなし ${errs.join(' / ')}`);
  await c.close();
}
// 3) がったい しんか：カード 2まい → けん 2まい → 2ひきを えらんで がったい・ずかん 1000しゅるいの ページ
{
  const { c, k, errs } = await open({ width: 820, height: 1180 }, days(21, 26).map((d) => [d, 'child1']), { kidsPractice: JSON.stringify({ who: 'child1', caught: { child1: [1, 2] } }) });
  ok((await k.textContent('.pfuse:not(.ptrade):not(.tsume) h3')).includes('がったいけん ×2') && await k.isVisible('#pracFuse'), 'がったい：けん 2まい');
  await k.click('#pracFuse');
  ok((await k.$$eval('.pfpick button', (x) => x.length)) === 2, 'がったい：ずかんの 2ひきから えらぶ');
  await k.click('.pfpick button[data-id="0"]'); await k.click(`.pfpick button[data-id="${M1.id}"]`);
  const F = fusion(0, M1.id);
  ok((await k.textContent('.pfprev')).includes(F.names[0]) && await k.isVisible('#pracFuseGo'), `がったい：できあがりが みえる（${F.names[0]}）`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-fuse-pick.png`, fullPage: true });
  await k.click('#pracFuseGo'); await k.waitForTimeout(500);
  ok((await k.textContent('.pfx')).includes(`${F.names[0]}に なった`), 'がったい：おいわい');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-fuse.png` });
  await k.click('#pracFxOk');
  const db = await DB(k);
  ok(db.practiceFusions?.[`child1__0__${M1.id}`]?.a === 0 && db.practiceFusions[`child1__0__${M1.id}`].b === M1.id, 'がったい：きろくが のこる');
  ok((await k.textContent('.pfuse:not(.ptrade):not(.tsume) h3')).includes('×1'), 'がったい：けんが へる');
  await k.click('.pfilt button[data-f=fusion]');
  ok((await k.textContent('.pdexg')).includes(F.names[0]), 'ずかん：がったいの なかま');
  await k.click('.pfilt button[data-f=umi]');
  ok((await k.textContent('.ppage span')).includes('1／') && (await k.$$eval('.pdexg > div', (x) => x.length)) === 24, 'ずかん：うみの なかま（24ひきずつ ページ）');
  await k.click('.ppage button:last-child');
  ok((await k.textContent('.ppage span')).startsWith('2／'), 'ずかん：つぎの ページ');
  await k.click('.pfilt button[data-f=all]');
  ok((await k.textContent('.ppage span')) === '1／42', 'ずかん：ぜんぶで 1000しゅるい（42ページ）');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-dex-all.png`, fullPage: true });
  ok(await fits(k), 'がったい・ずかん：はみ出さない');
  ok(errs.length === 0, 'がったい：エラーなし ' + errs.join(' / '));
  await c.close();
}
// 4) きせつの イベント：12/22 は とうじ と クリスマス。いしょう・バナー・げんていの なかま
{
  const { c, k, errs } = await open({ width: 820, height: 1180 }, [['2026-12-20', 'child1'], ['2026-12-21', 'child1']], {}, new Date(2026, 11, 22, 18, 0));
  ok((await k.textContent('#date')).includes('🍊'), 'イベント：日付の よこに 🍊');
  ok((await k.textContent('.pev h3')).includes('とうじ イベント') && (await k.textContent('.pev')).includes('クリスマス') && (await k.textContent('.pevp')).includes('2／3'), 'イベント：バナー・スタンプ 2／3・ほかの イベントも');
  ok((await k.$$eval('.pcard .st.on', (x) => x.map((e) => e.textContent).join(''))) === '🍊🍊', 'イベント：スタンプの マークが 🍊');
  ok((await k.innerHTML('.pmon')).includes('#FFD24A'), 'イベント：なかまが いしょうを きている');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-event.png`, fullPage: true });
  await k.click('#pracGo'); await k.waitForTimeout(600);
  ok(await k.isVisible('.pwild.pev') && (await k.textContent('.pwild h3')).includes('とうじの とくべつな なかま'), 'イベント：3こで げんていの なかまが くる');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-event-catch.png`, fullPage: true });
  await k.click('#pracEvCatch'); await k.waitForTimeout(2600);
  ok((await k.textContent('.pfx')).includes('ユズポカを つかまえた'), 'イベント：なかまに なった');
  await k.click('#pracFxOk');
  // おなじ 3日は クリスマスの きかんでも ある → クリスマスの なかまも くる
  ok(await k.isVisible('#pracEvCatch') && (await k.textContent('.pwild h3')).includes('クリスマス'), 'イベント：かさなった イベントの なかまも くる');
  await k.click('#pracEvCatch'); await k.waitForTimeout(2600); await k.click('#pracFxOk');
  ok((await k.textContent('.pevp')).includes('ユズポカが なかまに なったよ'), 'イベント：バナーが かわる');
  await k.click('.pfilt button[data-f=event]');
  ok((await k.textContent('.pdexg')).includes('ユズポカ') && (await k.textContent('.pdexg')).includes('ホーリーン') && (await k.$$eval('.pdexg > div', (x) => x.length)) === 22, 'イベント：ずかんに 22しゅるい・ユズポカ');
  ok(errs.length === 0, 'イベント：エラーなし ' + errs.join(' / '));
  await c.close();
}
// 5) こうかん：テ一 と テ二 で 1ぴきずつ
{
  const st = [...days(10, 20).map((d) => [d, 'child1']), ...days(10, 20).map((d) => [d, 'child2'])];
  const { c, k, errs } = await open({ width: 820, height: 1180 }, st, { kidsPractice: JSON.stringify({ who: 'child1', caught: { child1: [1], child2: [1] } }) });
  const A = monsterAt('child1', 0).id, B = monsterAt('child2', 0).id;
  await k.click('#pracTrade');
  await k.click(`.ptrade button[data-my="${A}"]`); await k.click(`.ptrade button[data-their="${B}"]`);
  ok(await k.isVisible('#pracTradeGo') && (await k.textContent('.ptrade')).includes('いいよって'), 'こうかん：えらんで かくにん');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-trade.png`, fullPage: true });
  await k.click('#pracTradeGo'); await k.waitForTimeout(400);
  ok((await k.textContent('.pfx')).includes('こうかん せいりつ'), 'こうかん：せいりつ');
  await k.click('#pracFxOk');
  const db = await DB(k), tr = Object.entries(db.practiceTrades || {});
  ok(tr.length === 1 && /^\d{13}_child1_child2$/.test(tr[0][0]) && tr[0][1].am === A && tr[0][1].bm === B, 'こうかん：きろく');
  ok((await k.textContent('.pdexg')).includes(monsterAt('child2', 0).names[2]) && !(await k.textContent('.pdexg')).includes(monsterAt('child1', 0).names[2]), 'こうかん：テ一の ずかんが かわる');
  await k.click('#pracWho button[data-child=child2]'); await k.waitForTimeout(200);
  ok((await k.textContent('.pdexg')).includes(monsterAt('child1', 0).names[2]), 'こうかん：テ二の ずかんも かわる');
  ok(await fits(k) && errs.length === 0, 'こうかん：はみ出さない・エラーなし ' + errs.join(' / '));
  await c.close();
}
// 6) トレーナー：きがえ（いろを えらぶ）・つかまえる ばめんに でる
{
  const { c, k, errs } = await open({ width: 375, height: 667 }, []);
  ok(await k.isVisible('.ptc .trainer') && (await k.textContent('.ptc h3')) === 'トレーナー テ一', 'トレーナー：カード');
  await k.click('#pracDress');
  await k.click('.ptcrow button[data-part=hat][data-i="1"]');
  ok((await k.innerHTML('.ptc .trainer')).includes('#3C7BB5') && JSON.parse(await k.evaluate(() => localStorage.getItem('kidsPractice'))).trainer.child1.hat === 1, 'トレーナー：ぼうしの いろを かえる・おぼえる');
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/practice-trainer.png`, fullPage: true });
  ok(await fits(k) && errs.length === 0, 'トレーナー：はみ出さない・エラーなし ' + errs.join(' / '));
  await c.close();
}
// 6) ルールが まだ
{
  const { c, k } = await open({ width: 820, height: 1180 }, [], { fakeNoPracticeRules: '1' });
  ok(await k.isVisible('#pracNote') && (await k.textContent('#pracNote')).includes('ルールの こうしん'), 'ルールが まだの ときは おうちの ひとへの おしらせ');
  await c.close();
}
await b.close();
