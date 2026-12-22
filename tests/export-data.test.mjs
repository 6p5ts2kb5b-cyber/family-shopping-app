// データの書き出し：形・時刻の変換・文章（テスト用の名前）
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPORT_COLLECTIONS, buildExport, exportText, plain, exportFileBase } from '../lib/export-data.js';

const now = new Date(2026, 11, 22, 20, 0);
const cols = {
  shoppingItems: [{ id: 'b', data: { name: 'テスト牛乳', quantity: 2, done: false, createdAt: 2, doneAt: null } }, { id: 'a', data: { name: 'テストパン', quantity: 1, done: true, createdAt: 1, doneAt: 5 } }],
  familySettings: [{ id: 'children', data: { child1: 'そら', child2: 'うみ', child3: 'りく' } }, { id: 'parents', data: { husband: 'テスト夫', wife: 'テスト妻' } }],
  familySchedules: [{ id: 's1', data: { date: '2026-12-24', name: 'テスト歯医者', who: 'child1', departure: '08:00', returnTime: '' } }, { id: 's0', data: { date: '2026-12-01', name: '過去', who: 'family', departure: '', returnTime: '' } }],
  kidNotices: [{ id: 'n', data: { text: 'テストしゅくだい', targets: ['child1', 'child2'], period: 'evening', repeat: 'daily', onDate: '', active: true, updatedAt: { seconds: 10, nanoseconds: 5e6 } } }],
  poopLogs: [{ id: '2026-12-21__child1__am', data: { date: '2026-12-21', child: 'child1', slot: 'am', result: 'normal', by: 'x', at: { toMillis: () => 99 } } }, { id: '2026-12-21__child1__am2', data: { date: '2026-12-21', child: 'child1', slot: 'am2', result: 'hard', by: 'x', at: 1 } }],
  familyMembers: [{ id: 'someone@example.com', data: { addedAt: 1 } }],
};
test('箱ごとに ID→項目。名簿は入れない。件数つき', () => {
  const e = buildExport(cols, now);
  assert.deepEqual(Object.keys(e.data), [...EXPORT_COLLECTIONS]);
  assert.equal(e.data.familyMembers, undefined);
  assert.equal(e.meta.counts.shoppingItems, 2); assert.equal(e.meta.counts.outings, 0);
  assert.deepEqual(Object.keys(e.data.shoppingItems), ['a', 'b']);
  assert.equal(e.data.kidNotices.n.updatedAt, 10005);
  assert.equal(e.data.poopLogs['2026-12-21__child1__am'].at, 99);
  assert.ok(!JSON.stringify(e).includes('@example.com'));
});
test('時刻の変換（中の配列・オブジェクトも）', () => {
  assert.deepEqual(plain({ a: [{ seconds: 1, nanoseconds: 0 }], b: 'x', c: null }), { a: [1000], b: 'x', c: null });
});
test('人が読める文章', () => {
  const t = exportText(buildExport(cols, now), now);
  assert.match(t, /^【わが家のメモ データ】2026-12-22 書き出し/);
  assert.match(t, /・テスト牛乳 ×2/);
  assert.match(t, /2026-12-24　08:00 テスト歯医者（そら）/);
  assert.ok(!t.includes('過去'));
  assert.match(t, /・テストしゅくだい　→ そら・うみ／ゆうがた／毎日/);
  assert.match(t, /2026-12-21　そら：朝普通・朝2回目硬い/);
  assert.equal(exportFileBase(now), 'わが家のメモ_データ_2026-12-22');
});
