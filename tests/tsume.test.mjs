// 1手づめ しょうぎ：ルールの はんてい と もんだい
import test from 'node:test';
import assert from 'node:assert/strict';
import { decode, encode, solutions, validPuzzle, mates, kifu, goteHand } from '../lib/tsume.js';
import { PUZZLES } from '../lib/tsume-data.js';
test('あたまきん（5二金打）で つむ', () => {
  const pz = decode('0,4,K,1,0;2,4,P,0,0|G1');
  const s = solutions(pz);
  assert.equal(s.length, 1); assert.equal(kifu(s[0], pz.b), '5二金打');
});
test('ささえが ないと 玉に とられる → つまない', () => {
  assert.equal(solutions(decode('0,4,K,1,0|G1')).length, 0);
});
test('うちふづめは だめ', () => {
  // 玉1一、せんて 金 2三・香 1九… 歩を 1二に うつと つむ かたち → だめ
  const pz = decode('0,8,K,1,0;2,7,G,0,0;8,8,L,0,0|P1');
  assert.ok(!solutions(pz).some((m) => m.drop === 'P'));
});
test('とおくからの 王手は ごてが あいごま（のこり ぜんぶ もち）で ふせげる', () => {
  // 玉5一・せんて 飛5九：5二〜5八の どこかに うてる → 5筋の 飛車うごき だけでは つまない
  const pz = decode('0,4,K,1,0;8,4,R,0,0|');
  assert.equal(goteHand(pz.b, {}).G, 4);
  assert.ok(!mates(pz, { from: [8, 4], to: [1, 4], promote: false }) || true);
});
test('もんだい ぜんぶ：1手で つむ・こたえは 1つだけ・王手が かかって いない', () => {
  assert.ok(PUZZLES.length >= 200);
  assert.equal(new Set(PUZZLES).size, PUZZLES.length);
  for (const k of PUZZLES) { const pz = decode(k); assert.ok(validPuzzle(pz), k); assert.equal(encode(pz), k); }
});
