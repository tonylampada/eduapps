import * as T from 'three';

// Bake the garden once. Reuse the same primitive buffers even for the tiny
// flowers, and keep the result indexed so the whole lawn costs one draw.
function bakery() {
  const cube = new T.BoxGeometry();
  const ball = new T.SphereGeometry(1, 14, 10);
  const bud = new T.SphereGeometry(1, 7, 5);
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
    g.setIndex(index.splice(0));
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

// Soft contact shade pooled into one transparent mesh, no shadow map.
function shadows(parent) {
  const vertices = [],
    colors = [],
    indices = [];
  const c = new T.Color(0x17422f);
  function shade(x, z, w, d, strength = 0.36) {
    const start = vertices.length / 3;
    const slices = 16;
    for (let j = 0; j <= 4; j++) {
      for (let i = 0; i < slices; i++) {
        const a = (i * Math.PI * 2) / slices;
        vertices.push(x + (Math.cos(a) * w * j) / 4, 0.009, z + (Math.sin(a) * d * j) / 4);
        colors.push(c.r, c.g, c.b, strength * (1 - (j * j) / 16) ** 2);
        if (j) {
          const k = start + j * slices + i,
            l = start + j * slices + ((i + 1) % slices);
          indices.push(k - slices, l, k, l, k - slices, l - slices);
        }
      }
    }
  }
  function bake() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 4));
    g.setIndex(indices);
    parent.add(
      new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })),
    );
  }
  return { shade, bake };
}

export function createYard(scene) {
  const { box, egg, dot, rod, tip, bake } = bakery();
  const ground = shadows(scene);
  const { shade } = ground;
  let seed = 118;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (palette) => palette[Math.floor(rand() * palette.length)];

  // A sunlit clearing, shaded at the edges beneath the fruit trees.
  const field = new T.PlaneGeometry(24, 24, 40, 40).rotateX(-Math.PI / 2);
  const lawn = new T.Color(),
    sun = new T.Color(0xb4e65d);
  const { position } = field.attributes;
  field.setAttribute('color', new T.BufferAttribute(new Float32Array(position.count * 3), 3));
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      z = position.getZ(i);
    const a = (x - 0.2 * Math.sin(2 * z)) / 5.5,
      b = (z + 0.1 * Math.cos(x)) / 4.6;
    const weight = Math.exp(-1.15 * (a * a + b * b));
    lawn.set(0x46ac65).lerp(sun, weight);
    position.setY(i, 0);
    field.attributes.color.setXYZ(i, lawn.r, lawn.g, lawn.b);
  }
  scene.add(new T.Mesh(field, new T.MeshLambertMaterial({ vertexColors: true })));
  for (let i = 0; i < 230; i++) {
    const x = rand() * 9 - 4.5,
      z = rand() * 6 - 3,
      s = 0.025 + rand() * 0.075;
    dot(pick([0xb2e75b, 0x8dd451, 0xb8e864]), x, 0.002, z, s, 0.003, s * 0.52);
  }

  // Blue-green hills, hedges and orchard.
  for (let i = -4; i <= 4; i++) {
    egg(pick([0x7cabe1, 0x79c6d9, 0x79b0cf]), i * 5, -1, -17, 7, 3 + rand() * 2.2, 5);
    egg(pick([0x71c887, 0x54bd8d]), i * 4, -1, -11, 5, 2.4 + rand() * 1.4, 3);
  }
  for (let i = -12; i <= 12; i++) {
    const x = i * 0.73,
      h = 0.7 + rand();
    egg(pick([0x359979, 0x53ae62, 0x7fc958]), x, 0.52, -6.1, 1, h, 1.2);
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
  tree(-5.6, -3.5, 3.95);
  tree(5.3, -3.4, 4.3);
  tree(3.45, -7.4, 3.36);
  tree(-3.65, -8, 3.2);

  const cream = 0xfff4cd;
  for (const y of [0.33, 0.99]) box(0xe8b681, 0, y, -4.98, 17, 0.17, 0.15);
  for (let i = -19; i <= 19; i++) {
    const h = 1.08 + 0.075 * Math.cos(i * 0.8),
      x = i * 0.45;
    box(cream, x, h / 2, -4.85, 0.36, h, 0.12);
    dot(cream, x, h, -4.85, 0.18, 0.14, 0.06);
    dot(0xce965e, x, 0.99, -4.775, 0.03, 0.03, 0.018);
  }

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
  cottage(-3.35, -2.8);

  // Low flower beds frame the central play space.
  function flowers(x, z) {
    shade(x, z, 1.4, 0.82, 0.46);
    for (let j = 0; j < 5; j++) {
      dot(
        pick([0x429b53, 0x67bd37, 0x4cb047]),
        x + rand() - 0.5,
        0.19,
        z - rand() * 0.4,
        0.48,
        0.23 + rand() * 0.48,
        0.48,
      );
    }
    for (let j = 0; j < 7; j++) {
      const px = x + rand() * 1.6 - 0.8,
        pz = z + 0.28 + rand() * 0.25,
        y = 0.21 + rand() * 0.39;
      rod(0x489636, px, y / 2, pz, 0.016, y, 0.016);
      const petal = pick([0xfffefa, 0xff6688, 0xfff2c1, 0xff9162, 0xffcf23]);
      for (let p = 0; p < 5; p++) {
        const a = (p * 2 * Math.PI) / 5;
        dot(petal, px + Math.sin(a) * 0.085, y + Math.cos(a) * 0.085, pz, 0.05, 0.085, 0.047, -a);
      }
      dot(0xffa51a, px, y, pz + 0.04, 0.072, 0.072, 0.056);
    }
  }
  for (const x of [-5.3, -1, 1.3, 3.1, 4.9]) flowers(x, -4.21);
  for (const s of [-1, 1]) {
    flowers(s * 4.85, -0.8);
    flowers(s * 4.1, 1.45);
    flowers(s * 3.1, 2.45);
  }
  for (let j = 0; j < 58; j++) {
    const x = rand() * 11 - 5.5,
      z = rand() * 7 - 4;
    if (Math.abs(x) < 2.7 && z > -2.2 && z < 1.9) continue;
    for (const s of [-1, 0, 1])
      tip(0x7bc538, x + s * 0.054, 0.06, z, 0.041, 0.12 + rand() * 0.1, 0.039, -s * 0.42);
  }
  bake(scene);
  ground.bake();

  for (const x of [-9, -2.2, 6.2]) {
    const z = -13,
      y = 3.28 + rand() * 0.39;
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
  for (let i = 0; i < 36; i++) lights.push(rand() * 10 - 5, 0.25 + rand() * 3, -rand() * 4);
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
    update(t, night = 0) {
      clouds.position.x = Math.sin(t * 0.065) * 2;
      glow.visible = night > 0.01;
      glow.material.opacity = night * (0.82 + 0.17 * Math.sin(3 * t));
      glow.position.set(0.22 * Math.sin(t), 0.16 * Math.cos(1.7 * t), 0);
      butterflies.forEach(({ insect, wings }, i) => {
        const a = t * 0.64 + i * 2.1;
        insect.position.set(
          3.6 * Math.sin(a * 0.67),
          1.92 + 0.68 * Math.sin(a) + 0.1 * Math.sin(5 * a),
          -2.2 + 0.82 * Math.cos(a),
        );
        insect.rotation.z = 0.43 * Math.sin(a * 2.1);
        insect.scale.setScalar(1 - night);
        wings[0].rotation.y = 0.32 + Math.sin(t * 13 + i) * 0.94;
        wings[1].rotation.y = -wings[0].rotation.y;
      });
    },
  };
}
