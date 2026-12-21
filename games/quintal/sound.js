// ElevenLabs Livia, pt-BR, eleven_v4 clips, played in the same context as the
// instruments. Safari's speechSynthesis can take over the microphone session.
const labels = 'corre pula late pega senta deita danca denovo para noite dia musica'.split(' ');
const media = {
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
    speech,
    speechEnd = -1,
    serial = 0;
  let muted = false,
    music = true,
    paused = false;

  const samples = new Map();

  function load(id) {
    if (!samples.has(id)) {
      const url = id.startsWith('fx:')
        ? media[id.slice(3)]
        : '../../voice/quintal/' + (id === 'denovo' ? 'de-novo' : id) + '.mp3';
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

  function sync() {
    if (!ctx) return;
    const quiet = muted || paused;
    master.gain.setTargetAtTime(quiet ? 0 : 0.85, ctx.currentTime, 0.012);
    score.gain.setTargetAtTime(music ? 0.22 : 0, ctx.currentTime, 0.055);
    if (quiet || !music) {
      soundtrack?.stop();
      soundtrack = null;
    } else if (!soundtrack) {
      load('fx:garden').then((buffer) => {
        if (!buffer || soundtrack || paused || muted || !music) return;
        soundtrack = ctx.createBufferSource();
        soundtrack.buffer = buffer;
        soundtrack.loop = true;
        soundtrack.connect(score);
        soundtrack.start();
      });
    }
    if (quiet) {
      serial++;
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
      score.connect(master).connect(ctx.destination);
      Object.keys(media).forEach((id) => load('fx:' + id));
      labels.forEach(load);
      sync();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function play(buffer, at, gain, rate = 1) {
    const src = ctx.createBufferSource(),
      amp = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    amp.gain.value = gain;
    src.connect(amp).connect(master);
    src.start(at);
    return src;
  }

  async function say(cmd) {
    if (!ctx || muted || paused || !labels.includes(cmd)) return;
    const request = ++serial;
    const buf = await load(cmd);
    if (!buf || request !== serial) return;
    speech?.stop();
    const t = ctx.currentTime;
    speech = play(buf, t, 1);
    speechEnd = t + buf.duration + 0.6;
    const volume = score.gain;
    volume.cancelScheduledValues(t);
    volume.setTargetAtTime(0.045, t, 0.025);
    if (music) volume.setTargetAtTime(0.22, t + buf.duration, 0.2);
  }

  async function effect(cmd) {
    if (!ctx || muted || paused) return;
    const t = ctx.currentTime;
    if (media[cmd]) {
      const buf = await load('fx:' + cmd);
      if (buf && !muted && !paused) play(buf, ctx.currentTime, cmd === 'corre' ? 0.92 : 0.73);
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
    say,
    effect,
    context: () => ctx,
    speaking: () => !!ctx && ctx.currentTime < speechEnd,
    setMuted(value) {
      muted = value;
      sync();
    },
    setMusic(value) {
      music = value;
      score?.gain.cancelScheduledValues(ctx.currentTime);
      sync();
    },
    pause(value) {
      paused = value;
      sync();
    },
  };
}
