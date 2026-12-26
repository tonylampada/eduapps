import { makeWorld } from './world.js';
import { picture } from './ilustracoes.js';
import { chapters, lines, shots, route, spoken } from './voo.js';

import { falas } from './falas.js';
import { acts, paths, card, direct, labels as names, questions, variation } from './diretor.js';
const directing = document.body.hasAttribute('data-director');
const $ = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas');
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const effects = {
  bounce: new URL('./media/bounce.mp3', import.meta.url),
  pato: new URL('./media/pato.mp3', import.meta.url),
  apito: new URL('./media/apito.mp3', import.meta.url),
  brilho: new URL('./media/estrela.mp3', import.meta.url),
  tremSom: new URL('./media/trem.mp3', import.meta.url),
  bolhas: new URL('./media/bolhas.mp3', import.meta.url),
  corre: new URL('./media/paws.mp3', import.meta.url),
  vento: new URL('./media/vento.mp3', import.meta.url),
  balao: new URL('./media/balao.mp3', import.meta.url),
  passarinho: new URL('./media/passarinho.mp3', import.meta.url),
};
let ctx,
  world,
  paused = false,
  recognizer,
  accepting = false,
  started = false,
  finished = false;
const buffers = new Map();
function load(key) {
  if (!buffers.has(key))
    buffers.set(
      key,
      (async () => {
        const response = await fetch(
          effects[key] || '../../voice/quintal/' + (directing ? 'caixa/' : 'piloto/') + key + '.mp3',
        );
        if (!response.ok) throw Error(key);
        return ctx.decodeAudioData(await response.arrayBuffer());
      })().catch(() => null),
    );
  return buffers.get(key);
}
function play(buffer, volume = 1, delay = 0) {
  const source = ctx.createBufferSource(),
    gain = ctx.createGain();
  gain.gain.value = volume;
  source.buffer = buffer;
  source.connect(gain).connect(ctx.destination);
  source.start(ctx.currentTime + delay);
}
function effect(key) {
  if (!ctx || !effects[key]) return;
  const scene = shot;
  load(key).then((buffer) => {
    if (buffer && scene === shot) play(buffer, key === 'vento' ? 0.14 : 0.19);
  });
}

let shot = directing
    ? { id: 'caixa', episode: 'caixa', film: true, seconds: 30, elapsed: 23.8, p: 0.79, variant: 0 }
    : { id: 'inicio', seconds: 1, elapsed: 0, p: 0 },
  time = 0,
  last = 0,
  until = Infinity,
  complete;
function frame(now) {
  if (finished) return;
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (paused || finished || document.hidden) return;
  if (!started || (ctx.state === 'running' && $('quiz').hidden)) {
    time += dt;
    if (!started && directing) shot.elapsed = 23.8 + 0.29 * Math.sin(time * 1.2);
    else shot.elapsed = shot.film ? ctx.currentTime - shot.start : shot.elapsed + dt;
    shot.p = Math.min(1, shot.elapsed / shot.seconds);
    world.draw(time, dt, shot.action || 'idle', shot.p, false, shot);
  }
  if (ctx?.state === 'interrupted') pause();
  if (ctx && ctx.currentTime >= until) {
    until = Infinity;
    complete();
  }
}
function wait(seconds) {
  return new Promise((resolve) => {
    complete = resolve;
    until = ctx.currentTime + seconds;
  });
}
async function show(key) {
  const buffer = await load(key);
  const scene = shots[key];
  if (scene) {
    shot = { id: key, film: true, start: ctx.currentTime, ...scene, elapsed: 0, p: 0 };
    if (key === 'sol') effect('passarinho');
    if (key === 'brisa' || key === 'desce') effect('vento');
    if (key === 'busca') effect('corre');
  }
  canvas.dataset.shot = key;
  $('caption').textContent = lines[key];
  $('caption').hidden = false;
  if (buffer) play(buffer, 1, 0.25);
  await wait(Math.max(scene?.seconds || 2.4, (buffer?.duration || lines[key].length / 12) + 0.7));
  $('caption').hidden = true;
}

