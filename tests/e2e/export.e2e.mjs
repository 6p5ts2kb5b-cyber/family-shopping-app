// 家族タブ「データを書き出す（MUSE用）」：JSON と 文章 の2つのファイル（偽のFirebase・テスト用のデータ）
import { chromium } from 'playwright';
import fs from 'fs';
const F = new URL('./fake-firebase', import.meta.url).pathname;
const BASE = 'http://localhost:8790/';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const ts = { seconds: 100, nanoseconds: 0 };
const seed = {
  shoppingItems: { aa: { name: 'テスト牛乳', quantity: 2, done: false, createdAt: 2, doneAt: null } },
  shoppingFavorites: { bb: { name: 'テストたまご' } },
  familySettings: { children: { child1: 'テ一', child2: 'テ二', child3: 'テ三' } },
  familyMembers: { 'wife@example.com': { addedAt: 1 } },
  dinnerMenus: { '2026-12-22': { date: '2026-12-22', dish: 'テストカレー' } },
  kidNotices: { n1: { text: 'テストしゅくだい', targets: ['child1'], period: 'evening', repeat: 'daily', onDate: '', active: true, updatedAt: ts } },
  poopLogs: { '2026-12-21__child2__pm': { date: '2026-12-21', child: 'child2', slot: 'pm', result: 'soft', by: 'x', at: ts } },
};
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
await c.route(/gstatic\.com\/firebasejs\/.*\/firebase-(app|auth|firestore)\.js/, (r) => { const m = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1]; r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(F + '/' + { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[m]) }); });
const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.clock.setFixedTime(new Date(2026, 11, 22, 20, 0));
await p.goto(BASE + 'app.html');
await p.evaluate((d) => { localStorage.clear(); localStorage.setItem('ownerUid', 'ownerT1'); localStorage.setItem('fakeDB', JSON.stringify(d)); sessionStorage.setItem('nextUid', 'ownerT1'); }, seed);
await p.reload(); await p.click('#login'); await p.waitForTimeout(700);
await p.click('[data-tab=family], .tab[data-tab="family"], #tabFamily').catch(() => {}); await p.waitForTimeout(300);
ok(await p.isVisible('#exportData'), '家族タブに「データを書き出す」');
// 共有できる端末（iPhone など）
await p.evaluate(() => { window.__f = null; Object.defineProperty(navigator, 'canShare', { value: (d) => !!d?.files?.length, configurable: true }); Object.defineProperty(navigator, 'share', { value: async (d) => { window.__f = await Promise.all(d.files.map(async (f) => ({ name: f.name, type: f.type, text: await f.text() }))); }, configurable: true }); });
await p.click('#exportData'); await p.waitForTimeout(800);
const f = await p.evaluate(() => window.__f);
ok(f && f.length === 2 && f[0].name === 'わが家のメモ_データ_2026-12-22.json' && f[1].name === 'わが家のメモ_データ_2026-12-22.txt', 'JSON と 文章 の2つのファイル');
const j = JSON.parse(f[0].text);
ok(j.meta.counts.shoppingItems === 1 && j.data.shoppingItems.aa.name === 'テスト牛乳' && j.data.kidNotices.n1.updatedAt === 100000 && j.data.poopLogs['2026-12-21__child2__pm'].result === 'soft', 'JSON：箱ごとの中身・時刻はミリ秒');
ok(!f[0].text.includes('@example.com') && !f[1].text.includes('@example.com') && !('familyMembers' in j.data), '名簿（メールアドレス）は入らない');
ok(f[1].text.includes('・テスト牛乳 ×2') && f[1].text.includes('2026-12-22　テストカレー') && f[1].text.includes('2026-12-21　テ二：夕柔らかい'), '文章：買うもの・献立・うんち');
ok((await p.textContent('#exportMsg')).includes('書き出しました（全部で'), 'できたお知らせ');
// 共有できない端末（PC）：ダウンロード
await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); });
// ※テスト用のブラウザ（headless）は日本語のファイル名を「download」にしてしまうので、中身で確かめる
const dls = []; p.on('download', (d) => dls.push(d));
await p.click('#exportData'); await p.waitForTimeout(1200);
const bodies = await Promise.all(dls.map(async (d) => fs.readFileSync(await d.path(), 'utf8')));
ok(dls.length === 2 && JSON.parse(bodies[0]).data.shoppingItems.aa.name === 'テスト牛乳' && bodies[1].startsWith('【わが家のメモ データ】'), 'PC ではダウンロード（2つ）');
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'はみ出さない');
ok(errs.length === 0, 'エラーなし ' + errs.join(' / '));
await b.close();
