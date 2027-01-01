// れんしゅう スタンプ：しんか・カード・ずかん・れんぞく
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD, MONSTERS, TOTAL, fusion, byChild, progress, eventFor, streak, stampId, stampRecord, monsterAt, fusionState, canFusePair, fusionId } from '../lib/practice.js';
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
  assert.equal(p.mon.key, monsterAt('child1', 1).key);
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
  for (const m of MONSTERS.filter((x, i) => i < 30 || i % 37 === 0)) for (const s of [0, 1, 2]) { const v = art(m, s); assert.match(v, /^<svg class="mon"/); assert.ok(v.includes(m.names[s])); }
  assert.ok(art(MONSTERS[0], 0, { silhouette: true }).includes('brightness(0)'));
  assert.match(bubbleSvg(), /^<svg/);
  assert.equal(CARD, 10);
});

test('1000しゅるい：うみ・そら・おと が ある・なまえと 見た目が ぜんぶ ちがう', () => {
  assert.equal(MONSTERS.length, 1000); assert.equal(TOTAL, 1000);
  for (const t of ['oto', 'umi', 'sora']) assert.ok(MONSTERS.filter((m) => m.type === t).length > 300, t);
  const names = MONSTERS.flatMap((m) => m.names);
  assert.equal(new Set(names).size, names.length);
  assert.equal(new Set(MONSTERS.map((m) => JSON.stringify(m.g) + m.color)).size, 1000);
  assert.ok(names.every((n) => !/モン$/.test(n)));
  MONSTERS.forEach((m, i) => assert.equal(m.id, i));
  for (const m of MONSTERS) for (const s of [0, 1, 2]) assert.ok(art(m, s).includes('</svg>'));
});
test('であう じゅんばん：子どもごとに ちがう・1000ぴき ぜんぶ でる', () => {
  const ids = Array.from({ length: 1000 }, (_, k) => monsterAt('child2', k).id);
  assert.equal(new Set(ids).size, 1000);
  assert.equal(ids[0], 2);
  assert.notDeepEqual(ids.slice(1, 6), Array.from({ length: 5 }, (_, k) => monsterAt('child3', k + 1).id));
});
test('がったい：カード1まいで けん1まい・2しゅるい いる・おなじ くみあわせは 1かい', () => {
  assert.equal(fusionState('child1', [0], []).canFuse, false);
  let st = fusionState('child1', [0, 7], []);
  assert.equal(st.tickets, 2); assert.equal(st.canFuse, true);
  assert.equal(canFusePair('child1', [0, 7], [], 0, 7), true);
  assert.equal(canFusePair('child1', [0, 7], [], 0, 0), false);
  assert.equal(canFusePair('child1', [0, 7], [], 0, 9), false);
  const fz = [{ child: 'child1', a: 0, b: 7 }, { child: 'child2', a: 0, b: 7 }];
  st = fusionState('child1', [0, 7], fz);
  assert.equal(st.tickets, 1); assert.equal(st.list.length, 1);
  assert.equal(canFusePair('child1', [0, 7], fz, 0, 7), false);
  assert.equal(canFusePair('child1', [0, 7], fz, 7, 0), true);
  assert.equal(fusionState('child1', [0, 7], [...fz, { child: 'child1', a: 7, b: 0 }]).tickets, 0);
  const f = fusion(0, 7);
  assert.equal(f.type, 'fusion'); assert.ok(f.names[0].length >= 3); assert.ok(art(f, 2).includes('</svg>'));
  assert.equal(fusionId('child1', 0, 7), 'child1__0__7');
});

import { EVENTS, eventsOn, nextEvent, eventProgress, earnedEvents, eventMonster } from '../lib/events.js';
import { applyTrades, tradeId } from '../lib/practice.js';
import { trainerSvg, melodyBall } from '../lib/practice-art.js';
test('きせつの イベント：日付・かさなり・母の日', () => {
  assert.ok(EVENTS.length >= 20);
  assert.deepEqual(eventsOn('2026-12-22').map((e) => e.id), ['toji', 'christmas']);
  assert.deepEqual(eventsOn('2026-12-26'), []);
  assert.equal(eventsOn('2026-02-14')[0].id, 'valentine');
  assert.equal(EVENTS.find((e) => e.id === 'haha').range(2027)[1], '2027-05-09');   // 2027年の 母の日＝5/9
  assert.equal(EVENTS.find((e) => e.id === 'chichi').range(2026)[1], '2026-06-21');
  const n = nextEvent('2026-12-26'); assert.equal(n.ev.id, 'omisoka'); assert.equal(n.days, 5);
  assert.equal(nextEvent('2026-12-31').ev.id, 'shogatsu');
  const p = eventProgress(EVENTS.find((e) => e.id === 'omisoka'), 2026, ['2026-12-31']);
  assert.equal(p.need, 1); assert.equal(p.earned, true);
  assert.deepEqual(earnedEvents(['2026-12-21']).map((x) => x.ev.id).sort(), ['christmas', 'toji']);
  assert.equal(eventProgress(EVENTS.find((e) => e.id === 'christmas'), 2026, []).need, 1);
  for (const e of EVENTS) assert.ok(art(eventMonster(e), 2).includes('</svg>'));
  assert.equal(new Set(EVENTS.map((e) => e.mon.name)).size, EVENTS.length);
});
test('こうかん：もって いる ものだけ とりかえる・じゅんばんどおり', () => {
  const d = { child1: [1, 2], child2: [7], child3: [] };
  const t = [{ _id: tradeId(2, 'child1', 'child2'), a: 'child1', b: 'child2', am: 1, bm: 7 }, { _id: tradeId(3, 'child1', 'child2'), a: 'child1', b: 'child2', am: 1, bm: 7 }];
  assert.deepEqual(applyTrades(d, t), { child1: [7, 2], child2: [1], child3: [] });
  assert.deepEqual(applyTrades(d, [{ _id: '1', a: 'child1', b: 'child3', am: 1, bm: 4 }]), { child1: [1, 2], child2: [7], child3: [] });
  assert.equal(tradeId(5, 'child1', 'child2'), '0000000000005_child1_child2');
  assert.ok(trainerSvg({ hat: 1 }).includes('#3C7BB5')); assert.match(melodyBall(), /^<svg/);
});
