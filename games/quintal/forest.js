import * as T from 'three';

// Bake the forest once. Reuse the same primitive buffers even for the tiny
// flowers, and keep the result indexed so the forest details share one draw.
function bakery() {
  const cube = new T.BoxGeometry();
  const ball = new T.SphereGeometry(1, 12, 8);
  const bud = new T.SphereGeometry(1, 6, 3);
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
    dome: stamp.bind(null, new T.SphereGeometry(1, 32, 12, 0, tau, 0, PI / 2)),
    dot: stamp.bind(null, bud),
    rod: stamp.bind(null, tube),
    tip: stamp.bind(null, cone),
    bake,
  };
}

const { sin, cos, PI } = Math;
const tau = 2 * PI;

// Paint in world coordinates. Footpaths, dappled light, ambient occlusion
// and the winding brook share a single texture, including the bridge's shade.
function floor(parent, rand) {
  const map = document.createElement('canvas');
  map.width = map.height = 1024;
  const c = map.getContext('2d');
  c.setTransform(32, 0, 0, 32, 256, 1216);
  c.fillStyle = '#429875';
  c.fillRect(-8, -38, 32, 32);
  function oval(x, z, w, h, color, angle = 0) {
    c.beginPath();
    c.ellipse(x, z, w, h, angle, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function pool(x, z, w, h, color = '#082f4785') {
    c.save();
    c.translate(x, z);
    c.scale(w, h);
    const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.slice(0, 7) + '00');
    oval(0, 0, 1, 1, gradient);
    c.restore();
  }
  pool(9, -15, 12, 13, '#c3ec59ff');
  pool(14, -19, 8, 6, '#9ee856fa');
  pool(8, -6, 6, 7, '#a9dd60ff');
  for (let i = 0; i < 150; i++)
    pool(rand() * 21, -24 + rand() * 18, rand() * 1.9 + 0.2, rand() * 0.8 + 0.2, '#fbff8a45');
  const path = new Path2D(
    'M7.4 -5 C8.65 -8 10 -8 10 -11 S9 -14 10 -15 Q12 -16 14 -19 L15 -21 M10 -15 Q9 -18 6 -19',
  );
  c.lineJoin = c.lineCap = 'round';
  for (const [width, color] of [
    [2.4, '#94ba5d'],
    [2.23, '#d19d58'],
    [2.13, '#eabc76'],
    [1.83, '#f2c980'],
  ]) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
    oval(10, -15, 2.25 + width * 0.27, 1.64 + width * 0.27, color);
    oval(14.6, -19, width * 0.86, width * 0.68, color);
  }
  for (let i = 0; i < 3100; i++) {
    const x = rand() * 19,
      z = -24 + rand() * 18;
    oval(x, z, 0.03 + rand() * 0.11, 0.026 + rand() * 0.04, i % 2 ? '#faffac4d' : '#79452b26', rand());
  }
  const river = new Path2D('M5 -24 Q4 -21 5.8 -20 Q7.3 -17 3 -16 Q0 -15 -9 -17');
  for (const [width, color] of [
    [3.1, '#549b74'],
    [2.85, '#327f8f'],
    [2.6, '#7ae8d7'],
    [2.28, '#45d7df'],
    [1.65, '#1db8e1'],
  ]) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(river);
    oval(4.8, -21, 1.1 + width * 0.45, 0.55 + width * 0.45, color);
  }
  pool(6, -19, 3.5, 1.65);
  const geom = new T.PlaneGeometry(32, 32, 8, 8).rotateX(-PI / 2).translate(8, 0.002, -22);
  // Cut away the garden corner at x < 4, z > -10.
  const idx = geom.index.array;
  geom.setIndex(Array.from(idx.slice(0, idx.length - 48)).concat(Array.from(idx.slice(-30))));
  const texture = new T.CanvasTexture(map);
  texture.colorSpace = T.SRGBColorSpace;
  parent.add(new T.Mesh(geom, new T.MeshLambertMaterial({ map: texture })));
  return pool;
}