function stopMic() {
  const active = recognizer;
  recognizer = null;
  active?.abort();
  $('mic').textContent = 'Responder por voz';
  $('mic').setAttribute('aria-pressed', 'false');
}
let submit, branch;
$('mic').onclick = () => {
  if (recognizer) return stopMic();
  if (!accepting || paused) return;
  const current = (recognizer = new Recognition());
  current.lang = 'pt-BR';
  current.onresult = (e) => {
    if (recognizer !== current) return;
    const text = e.results[0][0].transcript;
    const choice = directing ? direct(text, branch) : spoken(text);
    if (choice) submit(choice, 'voz');
    else $('status').textContent = 'Você pode tocar na figura.';
  };
  current.onerror = () => {
    if (recognizer === current) $('status').textContent = 'Use as figuras para responder.';
  };
  current.onend = () => {
    if (recognizer === current) stopMic();
  };
  $('status').textContent = '';
  $('mic').textContent = 'Ouvindo…';
  $('mic').setAttribute('aria-pressed', 'true');
  try {
    current.start();
  } catch {
    stopMic();
    $('status').textContent = 'Use as figuras para responder.';
  }
};
const labels = { bola: 'Bola', balão: 'Balão', pipa: 'Pipa' };
const verbs = { bola: 'Pegar a bola', balão: 'Soltar o balão', pipa: 'Pegar a pipa' };
const report = [];
async function ask(index) {
  branch = index;
  const key = 'q' + (directing ? index : index + 1);
  const buffer = await load(key);
  const cards = $('cards');
  cards.replaceChildren();
  $('question').textContent = directing ? questions[index] : lines[key];
  $('status').textContent = '';
  for (const item of directing ? paths[index] : chapters[index].options) {
    const button = document.createElement('button');
    button.disabled = true;
    button.dataset.answer = item;
    button.innerHTML = directing
      ? card(item) + names[item]
      : picture(item) + (index === 2 ? verbs : labels)[item];
    button.onclick = () => submit(item, 'toque');
    cards.append(button);
  }
  canvas.dataset.shot = key;
  $('quiz').hidden = false;
  $('mic').hidden = !Recognition;
  $('mic').disabled = true;
  if (buffer) play(buffer);
  // A tap while the narrator is still listing the choices cannot skip the question.
  await wait((buffer?.duration || 0.8) + 0.2);
  const start = ctx.currentTime;
  return new Promise((resolve) => {
    submit = (item, method) => {
      if (!accepting || paused) return;
      accepting = false;
      ctx.resume();
      stopMic();
      $('quiz').hidden = true;
      $('mic').hidden = true;
      report.push({ index, item, method, seconds: Math.round(ctx.currentTime - start) });
      resolve(item);
    };
    accepting = true;
    for (const button of cards.children) button.disabled = false;
    $('mic').disabled = false;
  });
}
async function original() {
  for (let index = 0; index < chapters.length; index++) {
    for (const key of chapters[index].scenes) await show(key);
    for (let misses = 0; misses < 3; misses++) {
      const answer = await ask(index);
      const result = route(index, misses, answer);
      for (const key of result.play) await show(key);
      if (result.advance) break;
    }
  }
  await show('desce');
  await show('fim');
}

function newVariant() {
  let previous;
  try {
    previous = parseInt(localStorage.getItem('pipoca:caixa:entrada'), 10);
  } catch {}
  const next = variation(previous);
  try {
    localStorage.setItem('pipoca:caixa:entrada', String(next));
  } catch {}
  return next;
}
async function director() {
  const opening = newVariant();
  async function run(act, episode) {
    const variant = episode === 'caixa' ? opening : variation();
    for (const [id, seconds, speech, effects] of acts[act]) {
      shot = {
        id,
        episode,
        seconds,
        film: true,
        directed: true,
        variant,
        start: ctx.currentTime,
        elapsed: 0,
        p: 0,
      };
      canvas.dataset.shot = id;
      for (const [at, key] of effects || []) {
        const sound = await load(key);
        if (sound) play(sound, 0.19, at);
      }
      for (const [at, key] of speech) {
        const sound = await load(key);
        await wait(Math.max(0, shot.start + at - ctx.currentTime));
        $('caption').textContent = falas[key];
        $('caption').hidden = false;
        if (sound) play(sound);
        await wait((sound?.duration || 3.8) + 0.25);
        $('caption').hidden = true;
      }
      await wait(Math.max(0, shot.start + seconds - ctx.currentTime));
    }
  }
  await run('caixa', 'caixa');
  const first = await ask('caixa');
  const scene = { sapo: 'sapo', patos: 'patinho', trem: 'estacao' }[first];
  await run('abrir', 'caixa');
  await run(first, scene);
  const final = await ask(first);
  await run(final, scene);
}

async function movie() {
  if (directing) await director();
  else await original();
  finished = true;
  $('pause').hidden = true;
  $('end').hidden = false;
  if (directing) {
    for (const entry of report) {
      const row = document.createElement('p');
      row.textContent =
        questions[entry.index] + ' ' + names[entry.item] + ' (' + entry.method + ', ' + entry.seconds + ' s)';
      $('report').append(row);
    }
  } else
    for (const [i, chapter] of chapters.entries()) {
      const attempts = report.filter((r) => r.index === i);
      const row = document.createElement('p');
      row.textContent =
        lines['q' + (i + 1)] +
        ' ' +
        attempts.map((r) => labels[r.item] + ' (' + r.method + ', ' + r.seconds + ' s)').join(' → ') +
        (attempts.at(-1).item !== chapter.correct ? ' · Com explicação' : '');
      $('report').append(row);
    }
  try {
    localStorage.setItem(directing ? 'pipoca:caixa:ultima' : 'pipoca:voo:ultima', JSON.stringify(report));
  } catch {}
  ctx.close();
}
$('start').onclick = async () => {
  if (started) return;
  started = true;
  ctx = new AudioContext();
  ctx.resume();
  $('cover').hidden = true;
  $('pause').hidden = false;
  for (const key of [...Object.keys(directing ? falas : lines), ...Object.keys(effects)]) load(key);
  await movie();
};
function pause() {
  if (!started || finished || paused) return;
  paused = true;
  stopMic();
  ctx.suspend();
  $('pause').hidden = true;
  $('break').hidden = false;
}
$('pause').onclick = pause;
$('resume').onclick = async () => {
  await ctx.resume();
  paused = false;
  $('pause').hidden = false;
  $('break').hidden = true;
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
try {
  world = makeWorld(canvas, { effect });
  requestAnimationFrame(frame);
} catch {
  $('start').textContent = 'Este desenho precisa de WebGL 2';
  $('start').disabled = true;
}
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => {});
