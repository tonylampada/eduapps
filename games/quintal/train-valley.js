import * as T from 'three';
const { PI, cos, sin } = Math;
const navy = 0x25416b,
  wood = 0x924033,
  red = 0xff474d,
  gold = 0xffb232,
  cream = 0xfff2c9,
  blue = 0x149ab1;

function station(parent, { box, round, ball, dot, cyl, pole, bake, glow }, junction) {
  // Raised platform with an enamel clock and matching signal.
  round(0xb27557, 0, 0.229, -3.3, 15, 0.661, 3.45);
  box(cream, 0, 0.599, -3.26, 15, 0.174, 3.52);
  for (let i = -13; i <= 13; i++) box(gold, i * 0.54, 0.696, -1.704, 0.441, 0.033, 0.162);
  const center = junction ? -5.73 : -1.8;
  round(junction ? 0x4fbcb6 : 0xffb75d, center, 2.241, -4.61, 7, 3.28, 2.36);
  for (let j = -1; j <= 1; j++) {
    const x = center + j * 2.18;
    round(wood, x, 2.284, -3.412, 1.522, 2.01, 0.231);
    round(0x62bdd7, x, 2.284, -3.287, 1.257, 1.76, 0.115);
    box(cream, x, 2.284, -3.21, 0.088, 1.746, 0.105);
    box(cream, x, 2.284, -3.21, 1.256, 0.092, 0.105);
    round(red, x, 1.334, -3.077, 1.636, 0.292, 0.393);
    for (let i = -2; i <= 2; i++) {
      dot(0x59af49, x + 0.292 * i, 1.569, -3, 0.257, 0.181, 0.225);
      dot(i % 2 ? red : cream, x + 0.292 * i, 1.721, -2.911, 0.111, 0.105, 0.112);
    }
  }
  for (const s of [-1, 1]) {
    box(junction ? red : blue, center, 4.385, -3.843 + s * 1.063, 8.2, 0.253, 2.58, 0, s * 0.436);
    pole(wood, center + 3.71 * s, 2.274, -2.22, 0.129, 3.41, 0.129);
  }
  for (let i = -10; i <= 10; i++)
    ball(i % 2 ? cream : gold, center + 0.39 * i, 3.882, -1.689, 0.218, 0.245, 0.168);
  const clockX = center + 1.938;
  cyl(navy, clockX, 4.113, -1.498, 0.917, 0.25, 0.917, 0, PI / 2);
  cyl(cream, clockX, 4.113, -1.349, 0.773, 0.116, 0.773, 0, PI / 2);
  for (let i = 0; i < 12; i++)
    dot(
      wood,
      clockX + 0.644 * sin((i * PI) / 6),
      4.113 + 0.644 * cos((i * PI) / 6),
      -1.286,
      0.041,
      0.041,
      0.044,
    );
  for (const a of [-0.916, 1.212])
    box(navy, clockX - 0.214 * sin(a), 4.113 + 0.214 * cos(a), -1.212, 0.081, 0.542, 0.08, a);
  dot(red, clockX, 4.113, -1.168, 0.112, 0.112, 0.085);
  const x = junction ? 3.76 : 4.3;
  let signs;
  if (junction) {
    bake(parent);
    // Opposing signposts echo the two picture choices at the junction.
    pole(wood, 0.62, 2.432, -2.49, 0.094, 4, 0.094);
    for (const side of [-1, 1]) {
      const u = 0.59 + side * 0.588;
      round(side === 1 ? navy : blue, u, 4.117, -2.46, 1.07, 0.778, 0.179);
      box(side === 1 ? navy : blue, u + side * 0.471, 4.117, -2.461, 0.547, 0.547, 0.174, PI / 4);
      if (side === 1) {
        cyl(cream, u, 4.117, -2.358, 0.278, 0.072, 0.278, 0, PI / 2);
        cyl(navy, u + 0.117, 4.217, -2.329, 0.222, 0.062, 0.222, 0, PI / 2);
      } else {
        cyl(gold, u, 4.117, -2.358, 0.212, 0.072, 0.212, 0, PI / 2);
        for (let n = 0; n < 8; n++)
          dot(
            cream,
            u + 0.299 * sin((n * PI) / 4),
            4.117 + 0.299 * cos((n * PI) / 4),
            -2.35,
            0.034,
            0.034,
            0.034,
          );
      }
    }
    signs = bake(parent);
  }
  pole(navy, x, 2.281, -2.283, 0.094, 3.313, 0.094);
  round(navy, x, 3.189, -2.283, 0.773, 1.722, 0.59);
  for (let i = 0; i < 3; i++) cyl(0x543849, x, 2.699 + i * 0.49, -1.962, 0.228, 0.134, 0.228, 0, PI / 2);
  bake(parent);
  dot(0x3cfe77, x, 2.699, -1.879, 0.171, 0.171, 0.101);
  bake(parent, glow);
  return signs;
}