export function createForest(scene) {
  const forest = new T.Group();
  scene.add(forest);
  let seed = 739;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const shade = floor(forest, rand);
  const { box, rod, egg, dot, tip, bake, dome } = bakery();
  const greens = [0x32ab67, 0x6cc549, 0x9cd642, 0x56bb57];
  const stone = [0x7583a3, 0x728497, 0x6a84a0, 0x889cb1];
  const cream = 0xffefbc;
  // Layers of distant wooded slopes cover gaps between the ancient trunks.
  for (let i = 0; i < 14; i++) {
    const x = -11 + 3.3 * i;
    egg(0x459a91, x, -1, -34, 6, 7 + rand() * 8, 6);
    const h = 7 + rand() * 5;
    for (let j = 0; j < 3; j++)
      tip(j === 0 ? 0x167677 : 0x21927f, x, h * (0.32 + j * 0.21), -30, 3 - j * 0.5, h * 0.76, 3 - j * 0.5);
    egg(0x2f9c78, x, 0, -27, 3, 2 + rand() * 3, 3);
  }
  function tree(x, z, h, r) {
    shade(x, z, r * 3.9, r * 2.7);
    const bark = pick([0x895542, 0x965535, 0x71444a]);
    rod(bark, x, h * 0.47, z, r * 0.78, h, r * 0.78, 0.055);
    egg(bark, x + 0.1, 0, z, r * 1.08, h * 0.48, r * 1.08);
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6;
      dot(
        i % 2 ? 0x844539 : bark,
        x + r * sin(a),
        0.14,
        z + r * cos(a),
        r * 0.37,
        r * 0.54,
        r * 1.24,
        0,
        a,
        0.24,
      );
      dot(0x42834b, x + 1.2 * r * sin(a), 0.4, z + 1.2 * r * cos(a), r * 0.39, r * 0.35, r * 0.64, 0, a, 0.4);
    }
    for (const s of [-1, 1]) {
      rod(bark, x + s * r * 0.96, h * 0.56, z, r * 0.39, h * 0.56, r * 0.39, -s * 0.71);
      egg(0x187e66, x + s * r * 1.84, h * 0.78, z, r * 2.36, h * 0.246, r * 2.28);
    }
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6;
      egg(
        i % 2 ? 0x37a659 : 0x219459,
        x + sin(a) * r * 1.82,
        h * 0.85 + 0.47 * cos(a),
        z + cos(a) * 1.75 * r,
        2.16 * r,
        1.83 * r,
        2 * r,
      );
    }
    egg(0x74c638, x - 0.3, h, z, 3 * r, 2 * r, 3 * r);
    for (let i = 0; i < 3; i++) {
      dot(0xd08a52, x + 0.26 * i, 0.93 + 0.4 * i, z + r * 0.9, 0.33, 0.12, 0.29, -0.15);
      dot(cream, x + 0.26 * i, 0.87 + 0.4 * i, z + r * 0.9, 0.29, 0.085, 0.27, -0.15);
    }
  }
  for (const group of [
    [4.6, -8, 7, 0.86],
    [15.2, -8.5, 7.4, 1],
    [1, -12, 7.4, 1.14],
    [19, -13, 8.4, 1.3],
    [-1, -18, 8.5, 1.25],
    [20, -19, 7.45, 1.13],
    [0.6, -23, 8, 1.06],
    [9.7, -23, 7.4, 1.08],
    [12.5, -26, 8.1, 0.92],
    [18.8, -25, 7, 1.23],
  ])
    tree(...group);
  // Cliff face and scalloped, two-tone cataract.
  for (let j = 0; j < 8; j++) {
    const x = 1 + j * 1.09,
      h = 3.95 + 0.61 * cos((x - 4.8) * 1.16) + rand() * 0.44;
    const z = -24.72 + Math.abs(x - 4.8) * 0.32;
    egg(pick(stone), x, 0, z, 1.32, h, 1.58);
    egg(pick(greens), x, h - 0.34, z, 1, 0.57, 1.14);
    egg(0x42a16c, x, h - 0.8, z + 0.91, 0.55, 0.6, 0.66);
  }
  for (let j = 0; j < 12; j++) {
    const x = 3.51 + j * 0.236;
    const z = -22.67 - 0.15 * Math.cos(j * 0.86);
    rod(j % 3 ? 0x36c9fc : 0x72eafe, x, 2.19, z, 0.226, 4.4, 0.236, 0.012, 0, -0.064);
    egg(0x81f7fc, x, 4.28, z - 0.45, 0.25, 0.25, 0.54);
    dot(0xd5faff, x, 0.13, z + 0.46, 0.42, 0.26 + rand() * 0.21, 0.44);
  }
  for (let i = 0; i < 32; i++) {
    const x = rand() * 9;
    const z = pick([-22, -21, -20, -17, -15]) + rand() * 0.3;
    if (z < -18 ? x > 2.4 && x < 8.8 : x > 5) continue;
    const r = rand() * 0.55 + 0.24;
    egg(pick(stone), x, 0, z, r, r * 0.8, r * 0.94);
    dot(0x81c949, x, r * 0.55, z, r * 0.83, r * 0.29, r * 0.74);
  }
  // Fronds and shaded ledges at the foot of the cliff.
  for (const x of [1.18, 2.34, 7.35, 8.54]) {
    const z = -22.26 + rand() * 0.31;
    shade(x, z, 2.24, 1.71);
    egg(0x626b8b, x, 0.31, z, 1.06, 0.92, 1.04);
    egg(0x46915c, x, 0.91, z, 0.88, 0.43, 0.69);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      dot(
        pick(greens),
        x + sin(a) * 0.4,
        1.37,
        z + cos(a) * 0.4,
        0.165,
        0.67,
        0.12,
        0,
        a,
        0.65 + rand() * 0.52,
      );
      dot(0xffab54, x + 0.45 * cos(a), 1.42, z + 0.54 + rand() * 0.21, 0.087, 0.105, 0.091);
    }
  }
  // Low plank bridge, flush enough for paws to run across.
  for (let i = -6; i <= 6; i++)
    box(i % 2 ? 0xd48841 : 0xea9d52, 6 + i * 0.325, 0.013, -19, 0.313, 0.04, 1.82, 0, rand() * 0.032);
  for (const s of [-1, 1]) {
    const z = -19 + s * 0.85;
    box(0x995234, 6, 0.126, z, 4.34, 0.14, 0.15);
    for (const x of [3.94, 6, 8.06]) {
      rod(0x955032, x, 0.31, z, 0.106, 0.68, 0.106);
      rod(cream, x, 0.65, z, 0.109, 0.05, 0.109);
      rod(0xe59349, x, 0.48, z, 0.12, 0.088, 0.12);
    }
    for (let i = 0; i < 8; i++) {
      const a = ((i % 4) - 1.5) * 0.27;
      box(cream, 4.2 + i * 0.514, 0.305 + 0.42 * a * a, z, 0.54, 0.048, 0.047, a * 0.46);
    }
  }
  for (let i = 0; i < 23; i++) {
    const x = rand() * 3.25 + 3.44,
      z = rand() * 1.5 - 17.94;
    dot(0xa8f7ee, x, 0.012, z, rand() * 0.13 + 0.03, 0.003, 0.018);
  }
  // A mushroom hideaway. Spots lie tangent to the domed roof.
  shade(15, -21.8, 4, 3);
  shade(15, -20.9, 2.1, 0.74);
  egg(0xffdf9b, 15, 1, -22.55, 1.75, 2.12, 1.57);
  rod(cream, 15, 0.4, -22.55, 1.62, 0.82, 1.48);
  egg(0xf69564, 15, 2.72, -22.54, 2.625, 0.27, 2.435, -0.052);
  dome(0xf53852, 15, 2.72, -22.54, 2.62, 1.72, 2.43, -0.052);
  egg(cream, 15, 2.58, -22.53, 2.45, 0.27, 2.24, -0.052);
  for (let i = 0; i < 23; i++) {
    const a = i * 2.399,
      b = 0.2 + i * 0.059;
    const x = 2.62 * sin(a) * cos(b),
      z = 2.43 * cos(a) * cos(b);
    const r = rand() * 0.15 + 0.16;
    egg(
      cream,
      15 + x,
      2.72 + sin(b) * 1.72 - x * 0.052,
      -22.54 + z,
      r,
      0.09,
      r,
      0,
      a,
      Math.atan2(cos(b) / 2.54, sin(b) / 1.72),
    );
  }
  rod(0x923d33, 16.5, 4.04, -22.65, 0.263, 1.83, 0.263, -0.14);
  rod(0xc85f38, 16.36, 4.85, -22.65, 0.37, 0.26, 0.37, -0.14);
  for (const [r, color, z] of [
    [0.817, cream, -20.97],
    [0.725, 0x733335, -20.926],
    [0.635, 0x258882, -20.882],
  ]) {
    box(color, 15, 0.455, z, r * 2, 0.91, 0.17);
    rod(color, 15, 0.909, z, r, 0.172, r, 0, 0, PI / 2);
  }
  for (let i = -3; i <= 3; i++) {
    const h = 0.9 + Math.sqrt(0.39 - (i * 0.174) ** 2);
    box(i % 2 ? 0x348e86 : 0x39a399, 15 + i * 0.174, h * 0.5, -20.79, 0.165, h, 0.045);
  }
  dot(0xffb534, 15.41, 0.69, -20.712, 0.1, 0.1, 0.085);
  for (const s of [-1, 1]) {
    const x = 15 + 1.23 * s;
    for (const [r, color, z] of [
      [0.48, 0x824435, -21.37],
      [0.409, cream, -21.303],
      [0.324, 0xffb935, -21.245],
    ])
      rod(color, x, 1.37, z, r, 0.24, r, 0, 0, PI / 2);
    for (const a of [0, PI / 2]) box(0x954733, x, 1.37, -21.109, 0.052, 0.71, 0.07, a);
    box(0x954733, x, 0.894, -21.16, 1, 0.101, 0.32);
  }
  for (let i = 0; i < 7; i++) {
    const a = PI * (i / 6 - 0.5);
    const x = 15 + 1.92 * sin(a),
      z = -22.57 + 2.15 * cos(a),
      y = 2.09 + 0.09 * cos(4 * a);
    rod(0x783b42, x, y + 0.22, z, 0.013, 0.44, 0.013);
    rod(0x8f5345, x, y + 0.09, z, 0.086, 0.076, 0.086);
    egg(0xffc738, x, y, z, 0.105, 0.144, 0.105);
    dot(0xfff6b3, x - 0.032, y + 0.012, z + 0.074, 0.056, 0.086, 0.045);
  }

  function bed(x, z, size) {
    shade(x, z + 0.36, 1.72 * size, 1.14 * size);
    for (let i = 0; i < 5; i++) {
      dot(
        pick(greens),
        x + size * (rand() * 1.43 - 0.7),
        0.14,
        z - rand() * 0.44,
        0.46 * size,
        (0.29 + rand() * 0.61) * size,
        0.46 * size,
      );
    }
    for (let i = 0; i < 10; i++) {
      const a = rand() * tau;
      dot(
        pick(greens),
        x + sin(a) * 0.41,
        0.26 * size,
        z + 0.33 + cos(a) * 0.41,
        0.123,
        0.44 * size,
        0.1,
        0,
        a,
        0.86,
      );
    }
    for (let i = 0; i < 4; i++) {
      const u = x + rand() * 1.4 - 0.7,
        v = z + 0.43;
      const r = (0.104 + rand() * 0.17) * size;
      if (i < 2) {
        rod(cream, u, r, v, 0.41 * r, 2 * r, 0.41 * r);
        dot(i ? 0xff5269 : 0xff822d, u, r * 2, v, r, 0.79 * r, r);
        for (let j = -1; j <= 1; j++)
          dot(
            cream,
            u + r * j * 0.57,
            r * (j ? 2.36 : 2.24),
            v + r * (j ? 0.63 : 0.89),
            r * 0.18,
            r * 0.16,
            r * 0.155,
          );
      } else {
        const color = pick([0xff729a, 0xffdd2d, 0xb97efa, 0xffffdb]);
        const y = r * 2.9;
        rod(0x538232, u, y * 0.5, v, 0.02, y, 0.02);
        for (let j = 0; j < 5; j++) {
          const a = (tau * j) / 5;
          dot(color, u + r * 0.52 * sin(a), y + r * 0.52 * cos(a), v, 0.073, r * 0.58, 0.059, -a);
        }
        dot(0xffab18, u, y, v + 0.068, 0.065, 0.065, 0.061);
      }
    }
  }
  for (const [x, z] of [
    [5, -7],
    [6.02, -6.53],
    [10.17, -6.58],
    [6, -10],
    [7, -12],
    [6, -14],
    [4, -14],
    [4, -17.4],
    [8.88, -21],
    [10, -19],
    [12, -21],
    [13, -20.8],
    [17, -20.6],
    [19, -18],
    [18, -16],
    [16, -15],
    [14, -14],
    [13, -12],
    [12.6, -10],
    [12, -8],
    [15, -9],
    [2, -20],
    [2, -14],
  ])
    bed(x, z, 0.75 + rand() * 0.6);
  for (let i = 0; i < 168; i++) {
    const x = rand() * 18 + 1,
      z = rand() * 15 - 22;
    if ((z < -14 && x < 13.5) || (x < 4 && z > -10) || Math.abs(x - (z > -15 ? 9 : 14)) < 2.5) continue;
    for (const j of [-1, 0, 1])
      tip(pick(greens), x + j * 0.066, 0.104, z, 0.065, 0.21 + rand() * 0.2, 0.051, -j * 0.5);
  }
  bake(forest);
  // One animated batch for streaks, ripples, spray and fireflies.
  const particles = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), new T.MeshBasicMaterial(), 128);
  particles.frustumCulled = false;
  const pose = new T.Object3D();
  const color = new T.Color();
  const motes = Array.from({ length: 128 }, (_, i) => {
    particles.setColorAt(i, color.set(i < 58 ? 0xeeffff : pick([0xfffc8b, 0xffcf4a, 0xffffd9])));
    return [rand(), rand(), rand()];
  });
  forest.add(particles);
  return {
    update(t, night = 0) {
      motes.forEach(([a, b, c], i) => {
        if (i < 19) {
          const y = 4.23 * (1 - ((t * (0.81 + b * 0.26) + c) % 1));
          pose.position.set(3.5 + a * 2.68, y, -22.11 - 0.065 * y);
          pose.scale.set(0.023, 0.14 + b * 0.32, 0.036);
        } else if (i < 40) {
          const k = (t * 1.28 + b) % 1;
          pose.position.set(3.6 + a * 2.6, 0.13 + (1 + c) * k * (1 - k) * 1.71, -22.14 + 0.82 * k);
          pose.scale.setScalar(0.077 * (1 - k));
        } else if (i < 58) {
          pose.position.set(3.88 + a * 2.15, 0.018, -21.5 + b * 1.41 + 0.11 * sin(t + 15 * a));
          pose.scale.set(0.1 + Math.sin(t * 2 + c * 9) * 0.072, 0.009, 0.028);
        } else {
          pose.position.set(
            2 + 17 * a + 0.34 * cos(t + c * 7),
            0.64 + b * 3 + 0.28 * sin(t + a * 25),
            -8 - c * 14 + 0.3 * sin(t * 0.7 + b * 3),
          );
          pose.scale.setScalar((0.025 + 0.034 * night) * (0.72 + 0.42 * sin(t * 3 + a * 43)));
        }
        pose.updateMatrix();
        particles.setMatrixAt(i, pose.matrix);
      });
      particles.instanceMatrix.needsUpdate = true;
    },
  };
}
