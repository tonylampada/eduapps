import { chapters } from './episodes.js';
import { adventure, lines, destinations } from './story.js';
import { icon } from './icons.js';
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
  world = makeWorld(canvas, sound);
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
const choices = $('#choices'),
  caption = $('#caption');
let manual = false;
let mapTimer = 0,
  narrating = true,
  mapOpen = false,
  engaged = false,
  freeze = 0,
  captionClock = 0;
function showChoices(state) {
  const list = mapOpen ? [...Object.keys(chapters), 'quintal', 'casa', 'bosque'] : state.choices || [];
  choices.classList.toggle('map', mapOpen);
  choices.replaceChildren();
  choices.hidden = !list.length;
  start.hidden = engaged || !!list.length;
  toggle($('#map'), mapOpen, mapOpen ? 'Fechar mapa' : 'Escolher lugar');
  for (const cmd of list) {
    const b = document.createElement('button');
    b.dataset.choice = cmd;
    b.innerHTML =
      '<span aria-hidden="true">' +
      icon(cmd) +
      '</span>' +
      (destinations[cmd] || { dia: 'Dia', noite: 'Noite' }[cmd] || buttons[cmd][1]);
    b.onclick = () => {
      if (mapOpen) story.go(cmd, true);
      else act([cmd], true);
    };
    choices.append(b);
  }
}
function tell(state) {
  const text = lines[state.line];
  caption.hidden = !text || (!narrating && !state.choices);
  caption.textContent = text || '';
  captionClock = state.choices ? Infinity : 5;
  sound.narrate(narrating ? state.line : null);
}
function ambience(s) {
  sound.episode(s);
  if (s.episode) {
    const bed =
      s.episode === 'chuva' && !s.room
        ? 'chuva'
        : s.episode === 'estacao'
          ? 'trem'
          : ['pipa', 'balao'].includes(s.episode)
            ? 'vento'
            : null;
    sound.ambience(bed);
    return;
  }
  const z = s.at?.[1] ?? s.path?.[0][1] ?? 0;
  sound.ambience(
    s.id === 'rio' || s.id === 'premiorio' ? 'rio' : z < -9 || s.id === 'bosque' ? 'bosque' : null,
  );
}
const story = adventure((state) => {
  manual = false;
  canvas.dataset.scene = state.id;
  canvas.dataset.chapter = state.episode || 'quintal';
  mapOpen = false;
  freeze = 0;
  play.ask(['para']);
  showChoices(state);
  tell(state);
  ambience(state);
  if (state.action) play.ask([state.action]);
});
story.go('sorteio');
$('#map').onclick = () => {
  engage();
  mapOpen = !mapOpen;
  mapTimer = 18;
  showChoices(story.state);
};
$('#narrator').onclick = () => {
  engage();
  narrating = !narrating;
  toggle($('#narrator'), narrating, narrating ? 'Desligar narração' : 'Ligar narração');
  tell(story.state);
};

function audio(on) {
  const first = !engaged;
  engaged = true;
  start.hidden = true;
  audible = on;
  if (on) sound.unlock();
  sound.setMuted(!on);
  if (on) {
    ambience(story.state);
    if (first) {
      if (story.state.in || story.state.id === 'inicio') story.state.elapsed = 0;
      tell(story.state);
    }
  }
  toggle($('#sound'), on, on ? 'Desligar som' : 'Ligar som');
}
function engage() {
  if (!engaged) audio(true);
  else if (audible) sound.unlock();
}
function act(commands, tapped = false) {
  if (tapped) {
    engage();
    sound.say(commands[0]);
  }
  const moves = [];
  for (const cmd of commands) {
    if (cmd === 'denovo' && !manual && story.replay()) continue;
    if (story.choose(cmd)) continue;
    if (destinations[cmd]) {
      story.go(cmd, true);
      continue;
    }
    if (cmd === 'noite' || cmd === 'dia') {
      night = cmd === 'noite';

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
  if (moves.length) {
    manual = true;
    play.ask(moves);
    freeze = moves.includes('para') ? 8 : 0;
  }
}

for (const [cmd, [, title]] of Object.entries(buttons)) {
  const b = document.createElement('button');
  b.dataset.cmd = cmd;
  b.innerHTML = '<span aria-hidden="true">' + icon(cmd) + '</span>' + title;
  b.onclick = () => act([cmd], true);
  $('nav').append(b);
}
let drag = null,
  moved = false;
canvas.onpointerdown = (e) => {
  moved = false;
  if (!e.isPrimary || story.state.episode !== 'pipa') return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return;
  if (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
    engage();
    moved = true;
    sound.effect('estrela');
  }
  if (moved) world.guide(e);
};
canvas.onlostpointercapture = canvas.onpointercancel = () => {
  world.guide(null);
  drag = null;
};
canvas.onclick = (e) => {
  if (moved) return;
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
  freeze = Math.max(0, freeze - dt);
  captionClock -= dt;
  if (captionClock <= 0) caption.hidden = true;
  if (mapOpen && (mapTimer -= dt) <= 0) {
    mapOpen = false;
    showChoices(story.state);
  }
  // Keep the shot long enough to see a requested trick finish.
  const hold = play.busy && !story.state.out && story.state.elapsed + dt >= story.state.seconds;
  if (!freeze && !mapOpen && !hold) story.advance(dt);
  const state = story.state;
  const [cmd, p] = play.advance(dt);
  const fadeIn = state.in || state.cut ? 1 - state.elapsed / 0.46 : 0;
  const fadeOut = state.out ? 1 - (state.seconds - state.elapsed) / 0.45 : 0;
  $('#fade').style.opacity = Math.max(0, fadeIn, fadeOut);
  world.draw(t, dt, cmd, p, night, state);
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
