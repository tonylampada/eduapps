import * as T from 'three';
const { sin, cos, PI } = Math;
const ease = (x) => T.MathUtils.smoothstep(x, 0, 1);
const palette = [0xff425d, 0xff8a24, 0xffdb3d, 0x4cda87, 0x00c3f0, 0x8a67ee, 0xff65b6];
const up = new T.Vector3(0, 1, 0);
const white = 0xfff6d7;

function line(parent, color, r = 0.022) {
  const mesh = new T.Mesh(new T.CylinderGeometry(r, r, 1, 7), new T.MeshBasicMaterial({ color }));
  const axis = new T.Vector3();
  parent.add(mesh);
  return (from, to) => {
    axis.subVectors(to, from);
    mesh.position.lerpVectors(from, to, 0.5);
    mesh.scale.y = axis.length();
    mesh.quaternion.setFromUnitVectors(up, axis.normalize());
  };
}

// A strip of cloth with a pinned first point. Substeps keep gravity and
// the distance constraints stable even on a heavily loaded tablet.
function ribbon(parent) {
  const n = 42,
    segment = 0.096;
  const nodes = Array.from({ length: n }, () => new T.Vector3());
  const old = nodes.map((p) => p.clone());
  const vertices = new T.BufferAttribute(new Float32Array(6 * n), 3);
  const colors = [],
    index = [];
  for (let i = 0; i < n; i++) {
    const c = new T.Color(palette[Math.floor(i / 6)]);
    colors.push(c.r, c.g, c.b, c.r * 0.72, c.g * 0.72, c.b * 0.72);
    const k = 2 * i;
    if (i) index.push(k - 2, k - 1, k, k, k - 1, k + 1);
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(index);
  geo.setAttribute('position', vertices);
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }));
  mesh.frustumCulled = false;
  parent.add(mesh);
  const delta = new T.Vector3(),
    vel = new T.Vector3(),
    pin = new T.Vector3();
  return (point, t, dt, wind, reset) => {
    if (reset || nodes[0].distanceTo(point) > 1.6) {
      nodes.forEach((v, i) => {
        v.copy(point);
        v.x -= i * segment * 0.8;
        v.y -= i * segment * 0.6;
        old[i].copy(v);
      });
    }
    pin.copy(nodes[0]);
    const steps = Math.max(1, Math.ceil(dt * 90)),
      h = dt / steps;
    for (let j = 0; j < steps; j++) {
      nodes[0].lerpVectors(pin, point, (j + 1) / steps);
      for (let i = 1; i < n; i++) {
        const v = nodes[i];
        vel.subVectors(v, old[i]).multiplyScalar(Math.exp(-h * 3));
        old[i].copy(v);
        v.add(vel);
        v.x -= h * h * wind * (1 + 0.21 * cos(t * 5 - i * 0.2));
        v.y += h * h * (-8 + 13 * sin(t * 4 - i * 0.29));
        v.z += h * h * 7 * cos(t * 3 - i * 0.22);
      }
      for (let k = 0; k < 6; k++)
        for (let i = 1; i < n; i++) {
          const v = nodes[i],
            a = nodes[i - 1];
          delta.subVectors(v, a);
          delta.multiplyScalar((1 - segment / Math.max(0.0001, delta.length())) * (i === 1 ? 1 : 0.5));
          v.sub(delta);
          if (i !== 1) a.add(delta);
          v.y = Math.max(0.09, v.y);
        }
    }
    nodes.forEach((v, i) => {
      delta.subVectors(nodes[Math.min(n - 1, i + 1)], nodes[Math.max(0, i - 1)]).normalize();
      const w = 0.082 + 0.022 * sin(6 * t - i * 0.4);
      vertices.setXYZ(2 * i, v.x - w * delta.y, v.y + w * delta.x, v.z + 0.025);
      vertices.setXYZ(2 * i + 1, v.x + w * delta.y, v.y - w * delta.x, v.z - 0.025);
    });
    vertices.needsUpdate = true;
  };
}

