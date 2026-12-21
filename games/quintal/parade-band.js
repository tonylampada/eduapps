import * as T from 'three';
import { createFriend } from './friends.js';
import { node, workshop, tau, smooth } from './parade-parts.js';
const { sin, cos, PI } = Math;
const ink = 0x252248,
  coral = 0xec3c55,
  teal = 0x069f9d,
  plum = 0x70369c,
  gold = 0xffae19,
  light = 0xffdf63,
  white = 0xfff7dc;
const palette = [coral, light, 0x30eee2, 0xab79ff, 0xff9f3a];

function createStage(parent) {
  const { oval, ring, box, rod, bake } = workshop();
  // Elliptical woven rug and striped edging, leaving the lawn visible.
  rod(ink, 0, 0.011, 0, 1, 0.014);
  rod(0xc43363, 0, 0.02, 0, 0.984, 0.008);
  rod(0xffcf67, 0, 0.026, 0, 0.95, 0.004);
  rod(0x92325a, 0, 0.03, 0, 0.94, 0.005);
  const rug = bake(parent);
  rug.scale.set(3.72, 1, 1.72);
  rug.position.z = -0.23;
  for (const side of [-1, 1]) {
    oval(0x732552, side * 2, 0.035, -0.351, 0.55, 0.006, 0.44);
    if (side < 0) oval(0x732552, side * 1.995, 0.035, 0.258, 0.79, 0.006, 0.296);

    const x = 3.18 * side;
    box(ink, x, 0.77, -1.47, 0.844, 1.49, 0.65);
    box(0x433c6a, x, 0.79, -1.12, 0.76, 1.39, 0.075);
    for (const [y, r] of [
      [0.516, 0.33],
      [1.201, 0.237],
    ]) {
      rod(ink, x, y, -1.06, r, 0.084, 0, PI / 2);
      ring(y < 1 ? teal : gold, x, y, -1.011, r - 0.016, 0.026);
      ring(0x514e83, x, y, -1.012, r * 0.63, 0.023);
      oval(0x615987, x, y, -1.004, r * 0.39, r * 0.39, 0.048);
    }
    rod(0x673358, x, 2.11, -1.5, 0.055, 1.4);
    oval(gold, x, 2.791, -1.5, 0.114);
  }
  // A swag of alternating pennants and a row of chasing marquee bulbs.
  const bulbs = [];
  for (let i = 0; i < 19; i++) {
    const x = (i - 9) * 0.35,
      y = 2.52 + 0.035 * x * x;
    box(ink, x, y, -1.51, 0.36, 0.032, 0.035, 0.07 * x);
    if (i % 2 === 1) rod(palette[i % 5], x, y - 0.159, -1.51, 0.172, 0.323, 0.07 * x, 0, 0);
  }
  bake(parent);
  oval(white, 0, 0, 0, 0.075);
  const bulbsMesh = bake(parent, 19, false);
  const point = new T.Object3D();
  for (let i = 0; i < 19; i++) {
    const x = (i - 9) * 0.35;
    point.position.set(x, 2.52 + 0.035 * x * x, -1.427);
    point.updateMatrix();
    bulbsMesh.setMatrixAt(i, point.matrix);
    bulbs.push(new T.Color(palette[i % 5]));
  }
  return (beat) => {
    const k = Math.floor(beat / PI);
    for (let i = 0; i < 19; i++) bulbsMesh.setColorAt(i, (k + i) % 3 === 0 ? bulbs[(i + 1) % 5] : bulbs[i]);
    bulbsMesh.instanceColor.needsUpdate = true;
  };
}

