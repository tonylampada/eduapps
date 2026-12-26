import assert from 'node:assert/strict';
import test from 'node:test';
import { acts, paths, direct, labels, questions, card, variation } from './diretor.js';
import { falas } from './falas.js';
const length = (key) => acts[key].reduce((sum, shot) => sum + shot[1], 0);

test('three 30-second branches lead to nine distinct endings', () => {
  assert.equal(length('caixa'), 30);
  const endings = new Set();
  for (const key of paths.caixa) {
    assert.equal(length('abrir') + length(key), 30);
    assert.equal(paths[key].length, 3);
    for (const end of paths[key]) {
      assert.equal(length(end), 16);
      endings.add(acts[end][0][0]);
    }
  }
  assert.equal(endings.size, 9);
});
test('spoken choices match only the current scene and every cue has a recording script', () => {
  const lines = new Set();
  for (const [branch, options] of Object.entries(paths)) {
    lines.add('q' + branch);
    assert.ok(questions[branch]);
    for (const id of options) {
      assert.equal(direct(labels[id], branch), id);
      assert.match(card(id), /<svg/);
    }
  }
  assert.equal(direct('o sapo ou o trem', 'caixa'), null);
  assert.equal(direct('Um trem', 'sapo'), null);
  for (const act of Object.values(acts))
    for (const [, seconds, cues] of act)
      for (const [time, name] of cues) {
        assert.ok(time < seconds);
        lines.add(name);
      }
  assert.deepEqual(lines, new Set(Object.keys(falas)));
});
test('the next opening changes even with a repeated random roll', () => {
  for (const previous of [0, 1, 2]) {
    assert.deepEqual(
      new Set([variation(previous, () => 0), variation(previous, () => 0.99), previous]),
      new Set([0, 1, 2]),
    );
  }
});
