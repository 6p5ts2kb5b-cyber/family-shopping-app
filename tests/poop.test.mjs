// うんちチェック：画面に依存しない関数のテスト（朝・夕の2回）
import test from 'node:test';
import assert from 'node:assert/strict';
import { slotText, POOP, POOP_RESULTS, SLOT, poopId, poopMap, poopDoc, poopRows, poopCounts, noneStreak, poopText, dayResult, slotOf, addDays, fmtDay } from '../lib/poop.js';

test('選べるのは 硬い・普通・柔らかい・出なかった（子ども用はひらがな）', () => {
  assert.deepEqual(POOP_RESULTS.map((r) => POOP[r].label), ['硬い', '普通', '柔らかい', '出なかった']);
  assert.deepEqual(POOP_RESULTS.map((r) => POOP[r].kids), ['かたい', 'ふつう', 'やわらかい', 'でなかった']);
  assert.equal(SLOT.am.label, '朝'); assert.equal(SLOT.pm.kids, 'ゆうがた');
  assert.equal(slotOf('morning'), 'am'); assert.equal(slotOf('evening'), 'pm');
});
test('記録の形（朝・夕で別々）', () => {
  assert.equal(poopId('2026-12-08', 'child1', 'am'), '2026-12-08__child1__am');
  assert.deepEqual(poopDoc('2026-12-08', 'child2', 'am', 'soft', 'child2'), { date: '2026-12-08', child: 'child2', slot: 'am', result: 'soft', by: 'child2' });
  assert.equal(poopDoc('2026-12-08', 'child4', 'am', 'soft'), null);
  assert.equal(poopDoc('2026-12-08', 'child1', 'noon', 'soft'), null);
  assert.equal(poopDoc('2026-02-30', 'child1', 'pm', 'soft'), null);
  assert.equal(poopDoc('2026-12-08', 'child1', 'pm', 'great'), null);
  const m = poopMap([
    { date: '2026-12-08', child: 'child1', slot: 'am', result: 'hard' }, { date: '2026-12-08', child: 'child1', slot: 'pm', result: 'none' },
    { date: '2026-12-07', child: 'child1', slot: 'am', result: 'bad' }, { date: 'x', child: 'child1', slot: 'am', result: 'hard' },
  ]);
  assert.deepEqual(m, { '2026-12-08__child1__am': 'hard', '2026-12-08__child1__pm': 'none' });
});
test('前の形（slot なし）は夕として読む。新しい夕があればそちらが優先', () => {
  assert.deepEqual(poopMap([{ date: '2026-12-08', child: 'child2', result: 'soft' }]), { '2026-12-08__child2__pm': 'soft' });
  assert.deepEqual(poopMap([{ date: '2026-12-08', child: 'child2', result: 'soft' }, { date: '2026-12-08', child: 'child2', slot: 'pm', result: 'normal' }]), { '2026-12-08__child2__pm': 'normal' });
});
test('一覧・合計（回数）', () => {
  const m = { '2026-12-08__child1__am': 'hard', '2026-12-08__child1__pm': 'normal', '2026-12-01__child3__pm': 'none' };
  const rows = poopRows(m, '2026-12-08', 28);
  assert.equal(rows.length, 28); assert.equal(rows[0].date, '2026-12-08'); assert.equal(rows[27].date, '2026-11-11');
  assert.deepEqual(rows[0].cells.child1, { am: 'hard', am2: '', pm: 'normal', pm2: '' }); assert.deepEqual(rows[7].cells.child3, { am: '', am2: '', pm: 'none', pm2: '' });
  const c = poopCounts(rows);
  assert.deepEqual(c.child1, { hard: 1, normal: 1, soft: 0, none: 0, blank: 54 });
  assert.equal(dayResult({ am: 'none', pm: 'soft' }), 'out'); assert.equal(dayResult({ am: 'none', pm: '' }), 'none'); assert.equal(dayResult({ am: '', pm: '' }), '');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31'); assert.equal(fmtDay('2026-12-08'), '12/8（火）');
});
test('何日つづけて出ていないか（朝か夕に出ればその日は出た。今日がまだなら昨日から）', () => {
  const m = { '2026-12-06__child3__am': 'none', '2026-12-06__child3__pm': 'none', '2026-12-07__child3__pm': 'none', '2026-12-05__child3__am': 'none', '2026-12-05__child3__pm': 'normal' };
  assert.equal(noneStreak(m, 'child3', '2026-12-08'), 2);
  assert.equal(noneStreak({ ...m, '2026-12-08__child3__am': 'none' }, 'child3', '2026-12-08'), 3);
  assert.equal(noneStreak({ ...m, '2026-12-08__child3__am': 'none', '2026-12-08__child3__pm': 'soft' }, 'child3', '2026-12-08'), 0);
  assert.equal(noneStreak(m, 'child1', '2026-12-08'), 0);
});
test('お医者さんに見せる文章（朝・夕）', () => {
  const rows = poopRows({ '2026-12-08__child1__am': 'hard', '2026-12-07__child2__pm': 'none' }, '2026-12-08', 7);
  const t = poopText(rows, { child1: 'テ一', child2: 'テ二', child3: 'テ三' });
  assert.match(t, /^【うんちの記録】12\/2（水）〜12\/8（火）（朝・夕）/);
  assert.match(t, /12\/8（火）　テ一：朝硬い・夕―　テ二：朝―・夕―　テ三：朝―・夕―/);
  assert.match(t, /テ二：硬い 0・普通 0・柔らかい 0・出なかった 1・記録なし 13/);
});

test('朝・夕に2回（2回目は硬い・普通・柔らかい だけ）', () => {
  assert.equal(poopId('2026-12-08', 'child1', 'am2'), '2026-12-08__child1__am2');
  assert.deepEqual(poopDoc('2026-12-08', 'child1', 'am2', 'soft', 'x'), { date: '2026-12-08', child: 'child1', slot: 'am2', result: 'soft', by: 'x' });
  assert.equal(poopDoc('2026-12-08', 'child1', 'pm2', 'none'), null);
  const m = poopMap([{ date: '2026-12-08', child: 'child1', slot: 'am', result: 'normal' }, { date: '2026-12-08', child: 'child1', slot: 'am2', result: 'hard' }, { date: '2026-12-08', child: 'child1', slot: 'pm2', result: 'none' }]);
  assert.deepEqual(m, { '2026-12-08__child1__am': 'normal', '2026-12-08__child1__am2': 'hard' });
  const rows = poopRows(m, '2026-12-08', 1);
  assert.equal(slotText(rows[0].cells.child1, 'am'), '普通＋硬い'); assert.equal(slotText(rows[0].cells.child1, 'pm'), '');
  assert.deepEqual(poopCounts(rows).child1, { hard: 1, normal: 1, soft: 0, none: 0, blank: 1 });
  assert.match(poopText(rows, { child1: 'テ一' }), /テ一：朝普通＋硬い・夕―/);
});