export function createValley(scene, parts) {
  const { box, ball, dot, pole, taper, bake, glow } = parts;
  const group = () => {
    const g = new T.Group();
    scene.add(g);
    return g;
  };
  const first = group(),
    last = group();
  station(first, parts, false);
  const signs = station(last, parts, true);
  box(0x8ccc53, 0, -0.1, -6, 100, 0.176, 44);
  box(0xa7968b, 0, 0.004, 0, 100, 0.039, 2.48);
  for (const s of [-1, 1]) {
    box(navy, 0, 0.138, 0.754 * s, 100, 0.11, 0.096);
    box(0xafbbc4, 0, 0.194, 0.754 * s, 100, 0.044, 0.158);
  }
  bake(scene);
  for (let i = -52; i <= 52; i++) {
    box(0x945139, i * 0.761, 0.072, 0, 0.286, 0.099, 2.111);
    for (const s of [-1, 1]) box(navy, i * 0.761, 0.129, 0.933 * s, 0.161, 0.05, 0.106);
  }
  const sleepers = bake(scene);
  const far = group();
  for (let i = -11; i < 10; i++) {
    const h = 3.6 + 1.28 * cos(i * 2.13);
    ball(0x55b59a, 5.4 * i, -1.8, -19, 5.6, h, 5.8);
    taper(0x719dca, 6.2 * i, 1.24, -28, 5, h + 2, 5);
    ball(0x86b0d1, 6.2 * i, 1.91 + h * 0.52, -28, 2.75, 1.7, 2.75);
    for (let j = -1; j <= 1; j++)
      ball(0xfffaf3, i * 7.1 + j * 1.31, 6.44 + sin(i * 2), -21, 1.813, j === 0 ? 1.07 : 0.586, 1.198);
  }
  bake(far);
  // Move a repeating short strip under the vehicle. Recycle outside the
  // frustum so trees, windmills and their shadows never pop into view.
  const banks = [];
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 7; j++) {
      const x = j * 4.1 - 12.8,
        z = -8 - 0.95 * cos(j * 5);
      ball(0x549d4d, x, 0.016, z, 2.644, 0.022, 1.31);
      pole(wood, x, 1.15, z, 0.231, 2.3, 0.231);
      if ((k + j) % 2) {
        for (let i = 0; i < 3; i++)
          taper(i % 2 ? 0x279476 : 0x299d60, x, 1.499 + i * 0.742, z, 1.35 - i * 0.31, 1.29, 1.35 - i * 0.31);
        ball(0x5fc750, x, 3.591, z, 0.496, 0.71, 0.496);
      } else {
        for (const s of [-1, 0, 1])
          ball(s === 0 ? 0x88ce35 : 0x46b341, x + 0.621 * s, 2.93 - 0.72 * Math.abs(s), z, 1, 1.32, 1.006);
        for (let i = 0; i < 6; i++)
          dot(red, x + 0.928 * cos(i * 2.4), 2.699 + 0.81 * sin(i * 2.4), z + 0.903, 0.112, 0.132, 0.111);
      }
    }
    for (let i = -8; i <= 8; i++) {
      const x = i * 1.771,
        z = -5.089 + 0.408 * cos(i * 2);
      dot(i % 2 ? 0x47a544 : 0x77be3f, x, 0.362, z, 1.11, 0.678 + 0.216 * sin(i), 0.764);
      for (let j = -2; j <= 2; j++)
        dot(
          [cream, red, gold][(i + j + 12) % 3],
          x + j * 0.284,
          0.562 + 0.16 * cos(j * i),
          z + 0.535,
          0.113,
          0.145,
          0.132,
        );
      box(cream, x, 0.564, -3.932, 0.175, 1.017, 0.131);
      box(cream, x, 0.723, -3.962, 1.778, 0.164, 0.161);
      for (const s of [-1, 1]) {
        if (s === 1 && i % 2 === 1) continue;
        dot(i % 2 ? 0xaedc35 : 0x6cbd43, x + 0.416 * s, 0.005, 1.622 + 0.197 * s, 0.137, 0.016, 0.104);
        dot(0x6da143, x + 0.387 * s, 0.006, 2.739 + 0.44 * cos(i * 1.804 + s * 2.11), 0.368, 0.023, 0.151);
        for (let j = -1; j <= 1; j++)
          dot(
            j === 0 ? 0xace038 : 0x56af38,
            x + 0.387 * s + 0.075 * j,
            0.101,
            2.739 + 0.44 * cos(i * 1.804 + s * 2.11),
            0.051,
            0.183,
            0.074,
            -j * 0.55,
          );
      }
    }
    if (!k) {
      taper(cream, 0, 2.48, -6.2, 1.478, 4.96, 1.478);
      taper(red, 0, 5.21, -6.2, 1.485, 0.958, 1.485);
      ball(red, 0, 5.668, -6.2, 0.868, 0.659, 0.877);
      box(wood, 0, 0.921, -4.934, 0.979, 1.846, 0.273);
    }
    const bank = bake(scene);
    let rotor;
    if (!k) {
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2;
        box(wood, -sin(a) * 1.08, cos(a) * 1.08, 0, 0.127, 2.381, 0.174, a);
        box(cream, -sin(a) * 1.516, cos(a) * 1.516, 0, 0.491, 1.489, 0.129, a);
        box(red, -sin(a) * 2.041, cos(a) * 2.041, 0.071, 0.489, 0.122, 0.047, a);
      }
      ball(gold, 0, 0, 0.192, 0.293, 0.293, 0.19);
      rotor = bake(bank, undefined, 0, 3.833, -4.5);
    }
    for (let i = 0; i < 3; i++) {
      const strip = i === 0 ? bank : bank.clone();
      if (i) scene.add(strip);
      banks.push({ strip, rotor: rotor ? strip.children[0] : null, offset: k * 30 + i * 60 + 24 });
    }
  }
  const balloons = [];
  for (let i = 0; i < 5; i++) {
    const tint = [red, 0x9948e1, blue, gold, 0xff5e96][i];
    for (let j = 0; j < 10; j++) {
      const a = (j * PI) / 5;
      ball(j % 2 ? cream : tint, 0.697 * sin(a), 0.223, 0.697 * cos(a), 0.552, 1.488, 0.552);
    }
    for (const s of [-1, 1]) pole(wood, s * 0.264, -1.425, 0, 0.031, 0.822, 0.031);
    taper(gold, 0, -1.118, 0, 0.419, 0.293, 0.419);
    box(wood, 0, -1.899, 0, 0.713, 0.468, 0.628);
    box(gold, 0, -1.693, 0, 0.783, 0.127, 0.71);
    balloons.push(bake(scene));
  }
  const stars = group();
  const arc = new T.Shape();
  arc.absarc(0, 0, 1.88, 0.918, 5.376, false);
  arc.absarc(1.04, 0, 1.495, 4.79, 1.5, true);
  const moon = new T.Mesh(
    new T.ShapeGeometry(arc, 48),
    new T.MeshBasicMaterial({ color: 0xfff3a2, fog: false, side: T.DoubleSide }),
  );
  moon.rotation.z = -0.341;
  stars.add(moon);
  for (let i = -30; i <= 30; i++) {
    const y = 6.76 + 2.791 * sin(i * 4.53);
    if (Math.hypot(0.897 * i + 6.21, y - 7.56) < 2.61) continue;
    const r = 0.107 + 0.087 * cos(i * 11.61);
    dot(0xffe95a, 0.897 * i, y, -12, r, 2 * r, r);
    dot(0xfff4ad, 0.897 * i, y, -12, 2 * r, r, r);
  }
  for (let i = 0; i < 81; i++) {
    const x = 18 * sin(i * 2.3694),
      y = 9.68 + ((i * 1.415) % 12);
    const r = 0.023 + 0.041 * Math.abs(sin(i));
    dot(cream, x, y, -13, r, r, r);
  }
  const lights = bake(stars, glow);

  let endings;
  return (t, distance, dark, finale, state, lift) => {
    signs.visible = !state.directed;
    if (state.directed && finale) endings ??= directedScenery(scene, parts);
    endings?.(state);
    sleepers.position.x = -distance % 0.761;
    first.position.x = -distance;
    last.position.x = 50 - distance;
    first.visible = distance < 25;
    last.visible = Math.abs(50 - distance) < 25;
    far.position.x = -distance * 0.21;
    for (const { strip, rotor, offset } of banks) {
      strip.position.x = ((offset + 270 - distance) % 180) - 90;
      strip.visible = Math.abs(strip.position.x) < 52;
      if (rotor) rotor.rotation.z = t * 0.828;
    }
    balloons.forEach((mesh, i) => {
      mesh.visible = dark < 0.97 && !(state.directed && state.id === 'neve');
      const scale = (1 - dark) * (0.78 + 0.096 * sin(i * 3.87)) * (finale ? 1.29 : 1);
      mesh.scale.setScalar(scale);
      mesh.position.set(
        ((i * 8.1 + (state.directed ? (state.variant || 0) * 4 : 0) + 216.67 - distance * 0.45) % 40) - 20,
        (finale ? 6.54 + 6.62 * lift : 5.269) + 0.757 * sin(i * 4.83 + t * 0.764),
        -10 + 1.31 * cos(i * 5),
      );
    });
    stars.visible = dark > 0.01;
    stars.position.y = -25 * (1 - dark);
    lights.scale.setScalar(0.986 + 0.027 * sin(2 * t));
    moon.position.set(-6.21, 7.496 + 0.184 * sin(t), -10.8);
    lights.position.y = 0.183 * sin(t * 2);
  };
}

