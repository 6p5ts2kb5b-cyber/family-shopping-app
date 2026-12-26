// ぼうけん：しま・てき・バトル・セーブ・もんだい
import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLANDS, CHAPTERS, islandName, islandKind, enemy, ENEMY_TOTAL, enemyAt, newBattle, cast, answer, fixSave, homework, winBattle, useShards, MAOU } from '../lib/rpg.js';
import { SUBJECTS, makeSet, PREFS } from '../lib/quiz.js';
const R = (seed) => { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };
test('しま 100・10へん・ボスと まおう', () => {
  assert.equal(ISLANDS, 100); assert.equal(CHAPTERS.length, 10);
  assert.equal(islandKind(9), 'boss'); assert.equal(islandKind(99), 'maou'); assert.equal(islandKind(5), 'normal');
  assert.equal(new Set(Array.from({ length: 100 }, (_, i) => islandName(i) + i)).size, 100);
  assert.equal(enemyAt(99), MAOU);
});
test('てき 10000しゅるい：ID が ぜんぶ ちがう・なまえが ある', () => {
  const ids = new Set(), sig = new Set();
  for (let n = 0; n < ENEMY_TOTAL; n++) { const e = enemy(n); ids.add(e.id); sig.add(JSON.stringify(e.g) + e.color + e.names[0]); assert.ok(e.names[0].length >= 4); }
  assert.equal(ids.size, 10000); assert.ok(sig.size > 9000, sig.size);
  assert.notEqual(enemyAt(3, 0).id, enemyAt(3, 1).id);
});
test('バトル：せいかいで ダメージ・まほう・かち と まけ', () => {
  const qs = makeSet('m1', R(3));
  let b = newBattle(0, 0, qs);
  b = cast(b, 'power'); b = answer(b, qs[0].answer); assert.equal(b.hp, 2);
  b = cast(b, 'guard'); b = answer(b, (qs[1].answer + 1) % 4); assert.equal(b.hearts, 3);
  b = answer(b, qs[2].answer); b = answer(b, qs[3].answer); assert.equal(b.done, 'win');
  let l = newBattle(0, 0, qs); for (let i = 0; i < 3; i++) l = answer(l, (qs[i].answer + 1) % 4); assert.equal(l.done, 'lose');
  l = cast(newBattle(0, 0, qs), 'heal'); assert.equal(l.hearts, 4); assert.equal(cast(l, 'heal').hearts, 4);
});
test('セーブ：しゅくだい 1日1かい・かつと すすむ・くんれんは かけら なし・まおうで 2しゅうめ・かけら', () => {
  let s = homework({}, '2026-12-27'); assert.equal(s.steps, 1); assert.equal(homework(s, '2026-12-27').steps, 1);
  s = winBattle(s, 0, 'x1'); assert.equal(s.pos, 1); assert.equal(s.steps, 0); assert.equal(s.shards, 1);
  const t = winBattle(s, 1, 'x2'); assert.equal(t.pos, 1); assert.equal(t.shards, 1); assert.deepEqual(t.got, ['x1', 'x2']);
  const m = winBattle({ pos: 99, steps: 1 }, 99, 'maou'); assert.equal(m.pos, 0); assert.equal(m.round, 1); assert.equal(m.shards, 5);
  assert.equal(useShards({ shards: 3 }).boost, 1); assert.equal(useShards({ shards: 2 }).boost, 0);
  assert.equal(fixSave({ pos: -1, got: 'x' }).pos, 0);
});
test('もんだい：ぜんぶの かもくで 5もん・4たく・ヒントと せつめい', () => {
  const r = R(7);
  for (const s of SUBJECTS) for (let k = 0; k < 200; k++) {
    const set = makeSet(s.id, r); assert.equal(set.length, 5, s.id);
    for (const q of set) { assert.equal(q.choices.length, 4); assert.equal(new Set(q.choices).size, 4, q.q); assert.ok(q.answer >= 0); assert.ok(q.hint && q.explain, q.q); }
  }
  assert.equal(PREFS.length, 47);
});
