import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// A dollhouse set. Each group of matching shapes costs one draw call.
export function createRoom(room) {
  const batches = new Map(),
    transform = new T.Object3D();
  const cube = new RoundedBoxGeometry(1, 1, 1, 2, 0.085);
  const brick = new T.BoxGeometry(),
    oval = new T.SphereGeometry(0.5, 16, 12),
    rod = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const wood = 0xb7663c,
    dark = 0x72394a,
    cream = 0xffedc2,
    blue = 0x248595,
    mint = 0x75dfcd,
    red = 0xef5755,
    gold = 0xffb42e;
  function put(geo, c, x, y, z, w, h, d, roll = 0, yaw = 0, pitch = 0) {
    if (!batches.has(geo)) batches.set(geo, []);
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(pitch, yaw, roll, 'YXZ');
    transform.updateMatrix();
    batches.get(geo).push([transform.matrix.clone(), new T.Color(c)]);
  }
  const box = put.bind(null, cube),
    block = put.bind(null, brick),
    ball = put.bind(null, oval),
    tube = put.bind(null, rod);
  // Parquet, striped wallpaper, skirting and portrait rail.
  block(0xffd79a, 0, 3, -4.6, 18, 9, 0.25);
  for (let i = -18; i <= 18; i++) block(0xffe7b0, i * 0.48, 3, -4.46, 0.12, 8, 0.025);
  for (let i = 0; i < 19; i++)
    for (let j = -2; j < 2; j++) {
      const x = j * 5 + (i % 2) * 2.5;
      block(
        [0xdb8950, 0xefab6c, 0xe69f5e, 0xf0ac70][(i * 7 + j + 4) % 4],
        x,
        -0.067,
        i * 0.7 - 4.3,
        4.99,
        0.125,
        0.694,
      );
    }
  for (const side of [-1, 1]) {
    block(0xf3ba83, side * 7.1, 3, 0, 0.32, 8, 14);
    box(wood, side * 6.89, 0.25, 0, 0.12, 0.5, 15);
  }
  box(blue, 0, 0.55, -4.35, 16, 1.2, 0.18);
  for (let i = -14; i <= 14; i++) box(0x53a8a4, i * 0.5, 0.55, -4.2, 0.05, 1.1, 0.075);
  box(mint, 0, 1.18, -4.24, 16, 0.14, 0.3);
  box(0x275666, 0, 0.1, -4.14, 16, 0.19, 0.27);
  // Picture window and scalloped curtains
  box(wood, 0, 3.25, -4.2, 4.8, 3.72, 0.36);
  const sky = new T.Mesh(new T.PlaneGeometry(4.44, 3.37), new T.MeshBasicMaterial({ color: 0x85dcff }));
  sky.position.set(0, 3.25, -4);
  room.add(sky);
  for (const s of [-1, 1]) {
    ball(0x9cce56, s * 1.05, 2, -3.97, 2.35, 1.27, 0.08);
    ball(0x59af71, s * 1.6, 2.12, -3.92, 1.3, 1.9, 0.1);
    for (let i = 0; i < 4; i++)
      ball(0xffffff, s * 1.1 + 0.22 * i, 4.24 + Math.sin(i) * 0.09, -3.91, 0.65, 0.37, 0.1);
    for (let i = 0; i < 4; i++) {
      const x = s * (1.82 + i * 0.24);
      ball(i % 2 ? red : 0xff7f63, x, 4.01, -3.66, 0.54, 2.73, 0.38, s * 0.26);
      ball(i % 2 ? red : 0xff7f63, x, 2.12, -3.66, 0.49, 1.82, 0.36, -s * 0.22);
    }
    box(gold, s * 2.32, 2.79, -3.49, 1.07, 0.19, 0.48);
  }
  box(cream, 0, 3.26, -3.81, 0.13, 3.44, 0.16);
  box(cream, 0, 3.38, -3.81, 4.1, 0.125, 0.16);
  box(cream, 0, 1.56, -3.79, 5, 0.18, 0.53);
  box(dark, 0, 5.2, -3.76, 5.95, 0.12, 0.12);
  // Plush sofa and throw pillows
  for (const s of [-1, 1]) {
    tube(wood, s * 1.59, 0.19, -1.99, 0.23, 0.42, 0.23);
    box(blue, s * 1.78, 0.79, -2.6, 0.56, 0.97, 1.8);
    box(0x55bcb7, s * 0.81, 0.99, -3.18, 1.79, 1.61, 0.5, 0, 0, -0.09);
    box(0x80dfc9, s * 0.77, 0.67, -2.43, 1.55, 0.47, 1.32);
    box(s === 1 ? gold : red, s * 1.13, 1.23, -2.58, 0.81, 0.81, 0.39, s * 0.19, 0, -0.22);
    ball(cream, s * 1.13, 1.23, -2.37, 0.15, 0.15, 0.07);
  }
  box(blue, 0, 0.41, -2.52, 3.69, 0.46, 1.49);
  // Woven rug
  for (const [i, c] of [red, cream, 0xec7c3d, 0xffce64, 0xffe09c].entries())
    tube(c, 0, 0.002 + i * 0.002, 0.35, 6.5 - i * 0.33, 0.009, 4.3 - i * 0.27);
  for (let i = 0; i < 48; i++) {
    let a = (i * Math.PI) / 24;
    ball(cream, 3.24 * Math.cos(a), 0.013, 0.35 + 2.13 * Math.sin(a), 0.18, 0.043, 0.18);
  }
  // Bookcase, painted spines, pottery and clock
  box(dark, 4.1, 1.62, -3.75, 2.55, 3.3, 0.35);
  for (const s of [-1, 1]) box(wood, 4.1 + s * 1.18, 1.6, -3.36, 0.18, 3.21, 0.91);
  for (let i = 0; i < 4; i++) {
    const y = 0.16 + i;
    box(wood, 4.1, y, -3.34, 2.6, 0.16, 1);
    if (i < 3)
      for (let j = 0; j < 8; j++) {
        const h = 0.5 + 0.29 * (1 + Math.cos(j * 7 + i * 3)) * 0.5;
        box(
          [red, blue, cream, gold, mint, 0xb282dd][(j + i * 5) % 6],
          3.2 + j * 0.238,
          y + 0.08 + h / 2,
          -3.22,
          0.21,
          h,
          0.6,
          j === 7 ? -0.21 : 0,
        );
        box(cream, 3.2 + j * 0.238, y + 0.21, -2.91, 0.17, 0.045, 0.018);
      }
  }
  ball(red, 4.08, 3.95, -3.33, 1.51, 1.51, 0.48);
  ball(cream, 4.08, 3.95, -3.09, 1.29, 1.29, 0.1);
  box(dark, 4.08, 4.16, -3, 0.065, 0.45, 0.065);
  box(dark, 4.26, 3.88, -3, 0.42, 0.07, 0.04, -0.38);
  for (let i = 0; i < 12; i++)
    ball(
      wood,
      4.08 + 0.54 * Math.sin((i * Math.PI) / 6),
      3.95 + 0.54 * Math.cos((i * Math.PI) / 6),
      -3.018,
      0.068,
      0.068,
      0.04,
    );
  // Reading lamp, plant and framed print
  tube(dark, -2.58, 1.64, -2.87, 0.095, 3.22, 0.095);
  tube(wood, -2.58, 0.12, -2.87, 0.79, 0.2, 0.79);
  put(new T.CylinderGeometry(0.43, 0.72, 0.9, 20), gold, -2.58, 3.12, -2.87, 1, 1, 1);
  ball(cream, -2.58, 2.76, -2.87, 0.42, 0.43, 0.42);
  box(wood, -4.38, 3.37, -4.2, 2.32, 2.42, 0.23);
  box(cream, -4.38, 3.37, -4.06, 2.09, 2.18, 0.08);
  ball(red, -4.38, 3.21, -3.98, 0.98, 0.83, 0.08);
  for (let i = 0; i < 4; i++)
    ball(0xe58a39, -4.38 + (i - 1.5) * 0.36, 3.89 - 0.13 * Math.abs(i - 1.5), -3.98, 0.31, 0.41, 0.1);
  tube(blue, -5.2, 0.56, -1.87, 1.01, 1.13, 1.01);
  tube(mint, -5.2, 1.07, -1.87, 1.15, 0.23, 1.15);
  for (let i = -4; i <= 4; i++)
    ball(
      i % 2 ? 0x32976a : 0x6ec34f,
      -5.2 + i * 0.13,
      1.62 + 0.29 * Math.cos(i),
      -1.87 + 0.33 * Math.sin(i),
      0.48,
      1.67,
      0.47,
      -i * 0.3,
    );
  // Floor piano. The individual keys depress when Pipoca plays.
  box(dark, -3.28, 0.1, 0.13, 2.91, 0.21, 1.74);
  const keys = [red, 0xff8640, gold, 0x71c44d, 0x25b9bf, 0x5587e8, 0xad73e7].map((color, i) => {
    const key = new T.Mesh(cube, new T.MeshStandardMaterial({ color }));
    key.scale.set(0.37, 0.18, 1.52);
    key.position.set(-4.46 + 0.39 * i, 0.26, 0.13);
    room.add(key);
    return key;
  });
  for (const [geo, items] of batches) {
    const mesh = new T.InstancedMesh(geo, new T.MeshStandardMaterial(), items.length);
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    room.add(mesh);
  }
  const day = new T.Color(0x85dcff),
    nightSky = new T.Color(0x273274);
  return (night, key) => {
    sky.material.color.lerpColors(day, nightSky, night);
    keys.forEach((k, i) => {
      k.position.y = i === key ? 0.16 : 0.26;
      k.material.emissive.setHex(i === key ? 0xffcc7f : 0);
    });
  };
}
