import { gardenFloor } from './garden-floor.js';
import { porch } from './garden-house.js';
import * as T from 'three';

// Bake the garden once. Reuse the same primitive buffers even for the tiny
// flowers, and keep the result indexed so each static cluster costs one draw.
function bakery() {
  const cube = new T.BoxGeometry();
  const ball = new T.SphereGeometry(1, 12, 8);
  const bud = new T.SphereGeometry(1, 6, 4);
  const tube = new T.CylinderGeometry(1, 1, 1, 10);
  const cone = new T.ConeGeometry(1, 1, 8);
  const model = new T.Object3D();
  const nmat = new T.Matrix3(),
    v = new T.Vector3(),
    tint = new T.Color();
  const position = [],
    normal = [],
    color = [],
    index = [];
  function stamp(shape, paint, x, y, z, w, h, d, roll = 0, yaw = 0, pitch = 0) {
    model.position.set(x, y, z);
    model.scale.set(w, h, d);
    model.rotation.set(pitch, yaw, roll, 'YXZ');
    model.updateMatrix();
    nmat.getNormalMatrix(model.matrix);
    tint.set(paint);
    const start = position.length / 3;
    const a = shape.attributes;
    for (let i = 0; i < a.position.count; ++i) {
      v.fromBufferAttribute(a.position, i);
      const light = 0.87 + 0.14 * v.y;
      v.applyMatrix4(model.matrix);
      position.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, i).applyNormalMatrix(nmat);
      normal.push(v.x, v.y, v.z);
      color.push(tint.r * light, tint.g * light, tint.b * light);
    }
    for (const i of shape.index.array) index.push(start + i);
  }
  function bake(parent) {
    const g = new T.BufferGeometry();
    for (const [key, data] of Object.entries({ position, normal, color })) {
      g.setAttribute(key, new T.Float32BufferAttribute(data, 3));
      data.length = 0;
    }
    g.setIndex(index);
    index.length = 0;
    const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }));
    parent.add(mesh);
    return mesh;
  }
  return {
    box: stamp.bind(null, cube),
    egg: stamp.bind(null, ball),
    dot: stamp.bind(null, bud),
    rod: stamp.bind(null, tube),
    tip: stamp.bind(null, cone),
    bake,
  };
}

