import test from 'node:test';
import assert from 'node:assert/strict';
import { director, spot } from './play.js';
import { adventure, scenes, lines } from './story.js';

test('Portuguese commands, places and phrases', () => {
  assert.deepEqual(spot('Pipoca, corre e pula!'), ['corre', 'pula']);
  assert.deepEqual(spot('Dança de novo'), ['danca', 'denovo']);
  assert.deepEqual(spot('au au! noite, dia, música'), ['late', 'noite', 'dia', 'musica']);
  assert.deepEqual(spot('eu quero suco'), []);
  assert.deepEqual(spot('casa bosque cachoeira cogumelo piano'), [
    'casa',
    'bosque',
    'agua',
    'cogumelo',
    'piano',
  ]);
  assert.deepEqual(spot('Pipoca, late!'), ['late']);
});
test('gestures queue, stop and replay without blocking the story', () => {
  const clips = [];
  const d = director((c) => clips.push(c));
  d.ask(['pula', 'corre']);
  d.advance(3.9);
  assert.deepEqual(clips, ['pula', 'corre']);
  d.ask(['para']);
  assert.equal(d.advance(4)[0], 'idle');
  d.ask(['denovo']);
  assert.equal(d.advance(0.1)[0], 'corre');
  assert.equal(d.advance(4)[0], 'idle');
});
test('no interaction eventually visits every branch and comes home', () => {
  const seen = new Set();
  const d = adventure((s) => {
    seen.add(s.id);
    if (s.line) assert.ok(lines[s.line], s.id);
  });
  d.go('inicio');
  for (let i = 0; i < 420; i++) d.advance(d.state.seconds);
  assert.deepEqual(
    Object.keys(scenes).filter((k) => !seen.has(k)),
    ['quintal'],
  );
});
test('a choice overrides the default and dismisses the prompt', () => {
  for (const [id, s] of Object.entries(scenes)) {
    for (const cmd of s.choices || []) {
      const d = adventure(() => {});
      d.go(id);
      d.advance(s.seconds - 0.1);
      assert.equal(d.choose('invalid'), false);
      assert.equal(d.choose(cmd), true);
      assert.equal(d.state.id, s.routes?.[cmd] || cmd);
      assert.equal(d.choose(cmd), false);
    }
  }
});

import { chapters } from './episodes.js';
test('every new chapter has two decisions and four complete routes', () => {
  for (const chapter of Object.keys(chapters)) {
    const routes = new Set();
    for (const [a, b] of [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]) {
      const ids = [];
      const story = adventure((s) => ids.push(s.id));
      story.go(chapter);
      const choices = [a, b];
      while (story.state.next !== 'sorteio') {
        const s = story.state;
        assert.ok(lines[s.line], s.id);
        assert.ok(ids.length < 10);
        if (s.choices) {
          assert.equal(s.choices.length, 2);
          const cmd = s.choices[choices.shift()];
          assert.equal(story.choose(cmd), true);
        } else story.advance(s.seconds);
      }
      assert.equal(choices.length, 0);
      routes.add(ids.join('/'));
    }
    assert.equal(routes.size, 4);
  }
});
test('a complete rotation includes all six chapters and the original game without repeats', () => {
  const d = adventure(
    () => {},
    () => 0.42,
  );
  for (let pass = 0; pass < 4; pass++) {
    const start = new Set();
    for (let i = 0; i < 7; i++) {
      d.go('sorteio');
      start.add(d.state.id);
    }
    assert.equal(start.size, 7);
  }
});
test('mud follows Pipoca to the bath, including when repeating a scene', () => {
  const d = adventure(() => {});
  d.go('abrigo');
  d.choose('pula');
  d.advance(8);
  assert.equal(d.state.id, 'lavar');
  assert.equal(d.state.dirty, true);
  assert.equal(d.replay(), true);
  assert.equal(d.state.id, 'poca');
  assert.equal(d.state.p, 0);
  d.advance(8);
  d.choose('senta');
  d.advance(8);
  assert.equal(d.state.id, 'secador');
  assert.equal(d.state.dirty, false);
  d.go('chuva');
  d.advance(6);
  d.choose('corre');
  d.advance(7);
  assert.equal(d.state.dirty, false);
});
