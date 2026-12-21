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
  for (let i = 0; i < 90; i++) d.advance(d.state.seconds);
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
      assert.equal(d.choose('late'), false);
      assert.equal(d.choose(cmd), true);
      assert.equal(d.state.id, cmd);
      assert.equal(d.choose(cmd), false);
    }
  }
});
