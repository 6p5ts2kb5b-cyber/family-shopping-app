// れんしゅう スタンプ：しんか・カード・ずかん・れんぞく
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD, MONSTERS, byChild, progress, eventFor, streak, stampId, stampRecord, monsterAt } from '../lib/practice.js';
import { art, bubbleSvg } from '../lib/practice-art.js';

test('子どもごと・おなじ日は1つ・ふるい じゅん', () => {
  const m = byChild([{ date: '2026-12-02', child: 'child1' }, { date: '2026-12-01', child: 'child1' }, { date: '2026-12-01', child: 'child1' }, { date: 'x', child: 'child2' }, { date: '2026-12-01', child: 'child9' }]);
  assert.deepEqual(m, { child1: ['2026-12-01', '2026-12-02'], child2: [], child3: [] });
  assert.equal(stampId('2026-12-26', 'child2'), '2026-12-26__child2');
  assert.deepEqual(stampRecord('2026-12-26', 'child2'), { date: '2026-12-26', child: 'child2', by: 'child2' });
});
test('4こで しんか・8こで さいご・10こで ずかんへ', () => {
  assert.equal(progress('child1', 0).stage, 0);
  assert.equal(progress('child1', 3).nextEvolve, 1);
  assert.equal(progress('child1', 4).stage, 1);
  assert.equal(progress('child1', 8).stage, 2);
  assert.equal(progress('child1', 8).nextEvolve, 2);
  const p = progress('child1', 10);
  assert.equal(p.card, 2); assert.equal(p.inCard, 0); assert.equal(p.stage, 0);
  assert.deepEqual(p.dex.map((m) => m.key), [MONSTERS[0].key]);
  assert.equal(p.mon.key, MONSTERS[1].key);
  assert.equal(progress('child1', 3).name, MONSTERS[0].names[0]);
  assert.equal(progress('child1', 9).name, MONSTERS[0].names[2]);
});
test('子どもごとに さいしょの なかまが ちがう・ぜんぶ まわると もどる', () => {
  assert.notEqual(monsterAt('child1', 0).key, monsterAt('child2', 0).key);
  assert.equal(monsterAt('child1', MONSTERS.length).key, monsterAt('child1', 0).key);
});
test('おきること', () => {
  assert.equal(eventFor(2, 3), '');
  assert.equal(eventFor(3, 4), 'evolve');
  assert.equal(eventFor(7, 8), 'evolve');
  assert.equal(eventFor(9, 10), 'complete');
  assert.equal(eventFor(13, 14), 'evolve');
  assert.equal(eventFor(4, 3), '');
});
test('れんぞく', () => {
  assert.equal(streak(['2026-12-24', '2026-12-25', '2026-12-26'], '2026-12-26'), 3);
  assert.equal(streak(['2026-12-24', '2026-12-25'], '2026-12-26'), 2);   // きょうは まだ
  assert.equal(streak(['2026-12-23'], '2026-12-26'), 0);
  assert.equal(streak(['2026-12-31', '2027-01-01'], '2027-01-01'), 2);
});
test('え：ぜんぶの なかま・だんかいで かける', () => {
  for (const m of MONSTERS) for (const s of [0, 1, 2]) { const v = art(m, s); assert.match(v, /^<svg class="mon"/); assert.ok(v.includes(m.names[s])); }
  assert.ok(art(MONSTERS[0], 0, { silhouette: true }).includes('brightness(0)'));
  assert.match(bubbleSvg(), /^<svg/);
  assert.equal(CARD, 10);
});
