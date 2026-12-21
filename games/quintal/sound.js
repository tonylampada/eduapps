import { createBand } from './band-music.js';
import { lines, voiceFile } from './story.js';
// ElevenLabs Livia, pt-BR, eleven_v4 clips, played in the same context as the
// instruments. Safari's speechSynthesis can take over the microphone session.
const labels = 'corre pula late pega senta deita danca denovo para noite dia musica'.split(' ');
const media = {
  apito: new URL('./media/apito.mp3', import.meta.url),
  balao: new URL('./media/balao.mp3', import.meta.url),
  bolhas: new URL('./media/bolhas.mp3', import.meta.url),
  chuva: new URL('./media/chuva.mp3', import.meta.url),
  passarinho: new URL('./media/passarinho.mp3', import.meta.url),
  pato: new URL('./media/pato.mp3', import.meta.url),
  secador: new URL('./media/secador.mp3', import.meta.url),
  splash: new URL('./media/splash.mp3', import.meta.url),
  trem: new URL('./media/trem.mp3', import.meta.url),
  vento: new URL('./media/vento.mp3', import.meta.url),

  gato: new URL('./media/gato.mp3', import.meta.url),
  estrela: new URL('./media/estrela.mp3', import.meta.url),
  bosque: new URL('./media/bosque.mp3', import.meta.url),
  rio: new URL('./media/rio.mp3', import.meta.url),

  garden: new URL('./media/garden.mp3', import.meta.url),
  late: new URL('./media/puppy.mp3', import.meta.url),
  corre: new URL('./media/paws.mp3', import.meta.url),
  bounce: new URL('./media/bounce.mp3', import.meta.url),
};

const hz = (n) => 440 * 2 ** ((n - 69) / 12);

