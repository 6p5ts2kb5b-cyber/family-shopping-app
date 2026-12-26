// 子ども用タブレットの「かいもの」：かってほしい ものを いれる → 親のアプリの買い物リストに出る（偽のFirebase。品物はテスト用）
// SHOTS=フォルダ を指定すると、スクリーンショットを保存
import { chromium } from 'playwright';
import fs from 'fs';

const F = new URL('./fake-firebase', import.meta.url).pathname;
const BASE = 'http://localhost:8790/';
const SHOTS = process.env.SHOTS || '';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch();
const route = (ctx) => ctx.route(/gstatic\.com\/firebasejs\/.*\/firebase-(app|auth|firestore)\.js/, (r) => {
  const m = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1];
  r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(F + '/' + { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[m]) });
});
const hex = (s) => Array.from(new TextEncoder().encode(s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('ja-JP')), (x) => x.toString(16).padStart(2, '0')).join('');
const ts = (s) => ({ seconds: s, nanoseconds: 0 });
const seed = () => ({
  shoppingItems: { [hex('テストたまご')]: { name: 'テストたまご', quantity: 2, done: false, createdAt: 1000, doneAt: null }, [hex('テストパン')]: { name: 'テストパン', quantity: 1, done: true, createdAt: 900, doneAt: 950 } },
  shoppingFavorites: { [hex('テストぎゅうにゅう')]: { name: 'テストぎゅうにゅう' }, [hex('テストたまご')]: { name: 'テストたまご' }, [hex('テストパン')]: { name: 'テストパン' } },
  familySchedules: {}, familyMembers: {},
  kidNotices: { a: { text: 'テストしゅくだい', targets: ['child1', 'child2', 'child3'], period: 'evening', repeat: 'daily', onDate: '', active: true, updatedAt: ts(1) } },
  kidSettings: { board: { pause: '', eveningFrom: '12:00' } }, familySettings: { children: { child1: 'テ一', child2: 'テ二', child3: 'テ三' } },
});
const DB = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('fakeDB')));
for (const [label, vp] of [['iPad よこ', { width: 1180, height: 820 }], ['iPad たて', { width: 820, height: 1180 }], ['iPhone SE', { width: 375, height: 667 }]]) {
  const c = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); await route(c);
  const k = await c.newPage(); const errs = []; k.on('pageerror', (e) => errs.push(e.message));
  await k.clock.setFixedTime(new Date(2026, 10, 10, 17, 30));
  await k.goto(BASE + 'kids.html');
  await k.evaluate((d) => { localStorage.clear(); localStorage.setItem('fakeDB', JSON.stringify(d)); localStorage.setItem('ownerUid', 'tabT'); sessionStorage.setItem('fakeUser', JSON.stringify({ uid: 'tabT', email: 'tabT@example.com', isAnonymous: false })); }, seed());
  await k.reload(); await k.waitForSelector('#board .kid', { timeout: 10000 }); await k.waitForTimeout(500);
  const tabs = await k.$$eval('.tabs button', (x) => x.map((e) => e.textContent.trim()));
  ok(tabs.join() === 'でんごん,タイマー,ごはん,かいもの,れんしゅう,おそうじ,ぼうけん,おでかけ,とうひょう', `${label}：「かいもの」のタブ`);
  const tl = await k.evaluate(() => ({ fit: [...document.querySelectorAll('.tabs button')].every((x) => x.scrollWidth <= x.clientWidth + 1), h: Math.min(...[...document.querySelectorAll('.tabs button')].map((x) => x.getBoundingClientRect().height)) }));
  ok(tl.fit && tl.h >= 48, `${label}：タブの もじが はみ出さない（${Math.round(tl.h)}px）`);
  await k.click('.tabs button[data-tool=shop]');
  ok(await k.isVisible('#toolShop') && (await k.$$eval('#shopList li', (x) => x.map((e) => e.textContent))).join() === 'テストたまご×2', `${label}：いま リストに ある もの（かった ものは でない）`);
  ok((await k.$$eval('#shopFavs button', (x) => x.map((e) => e.textContent))).join() === 'テストぎゅうにゅう,テストたまご,テストパン' && await k.getAttribute('#shopFavs button[data-fav=テストたまご]', 'aria-pressed') === 'true', `${label}：よく かう もの（リストに ある ものは ✓）`);
  // よく かう ものを おす
  await k.click('#shopFavs button[data-fav=テストぎゅうにゅう]'); await k.waitForTimeout(300);
  let d = await DB(k), it = d.shoppingItems[hex('テストぎゅうにゅう')];
  ok(it && it.name === 'テストぎゅうにゅう' && it.quantity === 1 && it.done === false && it.doneAt === null && typeof it.createdAt === 'number' && it.kid === true && Object.keys(it).length === 6, `${label}：よく かう ものを おすと 買い物リストに はいる（子どもが入れた印つき）`);
  ok((await k.textContent('#shopMsg')).includes('「テストぎゅうにゅう」を いれたよ') && await k.isVisible('#shopList li.new') && (await k.textContent('#shopList li.new')).includes('かくにんまち'), `${label}：「いれたよ！」（おうちの ひとの かくにんまち）`);
  // もう ある もの
  await k.click('#shopFavs button[data-fav=テストたまご]'); await k.waitForTimeout(200);
  ok((await k.textContent('#shopMsg')).includes('「テストたまご」は もう はいってるよ') && (await DB(k)).shoppingItems[hex('テストたまご')].quantity === 2, `${label}：もう ある ものは ふやさない`);
  // かった もの（done）は もう いちど いれられる
  await k.click('#shopFavs button[data-fav=テストパン]'); await k.waitForTimeout(300);
  it = (await DB(k)).shoppingItems[hex('テストパン')];
  ok(it.done === false && it.doneAt === null, `${label}：かった ものは もう いちど いれられる`);
  // じぶんで かく
  await k.fill('#shopIn', '  テスト　ノート '); await k.click('#shopForm button'); await k.waitForTimeout(300);
  it = (await DB(k)).shoppingItems[hex('テスト ノート')];
  ok(it && it.name === 'テスト ノート' && (await k.inputValue('#shopIn')) === '', `${label}：じぶんで かいて いれられる（${it?.name}）`);
  await k.fill('#shopIn', 'テスト ノート'); await k.click('#shopForm button'); await k.waitForTimeout(200);
  ok((await k.textContent('#shopMsg')).includes('もう はいってるよ'), `${label}：じぶんで かいても、もう ある ものは いれない`);
  await k.fill('#shopIn', '   '); await k.click('#shopForm button'); await k.waitForTimeout(100);
  ok((await k.textContent('#shopMsg')).includes('なにを いれるか'), `${label}：からっぽは いれない`);
  ok(await k.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}：はみ出さない`);
  if (SHOTS) await k.screenshot({ path: `${SHOTS}/kids-shop-${label === 'iPad よこ' ? 'land' : label === 'iPad たて' ? 'port' : 'se'}.png` });
  ok(errs.length === 0, `${label}：エラーなし ${errs.join(' / ')}`);
  // 親のアプリに 出る
  if (label === 'iPad よこ') {
    const p = await c.newPage(); await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(BASE + 'app.html'); await p.evaluate(() => sessionStorage.setItem('nextUid', 'tabT')); await p.reload(); await p.click('#login').catch(() => {}); await p.waitForTimeout(800);
    const todo = await p.textContent('#todo').catch(() => '');
    const inbox = await p.$$eval('#kidInList .name', (x) => x.map((e) => e.textContent));
    ok(await p.isVisible('#kidInbox') && (await p.textContent('#kidInCount')) === '3' && inbox.includes('テストぎゅうにゅう') && inbox.includes('テスト ノート') && inbox.includes('テストパン') && await p.isVisible('#kidInAll'), `親：「子どもが入れた」に3つ・「ぜんぶOK」（${inbox.join('・')}）`);
    ok(!todo.includes('テストぎゅうにゅう') && todo.includes('テストたまご'), '親：OKするまでは「買うもの」には入らない');
    if (SHOTS) { await p.locator('#kidInbox').scrollIntoViewIfNeeded(); await p.locator('#kidInbox').screenshot({ path: `${SHOTS}/kid-inbox.png` }); }
    const DBp = () => p.evaluate(() => JSON.parse(localStorage.getItem('fakeDB')).shoppingItems);
    await p.click('#kidInList li:has-text("テストぎゅうにゅう") .kidin-ok'); await p.waitForTimeout(400);
    let si = await DBp();
    ok(!('kid' in si[hex('テストぎゅうにゅう')]) && (await p.textContent('#todo')).includes('テストぎゅうにゅう') && (await p.textContent('#kidInCount')) === '2', '親：OK で「買うもの」へ（子どもの印が消える）');
    await p.click('#kidInList li:has-text("テストパン") .kidin-no'); await p.waitForTimeout(400);
    ok(!(await DBp())[hex('テストパン')], '親：「いらない」で消える');
    await p.click('#toastUndo').catch(() => {}); await p.waitForTimeout(400);
    ok((await DBp())[hex('テストパン')]?.kid === true, '親：「元に戻す」で子どもが入れた箱に戻る');
    await p.fill('#product', 'テストパン'); await p.press('#product', 'Enter'); await p.waitForTimeout(400);
    ok(!('kid' in (await DBp())[hex('テストパン')]), '親：同じ物を親が入れたら、そのまま OK');
    ok(await p.isHidden('#kidInAll'), '親：1つだけのときは「ぜんぶOK」は出ない');
    await p.click('#kidInList .kidin-ok'); await p.waitForTimeout(400);
    si = await DBp();
    ok(Object.values(si).every((x) => !('kid' in x)) && await p.isHidden('#kidInbox'), '親：全部 OK すると 箱が なくなる');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '親：はみ出さない');
    await p.close();
  }
  await c.close();
}
await b.close();