function drumKit(parent) {
  const { rod, ring, oval, box, bake } = workshop();
  const kit = node(parent, 0, 0, 0.67);
  rod(coral, 0, 0.443, 0, 0.41, 0.46, 0, PI / 2);
  rod(white, 0, 0.443, 0.236, 0.387, 0.024, 0, PI / 2);
  ring(gold, 0, 0.443, 0.24, 0.401, 0.034);
  ring(ink, 0, 0.443, 0.253, 0.339, 0.014);
  oval(coral, 0, 0.385, 0.255, 0.142, 0.104, 0.014);
  for (let i = -1; i <= 1; i++)
    oval(coral, i * 0.126, 0.54 - 0.056 * Math.abs(i), 0.255, 0.053, 0.072, 0.014, -0.41 * i);
  const mallets = [],
    plates = [];
  for (const side of [-1, 1]) {
    const x = side * 0.566;
    rod(ink, x, 0.254, -0.183, 0.032, 0.431);
    rod(ink, x, 0.08, -0.183, 0.157, 0.043);
    rod(side < 0 ? teal : coral, x, 0.54, -0.183, 0.249, 0.31);
    rod(white, x, 0.713, -0.183, 0.244, 0.027);
    for (const y of [0.396, 0.694]) ring(gold, x, y, -0.183, 0.246, 0.021, PI / 2);
    for (let j = -1; j <= 1; j++)
      box(white, x + 0.197 * j, 0.548, 0.062 - 0.094 * Math.abs(j), 0.027, 0.237, 0.045);
    rod(ink, 0.919 * side, 0.527, -0.448, 0.026, 1);
    rod(ink, 0.919 * side, 0.066, -0.448, 0.143, 0.041);
  }
  bake(kit);
  for (const side of [-1, 1]) {
    oval(light, 0, 0, 0, 0.29, 0.041, 0.29);
    oval(gold, 0, 0.037, 0, 0.103, 0.057, 0.103);
    oval(ink, 0, 0.094, 0, 0.034);
    const plate = bake(kit);
    plate.position.set(0.919 * side, 1.01, -0.448);
    plates.push(plate);
    rod(0xe39139, 0, 0.297, 0, 0.031, 0.601);
    oval(white, 0, 0.607, 0, 0.077);
    const stick = bake(kit);
    stick.position.set(side * 0.326, 0.494, -0.643);
    mallets.push(stick);
  }
  return (beat, solo) => {
    for (let i = 0; i < 2; i++) {
      const phase = beat * (solo ? 2 : 1) + i * PI;
      mallets[i].rotation.set(0.76 + 0.43 * cos(phase), 0, (1 - i * 2) * 0.44);
      plates[i].rotation.z = (1 - i * 2) * (0.15 + 0.16 * sin(phase * 2));
    }
  };
}

function keyboard(parent) {
  const stage = node(parent, -2.002, 0, 0.257);
  stage.rotation.y = 0.108;
  const { box, oval, bake } = workshop();
  for (const side of [-1, 1]) {
    box(ink, 0.52 * side, 0.198, 0, 0.063, 0.378, 0.151, -side * 0.3);
    box(gold, 0.573 * side, 0.069, 0, 0.134, 0.073, 0.257);
  }
  box(teal, 0, 0.343, 0, 1.64, 0.131, 0.56);
  box(0x0bc4bb, 0, 0.414, -0.199, 1.65, 0.109, 0.163);
  for (const side of [-1, 1]) box(0x127a86, side * 0.779, 0.394, 0, 0.112, 0.185, 0.56);
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 0.144;
    box(white, x, 0.432, 0.068, 0.134, 0.077, 0.386);
    if (![2, 6, 9].includes(i)) box(ink, x + 0.071, 0.494, -0.025, 0.064, 0.064, 0.211);
    oval(palette[i % 5], x, 0.472, -0.198, 0.032);
  }
  bake(stage);
  box(light, 0, 0, 0, 0.134, 0.075, 0.191);
  const key = bake(stage, 2, false);
  const press = new T.Object3D();
  return (beat) => {
    for (let i = 0; i < 2; i++) {
      const index = (Math.floor(beat / PI) + i * 5) % 10;
      press.position.set((index - 4.5) * 0.144, 0.453, 0.164);
      press.updateMatrix();
      key.setMatrixAt(i, press.matrix);
    }
    key.instanceMatrix.needsUpdate = true;
  };
}