export function createSound() {
  let ctx,
    master,
    score,
    soundtrack,
    background,
    effects,
    bed,
    bedName,
    bedRequest = 0,
    speech,
    label,
    narrative = 0,
    labelDone = Promise.resolve(),
    speechEnd = -1,
    serial = 0;
  let muted = false,
    music = true,
    paused = false;

  const samples = new Map();
  let bandState, playBand, stopBand;
  function episode(state) {
    const next = state?.episode === 'banda' ? state : null;
    if (next === bandState) return;
    bandState = next;
    stopBand?.();
    stopBand = null;
    sync();
  }

  function load(id) {
    if (!samples.has(id)) {
      const url = id.startsWith('fx:') ? media[id.slice(3)] : '../../voice/quintal/' + voiceFile(id);
      samples.set(
        id,
        fetch(url)
          .then((r) => r.arrayBuffer())
          .then((data) => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
          .catch(() => {
            samples.delete(id);
            return null;
          }),
      );
    }
    return samples.get(id);
  }

  function tone(at, freq, length, level, type = 'sine', end = freq, bus = master) {
    const osc = ctx.createOscillator(),
      amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (freq !== end) osc.frequency.exponentialRampToValueAtTime(end, at + length * 0.7);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + 0.009);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(amp).connect(bus);
    osc.start(at);
    osc.stop(at + length);
  }

  // Always crossfade changes in the soundscape, including quick return trips.
  async function switchBed() {
    const request = ++bedRequest;
    const t = ctx.currentTime;
    if (bed) {
      bed.amp.gain.setTargetAtTime(0, t, 0.085);
      bed.src.stop(t + 0.45);
      bed = null;
    }
    if (!bedName || muted || paused) return;
    const buffer = await load('fx:' + bedName);
    if (request !== bedRequest || !buffer) return;
    const src = ctx.createBufferSource(),
      amp = ctx.createGain();
    src.buffer = buffer;
    src.loop = true;
    amp.gain.value = 0;
    amp.gain.setTargetAtTime(0.42, ctx.currentTime, 0.18);
    src.connect(amp).connect(background);
    src.start();
    bed = { src, amp };
  }

  function ambience(name) {
    if (name === bedName) return;
    bedName = name;
    if (ctx) switchBed();
  }

  function duck(on) {
    background.gain.setTargetAtTime(on ? 0.22 : 1, ctx.currentTime, on ? 0.016 : 0.19);
    effects.gain.setTargetAtTime(on ? 0.38 : 1, ctx.currentTime, on ? 0.01 : 0.12);
  }

  function sync() {
    if (!ctx) return;
    const quiet = muted || paused;
    master.gain.setTargetAtTime(quiet ? 0 : 0.85, ctx.currentTime, 0.012);
    score.gain.setTargetAtTime(music ? 0.22 : 0, ctx.currentTime, 0.055);
    if (quiet || !music || bandState) {
      soundtrack?.stop();
      soundtrack = null;
    } else if (!soundtrack) {
      load('fx:garden').then((buffer) => {
        if (!buffer || soundtrack || paused || muted || !music || bandState) return;
        soundtrack = ctx.createBufferSource();
        soundtrack.buffer = buffer;
        soundtrack.loop = true;
        soundtrack.connect(score);
        soundtrack.start();
      });
    }
    if (quiet || !music) {
      stopBand?.();
      stopBand = null;
    } else if (bandState && !stopBand) {
      playBand ??= createBand(ctx, background);
      stopBand = playBand(bandState);
    }
    if (quiet) {
      serial++;
      speechEnd = ctx.currentTime + 0.36;
      narrative++;
      label?.stop();
      label = null;
      duck(false);
      speech?.stop();
      speech = null;
    }
  }

  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      ctx = new Audio();
      master = ctx.createGain();
      score = ctx.createGain();
      score.gain.value = 0;
      background = ctx.createGain();
      effects = ctx.createGain();
      effects.connect(master);
      score.connect(background).connect(master).connect(ctx.destination);
      switchBed();
      ['late', 'bounce', 'corre'].forEach((id) => load('fx:' + id));
      labels.forEach(load);
      sync();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function play(buffer, at, gain, bus = master) {
    const src = ctx.createBufferSource(),
      amp = ctx.createGain();
    src.buffer = buffer;

    amp.gain.value = gain;
    src.connect(amp).connect(bus);
    src.start(at);
    return src;
  }

  // A button always takes priority. Its label finishes before the next
  // scene speaks, even when the scene changes during a network fetch.
  function say(cmd) {
    if (!ctx || muted || paused || !labels.includes(cmd)) return;
    const request = ++serial;
    narrate(null);
    label?.stop();
    labelDone = load(cmd).then((buf) => {
      if (!buf || request !== serial) return;
      duck(true);
      const t = ctx.currentTime;
      label = play(buf, t, 1);
      speechEnd = t + buf.duration + 0.48;
      return new Promise((done) => {
        label.onended = () => {
          if (request === serial) {
            label = null;
            duck(false);
          }
          done();
        };
      });
    });
    return labelDone;
  }

  async function narrate(line) {
    const request = ++narrative;
    if (speech) {
      speech.stop();
      speech = null;
      speechEnd = ctx.currentTime + 0.36;
      duck(false);
    }
    if (!ctx || muted || paused || !line || !Object.prototype.hasOwnProperty.call(lines, line)) return;
    const [buf] = await Promise.all([load(line), labelDone]);
    // The service worker holds the compressed story. Release decoded
    // narration after scheduling it, keeping just the short button samples.
    if (!labels.includes(line)) samples.delete(line);
    if (!buf || request !== narrative) return;
    duck(true);
    const at = ctx.currentTime + 0.05;
    speech = play(buf, at, 1);
    speechEnd = at + buf.duration + 0.48;
    speech.onended = () => {
      if (request !== narrative) return;
      speech = null;
      duck(false);
    };
  }

  function key(index) {
    if (!ctx || paused || muted || index < 0 || index > 6) return;
    const freq = hz([72, 74, 76, 77, 79, 81, 83][index]),
      at = ctx.currentTime;
    tone(at, freq, 0.95, 0.17);
    tone(at, freq * 3.99, 0.23, 0.051);
    tone(at, freq * 6.03, 0.093, 0.02);
  }

  async function effect(cmd) {
    if (!ctx || muted || paused) return;
    const t = ctx.currentTime;
    if (media[cmd]) {
      // Wait for the button's spoken cue before the puppy answers.
      const request = serial;
      const [buf] = await Promise.all([load('fx:' + cmd), cmd === 'late' ? labelDone : null]);
      if (request !== serial) return;
      if (buf && !muted && !paused) {
        const volume = {
          corre: 0.88,
          late: 0.51,
          estrela: 0.57,
          gato: 0.69,
          bounce: 0.65,
          splash: 0.85,
          pato: 0.68,
          apito: 0.41,
          bolhas: 0.58,
        };
        play(buf, ctx.currentTime, volume[cmd] ?? 0.5, effects);
      }
    } else if (cmd === 'pula') {
      tone(t, 225, 0.38, 0.12, 'triangle', 825);
    } else if (['deita', 'senta', 'para'].includes(cmd)) {
      tone(t, 515, cmd === 'deita' ? 0.68 : 0.22, 0.09, 'sine', 142);
    } else {
      const notes = {
        party: [72, 76, 79, 84, 88, 91],
        danca: [67, 72, 76, 79],
        musica: [72, 76, 79],
        noite: [91, 88, 84, 79],
        dia: [79, 84, 88, 91],
        pega: [81, 88],
        denovo: [76, 72, 76],
      }[cmd];
      notes?.forEach((n, i) => tone(t + i * 0.115, hz(n), 0.75, 0.075));
    }
  }

  return {
    unlock,
    episode,
    ambience,
    narrate,
    key,
    say,
    effect,
    context: () => ctx,
    speaking: () => !!ctx && ctx.currentTime < speechEnd,
    setMuted(value) {
      if (value === muted) return;
      muted = value;
      if (ctx) switchBed();
      sync();
    },
    setMusic(value) {
      music = value;
      score?.gain.cancelScheduledValues(ctx.currentTime);
      sync();
    },
    pause(value) {
      if (value === paused) return;
      paused = value;
      if (ctx) switchBed();
      sync();
    },
  };
}
