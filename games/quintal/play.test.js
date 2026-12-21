import test from 'node:test';
import assert from 'node:assert/strict';
import { director, spot } from './play.js';

test('Portuguese commands and phrases', () => {
  assert.deepEqual(spot('Pipoca, corre e pula!'), ['corre', 'pula']);
  assert.deepEqual(spot('Dança de novo'), ['danca', 'denovo']);
  assert.deepEqual(spot('au au! noite, dia, música'), ['late', 'noite', 'dia', 'musica']);
  assert.deepEqual(spot('eu quero suco'), []);
});
test('watch, interrupt, replay, pause, resume autonomously', () => {
  const clips = [];
  const d = director((c) => clips.push(c));
  d.advance(2.5);
  assert.deepEqual(clips, ['late']);
  d.ask(['pula', 'corre']);
  d.advance(3.9);
  assert.deepEqual(clips, ['late', 'pula', 'corre']);
  d.ask(['para']);
  assert.equal(d.advance(4)[0], 'idle');
  d.ask(['denovo']);
  assert.equal(d.advance(0.1)[0], 'corre');
  d.advance(4);
  assert.equal(d.advance(4.1)[0], 'pega');
});