function trumpet(parent) {
  const { tube, rod, ring, oval, bake } = workshop();
  tube(gold, 0.045, [
    [0, 0, 0],
    [0, 0, 0.45],
    [0, -0.13, 0.538],
    [0, -0.22, 0.451],
    [0, -0.22, 0.054],
    [0, -0.12, 0.015],
    [0, -0.073, 0.101],
    [0, -0.073, 0.577],
  ]);
  rod(white, 0, 0, 0, 0.073, 0.057, 0, PI / 2);
  for (let i = 0; i < 3; i++) {
    rod(gold, 0, -0.063, 0.19 + i * 0.097, 0.038, 0.346);
    oval(white, 0, 0.114, 0.19 + i * 0.097, 0.052, 0.019, 0.047);
  }
  rod(gold, 0, -0.073, 0.63, 0.127, 0.232, 0, PI / 2, 0.048);
  rod(light, 0, -0.073, 0.796, 0.254, 0.143, 0, PI / 2, 0.121);
  rod(0xd36314, 0, -0.073, 0.872, 0.235, 0.014, 0, PI / 2);
  rod(0x993815, 0, -0.073, 0.886, 0.142, 0.012, 0, PI / 2);
  ring(light, 0, -0.073, 0.887, 0.244, 0.025);
  return bake(parent);
}

function notes(parent) {
  const { rod, oval, bake } = workshop();
  rod(white, 0.044, 0.088, 0, 0.014, 0.19);
  oval(white, 0, 0, 0, 0.062, 0.043, 0.027, 0.36);
  oval(white, 0.083, 0.163, 0, 0.058, 0.024, 0.02, -0.61);
  const notes = bake(parent, 18, false);
  const point = new T.Object3D();
  for (let i = 0; i < 18; i++) notes.setColorAt(i, new T.Color(palette[i % 5]));
  return (seconds, solo) => {
    for (let i = 0; i < 18; i++) {
      const u = (seconds * 0.68 + (i % 6) / 6) % 1;
      const section = Math.floor(i / 6) - 1;
      const x = section === 0 ? (i % 2 ? 1 : -1) * 0.66 : section * 2;
      point.position.set(x + 0.36 * sin(6 * u + i), 0.793 + u * 2.12, section === 0 ? 0.64 : 0.32);
      point.rotation.z = 0.38 * sin(5 * u + i);
      point.scale.setScalar(Math.sin(u * PI) * (section === solo ? 1.6 : 0.82));
      point.updateMatrix();
      notes.setMatrixAt(i, point.matrix);
    }
    notes.instanceMatrix.needsUpdate = true;
  };
}

export function createBand(parent) {
  const stage = createStage(parent);
  const drums = drumKit(parent),
    keys = keyboard(parent),
    horn = trumpet(parent);
  const cat = createFriend('cat'),
    bunny = createFriend('bunny');
  parent.add(cat.root, bunny.root);
  const song = notes(parent);
  return (t, { id, elapsed, p }) => {
    const beat = tau * 2 * elapsed;
    const finale = id === 'show' || id === 'saltoshow';
    const jumping = id === 'saltoshow';
    const intro = id === 'banda' ? smooth(p * 2) : 1;
    parent.scale.setScalar(0.001 + 0.999 * intro);
    stage(beat);
    drums(beat, id === 'bateria');
    keys(beat);
    song(elapsed, id === 'teclado' ? -1 : id === 'bateria' ? 0 : null);
    const hops = jumping ? 0.75 * sin(PI * (elapsed % 1)) : 0;
    cat.root.position.set(
      -2,
      0.036 + hops + (id === 'teclado' ? 0.112 : 0.034) * Math.abs(sin(beat * 0.5)),
      -0.46,
    );
    cat.root.rotation.y = 0.171;
    bunny.root.position.set(2, 0.033 + hops, -0.32);
    bunny.root.rotation.y = -0.33 + 0.15 * cos(beat * 0.5);
    const pose = jumping ? 'pula' : finale || id === 'teclado' ? 'danca' : 'idle';
    cat.update(t, pose, jumping ? elapsed % 1 : p);
    bunny.update(t, finale ? pose : 'idle', jumping ? elapsed % 1 : p);
    const yaw = bunny.root.rotation.y;
    horn.position.set(2 + 0.591 * sin(yaw), bunny.root.position.y + 0.725, -0.32 + 0.591 * cos(yaw));
    horn.rotation.set(-0.176 + 0.125 * sin(beat), yaw - 0.484, 0.078 * sin(beat * 0.5));
  };
}
