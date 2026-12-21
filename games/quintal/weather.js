import * as T from 'three';
import { createBath } from './bath.js';
import { paint, instances, clamp, noise, fountain } from './weather-art.js';

const { sin, cos, PI } = Math;
const brown = 0x8c472b;

function canopy(parent) {
  const { egg, add, tube, bake } = paint();
  const center = -2.15;
  tube(0xe39f48, center - 0.48, 1.61, -0.12, 0.052, 3.35, 0.052, -0.21);
  egg(0x824b43, center - 0.8, 0.076, -0.12, 0.3, 0.11, 0.32);
  egg(0xffad21, center - 0.15, 3.35, -0.12, 0.108, 0.158, 0.108);
  const colors = [0xf44657, 0xff8832, 0xffdb37, 0x61c948, 0x23c7c4, 0x3973ed, 0x9967ff, 0xf65c93];
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8;
    const cap = new T.SphereGeometry(1, 5, 8, a, PI / 8, 0, PI / 2);
    // The underside needs its own winding for a low camera under the rim.
    add(cap, colors[i % 8], center - 0.15, 2.56, -0.12, 1.55, 0.82, 1.55, 0.06);
    const theta = a + PI / 16;
    egg(
      colors[i % 8],
      center - 0.15 - 1.48 * cos(theta),
      2.55 - 0.089 * cos(theta),
      -0.12 + 1.48 * sin(theta),
      0.32,
      0.164,
      0.079,
      0,
      0,
      PI / 2 - theta,
    );
    egg(
      0xfff4d2,
      center - 0.15 - 1.55 * cos(a),
      2.53 - 0.093 * cos(a),
      -0.12 + 1.55 * sin(a),
      0.049,
      0.065,
      0.049,
    );
  }
  const roof = bake(parent);
  roof.material.side = T.DoubleSide;
}

function puddles(parent) {
  const { egg, bake } = paint();
  const wet = [
    [1.9, 0.7, 1.4, 0.92],
    [-1.6, 1.78, 0.93, 0.38],
    [3, -1.93, 1.31, 0.57],
    [-0.43, -1.4, 0.62, 0.29],
    [-3.35, 0.54, 0.62, 0.36],
  ];
  wet.forEach(([x, z, w, d], j) => {
    const mud = j === 0;
    const edge = mud ? 0x673224 : 0x319aca,
      inner = mud ? 0xa55c31 : 0x76d8f1;
    egg(edge, x, 0.014, z, w, 0.019, d);
    egg(inner, x, 0.029, z, w * 0.94, 0.014, d * 0.93);
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5;
      const s = 0.13 + noise(i) * 0.27;
      const px = x + w * sin(a) * 0.86,
        pz = z + d * cos(a) * 0.86;
      egg(edge, px, 0.015, pz, s, 0.015, s * 0.71);
      egg(inner, px, 0.023, pz, s * 0.91, 0.013, s * 0.62);
      egg(mud ? 0xe59852 : 0xcdffff, px, 0.037, pz, s * 0.38, 0.005, 0.024);
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 2.39;
      egg(inner, x + w * 1.22 * cos(a), 0.016, z + d * 1.34 * sin(a), 0.042 + noise(i) * 0.064, 0.015, 0.05);
    }
  });
  const pools = bake(parent);
  pools.material.roughness = 0.19;
  const rings = instances(
    parent,
    new T.RingGeometry(0.86, 1, 18),
    new T.MeshBasicMaterial({ color: 0xe3ffff, transparent: true, opacity: 0.55, depthWrite: false }),
    20,
  );
  return (t, amount) => {
    pools.visible = amount > 0.02;
    rings.mesh.visible = amount > 0.5;
    for (let i = 0; i < 20; i++) {
      const [x, z, w, d] = wet[i % wet.length],
        a = i * 2.399,
        r = 0.05 + 0.66 * noise(i);
      const u = (t * 1.54 + noise(i + 55)) % 1;
      const radius = 0.014 + 0.19 * u;
      rings.set(i, x + w * r * cos(a), 0.052, z + d * r * sin(a), radius, radius, 1, 0, -PI / 2);
    }
  };
}

