import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos } = Math;
const ramp = (x, a, b) => T.MathUtils.smoothstep(x, a, b);
const bounce = (x, a, b) => {
  const u = T.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return 4 * u * (1 - u);
};

// Cross sections of a folded satin strip along a free-form bow.
function satin(path, width, tail = false) {
  const curve = new T.CatmullRomCurve3(path.map((v) => new T.Vector3(...v)));
  const xyz = [],
    triangles = [];
  for (let i = 0; i <= 32; i++) {
    const u = i / 32,
      p = curve.getPoint(u),
      tangent = curve.getTangent(u);
    const across = new T.Vector3(...(tail ? [1, 0, 0] : [0, 0.26, 1]));
    across.addScaledVector(tangent, -tangent.dot(across)).normalize();
    const normal = new T.Vector3().crossVectors(across, tangent);
    for (let j = 0; j < 5; j++) {
      const v = j / 2 - 1;
      const q = p
        .clone()
        .addScaledVector(across, v * width * (0.64 + 0.36 * sin(u * PI)))
        .addScaledVector(normal, 0.034 * (1 - v * v));
      if (tail && i === 32) q.addScaledVector(tangent, 0.12 * Math.abs(v));
      xyz.push(q.x, q.y, q.z);
      const k = i * 5 + j;
      if (i && j) triangles.push(k - 6, k - 1, k, k - 6, k, k - 5);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  return geo.toNonIndexed();
}

export function createBox(group, puppy) {
  const gift = new T.Group(),
    lid = new T.Group();
  group.add(gift);
  gift.add(lid);
  const red = 0xe3194d,
    pink = 0xff5370,
    gold = 0xffbb32,
    teal = 0x0096aa;
  const paint = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.37,
    metalness: 0.09,
    side: T.DoubleSide,
  });
  const parts = [];
  function add(geometry, color, x = 0, y = 0, z = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute('uv');
    g.translate(x, y, z);
    const count = g.attributes.position.count;
    const rgb = new Float32Array(3 * count),
      c = new T.Color(color);
    for (let i = 0; i < count; i++) c.toArray(rgb, i * 3);
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    parts.push(g);
  }
  const panel = (c, x, y, z, w, h, d, r = 0.036) => add(new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z);
  const bead = (c, x, y, z, w, h, d) => add(new T.SphereGeometry(1, 14, 10).scale(w, h, d), c, x, y, z);
  function bake(parent) {
    parent.add(new T.Mesh(mergeGeometries(parts), paint));
    parts.length = 0;
  }
  // Open well with wrapped corners and gold piping.
  panel(0x00657c, 0, 0.1, 0, 1.56, 0.18, 1.36);
  for (const sign of [-1, 1]) {
    panel(teal, 0, 0.67, 0.634 * sign, 1.56, 1.16, 0.1);
    panel(teal, 0.73 * sign, 0.67, 0, 0.1, 1.15, 1.32);
    panel(red, 0, 0.68, 0.69 * sign, 0.28, 1.18, 0.03);
    panel(red, 0.783 * sign, 0.68, 0, 0.03, 1.18, 0.28);
    for (const h of [0.17, 1.15]) {
      panel(gold, 0, h, 0.687 * sign, 1.53, 0.039, 0.028);
      panel(gold, 0.78 * sign, h, 0, 0.03, 0.039, 1.33);
    }
    for (const side of [-1, 1]) {
      panel(gold, 0.735 * side, 0.675, 0.643 * sign, 0.084, 1.15, 0.09);
      panel(pink, 0.109 * sign, 0.68, 0.707 * side, 0.023, 1.17, 0.009);
    }
    for (let i = 0; i < 3; i++) {
      const y = 0.35 + i * 0.31;
      const a = (i === 1 ? 0.57 : 0.404) * sign;
      add(new T.OctahedronGeometry(0.084).scale(0.8, 1.38, 0.41), 0xffe789, a, y, 0.686);
      add(new T.OctahedronGeometry(0.084).scale(0.41, 1.38, 0.8), 0xffe789, 0.78 * sign, y, a * 0.85);
      bead(0xd1fff7, (i === 1 ? 0.38 : 0.58) * sign, y, 0.687, 0.033, 0.033, 0.021);
    }
  }
  // A paw-print seal on the front of the present.
  bead(gold, 0, 0.7, 0.73, 0.291, 0.291, 0.056);
  bead(0x9a153e, 0, 0.7, 0.768, 0.236, 0.236, 0.043);
  bead(0xffdd69, 0, 0.643, 0.808, 0.119, 0.093, 0.031);
  for (const i of [-1, 0, 1])
    bead(0xffdd69, 0.112 * i, 0.813 - 0.049 * Math.abs(i), 0.805, 0.044, 0.054, 0.03);
  bake(gift);
  panel(0x08768a, 0, -0.06, 0, 1.72, 0.19, 1.51, 0.067);
  panel(0x20c5cb, 0, 0.024, 0, 1.73, 0.23, 1.53, 0.069);
  panel(gold, 0, -0.077, 0, 1.734, 0.046, 1.53);
  panel(red, 0, 0.018, 0, 0.283, 0.29, 1.55);
  panel(red, 0, 0.018, 0, 1.75, 0.29, 0.273);
  for (const d of [-1, 1]) {
    add(
      satin(
        [
          [0, 0.26, 0.01],
          [d * 0.35, 0.55, -0.04],
          [d * 0.63, 0.5, 0],
          [d * 0.6, 0.28, 0.02],
          [d * 0.33, 0.22, 0.04],
          [0, 0.31, 0.04],
        ],
        0.16,
      ),
      red,
    );
    add(
      satin(
        [
          [0, 0.24, 0.05],
          [d * 0.27, 0.23, 0.35],
          [d * 0.38, 0.17, 0.7],
          [d * 0.42, 0.078, 0.818],
          [d * 0.54, -0.19, 0.86],
        ],
        0.14,
        true,
      ),
      pink,
    );
  }
  panel(0xff335c, 0, 0.297, 0.046, 0.345, 0.32, 0.415, 0.112);
  bead(gold, 0, 0.298, 0.249, 0.089, 0.089, 0.039);
  bake(lid);
  const light = new T.PointLight(0xffb141, 0, 5);
  light.position.set(0, 1.54, 0.35);
  gift.add(light);
  const core = new T.Mesh(
    new T.BoxGeometry(1.415, 0.04, 1.225),
    new T.MeshBasicMaterial({ color: 0xfff6bb }),
  );
  core.position.y = 1.22;
  gift.add(core);
  const dog = puppy.root;
  const pool = new T.Mesh(
    new T.CircleGeometry(1.19, 36),
    new T.MeshBasicMaterial({ color: 0x48303a, transparent: true, opacity: 0.29, depthWrite: false }),
  );
  pool.rotation.x = -PI / 2;
  group.add(pool);
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 128;
  const ctx = glowCanvas.getContext('2d'),
    gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#fffbd8');
  gradient.addColorStop(0.42, '#ffc93399');
  gradient.addColorStop(1, '#ff9d0000');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(glowCanvas),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  gift.add(halo);
  const sparks = new T.InstancedMesh(new T.OctahedronGeometry(), new T.MeshBasicMaterial(), 96);
  const ribbons = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    360,
  );
  const tmp = new T.Object3D();
  for (const batch of [sparks, ribbons]) {
    batch.frustumCulled = false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(batch);
  }
  for (let i = 0; i < 96; i++) sparks.setColorAt(i, new T.Color(i % 4 < 2 ? 0xffea65 : 0xffffff));
  const colors = [0xff305e, 0xffbe24, 0x11dccc, 0xa861fa, 0xff8366, 0x519dfa];
  for (let i = 0; i < 360; i++)
    ribbons.setColorAt(i, new T.Color(colors[Math.floor(i / 18) % colors.length]));
  function burst(time, open, magic) {
    sparks.visible = magic > 0.001;
    if (sparks.visible) {
      for (let i = 0; i < 48; i++) {
        const phase = (0.61 * time + i * 0.617) % 1;
        const a = i * 2.4 + time * 0.7,
          r = 0.75 + 0.46 * phase + open * 1.3;
        const radius = 0.082 * magic * sin(PI * phase) * (0.78 + 0.22 * cos(i + time * 9));
        tmp.position.set(1 + r * cos(a), 1.08 + phase * (1.98 + open * 2.2), r * sin(a));
        for (let j = 0; j < 2; j++) {
          tmp.rotation.set(0, 0, (j * PI) / 2);
          tmp.scale.set(radius * 0.35, radius * 1.4, radius * 0.42);
          tmp.updateMatrix();
          sparks.setMatrixAt(i * 2 + j, tmp.matrix);
        }
      }
      sparks.instanceMatrix.needsUpdate = true;
    }
    ribbons.visible = open > 0;
    if (!ribbons.visible) return;
    for (let i = 0; i < 20; i++) {
      const a = 2.4 * i,
        speed = 4.7 + 1.64 * sin(i * 4);
      for (let j = 0; j < 18; j++) {
        const age = Math.max(0, open - j * 0.012);
        const d = age * (2.6 + 1.1 * sin(i));
        const twist = age * 15 + i;
        tmp.position.set(
          1 + d * cos(a) + 0.092 * sin(twist),
          1.3 + speed * age - 3.54 * age * age,
          d * sin(a) + 0.091 * cos(twist),
        );
        tmp.rotation.set(0.4 * sin(twist), twist, Math.atan2(-2.65 * cos(a), speed - 7.08 * age));
        const size = ramp(age, 0, 0.09) * (1 - ramp(age, 1.23, 1.78));
        tmp.scale.set(0.092 * size, 0.111 * size, size);
        tmp.updateMatrix();
        ribbons.setMatrixAt(i * 18 + j, tmp.matrix);
      }
    }
    ribbons.instanceMatrix.needsUpdate = true;
  }

  function draw(s, t, camera, shade) {
    // Use one continuous timeline so a choice can hold the shot indefinitely.
    const time = s.id === 'abrir' ? 30 + s.elapsed : Math.min(30, s.elapsed);
    const u = (a, b) => ramp(time, a, b);
    const arrive = u(0.45, 3.5),
      approach = u(7, 9.8),
      retreat = u(15, 16.2),
      returnToBox = u(22, 25.2);
    const sneeze = bounce(time, 14.3, 15.4),
      shake = u(16.8, 17.5) * (1 - u(20, 21.5));
    const peek = u(25, 30),
      open = Math.max(0, time - 30.2);
    const magic = 0.87 * sneeze + 0.41 * shake + 0.72 * peek + 0.28 * u(30.15, 30.4);
    const jump = bounce(time, 15, 16.2);
    const sniff = u(9.8, 10.4) * (1 - u(14.1, 14.8));
    const hop = bounce(time, 3.5, 4.41) + 0.38 * bounce(time, 4.41, 5.1) + 0.108 * bounce(time, 5.1, 5.53);
    const slide = s.variant === 1,
      skip = s.variant === 2;
    const x = 1 + (slide ? 7 : skip ? 5.5 : 0) * (1 - arrive) - 0.27 * hop;
    const y = slide
      ? 0
      : skip
        ? 1.35 * Math.abs(sin(PI * 3 * u(0.5, 3.5))) + 0.42 * hop
        : 6.7 * (1 - arrive * arrive) + 0.8 * hop;
    const lean = 0.12 * shake * sin(time * 16) + 0.14 * sneeze + 0.19 * hop;
    const squash = 0.19 * bounce(time, 13.63, 14.41) - 0.12 * sneeze + 0.09 * bounce(time, 3.38, 3.64);
    gift.position.set(x, 0.023 + y + 0.63 * Math.abs(lean), 0);
    gift.rotation.set(0, -0.33 + (1 - arrive) * 2 + 0.096 * shake * sin(time * 19), lean);
    gift.scale.set(1 + 0.38 * squash, 1 - squash, 1 + 0.38 * squash);
    pool.position.set(x, 0.028, 0);
    pool.material.opacity = 0.26 / (1 + y);
    lid.position.set(
      open * 2,
      1.374 + 0.36 * peek + 0.19 * sneeze + 6.6 * open - 1.51 * open * open,
      -0.32 * open,
    );
    lid.rotation.set(
      -0.09 * peek - open,
      open * 2,
      0.08 * shake * sin(time * 20) + 0.075 * peek - 2.94 * open,
    );
    light.intensity = magic * (6.3 + 0.79 * sin(time * 6) + 4 * u(30.21, 30.7));
    halo.position.set(0, 1.34, 0.79);
    halo.scale.set(2.56 + open, 1.12 + 2 * open, 1);
    halo.material.opacity = magic * 0.82;
    burst(time, open, magic);

    const walk = (approach > 0 && approach < 1) || (returnToBox > 0 && returnToBox < 1);
    const pose = jump ? 'pula' : walk ? 'walk' : sniff ? 'pega' : 'idle';
    const phase = jump ? (time - 15) / 1.2 : sniff * (0.25 + 0.034 * cos(time * 9));
    dog.position.set(
      -1.97 + 0.85 * approach - 1.06 * retreat + 1.15 * returnToBox - 0.28 * u(30.1, 30.57),
      jump * 1.03,
      -0.21 - 0.29 * approach + 0.17 * retreat - 0.13 * returnToBox,
    );
    dog.rotation.y =
      0.08 +
      0.87 * u(0.31, 2.47) +
      0.22 * approach -
      0.69 * retreat +
      0.48 * returnToBox -
      0.55 * u(18.9, 19.99) * (1 - u(20, 21.58));
    puppy.update(time, pose, phase);
    const head = puppy.grip.parent;
    head.rotation.x -=
      0.38 * u(1, 2.51) * (1 - u(2.51, 3.6)) * (slide || skip ? 0 : 1) + 0.35 * u(30.15, 30.73);
    head.rotation.z += 0.24 * bounce(time, 18.69, 21.38);
    shade.position.set(dog.position.x, 0.046, dog.position.z);
    shade.material.opacity = 0.43 / (1 + jump);
    const move = u(5.5, 11.7) - u(14.16, 15.68),
      close = u(21.3, 29.94) - u(30.04, 30.95);
    const rise = u(30.14, 30.86);
    const entry = 1 - u(0, 3.8);
    const focusX = -0.45 + 0.45 * move + 0.61 * close - 0.83 * entry;
    const focusY = 0.96 + 0.12 * move + 0.19 * close + 0.88 * rise + 0.71 * entry;
    camera.position.set(
      focusX + 1.64 * cos(time * 0.27) + 0.95 * move + 0.98 * close,
      2.34 - 0.68 * move - 0.38 * close + rise,
      7.27 - 2.39 * move - 2.02 * close + 0.95 * rise,
    );
    camera.fov = Math.max(43, (2 * Math.atan(0.5 / camera.aspect) * 180) / PI);
    camera.updateProjectionMatrix();
    camera.lookAt(focusX, focusY, 0);
  }
  return { draw };
}
