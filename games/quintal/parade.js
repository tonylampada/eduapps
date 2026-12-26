import * as T from 'three';
import { createBand } from './parade-band.js';
import { node, smooth, tau, workshop } from './parade-parts.js';

const { sin, cos, atan2 } = Math;
const babies = 20;
const gold = 0xffda42,
  apricot = 0xff901f,
  white = 0xfff5dd,
  eye = 0x261826;

function ducks(parent, mom) {
  const { oval, bake } = workshop();
  const count = mom ? 1 : babies;
  const down = mom ? white : gold;
  oval(down, 0, 0.256, -0.04, 0.274, 0.222, 0.347);
  oval(mom ? 0xffe7bd : 0xfff09d, 0, 0.247, 0.115, 0.216, 0.2, 0.206);
  oval(down, 0, 0.337, -0.304, 0.104, 0.091, 0.188, 0, 0.52);
  if (mom) oval(0x43b8ad, 0, 0.403, 0.124, 0.248, 0.089, 0.231);
  const body = bake(parent, count);
  oval(down, 0, 0, 0, 0.271, 0.25, 0.26);
  oval(down, -0.026, 0.221, -0.044, 0.038, 0.104, 0.085, 0.78, -0.32);
  oval(down, 0.019, 0.23, -0.026, 0.039, 0.082, 0.056, 0.14, -0.42);
  oval(0xc95824, 0, -0.091, 0.267, 0.123, 0.034, 0.127);
  oval(apricot, 0, -0.061, 0.274, 0.134, 0.047, 0.138);
  for (const side of [-1, 1]) {
    oval(eye, side * 0.124, 0.01, 0.224, 0.038, 0.052, 0.035);
    oval(0xffffff, side * 0.124 - 0.007, 0.03, 0.253, 0.013);
    oval(mom ? 0xffa583 : 0xffaf42, side * 0.177, -0.05, 0.186, 0.048, 0.022, 0.033);
    if (mom) oval(0xf54468, 0.12 + side * 0.076, 0.222, 0.097, 0.088, 0.078, 0.059, -side * 0.36);
  }
  if (mom) oval(0xffcc32, 0.12, 0.222, 0.14, 0.048);
  const head = bake(parent, count);
  oval(mom ? 0xffe4be : 0xffbc22, 0, -0.052, -0.056, 0.073, 0.123, 0.185, 0, 0.35);
  oval(down, 0, -0.032, -0.039, 0.078, 0.117, 0.16, 0, 0.35);
  const wings = bake(parent, 2 * count);
  oval(apricot, 0, 0, 0, 0.075, 0.034, 0.109);
  const feet = bake(parent, 2 * count);
  oval(0x66952d, 0, 0, 0, 0.31, 0.006, 0.346);
  const shade = bake(parent, count);
  shade.material.transparent = true;
  shade.material.opacity = 0.36;
  shade.material.depthWrite = false;

  const bird = new T.Object3D(),
    part = new T.Object3D();
  function stamp(mesh, index, x, y, z, roll = 0, pitch = 0, yaw = 0) {
    part.position.set(x, y, z);
    part.rotation.set(pitch, yaw, roll);
    part.updateMatrix();
    part.matrix.premultiply(bird.matrix);
    mesh.setMatrixAt(index, part.matrix);
  }
  return {
    place(i, x, z, yaw, scale, step, moving, jump, lean, rest, flap) {
      bird.scale.setScalar(scale);
      bird.position.set(x, 0.017, z);
      bird.rotation.set(0, yaw, 0);
      bird.updateMatrix();
      shade.setMatrixAt(i, bird.matrix);
      const bounce = moving * 0.065 * Math.abs(cos(step));
      bird.position.y = jump + (bounce - 0.078 * rest) * scale;
      bird.rotation.z = lean + moving * 0.105 * sin(step);
      bird.updateMatrix();
      body.setMatrixAt(i, bird.matrix);
      stamp(
        head,
        i,
        0,
        0.538 - 0.209 * rest + 0.012 * sin(step),
        0.107 + 0.183 * rest,
        lean,
        0.52 * rest - 0.14 * jump,
        0.14 * sin(step * 0.53),
      );
      for (let k = 0; k < 2; k++) {
        const side = 2 * k - 1;
        stamp(
          wings,
          2 * i + k,
          side * (0.234 + 0.092 * flap),
          0.331 + 0.073 * flap,
          -0.024,
          side * 1.4 * flap,
        );
        stamp(
          feet,
          2 * i + k,
          side * 0.102,
          0.039 + 0.027 * moving * side * sin(step),
          0.037 + 0.119 * moving * side * cos(step),
          0,
          -jump * 0.32,
        );
      }
    },
    flush(amount) {
      for (const mesh of [body, head, wings, feet, shade]) {
        mesh.count = mesh === feet || mesh === wings ? amount * 2 : amount;
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

// Choreograph all twenty ducklings around Pipoca. Coordinates are on the
// lawn, seen from the overhead camera that rises when a drawing is chosen.
export const drawings = new Set(['estrela', 'coracao', 'sorriso']);
function formation(id, i, e, variant) {
  const angle = (tau * i) / babies;
  if (id === 'coracao') {
    const scale = (1 + 0.096 * sin(e * (4 + variant * 0.36))) * (1 - 0.56 * smooth((e - 10) / 3.8));
    return [
      3.1 * sin(angle) ** 3 * scale,
      (-2.47 * cos(angle) + 0.94 * cos(2 * angle) + 0.38 * cos(3 * angle) + 0.19 * cos(4 * angle) - 0.34) *
        scale,
    ];
  }
  if (id === 'estrela') {
    const spin = (variant === 1 ? -1 : 1) * tau * smooth((e - 6) / 9);
    const k = Math.floor(i / 2);
    const a = (tau * k) / 10 + spin;
    const b = a + tau / 10;
    const r = k % 2 ? 1.55 : 3.21;
    const q = 4.76 - r;
    return i % 2
      ? [(r * sin(a) + q * sin(b)) / 2, -(r * cos(a) + q * cos(b)) / 2]
      : [r * sin(a), -r * cos(a)];
  }
  if (i < 12) return [3 * sin((i * tau) / 12), -3 * cos((i * tau) / 12)];
  if (i < 14) return [(i === 12 ? -1 : 1) * 1.11, -1.36];
  const x = (i - 16.5) * 0.61;
  return [x, 1.24 + (1 - x * x * 0.64) * smooth((e - 5) / 3.3)];
}

function drawingMat(parent) {
  const mat = node(parent);
  const disk = new T.Mesh(new T.CircleGeometry(3.94, 64), new T.MeshBasicMaterial({ color: 0x246b87 }));
  disk.rotation.x = -Math.PI / 2;
  mat.add(disk);
  for (const radius of [3.69, 3.87]) {
    const rim = new T.Mesh(
      new T.RingGeometry(radius, radius + 0.045, 64),
      new T.MeshBasicMaterial({ color: 0x6edcd3 }),
    );
    rim.position.y = 0.002;
    rim.rotation.x = -Math.PI / 2;
    mat.add(rim);
  }
  const marks = new T.InstancedMesh(new T.BoxGeometry(0.14, 0.01, 1), new T.MeshBasicMaterial(), babies);
  mat.add(marks);
  const line = new T.Object3D();
  marks.frustumCulled = false;
  const ink = new T.Color();
  return (id, e, variant) => {
    mat.position.y = 0.016;
    const grow = smooth(e / 1.65);
    mat.scale.setScalar(Math.max(0.001, grow));
    ink.setHex(id === 'coracao' ? 0xff7589 : id === 'estrela' ? 0xffeeb7 : 0x74ffdf);
    for (let i = 0; i < babies; i++) {
      const [x, z] = formation(id, i, e, variant);
      const next = id === 'sorriso' && i === 11 ? 0 : (i + 1) % babies;
      const [u, v] = formation(id, next, e, variant);
      const drawn = smooth((e - 1.6 - i * 0.062) * 2);
      const gap = id === 'sorriso' && [12, 13, 19].includes(i);
      line.position.set(x + ((u - x) * drawn) / 2, 0.008, z + ((v - z) * drawn) / 2);
      line.rotation.y = atan2(u - x, v - z);
      line.scale.z = gap ? 0 : drawn * Math.hypot(u - x, v - z);
      line.updateMatrix();
      marks.setMatrixAt(i, line.matrix);
      marks.setColorAt(i, ink);
    }
    marks.instanceMatrix.needsUpdate = true;
    marks.instanceColor.needsUpdate = true;
  };
}

function createFlock(parent) {
  let draw;
  const flock = ducks(parent, false),
    mother = ducks(parent, true);
  // Equally spaced by distance around Pipoca's oval, so the turns never
  // compress the line of birds into a clump.
  const length = [0];
  for (let i = 1; i <= 256; i++) {
    const theta = (tau * (i - 0.5)) / 256;
    length.push(length[i - 1] + (tau / 256) * Math.hypot(2.85 * cos(theta), 1.15 * sin(theta)));
  }
  const total = length[256];
  function behind(p, offset) {
    const f = p * 256;
    const i = Math.min(255, Math.floor(f));
    const station = (length[i] + (length[i + 1] - length[i]) * (f - i) + total - offset) % total;
    let a = 0,
      b = 256;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (length[m] < station) a = m;
      else b = m;
    }
    return (tau / 256) * (a + (station - length[a]) / (length[b] - length[a]));
  }

  return (t, state, dog) => {
    const { id, p, elapsed } = state;
    if (drawings.has(id)) {
      draw ??= drawingMat(parent);
      draw(id, elapsed, state.variant);
    }
    const first = id === 'patinho',
      waiting = id === 'fila';
    const parade = id === 'cortejo';
    const hide = id === 'esconde' || state.action === 'deita';
    const dance = id === 'patosdancam' || state.action === 'danca',
      jump = id === 'patospulam' || state.action === 'pula';
    const orbit = parade ? smooth(p * 6) * smooth((1 - p) * 6) : 0;
    for (let i = 0; i <= (first ? 0 : babies); i++) {
      const mom = i === babies;
      const side = mom || i % 2 === 1 ? 1 : -1;
      const col = (i >> 1) % 4;
      const row = Math.floor(i / 8);
      const lineX = mom ? 3.19 : side * (0.88 + col * 0.554 + 0.246 * (row % 2));
      const lineZ = mom ? 0.54 : 0.864 - 0.971 * row + 0.08 * cos(col * 1.8);
      const appear = first
        ? i === 0
          ? smooth(p * 4)
          : 0
        : waiting && i !== 0
          ? smooth((elapsed - i * 0.156 + 0.18) * 2.4)
          : 1;
      let x = lineX + (1 - appear) * side * 1.7,
        z = lineZ - (1 - appear) * 1.18;
      let yaw = -side * 0.33;
      if (first && i === 0) {
        x = -2.86 + 1.98 * smooth(p * 1.48);
        z = -1.6 + 2.544 * smooth(p * 1.55);
        yaw = 0.79 + 0.19 * smooth(p * 1.8);
      }
      if (parade) {
        const angle = behind(p, 1.32 + i * 0.477);
        x += (2.85 * sin(angle) - x) * orbit;
        z += (-1.45 + 1.15 * cos(angle) - z) * orbit;
        const turn = atan2(2.85 * cos(angle), -1.15 * sin(angle)) - yaw;
        yaw += atan2(sin(turn), cos(turn)) * orbit;
      } else if (!first) {
        const look = atan2(dog.position.x - x, dog.position.z - z);
        yaw += (look - yaw) * (0.246 + 0.128 * sin(t * 2 + i * 0.54)) * (dance || jump ? 0.13 : 1);
      }
      if (drawings.has(id)) {
        const f = smooth((elapsed - 0.025 * i) / 2.28);
        const [dx, dz] = formation(id, i, elapsed, state.variant);
        x += ((mom ? 3.82 : dx) - x) * f;
        z += ((mom ? -2.7 : dz) - z) * f;
        yaw += (-yaw + 0.31 * sin(t * 3 + i)) * f;
      }
      const move = drawings.has(id)
        ? 1
        : first
          ? 1 - smooth(p * 1.56)
          : parade
            ? 1
            : 4 * appear * (1 - appear);
      const step = t * 12 - i * 0.58;
      const beat = tau * elapsed;
      if (dance) x += 0.162 * sin(beat - i * 0.19) * smooth(p * 10);
      const hop = jump ? 0.83 * Math.abs(sin(beat * 0.5 - i * 0.065 * sin(Math.PI * p))) ** 1.4 : 0;
      const lean = dance ? 0.38 * sin(beat - i * 0.19) : 0.04 * sin(step * 0.44);
      const rest = hide ? smooth((p - 0.016 * i) * 6) * smooth((1 - p) * 7) : 0;
      const flap = (jump || dance ? 0.9 : 0.28) * (0.5 + 0.5 * sin(beat * 2 - i * 0.26)) * (1 - rest);
      const size = mom ? 1.47 : 0.84 + 0.035 * sin(i * 8);
      const scale =
        (drawings.has(id)
          ? mom
            ? 0.8
            : 1 - 0.32 * smooth((elapsed - 10) / 3.8) * Number(id === 'coracao')
          : 1) * Math.max(0.0001, appear * (size - 0.19 * orbit + (first ? 0.34 * smooth((1 - p) * 6) : 0)));
      (mom ? mother : flock).place(mom ? 0 : i, x, z, yaw, scale, step, move, hop, lean, rest, flap);
    }
    flock.flush(first ? 1 : babies);
    mother.flush(first ? 0 : 1);
  };
}

const duckScenes = new Set(['patinho', 'fila', 'cortejo', 'esconde', 'imitam', 'patospulam', 'patosdancam']);
export function createParade(group) {
  const ducks = node(group),
    band = node(group);
  let flock, show;
  return {
    update(t, dt, state, dog) {
      ducks.visible = duckScenes.has(state.id) || drawings.has(state.id);
      band.visible = !ducks.visible;
      if (ducks.visible) {
        flock ??= createFlock(ducks);
        flock(t, state, dog);
      } else {
        show ??= createBand(band);
        show(t, state, dog);
      }
    },
  };
}
