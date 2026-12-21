import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const { PI, sin, cos } = Math;
const navy = 0x203256,
  teal = 0x0ab3b3,
  red = 0xf33640,
  wine = 0x951838,
  cream = 0xfff1c9,
  gold = 0xffb722;

// Share baked vertex-coloured parts per rigid assembly. Axles, boiler,
// wagons and scenery move independently without one draw for every bolt.
export function trainParts() {
  const box = new T.BoxGeometry(),
    round = new RoundedBoxGeometry(1, 1, 1, 1, 0.1);
  const ball = new T.SphereGeometry(1, 14, 9),
    dot = new T.SphereGeometry(1, 6, 4);
  const cyl = new T.CylinderGeometry(1, 1, 1, 24),
    pole = new T.CylinderGeometry(1, 1, 1, 8);
  const taper = new T.CylinderGeometry(0.57, 1, 1, 16);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.54 });
  const matte = new T.MeshLambertMaterial({ vertexColors: true });
  const glow = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  const pose = new T.Object3D(),
    norm = new T.Matrix3(),
    v = new T.Vector3(),
    c = new T.Color();
  const pos = [],
    nor = [],
    col = [],
    indices = [];
  function add(shape, color, x, y, z, w, h, d, roll = 0, pitch = 0, yaw = 0) {
    pose.position.set(x, y, z);
    pose.rotation.set(pitch, yaw, roll, 'YXZ');
    pose.scale.set(w, h, d);
    pose.updateMatrix();
    norm.getNormalMatrix(pose.matrix);
    c.set(color);
    const { position, normal } = shape.attributes;
    const first = pos.length / 3;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      const shade = 0.92 + 0.08 * v.y;
      v.applyMatrix4(pose.matrix);
      pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyNormalMatrix(norm);
      nor.push(v.x, v.y, v.z);
      col.push(c.r * shade, c.g * shade, c.b * shade);
    }
    if (shape.index) for (const i of shape.index.array) indices.push(first + i);
    else for (let i = 0; i < position.count; i++) indices.push(first + i);
  }
  function bake(parent, material = matte, x = 0, y = 0, z = 0) {
    const g = new T.BufferGeometry();
    for (const [name, data] of [
      ['position', pos],
      ['normal', nor],
      ['color', col],
    ]) {
      g.setAttribute(name, new T.Float32BufferAttribute(data, 3));
      data.length = 0;
    }
    g.setIndex(indices);
    indices.length = 0;
    const mesh = new T.Mesh(g, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  return {
    box: add.bind(null, box),
    round: add.bind(null, round),
    ball: add.bind(null, ball),
    dot: add.bind(null, dot),
    cyl: add.bind(null, cyl),
    pole: add.bind(null, pole),
    taper: add.bind(null, taper),
    bake,
    mat,
    glow,
  };
}

export function locomotive(parent, parts) {
  const { box, round, ball, dot, cyl, pole, taper, bake, mat, glow } = parts;
  // Brass-bound red boiler with a flared stack and a lantern on the nose.
  round(navy, 0, 0.89, 0, 5.14, 0.37, 1.79);
  round(gold, 0.03, 1.09, 0, 5.23, 0.114, 1.93);
  round(wine, 0.01, 1.205, 0, 5.17, 0.16, 1.81);
  for (const [x, len, r, c] of [
    [0.99, 2.89, 0.759, red],
    [-0.36, 0.14, 0.801, gold],
    [0.31, 0.122, 0.786, gold],
    [1.65, 0.13, 0.786, gold],
    [2.31, 0.33, 0.816, navy],
    [2.49, 0.12, 0.773, gold],
    [2.57, 0.121, 0.694, navy],
    [2.65, 0.124, 0.412, 0xd7791d],
    [2.73, 0.082, 0.354, gold],
  ]) {
    cyl(c, x, 1.9, 0, r, len, r, PI / 2);
  }
  for (let i = 0; i < 12; i++)
    dot(cream, 2.64, 1.9 + 0.561 * cos((i * PI) / 6), 0.561 * sin((i * PI) / 6), 0.035, 0.048, 0.048);
  for (const [h, y, r, c] of [
    [0.26, 2.66, 0.36, navy],
    [0.53, 2.99, 0.278, navy],
    [0.085, 3.12, 0.295, gold],
    [0.153, 3.57, 0.487, wine],
    [0.06, 3.68, 0.461, gold],
    [0.043, 3.72, 0.383, navy],
  ])
    cyl(c, 1.874, y, 0, r, h, r);
  taper(red, 1.874, 3.381, 0, 0.463, 0.39, 0.463, PI);
  cyl(gold, 0.935, 2.63, 0, 0.277, 0.28, 0.277);
  ball(gold, 0.935, 2.817, 0, 0.279, 0.214, 0.279);
  round(red, 2.644, 0.891, 0, 0.31, 0.39, 2);
  for (const s of [-1, 1]) {
    cyl(navy, 2.93, 0.883, 0.639 * s, 0.179, 0.341, 0.179, PI / 2);
    cyl(cream, 3.087, 0.883, 0.639 * s, 0.159, 0.082, 0.159, PI / 2);
    cyl(gold, 0.986, 1.631, s * 0.762, 0.056, 2.42, 0.056, PI / 2);
    for (let i = 0; i < 5; i++) dot(cream, 0.06 + i * 0.46, 1.204, s * 0.903, 0.037, 0.037, 0.037);
  }
  for (let i = -4; i <= 4; i++) box(red, 2.881, 0.55, i * 0.201, 0.083, 0.611, 0.11, 0.529);
  round(wine, 3.032, 0.288, 0, 0.147, 0.118, 1.92);

  // Open cab and two candy-coloured coaches.
  for (const [x, color, roof] of [
    [-1.396, teal, red],
    [-4.161, 0x436ada, teal],
    [-6.931, 0xa45cd8, 0xfb7655],
  ]) {
    if (x < -2) {
      round(navy, x, 0.777, 0, 2.423, 0.28, 1.79);
      box(navy, x + 1.379, 0.811, 0, 0.53, 0.14, 0.32);
      round(gold, x, 0.98, 0, 2.426, 0.152, 1.88);
    }
    // Hollow interior leaves room for the passengers, including the
    // close-up from the cab. The sill hides the floor from outside.
    round(color, x, 1.17, 0, 2.351, 0.313, 1.752);
    for (const side of [-1, 1]) {
      box(color, x, 1.489, side * 0.81, 2.351, 0.411, 0.132);
      box(color, x + side * 1.087, 1.489, 0, 0.171, 0.411, 1.601);
      round(cream, x, 1.699, side * 0.816, 2.361, 0.12, 0.213);
      box(cream, x + side * 1.091, 1.699, 0, 0.17, 0.12, 1.622);
    }
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const u = x + 1.038 * i,
          v = j * 0.781;
        pole(color, u, 2.624, v, 0.083, 1.944, 0.083);
        for (const y of [1.774, 3.412]) pole(gold, u, y, v, 0.119, 0.111, 0.119);
      }
    round(navy, x, 3.529, 0, 2.571, 0.154, 1.984);
    round(roof, x, 3.691, 0, 2.643, 0.239, 2.065);
    ball(roof, x, 3.764, 0, 1.224, 0.172, 0.989);
    for (const side of [-1, 1]) {
      cyl(gold, x, 1.353, side * 0.891, 0.284, 0.093, 0.284, 0, PI / 2);
      cyl(wine, x, 1.353, side * 0.948, 0.23, 0.035, 0.23, 0, PI / 2);
      dot(cream, x, 1.293, side * 0.975, 0.109, 0.089, 0.032);
      for (let k = -1; k <= 1; k++)
        dot(cream, x + k * 0.115, 1.451 - 0.037 * Math.abs(k), side * 0.975, 0.044, 0.055, 0.031);
      for (let k = 1; k <= 3; k++)
        box(gold, x + side * (0.306 + 0.123 * k), 1.359, 0.882, 0.072, 0.153, 0.028);
    }
  }
  bake(parent, mat);
  ball(0xfff2a1, 2.783, 1.9, 0, 0.119, 0.293, 0.293);
  bake(parent, glow);

  // Each axle turns at its own speed. Connecting rods follow the two
  // full-size driver crank pins with a quarter-turn offset on the far side.
  const wheels = [];
  for (const [x, r] of [
    [-1.68, 0.61],
    [-0.295, 0.61],
    [0.94, 0.438],
    [1.985, 0.438],
    [-4.9, 0.412],
    [-3.42, 0.412],
    [-7.68, 0.412],
    [-6.19, 0.412],
  ]) {
    for (const side of [-1, 1]) {
      const z = 0.753 * side;
      cyl(navy, 0, 0, z, r, 0.245, r, 0, PI / 2);
      cyl(gold, 0, 0, z * 1.164, r * 0.858, 0.061, r * 0.858, 0, PI / 2);
      cyl(wine, 0, 0, z * 1.212, r * 0.75, 0.064, r * 0.75, 0, PI / 2);
      for (let k = 0; k < 5; k++) box(red, 0, 0, z * 1.264, r * 0.138, r * 1.461, 0.059, (k * PI) / 5);
      cyl(gold, 0, 0, z * 1.297, r * 0.293, 0.064, r * 0.293, 0, PI / 2);
    }
    wheels.push({ wheel: bake(parent, mat, x, r + 0.211), r });
  }
  const rods = [-1, 1].map((side) => {
    round(cream, -0.987, 0, 1.052 * side, 1.473, 0.121, 0.082);
    for (const u of [-1.68, -0.295]) cyl(gold, u, 0, 1.101 * side, 0.103, 0.093, 0.103, 0, PI / 2);
    return bake(parent, mat);
  });
  return (distance) => {
    for (const { wheel, r } of wheels) wheel.rotation.z = -distance / r;
    for (let i = 0; i < 2; i++) {
      const angle = -distance / 0.61 + (i * PI) / 2;
      rods[i].position.set(0.301 * cos(angle), 0.821 + 0.301 * sin(angle), 0);
    }
  };
}
