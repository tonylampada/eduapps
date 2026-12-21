import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const honey = 0xffad43,
  toast = 0xc46022,
  milk = 0xfff1cf,
  dark = 0x341e2b,
  red = 0xee3346;
const { sin, cos, PI } = Math;

// Each joint draws its own rigid pieces in a single batch, including facial details.
export function createPuppy() {
  const root = new THREE.Group();
  const batches = new Map();
  const coat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 });
  const gloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.23 });
  const sparkle = new THREE.MeshBasicMaterial({ vertexColors: true });

  function joint(parent, x = 0, y = 0, z = 0, material = coat) {
    const node = new THREE.Group();
    node.position.set(x, y, z);
    parent.add(node);
    batches.set(node, { pieces: [], material });
    return node;
  }

  function oval(parent, color, x, y, z, w, h, d, roll = 0, pitch = 0, taper = 0) {
    const n = Math.max(w, h, d) > 0.4 ? 28 : 16;
    const g = new THREE.SphereGeometry(1, n, n * 0.625);
    const p = g.attributes.position;
    const c = new THREE.Color(color);
    const rgb = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i);
      if (taper) p.setX(i, p.getX(i) * (1 + v * taper));
      c.toArray(rgb, 3 * i);
    }
    if (taper) g.computeVertexNormals();
    g.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
    g.scale(w, h, d).rotateX(pitch).rotateZ(roll).translate(x, y, z);
    batches.get(parent).pieces.push(g);
  }

  const torso = joint(root, 0, 0.76);
  oval(torso, honey, 0, 0, -0.07, 0.46, 0.48, 0.76);
  oval(torso, milk, 0, -0.035, 0.37, 0.36, 0.41, 0.36);
  const neck = joint(torso, 0, 0.34, 0.39);
  oval(neck, red, 0, -0.065, 0, 0.49, 0.145, 0.47, 0, -0.15);
  oval(neck, 0xff4950, 0, -0.19, 0.348, 0.305, 0.275, 0.116, 0, -0.35, 0.56);
  oval(neck, 0xffc336, 0, -0.255, 0.47, 0.11, 0.11, 0.045);
  oval(neck, 0xffec85, 0, -0.255, 0.501, 0.077, 0.077, 0.018);
  const head = joint(neck, 0, 0.34, 0.08);
  oval(head, honey, 0, 0, 0, 0.655, 0.574, 0.571, 0, 0, -0.073);
  oval(head, honey, 0.035, 0.526, -0.012, 0.076, 0.161, 0.115, -0.85);
  oval(head, honey, -0.08, 0.536, -0.017, 0.065, 0.122, 0.11, 0.25);
  oval(head, milk, 0, -0.049, 0.525, 0.094, 0.305, 0.057, 0, 0, -0.32);
  const snout = joint(head, 0, 0, 0, gloss);
  oval(snout, dark, 0, -0.137, 0.777, 0.146, 0.102, 0.09, 0, 0, 0.27);
  oval(snout, 0x92645a, -0.035, -0.092, 0.847, 0.044, 0.015, 0.009, 0.08);
  const mouth = joint(head, 0, -0.205, 0.604);
  oval(mouth, dark, 0, -0.076, 0.013, 0.187, 0.159, 0.077, 0, 0, 0.15);
  oval(mouth, 0xff697c, 0, -0.192, 0.072, 0.107, 0.127, 0.052, 0.065, -0.24);
  oval(mouth, 0xd83954, 0, -0.149, 0.116, 0.008, 0.057, 0.008, 0, -0.24);

  const ears = [],
    eyes = [],
    legs = [];
  for (const side of [-1, 1]) {
    const ear = joint(head, side * 0.49, 0.361, -0.021);
    oval(ear, toast, side * 0.165, -0.254, 0, 0.195, 0.435, 0.299, side * 0.278, 0.155, -0.36);
    oval(ear, 0xda7026, side * 0.208, -0.32, 0.115, 0.149, 0.293, 0.221, side * 0.23, 0.17, -0.28);
    ears.push({ ear, side });

    const eye = joint(head, side * 0.266, 0.058, 0.51, gloss);
    eye.rotation.y = side * 0.329;
    oval(eye, 0x452531, 0, 0, 0, 0.122, 0.154, 0.077);
    oval(eye, 0x9c4823, 0, -0.021, 0.016, 0.111, 0.126, 0.068);
    oval(eye, 0x211827, -side * 0.01, 0.015, 0.031, 0.099, 0.122, 0.062);
    const light = joint(eye, 0, 0, 0, sparkle);
    oval(light, 0xffffff, -0.035, 0.067, 0.084, 0.036, 0.036, 0.014);
    oval(light, 0xffecdf, 0.047, -0.039, 0.079, 0.016, 0.016, 0.008);
    eyes.push(eye);
    oval(head, toast, side * 0.269, 0.264, 0.45, 0.088, 0.034, 0.031, -side * 0.22);
    oval(head, milk, side * 0.12, -0.204, 0.591, 0.215, 0.159, 0.185, side * 0.18);
    for (const [x, y, z] of [
      [0.18, -0.184, 0.764],
      [0.228, -0.22, 0.747],
      [0.16, -0.251, 0.757],
    ]) {
      oval(head, 0xc88650, side * x, y, z, 0.014, 0.014, 0.012);
    }

    for (const front of [true, false]) {
      const leg = joint(root);
      oval(leg, honey, 0, -0.183, 0, front ? 0.148 : 0.189, 0.302, front ? 0.157 : 0.222, 0, 0, 0.12);
      oval(leg, milk, 0, -0.468, 0.047, 0.166, 0.143, 0.204);
      for (let toe = -1; toe <= 1; toe++) {
        oval(leg, milk, toe * 0.084, -0.503, 0.167 - Math.abs(toe) * 0.026, 0.074, 0.093, 0.097);
      }
      legs.push({ leg, side, front });
    }
  }
  const tail = joint(torso, 0, 0.053, -0.676);
  oval(tail, honey, 0, 0.19, -0.237, 0.132, 0.367, 0.139, 0, -0.89);
  oval(tail, milk, 0, 0.399, -0.443, 0.117, 0.227, 0.119, 0, -0.46, -0.31);

  for (const [node, { pieces, material }] of batches) {
    const mesh = new THREE.Mesh(mergeGeometries(pieces), material);
    mesh.castShadow = true;
    node.add(mesh);
    pieces.forEach((g) => g.dispose());
  }
  batches.clear();

  function update(t, action = 'idle', phase = 0) {
    const arc = sin(PI * phase);
    const sit = action === 'senta' ? Math.min(1, arc * 2.5) : 0;
    const down = action === 'deita' ? Math.min(1, arc * 2.5) : 0;
    const leap = action === 'pula' ? arc : 0;
    const run = action === 'corre' ? 1 : 0;
    const fetch = action === 'pega' ? arc ** 4 : 0;
    const bark = action === 'late' ? arc * (0.5 + 0.5 * sin(phase * PI * 6)) : 0;
    const dance = action === 'danca' ? arc : 0;
    const beat = sin(10 * t);
    const stride = t * 16;
    const breath = sin(3.5 * t);
    const sway = dance * beat;
    torso.position.set(
      0.11 * sway,
      0.76 +
        0.016 * breath -
        0.338 * down -
        0.172 * sit +
        0.09 * run * Math.abs(cos(stride)) +
        0.1 * dance * beat ** 2,
      0,
    );
    torso.rotation.set(-0.394 * sit + 0.37 * fetch - 0.328 * leap, -0.12 * sway, -0.217 * sway);
    neck.rotation.x = 0.31 * sit - 0.09 * down + 0.36 * fetch - 0.28 * bark + 0.055 * run * cos(stride);
    head.rotation.set(
      -0.112 + 0.044 * breath - 0.087 * dance * cos(10 * t),
      0.145 * sin(1.67 * t),
      0.159 * sin(2.24 * t) + 0.28 * sway,
    );
    tail.rotation.y = 0.94 * sin(11 * t + run * sin(stride));
    tail.rotation.x = 0.19 + 0.111 * sin(6 * t);
    for (const { ear, side } of ears) {
      ear.rotation.z =
        side * (0.037 + 0.066 * breath + 1.17 * leap + 0.25 * bark + 0.166 * run * (1 + sin(stride))) +
        0.25 * sway;
      ear.rotation.x = 0.43 * run + 0.096 * cos(3 * t) + 0.139 * dance * beat;
    }
    const blink = Math.min(1, Math.abs(((t + 0.26 * sin(t * 1.6)) % 3.2) - 2.64) * 11);
    for (const eye of eyes) eye.scale.y = 0.06 + 0.94 * blink;
    mouth.scale.y = 0.88 + 0.069 * sin(10 * t) + 0.47 * bark - 0.56 * fetch;
    for (const { leg, side, front } of legs) {
      const lift = run * Math.max(0, sin(stride) * side * (front ? 1 : -1));
      const raise = front ? Math.max(0, sway * side) : 0;
      leg.position.set(
        side * (0.259 + 0.081 * down + (front ? 0 : 0.098 * sit)),
        0.611 - (front ? 0.208 : 0.355) * down + 0.117 * lift + 0.196 * raise,
        (front ? 0.343 : -0.471) + (front ? 0 : 0.082 * sit),
      );
      leg.rotation.x =
        run * cos(stride) * side * (front ? 0.69 : -0.69) +
        (front ? -1 : 1) * (down * 1.28 + leap * 0.98) -
        0.77 * raise;
    }
  }
  update(0);
  return { root, update };
}