function storm(parent) {
  const { egg, bake } = paint();
  for (let j = -3; j <= 3; j++) {
    const x = j * 2.17,
      z = -3.51 + cos(j * 8);
    egg(0x8795bf, x, 4.38, z, 2.4, 0.72, 1.35);
    for (let i = -2; i <= 2; i++) {
      egg(
        i % 2 ? 0x9aa8cc : 0xb6c6e2,
        x + i * 0.63,
        4.61 + 0.48 * noise(j * 9 + i),
        z + 0.5,
        0.93,
        1.21,
        1.07,
      );
    }
  }
  const clouds = bake(parent);
  const drops = instances(
    parent,
    new T.CylinderGeometry(0.55, 1, 1, 4, 1, true),
    new T.MeshBasicMaterial({ color: 0xa7e6ff, transparent: true, opacity: 0.71, depthWrite: false }),
    340,
  );
  const rainData = Array.from({ length: 340 }, (_, i) => [
    noise(i) * 12 - 6,
    noise(i + 390) * 8 - 5,
    noise(i + 711),
    noise(i + 1080),
  ]);
  const pools = puddles(parent);
  return (t, amount) => {
    clouds.position.set(0.47 * sin(t * 0.78), 0.125 * sin(t * 0.93) + (1 - amount) * 2, 0);
    drops.mesh.count = Math.floor(340 * amount);
    for (let i = 0; i < drops.mesh.count; i++) {
      const [x, z, s, offset] = rainData[i];
      const y = 5 * (1 - ((t * (1.55 + 0.62 * s) + offset) % 1));
      const px = x + y * 0.116;
      const under = y < 2.78 && (px + 2.3) ** 2 + (z + 0.12) ** 2 < 2.38;
      const r = under ? 0 : 0.007 + s * 0.009;
      drops.set(i, px, y, z, r, r * 17, r, -0.116);
    }
    pools(t, amount);
  };
}

function stains(puppy) {
  const { egg, bake } = paint();
  const head = puppy.grip.parent;
  // Splotches follow the forehead tilt, cheeks and bandanna.
  for (const [x, y, z, r] of [
    [-0.18, 0.39, 0.353, 0.158],
    [-0.34, 0.33, 0.32, 0.078],
    [-0.06, 0.325, 0.476, 0.058],
    [0.42, -0.18, 0.39, 0.113],
    [0.325, -0.225, 0.48, 0.063],
    [-0.31, -0.204, 0.588, 0.071],
    [0.072, -0.15, 0.774, 0.038],
    [0.27, 0.44, 0.224, 0.095],
  ]) {
    egg(brown, x, y, z, r, r * 0.86, r * 0.61);
    egg(0xab6436, x - r * 0.26, y + r * 0.38, z + r * 0.37, r * 0.39, r * 0.22, r * 0.21);
  }
  const face = bake(head);
  const torso = head.parent.parent;
  egg(brown, -0.36, 0.04, 0.33, 0.13, 0.21, 0.14, 0.42);
  egg(brown, 0.38, 0.05, 0.25, 0.135, 0.11, 0.13);
  egg(brown, 0.12, -0.17, 0.672, 0.111, 0.13, 0.1);
  egg(brown, -0.24, -0.09, 0.6, 0.072, 0.08, 0.064);
  const body = bake(torso);
  return (on) => (face.visible = body.visible = on);
}

export function createWeather(group, puppy) {
  const outside = new T.Group(),
    inside = new T.Group();
  group.add(outside, inside);
  const clouds = storm(outside),
    dirt = stains(puppy),
    splash = fountain(outside, brown),
    bath = createBath(inside, puppy);
  canopy(outside);
  function hide() {
    inside.visible = outside.visible = false;
    dirt(false);
    bath.hide();
  }
  hide();
  return {
    hide,
    update(t, dt, state) {
      const { id, elapsed, p } = state;
      const indoor = ['lavar', 'espuma', 'mergulho', 'secador'].includes(id);
      inside.visible = indoor;
      outside.visible = !indoor;
      if (indoor) {
        dirt(
          state.dirty &&
            (id === 'lavar' || (id === 'espuma' && elapsed < 1.4) || (id === 'mergulho' && elapsed < 2.1)),
        );
        bath.update(t, state);
      } else {
        bath.hide();
        dirt(id === 'poca' && elapsed >= 1.7);
        clouds(t, id === 'chuva' ? clamp(p * 2.15) : 1);
        const time = elapsed < 3.8 ? elapsed - 1.7 : elapsed < 5.9 ? elapsed - 3.8 : elapsed - 5.9;
        splash(1.9, 0.056, 0.7, id === 'poca' ? time : -1, 1.13);
      }
    },
  };
}
