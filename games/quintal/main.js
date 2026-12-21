import { createEar } from '../../lib/voice/ear.js';
import { createSound } from './sound.js';
import { makeWorld } from './world.js';
import { buttons, director, spot } from './play.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#world'),
  mic = $('#mic'),
  message = $('#message'),
  start = $('#start');
let timeout;
function note(text) {
  message.textContent = text;
  message.hidden = false;
  clearTimeout(timeout);
  timeout = setTimeout(() => (message.hidden = true), 5500);
}
const sound = createSound();
let world;
try {
  world = makeWorld(canvas, sound.effect);
} catch (err) {
  start.hidden = true;
  message.textContent = 'O quintal precisa de WebGL 2. Tente abrir no Safari ou no Chrome atualizado.';
  message.hidden = false;
  throw err;
}
const play = director((cmd) => {
  world.start(cmd);
  canvas.dataset.action = cmd;
});
let night = false,
  audible = false,
  listening = false;
function toggle(el, state, label) {
  el.setAttribute('aria-pressed', String(state));
  el.setAttribute('aria-label', label);
}
function audio(on) {
  start.hidden = true;
  audible = on;
  if (on) sound.unlock();
  sound.setMuted(!on);
  toggle($('#sound'), on, on ? 'Desligar som' : 'Ligar som');
}
function engage() {
  if (!start.hidden) audio(true);
  else if (audible) sound.unlock();
}
function act(commands, tapped = false) {
  if (tapped) {
    engage();
    sound.say(commands[0]);
  }
  const moves = [];
  for (const cmd of commands) {
    if (cmd === 'noite' || cmd === 'dia') {
      night = cmd === 'noite';
      $('#time').textContent = night ? '☀️' : '🌙';
      $('#time').setAttribute('aria-label', night ? 'Dia' : 'Noite');
      sound.effect(cmd);
    } else if (cmd === 'musica') {
      sound.setMusic(true);
      toggle($('#music'), true, 'Desligar música');
      moves.push('danca');
    } else moves.push(cmd);
    const button = $('[data-cmd="' + cmd + '"]');
    if (button) {
      button.classList.add('hit');
      setTimeout(() => button.classList.remove('hit'), 550);
    }
  }
  if (moves.length) play.ask(moves);
}

for (const [cmd, [icon, title]] of Object.entries(buttons)) {
  const b = document.createElement('button');
  b.dataset.cmd = cmd;
  b.innerHTML = '<span aria-hidden="true">' + icon + '</span>' + title;
  b.onclick = () => act([cmd], true);
  $('nav').append(b);
}
canvas.onclick = (e) => {
  const cmd = world.pick(e.clientX, e.clientY);
  if (cmd) act([cmd], true);
  else engage();
};
start.onclick = engage;
$('#sound').onclick = () => audio(!audible);
$('#music').onclick = () => {
  const on = $('#music').getAttribute('aria-pressed') !== 'true' || !audible;
  if (!audible) audio(true);
  sound.setMusic(on);
  toggle($('#music'), on, on ? 'Desligar música' : 'Ligar música');
  if (on) sound.say('musica');
};
$('#time').onclick = () => act([night ? 'dia' : 'noite'], true);

// Use one permission and one microphone stream. The optional 31 MB speech
// model used elsewhere in Edu Apps isn't needed for this game.
function setListening(on) {
  listening = on;
  toggle(mic, on, on ? 'Desligar microfone' : 'Ligar microfone');
}
const ear = createEar({
  sfx: sound,
  browserOnly: true,
  spot,
  ui: { ear: mic, tapResume: $('#resume'), tapHint: $('#hint') },
  note(text) {
    if (!document.body.classList.contains('ear-on')) setListening(false);
    note(text);
  },
  heard(_, fresh) {
    if (listening && fresh.length && !sound.speaking()) act(fresh);
  },
});
mic.onclick = () => {
  engage();
  if (!ear.supported)
    return note('A voz precisa do Safari ou Chrome com ditado. Você pode brincar por toque.');
  if (listening) {
    ear.stopBrowser();
    setListening(false);
  } else {
    setListening(true);
    ear.begin();
  }
};
document.addEventListener('click', (e) => {
  if (listening && !mic.contains(e.target) && document.body.classList.contains('ear-tap')) ear.tapped();
});

let last = 0,
  t = 0,
  raf;
function frame(now) {
  raf = requestAnimationFrame(frame);
  if (now - last < 1000 / 60 - 1) return;
  const dt = Math.min(0.1, (now - last) / 1000);
  t += dt;
  last = now;
  const [cmd, p] = play.advance(dt);
  world.draw(t, dt, cmd, p, night);
  if (canvas.dataset.action !== cmd) canvas.dataset.action = cmd;
}
document.addEventListener('visibilitychange', () => {
  cancelAnimationFrame(raf);
  sound.pause(document.hidden);
  if (!document.hidden) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
});
raf = requestAnimationFrame(frame);
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Cache indisponível', err));
}
