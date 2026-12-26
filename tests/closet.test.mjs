// ようふく・おそうじ ポイント・コーデの アドバイス
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, comboCount, dropsUntil, itemById, coordTips, seasonOf } from '../lib/closet.js';
import { TASKS, pointsOf, soujiEarned, soujiNext, SOUJI_MONS } from '../lib/souji.js';
test('ようふく 1000しゅるい・女の子用は 男の子用の 2ばい・くみあわせ 1まん いじょう', () => {
  assert.equal(ITEMS.length, 1000);
  const g = ITEMS.filter((x) => x.gender === 'girl').length, b = ITEMS.filter((x) => x.gender === 'boy').length;
  assert.equal(g, 666); assert.equal(b, 334);
  assert.ok(ITEMS.filter((x) => x.slot === 'dress').length >= 100);
  assert.equal(new Set(ITEMS.map((x) => x.id)).size, 1000);
  assert.ok(comboCount() > 10000);
  assert.ok(comboCount(ITEMS.filter((x) => x.gender === 'boy')) > 10000);
  assert.ok(ITEMS.every((x) => /^[a-z0-9]{1,16}$/.test(x.id) && x.cost > 0));
});
test('きせつの 新作：まいシーズン 24こ ふえる・ID から もどせる', () => {
  assert.equal(dropsUntil('2026-12-27').length, 24);
  assert.equal(dropsUntil('2027-02-28').length, 24);
  assert.equal(dropsUntil('2027-03-01').length, 48);
  assert.equal(dropsUntil('2027-12-01').length, 24 * 5);
  const d = dropsUntil('2027-07-01');
  assert.ok(d[0].dropName.includes('なつ'));
  for (const x of d) { assert.equal(itemById(x.id)?.name, x.name); assert.ok(/^[a-z0-9]{1,16}$/.test(x.id)); }
  assert.ok(d.filter((x) => x.gender === 'girl').length === 2 * d.filter((x) => x.gender === 'boy').length);
  assert.equal(seasonOf('2027-01-10'), 'winter');
});
test('コーデの アドバイス', () => {
  const pick = (f) => ITEMS.find(f).id;
  const good = coordTips({ top: pick((x) => x.slot === 'top' && x.pat === 'plain' && x.colorName === 'ネイビー' && x.seasons.includes('winter')), bottom: pick((x) => x.slot === 'bottom' && x.pat === 'plain' && x.colorName === 'ベージュ' && x.seasons.includes('winter')) }, '2026-12-27');
  const busy = coordTips({ top: pick((x) => x.slot === 'top' && x.pat === 'border' && x.seasons.length === 2 && !x.seasons.includes('winter')), bottom: pick((x) => x.slot === 'bottom' && x.pat === 'check'), hat: pick((x) => x.slot === 'hat' && x.pat !== 'plain'), acc: pick((x) => x.slot === 'acc' && x.colorName === 'レッド') }, '2026-12-27');
  assert.ok(good.score > busy.score, `${good.score} > ${busy.score}`);
  assert.ok(busy.tips.some((t) => t.includes('がら')));
  assert.equal(coordTips({}, '2026-12-27').score, 0);
});
test('おそうじ ポイント：1日1かい・かったら へる・なかまが くる', () => {
  const logs = [{ date: '2026-12-27', child: 'child1', task: 'floor' }, { date: '2026-12-27', child: 'child1', task: 'floor' }, { date: '2026-12-26', child: 'child1', task: 'toys' }, { date: '2026-12-27', child: 'child2', task: 'bath' }, { date: '2026-12-27', child: 'child1', task: 'nope' }];
  const p = pointsOf('child1', logs, [ITEMS[0].id], '2026-12-27');
  assert.equal(p.earned, 5); assert.equal(p.spent, ITEMS[0].cost); assert.equal(p.left, Math.max(0, 5 - ITEMS[0].cost));
  assert.deepEqual([...p.todayDone], ['floor']);
  assert.equal(TASKS.length, 12);
  assert.deepEqual(soujiEarned(15).map((s) => s.name), ['ホウキッチ', 'アワブクン']);
  assert.equal(soujiNext(15).name, 'ゾウキンヌ'); assert.equal(soujiNext(9999), null);
  assert.equal(new Set(SOUJI_MONS.map((s) => s.name)).size, SOUJI_MONS.length);
});