// One baked assembly per moving part. The extra scenery is only built on
// reaching a directed train ending.
function directedScenery(scene, { box, ball, dot, cyl, taper, pole, bake, glow }) {
  const snow = new T.Group();
  scene.add(snow);
  for (const s of [-1, 1]) {
    box(0xe3f4ff, 0, -0.031, 9.27 * s, 96, 0.214, 16);
    for (let i = -10; i <= 10; i++)
      ball(0xf3fcff, i * 1.12, 0.026, s < 0 ? -3.6 : 4.86, 1.28, 0.35 + 0.25 * sin(i * 2), 1.05);
  }
  bake(snow);
  const man = new T.Group();
  snow.add(man);
  ball(0xd1e6ff, 0, 0.081, 0, 1.32, 0.048, 0.91);
  ball(0xf0faff, 0, 0.83, 0, 0.86, 0.91, 0.72);
  ball(0xffffff, 0, 2, 0, 0.7, 0.667, 0.68);
  for (const s of [-1, 1]) {
    ball(navy, s * 0.24, 2.1, 0.632, 0.062, 0.082, 0.055);
    ball(0xff9b87, s * 0.405, 1.948, 0.546, 0.099, 0.067, 0.05);
  }
  for (let i = -2; i <= 2; i++) dot(navy, i * 0.106, 1.798 + 0.018 * i * i, 0.65, 0.029, 0.029, 0.03);
  taper(0xff8527, -0.125, 2, 0.837, 0.111, 0.61, 0.103, 0.55, PI / 2);
  for (let i = -1; i <= 1; i++) ball(navy, 0, 0.81 + i * 0.276, 0.715, 0.069, 0.069, 0.056);
  cyl(navy, 0, 2.51, 0, 0.74, 0.109, 0.74);
  cyl(navy, 0, 2.823, 0, 0.512, 0.625, 0.512);
  cyl(gold, 0, 2.66, 0, 0.52, 0.137, 0.52);
  ball(red, 0, 1.49, 0, 0.67, 0.161, 0.63);
  box(red, -0.37, 1.269, 0.617, 0.264, 0.655, 0.175, -0.29);
  pole(wood, 0.979, 1.293, 0, 0.05, 0.951, 0.05, -0.97);
  bake(man);
  pole(wood, -0.389, 0.22, 0, 0.052, 0.91, 0.052, 1.02);
  ball(red, -0.833, 0.466, 0, 0.211, 0.26, 0.186, 0.98);
  ball(red, -0.744, 0.665, 0, 0.104, 0.118, 0.11);
  const hand = bake(man, undefined, -0.63, 1.069, 0);
  const flakes = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.068),
    new T.MeshBasicMaterial({ color: 0xfaffff }),
    450,
  );
  snow.add(flakes);
  flakes.frustumCulled = false;
  const flake = new T.Object3D();
  const comet = new T.Group();
  scene.add(comet);
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.34 : 0.814;
    star[i ? 'lineTo' : 'moveTo'](r * sin((PI * i) / 5), r * cos((PI * i) / 5));
  }
  const face = new T.Mesh(
    new T.ExtrudeGeometry(star, { depth: 0.14, bevelSize: 0.05, bevelThickness: 0.04 }),
    new T.MeshBasicMaterial({ color: 0xffee68 }),
  );
  comet.add(face);
  for (let i = 0; i < 35; i++) {
    const r = 0.22 * (1 - i / 36);
    dot(i % 2 ? 0xffab29 : cream, -0.18 * i, 0.057 * i, 0, r * 1.2, r, r);
    dot(cream, -0.135 * i, 0.049 * i + 0.49 * sin(i * 2.45), 0, r * 0.41, r * 0.41, r * 0.41);
  }
  bake(comet, glow);
  return (state) => {
    const { id, elapsed: e, variant = 0 } = state;
    snow.visible = state.directed && id === 'neve';
    comet.visible = state.directed && id === 'tremnoite' && e >= 9;
    if (comet.visible) {
      const progress = (e - 9) / 5.8;
      comet.position.set(-11 + 28 * progress, 8.56 - 4.43 * progress + 0.32 * variant, -5.6);
      face.rotation.z = e * 2.13;
    }
    if (!snow.visible) return;
    const enter = T.MathUtils.smoothstep(e, 8.18, 10.87);
    man.position.set(12 - 8 * enter, 0.087, 1.794);
    man.rotation.y = -0.28 + 0.15 * sin(e * 2);
    hand.rotation.z = -0.42 + 0.46 * sin(e * 5);
    for (let i = 0; i < flakes.count; i++) {
      const angle = i * 2.4 + variant;
      flake.position.set(
        11 * sin(angle) + 0.55 * sin(2 * e + i) - 2,
        10 - ((i * 1.79 + e * (1.31 + 0.54 * cos(i))) % 10),
        5.6 * cos(i * 1.94),
      );
      flake.scale.setScalar(0.87 + 0.49 * sin(i * 4.1));
      flake.updateMatrix();
      flakes.setMatrixAt(i, flake.matrix);
    }
    flakes.instanceMatrix.needsUpdate = true;
  };
}
