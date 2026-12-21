import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const clamp = (v) => Math.min(1, Math.max(0, v));
export const noise = (i) => (((Math.sin(i * 192.13 + 15) * 18223.37) % 1) + 1) % 1;

// One draw call per joint. Keep even the tiny accent colors as vertex data.
export function paint() {
  const pieces = [];
  const tint = new T.Color();
  function add(g, color, x, y, z, w = 1, h = 1, d = 1, roll = 0, pitch = 0, yaw = 0) {
    g.scale(w, h, d).rotateX(pitch).rotateZ(roll).rotateY(yaw).translate(x, y, z);
    tint.set(color);
    const { normal } = g.attributes;
    const rgb = new Float32Array(normal.count * 3);
    for (let i = 0; i < normal.count; i++) {
      const k = 0.88 + 0.12 * normal.getY(i);
      rgb.set([tint.r * k, tint.g * k, tint.b * k], 3 * i);
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    pieces.push(g);
  }
  function egg(color, x, y, z, w, h, d, ...angles) {
    const n = Math.max(w, h, d) > 0.45 ? 20 : Math.max(w, h, d) > 0.115 ? 12 : 8;
    add(new T.SphereGeometry(1, n, n / 2 + 1), color, x, y, z, w, h, d, ...angles);
  }
  function tube(...args) {
    add(new T.CylinderGeometry(1, 1, 1, 18), ...args);
  }
  function bake(parent) {
    const mesh = new T.Mesh(
      mergeGeometries(pieces),
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }),
    );
    parent.add(mesh);
    pieces.length = 0;
    return mesh;
  }
  return { add, egg, tube, bake };
}

// Moving particles share one geometry and one reusable transform.
export function instances(parent, geom, material, count) {
  const mesh = new T.InstancedMesh(geom, material, count);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const pose = new T.Object3D();
  parent.add(mesh);
  function set(i, x, y, z, w, h = w, d = w, roll = 0, pitch = 0) {
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    pose.rotation.set(pitch, 0, roll);
    pose.updateMatrix();
    mesh.setMatrixAt(i, pose.matrix);
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { mesh, set };
}

export function fountain(parent, color) {
  const spray = instances(
    parent,
    new T.SphereGeometry(1, 7, 5),
    new T.MeshStandardMaterial({ color, roughness: 0.25 }),
    56,
  );
  return (x, y, z, time, size) => {
    spray.mesh.visible = time >= 0 && time < 1.25;
    if (!spray.mesh.visible) return;
    for (let i = 0; i < 56; i++) {
      const a = i * 2.4;
      const u = clamp((time - noise(i) * 0.16) / (0.62 + noise(i + 10) * 0.45));
      const r = (0.45 + u * (0.75 + noise(i + 20) * 1.16)) * size;
      const s = (0.035 + noise(i + 30) * 0.085) * Math.sin(Math.PI * u) ** 0.35 * size;
      spray.set(
        i,
        x + Math.sin(a) * r,
        y + u * (1 - u) * (3 + noise(i + 80) * 5.8) * size,
        z + Math.cos(a) * r * 0.8,
        s,
        s * (1 + Math.abs(1 - 2 * u)),
        s,
        -Math.sin(a) * u * 1.7,
      );
    }
  };
}
