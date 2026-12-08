// うんちチェック：画面に依存しない関数のテスト
import test from 'node:test';
import assert from 'node:assert/strict';
import { POOP, POOP_RESULTS, poopId, poopMap, poopDoc, poopRows, poopCounts, noneStreak, poopText, addDays, fmtDay } from '../lib/poop.js';

test('選べるのは 硬い・普通・柔らかい・出なかった（子ども用はひらがな）', () => {
  assert.deepEqual(POOP_RESULTS.map((r) => POOP[r].label), ['硬い', '普通', '柔らかい', '出なかった']);
  assert.deepEqual(POOP_RESULTS.map((r) => POOP[r].kids), ['かたい', 'ふつう', 'やわらかい', 'でなかった']);
});
test('記録の形・まとめ', () => {
  assert.equal(poopId('2026-12-08', 'child1'), '2026-12-08__child1');
  assert.deepEqual(poopDoc('2026-12-08', 'child2', 'soft', 'child2'), { date: '2026-12-08', child: 'child2', result: 'soft', by: 'child2' });
  assert.equal(poopDoc('2026-12-08', 'child4', 'soft'), null);
  assert.equal(poopDoc('2026-02-30', 'child1', 'soft'), null);
  assert.equal(poopDoc('2026-12-08', 'child1', 'great'), null);
  const m = poopMap([{ date: '2026-12-08', child: 'child1', result: 'hard' }, { date: '2026-12-07', child: 'child1', result: 'bad' }, { date: 'x', child: 'child1', result: 'hard' }]);
  assert.deepEqual(m, { '2026-12-08__child1': 'hard' });
  const rows = poopRows({ ...m, '2026-12-01__child3': 'none' }, '2026-12-08', 28);
  assert.equal(rows.length, 28); assert.equal(rows[0].date, '2026-12-08'); assert.equal(rows[27].date, '2026-11-11');
  assert.equal(rows[0].cells.child1, 'hard'); assert.equal(rows[7].cells.child3, 'none'); assert.equal(rows[1].cells.child1, '');
  const c = poopCounts(rows);
  assert.deepEqual(c.child1, { hard: 1, normal: 0, soft: 0, none: 0, blank: 27 });
  assert.equal(addDays('2027-01-01', -1), '2026-12-31'); assert.equal(fmtDay('2026-12-08'), '12/8（火）');
});
test('何日つづけて出ていないか（今日がまだなら昨日から数える）', () => {
  const m = { '2026-12-06__child3': 'none', '2026-12-07__child3': 'none', '2026-12-05__child3': 'normal' };
  assert.equal(noneStreak(m, 'child3', '2026-12-08'), 2);
  assert.equal(noneStreak({ ...m, '2026-12-08__child3': 'none' }, 'child3', '2026-12-08'), 3);
  assert.equal(noneStreak({ ...m, '2026-12-08__child3': 'soft' }, 'child3', '2026-12-08'), 0);
  assert.equal(noneStreak(m, 'child1', '2026-12-08'), 0);
});
test('お医者さんに見せる文章', () => {
  const rows = poopRows({ '2026-12-08__child1': 'hard', '2026-12-07__child2': 'none' }, '2026-12-08', 7);
  const t = poopText(rows, { child1: 'テ一', child2: 'テ二', child3: 'テ三' });
  assert.match(t, /^【うんちの記録】12\/2（水）〜12\/8（火）/);
  assert.match(t, /12\/8（火）　テ一：硬い　テ二：―　テ三：―/);
  assert.match(t, /テ二：硬い 0・普通 0・柔らかい 0・出なかった 1・記録なし 6/);
});
