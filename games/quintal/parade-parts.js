import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const tau = Math.PI * 2;
export function smooth(u) {
  const x = Math.min(1, Math.max(0, u));
  return x * x * (3 - 2 * x);
}
export function node(parent, x = 0, y = 0, z = 0) {
  const group = new T.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

// Construct each independently moving piece once, then batch the primitive shapes.
export function workshop() {
  const pieces = [];
  function put(g, color, x, y, z, rz = 0, rx = 0, ry = 0) {
    g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x, y, z);
    const tint = new T.Color(color);
    const rgb = new Float32Array(3 * g.attributes.position.count);
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i);
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    pieces.push(g);
  }
  function oval(c, x, y, z, w, h = w, d = w, rz = 0, rx = 0, ry = 0) {
    const n = w > 0.2 ? 14 : 8;
    put(new T.SphereGeometry(1, n, n * 0.65).scale(w, h, d), c, x, y, z, rz, rx, ry);
  }
  function rod(c, x, y, z, r, h, rz = 0, rx = 0, rBottom = r) {
    put(new T.CylinderGeometry(r, rBottom, h, r > 0.18 ? 24 : 10), c, x, y, z, rz, rx);
  }
  function box(c, x, y, z, w, h, d, rz = 0, rx = 0) {
    put(new T.BoxGeometry(w, h, d), c, x, y, z, rz, rx);
  }
  function ring(c, x, y, z, r, d, rx = 0) {
    put(new T.TorusGeometry(r, d, 6, 28), c, x, y, z, 0, rx);
  }
  function tube(c, r, points) {
    put(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        points.length * 3,
        r,
        6,
      ),
      c,
      0,
      0,
      0,
    );
  }
  function bake(parent, count = 0, lit = true) {
    const geometry = mergeGeometries(pieces);
    pieces.length = 0;
    const mat = lit
      ? new T.MeshLambertMaterial({ vertexColors: true })
      : new T.MeshBasicMaterial({ vertexColors: true });
    const mesh = count ? new T.InstancedMesh(geometry, mat, count) : new T.Mesh(geometry, mat);
    if (count) {
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    }
    parent.add(mesh);
    return mesh;
  }
  return { oval, rod, box, ring, tube, bake };
}
