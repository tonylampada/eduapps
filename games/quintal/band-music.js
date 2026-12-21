// Pipoca's parade. Eight swung eighths to a bar at 120 BPM, matching the
// movements on stage. Melody slots are MIDI pitches, zero means a rest.
const tune = [
  [
    [48, 55, 60, 64],
    [72, 76, 79, 0, 76, 0, 72, 74],
  ],
  [
    [45, 52, 60, 64],
    [76, 0, 72, 69, 0, 72, 76, 0],
  ],
  [
    [41, 53, 57, 60],
    [77, 81, 84, 0, 81, 79, 77, 0],
  ],
  [
    [43, 53, 59, 62],
    [74, 0, 71, 74, 79, 0, 0, 0],
  ],
  [
    [40, 52, 55, 59],
    [71, 74, 76, 79, 0, 76, 74, 0],
  ],
  [
    [45, 52, 57, 60],
    [72, 76, 81, 0, 79, 76, 72, 0],
  ],
  [
    [43, 53, 59, 62],
    [74, 77, 79, 0, 83, 81, 79, 74],
  ],
  [
    [48, 52, 55, 60],
    [76, 0, 72, 0, 0, 0, 67, 71],
  ],
];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

export function createBand(ctx, output) {
  const wave = (partials) =>
    ctx.createPeriodicWave(new Float32Array(partials.length), Float32Array.from(partials));
  const horn = wave([0, 1, 0.74, 0.57, 0.38, 0.23, 0.16, 0.073, 0.043]);
  const piano = wave([0, 1, 0.42, 0.21, 0.14, 0.09, 0.023, 0.03]);
  const noise = ctx.createBuffer(1, Math.ceil(0.25 * ctx.sampleRate), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  function play(state) {
    const bus = ctx.createGain();
    bus.connect(output);
    const { id } = state;
    const drums = id === 'bateria',
      keys = id === 'teclado',
      finale = id === 'show' || id === 'saltoshow';
    function envelope(source, at, duration, gain, brass = false) {
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(gain, at + (brass ? 0.034 : 0.005));
      if (brass) amp.gain.linearRampToValueAtTime(gain * 0.78, at + duration * 0.73);
      amp.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      source.connect(amp).connect(bus);
    }
    function note(at, freq, duration, volume, wave, end = freq) {
      const src = ctx.createOscillator();
      if (wave) src.setPeriodicWave(wave);
      src.frequency.setValueAtTime(wave === horn ? freq * 0.961 : freq, at);
      src.frequency.exponentialRampToValueAtTime(end, at + (wave === horn ? 0.045 : duration * 0.51));
      envelope(src, at, duration, volume, wave === horn);
      src.start(at);
      src.stop(at + duration);
    }
    function brush(at, level, snare) {
      const source = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      source.buffer = noise;
      filter.type = 'highpass';
      filter.frequency.value = snare ? 1200 : 6600;
      source.connect(filter);
      envelope(filter, at, snare ? 0.233 : 0.1, level);
      source.start(at, 0, 0.24);
    }
    function step(slot, at) {
      const bar = Math.floor(slot / 8),
        i = slot % 8;
      // Four bars of call and response, then a one-second closing chord.
      if (finale && slot >= 32) {
        if (slot === 32) {
          brush(at, 0.13, true);
          note(at, 155, 0.44, 0.21, null, 51);
          [48, 55, 64, 72, 79].forEach((n, j) => note(at + j * 0.016, hz(n), 1, 0.114, piano));
          note(at, hz(60), 0.62, 0.104, horn);
        }
        return;
      }
      const [chord, melody] = tune[(bar + (finale ? 4 : 0)) % 8];
      const gain = keys ? 0.43 : drums ? 1.28 : 0.82;
      // Kick, hats, backbeat and a descending tom turnaround.
      if (i === 0 || i === 4 || (drums && i === 3)) {
        note(at, 155, 0.32, 0.185 * gain, null, 53);
      }
      brush(at, gain * (i % 2 ? 0.052 : 0.029), false);
      if (i === 2 || i === 6) {
        brush(at, 0.12 * gain, true);
        note(at, 218, 0.19, 0.115 * gain, null, 135);
      }
      if ((drums && i % 2) || (i >= 6 && bar % 4 === 3)) {
        note(at, hz(59 - i * 2), 0.35, 0.131, piano, hz(57 - i * 2));
        if (drums) note(at + 0.108, hz(55 - i * 2), 0.27, 0.083, piano);
      }
      if (i === 0 || i === 4) note(at, hz(chord[0] + (i ? 7 : 0)), 0.68, 0.158, piano);
      if (i === 2 || i === 6 || (finale && i === 3)) {
        chord.slice(1).forEach((n, j) => note(at + j * 0.009, hz(n), 0.42, drums ? 0.021 : 0.063, piano));
      }
      const pitch = melody[i];
      if (!pitch || drums) return;
      if (keys || id === 'ensaio' || (id === 'ritmo' && bar % 2 === 0)) {
        note(at, hz(pitch), 0.91, keys ? 0.19 : 0.142, piano);
        note(at, hz(pitch + 12), 0.31, 0.056);
      } else {
        note(at, hz(pitch - 12), melody[i + 1] ? 0.204 : 0.38, 0.115, horn);
        if (finale) note(at, hz(pitch), 0.68, 0.143, piano);
        if (id === 'saltoshow' && i % 2 === 0) note(at, hz(pitch), 0.235, 0.085, null, hz(pitch + 12));
      }
    }
    // Schedule ahead on the audio clock, even when the 3D frame rate drops.
    const elapsed = state.elapsed || 0;
    const origin = ctx.currentTime - elapsed + 0.014;
    let slot = Math.floor(elapsed * 4);
    function tick() {
      const now = ctx.currentTime;
      slot = Math.max(slot, Math.floor((now - origin) * 4));
      while (origin + slot * 0.25 < now + 0.175) {
        step(slot, Math.max(now, origin + slot * 0.25 + (slot % 2) * 0.032));
        slot++;
      }
    }
    tick();
    const timer = setInterval(tick, 78);
    return () => {
      clearInterval(timer);
      bus.gain.setTargetAtTime(0, ctx.currentTime, 0.014);
      setTimeout(() => bus.disconnect(), 120);
    };
  }
  return play;
}