export function createYard(scene) {
  const shapes = bakery();
  const { box, egg, dot, rod, tip, bake } = shapes;

  let seed = 118;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (palette) => palette[Math.floor(rand() * palette.length)];

  const ground = gardenFloor(scene, rand, pick);
  const { shade } = ground;
  const cream = 0xfff4cd;
  // Keep the right-hand trail unobstructed all the way into the forest.
  for (let i = -6; i <= 0; i++) {
    egg(pick([0x7cabe1, 0x79c6d9, 0x79b0cf]), i * 5 - 14, -1, -23, 9, 5 + rand() * 2.5, 6);
    egg(pick([0x72cb96, 0x55b88e]), i * 4 - 10, -1, -15, 5, 3.4 + rand() * 1.5, 3);
  }
  for (let i = -6; i <= 4; i++) {
    const h = 1 + rand();
    egg(pick([0x268377, 0x53ae62, 0x7fc958]), i * 0.81, 0.52, -9.77, 1, h, 1.2);
  }
  function tree(x, z, h) {
    shade(x - 0.44, z + 0.33, 2.4, 1.4, 0.66);
    rod(0xa65c37, x, h * 0.36, z, 0.29, h * 0.75, 0.29, 0.06);
    for (const side of [-1, 1]) {
      rod(0xb87640, x + side * 0.43, h * 0.52, z, 0.16, 1.5, 0.16, -side * 0.76);
      egg(0x39a35c, x + side * 0.82, h * 0.8, z, 1.05, 1.12, 1.06);
    }
    egg(0x75c53b, x, h, z, 1.33, 1.5, 1.35);
    egg(0x5abd44, x - 0.13, h * 0.86, z + 0.79, 1.08, 0.92, 0.82);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        dx = Math.sin(a) * 1.23;
      const y = h * 0.85 + Math.cos(a) * 0.81;
      const depth = z + 1.44 - 0.43 * Math.abs(dx);
      dot(0xff5947, x + dx, y, depth, 0.108, 0.12, 0.11);
      dot(0xbade3d, x + dx + 0.05, y + 0.126, depth, 0.081, 0.032, 0.044, 0.58);
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      egg(
        i % 2 ? 0x33955e : 0x69bd46,
        11.81 * side,
        0.4,
        -7 + i * 1.2,
        1.22,
        1.38 + 0.29 * Math.cos(i * 2),
        1.24,
      );
    egg(0x60bf9f, side * 16, 0.32, -1, 3.92, 3.04, 9.03);
  }
  tree(-12.18, -2.84, 4.74);
  tree(12.26, -2.84, 4.09);
  tree(2.59, -8.31, 4.97);
  tree(-1.45, -9, 3.7);
  // Segmented fence beyond the pond, with a scalloped string of pennants.
  for (const y of [0.39, 1.06]) box(0xd2935b, 0.5, y, -8.28, 7.25, 0.14, 0.16);
  for (let i = -6; i <= 8; i++) {
    const h = 1.22 + 0.055 * Math.cos(i * 0.71);
    box(cream, i * 0.485, h / 2, -8.16, 0.374, h, 0.121);
    dot(cream, i * 0.485, h, -8.16, 0.187, 0.16, 0.061);
  }
  for (const s of [-1, 1]) {
    const x = 0.36 + s * 3;
    rod(0x9e5733, x, 1.67, -7.8, 0.074, 3.34, 0.074);
    dot(0xffad39, x, 3.35, -7.8, 0.141, 0.141, 0.141);
  }
  for (let i = -6; i <= 6; i++) {
    const x = 0.36 + i * 0.46,
      y = 2.61 + 0.015 * i * i;
    const a = Math.atan(0.065 * i);
    box(0x804530, x, y, -7.8, 0.496, 0.039, 0.042, a);
    tip(
      [0xff6346, 0xffba28, 0x43d8d9, 0xff6176][(i + 6) % 4],
      x,
      y - 0.212,
      -7.8,
      0.193,
      0.44,
      0.027,
      Math.PI + a,
    );
  }
  bake(scene);
  // Planked cottage, deeply recessed arched door and bone crest.
  function cottage(x, z) {
    shade(x - 0.37, z + 0.52, 2.65, 1.93, 0.76);
    const wall = 0xffb547,
      red = 0xe64232;
    box(wall, x, 0.81, z, 2.25, 1.62, 1.82);
    for (let i = -5; i <= 5; i++) {
      const height = 2.29 - Math.abs(i) * 0.135;
      box(i % 2 ? 0xffbd4b : 0xffab38, x + i * 0.2, height / 2, z + 0.914, 0.198, height, 0.045);
    }
    box(0xb85b34, x, 0.09, z, 2.36, 0.18, 1.96);
    for (const s of [-1, 1]) {
      box(cream, x + s * 1.09, 0.83, z + 0.91, 0.135, 1.56, 0.135);
      box(0x942f32, x + s * 0.67, 1.93, z, 1.7, 0.2, 2.28, -s * 0.59);
      for (let i = -3; i <= 3; i++) {
        box(i % 2 ? red : 0xfc5a36, x + s * 0.71, 2.03, z + i * 0.327, 1.73, 0.16, 0.323, -s * 0.59);
      }
      box(cream, x + s * 0.67, 1.97, z + 1.165, 1.77, 0.145, 0.11, -s * 0.59);
    }
    rod(red, x, 2.5, z, 0.14, 2.42, 0.14, 0, 0, Math.PI / 2);
    for (const [r, paint, depth] of [
      [0.67, cream, 0.973],
      [0.55, 0x5c302d, 1.006],
      [0.49, 0x351d27, 1.034],
    ]) {
      box(paint, x, 0.36, z + depth, r * 2, 0.72, 0.03);
      rod(paint, x, 0.72, z + depth, r, 0.031, r, 0, 0, Math.PI / 2);
    }
    box(cream, x, 1.81, z + 1, 0.65, 0.16, 0.1);
    for (const s of [-1, 1])
      for (const j of [-1, 1]) dot(cream, x + s * 0.307, 1.81 + j * 0.072, z + 1, 0.102, 0.102, 0.067);
  }
  cottage(-3.7, -3);
  const kennel = bake(scene);

  // Low flower beds frame the central play space.
  function flowers(x, z, base = 0) {
    if (!base) shade(x, z, 1.4, 0.82, 0.46);
    for (let j = 0; j < 4; j++) {
      dot(
        pick([0x429b53, 0x67bd37, 0x4cb047]),
        x + rand() - 0.5,
        base + 0.19,
        z - rand() * 0.4,
        0.48,
        0.23 + rand() * 0.48,
        0.48,
      );
    }
    for (let j = 0; j < 6; j++) {
      const px = x + rand() * 1.6 - 0.8,
        pz = z + 0.28 + rand() * 0.25,
        y = 0.27 + rand() * 0.36;
      rod(0x489636, px, base + y / 2, pz, 0.016, y, 0.016);
      const petal = pick([0xfffefa, 0xff6688, 0xfff2c1, 0xff9162, 0xffcf23]);
      for (let p = 0; p < 5; p++) {
        const a = (p * 2 * Math.PI) / 5;
        dot(petal, px + Math.sin(a) * 0.085, base + y + Math.cos(a) * 0.085, pz, 0.05, 0.085, 0.047, -a);
      }
      dot(0xffa51a, px, base + y, pz + 0.04, 0.072, 0.072, 0.056);
    }
  }

  const lightHouse = porch(scene, shapes, flowers);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (3.2 + 0.36 * i),
        z = 2.41 + 0.07 * i;
      shade(x, z, 0.5, 0.31, 0.38);
      for (const k of [-1, 0, 1])
        dot(k === 0 ? 0xa1ce35 : 0x5cb344, x + k * 0.088, 0.12, z, 0.096, 0.243, 0.082, -k * 0.66);
      dot(0xfff1c3, x, 0.28, z, 0.103, 0.111, 0.103);
      dot(0xffb432, x, 0.315, z + 0.064, 0.061, 0.056, 0.061);
    }
  }

  for (const [x, z] of [
    [-1.97, -3.35],
    [-3.88, -5.61],
    [-9.47, -3.27],
    [-9.26, -5.67],
    [-8.5, 0.22],
    [-5.9, 2.55],
    [5.89, 2.49],
    [8.8, -0.66],
    [10.09, -3.42],
    [3.42, -6.92],
    [2.29, -5.81],
    [-2.12, -6.68],
    [-1.2, -7.24],
    [0.2, -7.56],
  ])
    flowers(x, z);
  for (let i = 0; i < 179; i++) {
    const x = rand() * 21 - 10.5,
      z = rand() * 10 - 6;
    if (z > -2.5 && z < 1.8 && Math.abs(x) < 8) continue;
    if (z < 0 && ((x < -5 && x > -8.6) || (x > 0 && x < 9.7))) continue;
    for (const s of [-1, 0, 1])
      tip(
        pick([0x8bd330, 0x69c246, 0xaee35b]),
        x + s * 0.054,
        0.06,
        z,
        0.041,
        0.12 + rand() * 0.1,
        0.039,
        -s * 0.42,
      );
  }
  const pondX = -0.04,
    pondZ = -5.68;
  shade(pondX, pondZ, 3.36, 2.15, 0.69);
  for (let i = 0; i < 27; i++) {
    const a = (i * Math.PI * 2) / 27,
      x = pondX + Math.cos(a) * 2.08,
      z = pondZ + Math.sin(a) * 1.21;
    dot(
      pick([0xc99862, 0xffda8b, 0xe3b57f, 0xbfaba3]),
      x,
      0.045,
      z,
      0.21 + rand() * 0.14,
      0.12 + rand() * 0.14,
      0.264,
      a * 0.08,
      a,
    );
    if (i % 4 === 2) {
      rod(0x589644, x, 0.311, z, 0.02, 0.63, 0.02, 0.11);
      rod(0x994b23, x - 0.045, 0.634, z, 0.059, 0.29, 0.059, 0.11);
    }
  }
  for (const s of [-1, 1]) {
    const x = pondX + s * 1.26,
      z = pondZ + s * 0.33;
    egg(0x7dc938, x, 0.091, z, 0.298, 0.046, 0.266);
    for (let i = 0; i < 6; i++)
      dot(
        0xff82b0,
        x + 0.107 * Math.cos(i),
        0.152,
        z + 0.107 * Math.sin(i),
        0.062,
        0.124,
        0.06,
        -0.53 * Math.cos(i),
      );
    dot(0xffc936, x, 0.218, z, 0.074, 0.066, 0.071);
  }
  bake(scene);
  egg(0x4edfd8, pondX, 0.012, pondZ, 2.09, 0.042, 1.215);
  egg(0x25a9d3, pondX, 0.021, pondZ, 1.78, 0.047, 0.933);
  egg(0x1e97c4, pondX, 0.025, pondZ, 1.28, 0.05, 0.696);
  const water = bake(scene);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      r = 0.43 + rand() * 0.46;
    dot(0xb7fcff, Math.sin(a) * r * 1.86, 0.084, Math.cos(a) * r, 0.054 + rand() * 0.145, 0.008, 0.023);
  }
  const glitter = bake(scene);
  egg(0xffce32, 0, 0.14, 0, 0.32, 0.205, 0.211);
  egg(0xffdc4e, -0.181, 0.414, 0, 0.202, 0.199, 0.201);
  egg(0xff8e24, -0.374, 0.373, 0, 0.104, 0.059, 0.141);
  dot(0xffd12e, 0.245, 0.223, 0, 0.132, 0.062, 0.074, 0.6);
  for (const s of [-1, 1]) {
    dot(0x442636, -0.264, 0.46, 0.165 * s, 0.041, 0.055, 0.039);
    egg(0xffae2d, 0.081, 0.177, 0.196 * s, 0.182, 0.118, 0.045, 0.29);
  }
  const duck = bake(scene);
  ground.bake();
  for (const x of [-16, -10, -4.9]) {
    const z = -20,
      y = 4.21 + rand() * 0.39;
    egg(0xfff9f5, x, y, z, 2.3, 0.36, 0.64);
    egg(0xfff9f5, x - 0.45, y + 0.35, z, 0.91, 0.87, 0.8);
    egg(0xfff9f5, x + 0.6, y + 0.19, z, 0.86, 0.65, 0.7);
  }
  const clouds = bake(scene);

  const butterflies = [0xff943e, 0x49c4ff, 0xff70b9].map((paint) => {
    const insect = new T.Group();
    scene.add(insect);
    const wings = [-1, 1].map((side) => {
      dot(paint, side * 0.11, 0.052, 0, 0.133, 0.096, 0.028, side * 0.64);
      dot(paint, side * 0.075, -0.05, 0, 0.084, 0.08, 0.026);
      dot(0xfff4ca, side * 0.155, 0.103, 0.021, 0.037, 0.037, 0.015);
      return bake(insect);
    });
    return { insect, wings };
  });
  const lights = [];
  for (let i = 0; i < 66; i++) lights.push(rand() * 19 - 9.5, 0.25 + rand() * 3, -rand() * 7);
  const stars = new T.BufferGeometry();
  stars.setAttribute('position', new T.Float32BufferAttribute(lights, 3));
  const glow = new T.Points(
    stars,
    new T.PointsMaterial({
      color: 0xffed80,
      size: 0.083,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(glow);

  return {
    update(t, night = 0, camera, dog) {
      if (camera && dog) {
        const ratio = (-3 - dog.z) / (camera.position.z - dog.z);
        const sight = dog.x + ratio * (camera.position.x - dog.x);
        kennel.visible = ratio < 0 || ratio >= 1 || Math.abs(sight + 3.7) > 2.5;
      }
      lightHouse(night);
      duck.position.set(
        pondX + 0.68 * Math.cos(t * 0.86),
        0.052 + 0.024 * Math.sin(t * 3.1),
        pondZ + 0.385 * Math.sin(t * 0.86),
      );
      duck.rotation.y = Math.PI * 0.5 - t * 0.86;
      duck.rotation.x = 0.094 * Math.cos(t * 3);
      water.scale.y = 1 + 0.052 * Math.sin(t * 3.85);
      glitter.position.set(0.092 * Math.sin(t * 2) + pondX, 0, pondZ);

      clouds.position.x = Math.sin(t * 0.065) * 2;
      glow.visible = night > 0.01;
      glow.material.opacity = night * (0.82 + 0.17 * Math.sin(3 * t));
      glow.position.set(0.22 * Math.sin(t), 0.16 * Math.cos(1.7 * t), 0);
      butterflies.forEach(({ insect, wings }, i) => {
        const a = t * 0.64 + i * 2.1;
        insect.position.set(
          4.8 * Math.sin(a * 0.67),
          1.92 + 0.68 * Math.sin(a) + 0.1 * Math.sin(5 * a),
          -1.6 + 0.82 * Math.cos(a),
        );
        insect.rotation.z = 0.43 * Math.sin(a * 2.1);
        insect.scale.setScalar(1 - night);
        wings[0].rotation.y = 0.32 + Math.sin(t * 13 + i) * 0.94;
        wings[1].rotation.y = -wings[0].rotation.y;
      });
    },
  };
}
