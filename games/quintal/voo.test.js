import test from 'node:test';
import assert from 'node:assert/strict';
import { lines, shots, chapters, route, spoken } from './voo.js';
import { picture } from './ilustracoes.js';

test('each question follows a short scene and offers three pictured choices', () => {
  for (const [i, chapter] of chapters.entries()) {
    assert.equal(new Set(chapter.options).size, 3);
    assert.ok(chapter.options.includes(chapter.correct));
    assert.ok(lines['q' + (i + 1)]);
    for (const option of chapter.options) assert.match(picture(option), /<svg/);
    assert.ok(chapter.scenes.reduce((sum, key) => sum + shots[key].seconds, 0) <= 25);
    assert.ok(chapter.scenes.includes(chapter.clue));
  }
});
test('one full replay, then just the clue, then an explanation even after three errors', () => {
  chapters.forEach((chapter, i) => {
    const wrong = chapter.options.find((item) => item !== chapter.correct);
    assert.deepEqual(route(i, 0, wrong), { advance: false, play: ['rever', ...chapter.scenes] });
    assert.deepEqual(route(i, 1, wrong), { advance: false, play: ['pista', chapter.clue] });
    for (const misses of [0, 1, 2]) {
      assert.deepEqual(route(i, misses, chapter.correct), { advance: true, play: ['a' + (i + 1)] });
    }
    assert.deepEqual(route(i, 2, wrong), route(i, 0, chapter.correct));
  });
});
test('speech accepts a single choice, ignores unrelated or ambiguous speech', () => {
  assert.equal(spoken('O BALÃO!'), 'balão');
  assert.equal(spoken('Pegou a bola'), 'bola');
  assert.equal(spoken('a pipa, pipa'), 'pipa');
  assert.equal(spoken('a bola ou a pipa?'), null);
  assert.equal(spoken('Pipoca'), null);
});