export function createFlight(group, puppy) {
  const sphere = new T.SphereGeometry(1, 22, 16);
  function part(parent, c, x, y, z, w, h, d, geometry = sphere) {
    const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color: c }));
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function child() {
    const o = new T.Group();
    group.add(o);
    return o;
  }
  const kite = child(),
    balloon = child(),
    tree = child(),
    bird = child(),
    cloth = child();
  const sail = new T.BufferGeometry();
  const points = [
    [0, 0.92, 0],
    [0.79, 0.16, 0],
    [0, -1, 0],
    [-0.79, 0.16, 0],
  ];
  const data = [],
    colors = [];
  for (let i = 0; i < 4; i++) {
    data.push(...points[i], 0, 0.12, 0.21, ...points[(i + 1) % 4]);
    const c = new T.Color([0xff4c42, 0xffba16, 0x12bbce, 0x8e6bff][i]);
    for (let j = 0; j < 3; j++) colors.push(c.r, c.g, c.b);
  }
  sail.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  sail.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  sail.computeVertexNormals();
  kite.add(new T.Mesh(sail, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })));
  for (let i = 0; i < 4; i++)
    line(kite, white, 0.018)(new T.Vector3(...points[i]), new T.Vector3(...points[(i + 1) % 4]));
  part(kite, white, 0, 0.11, 0.2, 0.21, 0.21, 0.042);
  part(kite, 0xf74750, 0, 0.11, 0.24, 0.128, 0.128, 0.044);
  const silk = ribbon(cloth);
  const bulb = part(balloon, 0xf72245, 0, 0, 0, 0.69, 0.86, 0.69);
  bulb.material.roughness = 0.22;
  part(balloon, 0xffb4ab, -0.3, 0.4, 0.48, 0.09, 0.2, 0.047).rotation.z = -0.6;
  part(balloon, 0xdd2149, 0, -0.86, 0, 0.12, 0.16, 0.12, new T.ConeGeometry(1, 1, 12));
  const string = line(group, white, 0.018),
    tip = new T.Vector3(),
    base = new T.Vector3(),
    mouth = new T.Vector3();
  // A forked fruit tree and the little blue bird that frees the ribbon.
  tree.position.set(-3.1, 0, -0.65);
  part(tree, 0x995132, 0, 1.29, 0, 0.26, 2.7, 0.26, new T.CylinderGeometry(0.73, 1, 1, 12));
  part(tree, 0xa76439, 0.72, 1.91, 0.28, 0.96, 0.12, 0.13).rotation.z = 0.33;
  for (let i = 0; i < 6; i++) {
    const a = (2 * PI * i) / 6;
    part(
      tree,
      i % 2 ? 0x63bd48 : 0x87cf36,
      -0.4 + 0.68 * cos(a),
      3.12 + 0.48 * sin(a),
      -0.29 + 0.17 * cos(a * 2),
      0.91,
      0.92,
      0.86,
    );
    part(tree, 0xff663e, -0.35 + 0.82 * cos(a), 3.13 + 0.67 * sin(a), 0.54, 0.12, 0.13, 0.12);
  }
  part(bird, 0x16acdd, 0, 0, 0, 0.26, 0.27, 0.23);
  part(bird, white, 0.038, -0.08, 0.12, 0.2, 0.15, 0.14);
  part(bird, 0xff9c21, 0.17, 0.018, 0.21, 0.14, 0.047, 0.09);
  const wings = [];
  for (const s of [-1, 1]) {
    part(bird, 0x23253d, 0.06 + s * 0.092, 0.085, 0.207, 0.032, 0.048, 0.025);
    wings.push(part(bird, 0x1d72c8, s * 0.25, -0.02, -0.033, 0.2, 0.064, 0.124));
  }
  let guiding = false,
    influence = 0,
    previous;
  const target = new T.Vector3();
  const glow = new T.InstancedMesh(
    new T.OctahedronGeometry(0.043),
    new T.MeshBasicMaterial({ color: 0xfff395 }),
    32,
  );
  glow.frustumCulled = false;
  cloth.add(glow);
  const spark = new T.Object3D();
  const trail = Array.from({ length: 32 }, () => new T.Vector3());
  return {
    guide(point) {
      guiding = !!point;
      if (point)
        target.set(T.MathUtils.clamp(point.x, -3.5, 3.5), T.MathUtils.clamp(point.y, 1.25, 4.15), -0.4);
    },
    update(t, dt, s) {
      const { id, p, episode } = s;
      const flying = episode === 'pipa';
      kite.visible = cloth.visible = flying;
      balloon.visible = tree.visible = bird.visible = !flying;
      puppy.grip.getWorldPosition(mouth);
      mouth.y += 0.074;
      mouth.z -= 0.18;
      if (flying) {
        const lazy = id === 'brisa',
          loop = id === 'espiral',
          lift = id === 'disparada' || id === 'rajada';
        const power =
          (lift ? ease(p / 0.46) : ['lacos', 'espiral'].includes(id) ? 1 : 0) *
          (s.branch === 'rajada' ? 0.7 : 1);
        const a = t * (lazy ? 0.87 : 1.76);
        kite.position.set(
          loop ? 2.55 * sin(4 * PI * p) : 1.28 + 0.88 * sin(a),
          loop ? 3.56 + 0.78 * sin(8 * PI * p) : 3.02 + power * 1.01 + 0.31 * cos(a * 1.4),
          -0.55 + 0.5 * sin(a * 0.8),
        );
        influence += (Number(guiding) - influence) * (1 - Math.exp(-dt * (guiding ? 14 : 2.5)));
        if (s.film) {
          // All three shots meet at the same point on the figure eight.
          const cast = lift ? 1 - ease(p) : 0;
          const fly = id === 'longe' ? ease(p / 0.68) : 0;
          kite.position.set(
            1.94 * cast + (loop ? 2.55 * sin(2 * PI * p) : 0) + 17 * fly,
            3.63 - 0.76 * cast + (loop ? 0.68 * sin(4 * PI * p) : 0) + 4.6 * fly,
            -0.49 - 1.4 * fly,
          );
        }
        kite.position.lerp(target, influence);
        glow.visible = influence > 0.02 || s.surprise;
        if (glow.visible) {
          for (let i = trail.length - 1; i >= 0; i--) {
            const v = trail[i];
            if (!previous || previous.episode !== episode || !i) v.copy(kite.position);
            else v.lerp(trail[i - 1], 1 - Math.exp(-dt * 32));
            spark.position.copy(v);
            spark.position.x += 0.17 * sin(i * 2.4 + t);
            spark.position.y += 0.24 * cos(i * 4 + t) - i * 0.015;
            spark.scale.setScalar((1 - i / 32) * (1.4 + sin(i + 6 * t)));
            spark.updateMatrix();
            glow.setMatrixAt(i, spark.matrix);
          }
          glow.instanceMatrix.needsUpdate = true;
        }
        kite.rotation.set(0.07 * cos(a), 0.14 * sin(a), -0.34 * cos(a));
        kite.localToWorld(tip.set(0, -1, 0));
        silk(tip, t, dt, lazy ? 5 : 17 + power * 9, previous?.episode !== episode);
        kite.localToWorld(tip.set(0, 0.12, 0.21));
        if (s.film && id === 'longe') {
          // The free end of the line trails the kite instead of stretching.
          const free = ease(p / 0.52);
          mouth.lerp(tip, free);
          mouth.x -= 2.7 * free;
          mouth.y -= 1.72 * free;
        }
        string(mouth, tip);
      } else {
        const ascending = ['voando', 'pouso', 'telhado', 'copas'].includes(id);
        const reach =
          id === 'voando' ? ease(p / 0.19) : id === 'fitinha' ? ease(p / 0.58) : ascending ? 1 : 0;
        const release =
          id === 'passaro' ? ease((p - 0.15) / 0.63) : ['fugitivo', 'cacada', 'fitinha'].includes(id) ? 1 : 0;
        const chase = id === 'cacada' ? p : 0;
        bird.position.set(
          -1.86 + release * (2.4 + 1.2 * sin(t * 2)),
          2.42 + 0.046 * sin(t * 5) + release * (0.86 + 0.48 * cos(t * 3)),
          -0.3,
        );
        wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.24 + release * 0.94 * sin(t * 19))));
        base.set(
          -1.43 + release * 2.88 + chase * 2.4,
          0.0 + 1.87 + 0.13 * cos(2 * t) + 0.21 * release * sin(4 * t),
          0.08,
        );
        if (s.film) base.set(-1.53, 2.16, -0.36);
        base.lerp(mouth, reach);
        balloon.position.set(
          base.x + 0.35 * sin(t * 2) + 1.1 * reach,
          base.y + 1.52 + 0.1 * cos(t * 3),
          base.z - 0.21,
        );
        if (s.film && id === 'telhado') {
          const free = ease((p - 0.81) / 0.19);
          balloon.position.y += 7 * free;
          balloon.position.x += 2.3 * free;
          base.y += 7 * free;
          base.x += 2.3 * free;
        }
        balloon.rotation.z = -0.23 * sin(t * 2);
        balloon.localToWorld(tip.set(0, -0.87, 0));
        string(base, tip);
      }
      previous = s;
    },
  };
}
