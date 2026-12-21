import * as T from 'three';
import { paint, instances, noise, clamp, fountain } from './weather-art.js';
const { sin, cos, PI } = Math;
const aqua = 0x20b9c9,
  cream = 0xfff5df,
  gold = 0xffaa24,
  red = 0xff4a69,
  navy = 0x2e3965;
const white = 0xf5fcff;

function basin(group) {
  const { add, tube, egg, bake } = paint();
  // Rolled enamel rim and a brass paw print.
  add(new T.CylinderGeometry(1, 0.81, 1, 52), aqua, 0, 0.472, 0, 1.84, 0.621, 1.21);
  for (const [y, w, d, r, color] of [
    [0.182, 1.5, 0.99, 0.041, 0x18768b],
    [0.63, 1.78, 1.17, 0.023, 0x8cffed],
    [0.781, 1.84, 1.21, 0.069, cream],
  ]) {
    add(new T.TorusGeometry(1, r, 8, 56), color, 0, y, 0, w, d, 1.42, 0, PI / 2);
  }
  for (const s of [-1, 1]) {
    egg(gold, s * 1.12, 0.147, 0.48, 0.21, 0.145, 0.209);
    egg(0xffda55, s * 1.12, 0.231, 0.48, 0.194, 0.067, 0.205);
  }
  tube(0x71edfa, 0, 0.739, 0, 1.82, 0.109, 1.2);
  egg(0x18768b, 0, 0.441, 1.128, 0.301, 0.235, 0.074, -0.05, -0.2);
  egg(cream, 0, 0.441, 1.145, 0.269, 0.215, 0.076, -0.05, -0.2);
  egg(gold, 0, 0.394, 1.212, 0.115, 0.079, 0.032);
  for (let i = -1; i <= 1; i++)
    egg(gold, i * 0.122, 0.531 - 0.046 * Math.abs(i), 1.225, 0.047, 0.059, 0.036, -i * 0.6);
  // Brass pipe with candy-striped hot and cold taps.
  tube(gold, -1.38, 1.01, -0.56, 0.071, 0.866, 0.071);
  add(new T.TorusGeometry(0.216, 0.069, 9, 20, PI), gold, -1.38, 1.429, -0.342, 1, 1, 1, 0, 0, PI / 2);
  tube(0xf59e20, -1.38, 1.413, -0.126, 0.089, 0.094, 0.089);
  for (const s of [-1, 1]) {
    tube(gold, -1.38 + s * 0.237, 0.957, -0.546, 0.052, 0.286, 0.052);
    tube(cream, -1.38 + s * 0.237, 1.106, -0.546, 0.103, 0.067, 0.103);
    egg(s === 1 ? red : 0x388cec, -1.38 + s * 0.237, 1.152, -0.546, 0.126, 0.057, 0.107);
  }
  for (let i = 0; i < 2; i++) {
    const x = 1.66 + 0.389 * i,
      h = 0.61 + 0.28 * i,
      z = 0.54 - 0.44 * i;
    const bottle = i ? 0x7062ee : 0xff6692;
    tube(bottle, x, h * 0.46, z, 0.205, h * 0.78, 0.205);
    egg(bottle, x, h * 0.81, z, 0.207, 0.179, 0.207);
    tube(cream, x, h + 0.088, z, 0.105, 0.154, 0.105);
    egg(cream, x, h + 0.168, z, 0.172, 0.042, 0.078);
    egg(cream, x, h * 0.47, z + 0.187, 0.123, 0.132, 0.045);
    egg(bottle, x, h * 0.47, z + 0.232, 0.07, 0.073, 0.015);
  }
  bake(group);
  // A rubber duck floats on the left.
  egg(0xffc41a, 0, 0, 0, 0.26, 0.17, 0.192);
  egg(0xffdd2a, 0.082, 0.172, 0.028, 0.164, 0.16, 0.16);
  egg(0xff9320, 0.201, 0.126, 0.149, 0.135, 0.046, 0.099);
  egg(navy, 0.118, 0.219, 0.177, 0.026, 0.033, 0.022);
  egg(white, 0.111, 0.23, 0.193, 0.009, 0.01, 0.009);
  egg(0xffab16, -0.062, 0.024, 0.166, 0.143, 0.087, 0.043, -0.3);
  egg(gold, -0.222, 0.058, -0.01, 0.093, 0.075, 0.087, -0.42);
  return bake(group);
}

function fuzz(head) {
  const { egg, bake } = paint();
  for (let i = 0; i < 30; i++) {
    const a = PI * ((i / 29) * 1.32 - 0.66);
    const r = 0.205 + 0.092 * noise(i);
    const color = [0xffae42, 0xffc151, 0xffd475, 0xffad32][i % 4];
    egg(color, 0.738 * sin(a), 0.64 * cos(a), -0.036 + 0.122 * sin(i * 2.4), r, r * 1.13, r, -a);
    egg(
      color,
      0.814 * sin(a),
      0.728 * cos(a),
      0.028 + 0.064 * sin(i),
      r * 0.44,
      r * 1.52,
      r * 0.57,
      -a - 0.35,
    );
  }
  for (let i = -3; i <= 3; i++) {
    egg(0xffb747, i * 0.143, 0.58 - 0.016 * i * i, 0.284, 0.149, 0.153, 0.127);
  }
  const hair = bake(head);
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 34) * 0.59,
      s = 0.097 + 0.133 * noise(i);
    egg(
      i % 3 ? white : 0xd8f7ff,
      r * cos(a),
      0.576 + 0.46 * (0.57 - r) + noise(i + 17) * 0.21,
      r * sin(a) * 0.78,
      s,
      s,
      s,
    );
  }
  const shampoo = bake(head);
  // A crescent of bubbles below the muzzle leaves the mouth visible.
  for (let i = 0; i < 25; i++) {
    const a = (i / 24 - 0.5) * 2.94,
      r = 0.075 + noise(i) * 0.075;
    egg(i % 2 ? 0xe5faff : white, 0.384 * sin(a), -0.259 - 0.288 * cos(a), 0.602 + 0.153 * cos(a), r, r, r);
  }
  for (let i = 0; i < 12; i++) {
    const a = i * 2.41,
      r = 0.058 + noise(i) * 0.045;
    egg(white, 0.246 * sin(a), -0.579 - 0.12 * cos(a), 0.728 + noise(i + 31) * 0.107, r, r, r);
  }
  const beard = bake(head);
  return { hair, shampoo, beard };
}

function dryer(parent) {
  const { add, egg, tube, bake } = paint();
  egg(red, 0.068, 0, 0, 0.46, 0.335, 0.321);
  tube(red, 0.104, -0.403, 0, 0.122, 0.567, 0.126, 0.22);
  egg(0xba244e, 0.162, -0.667, 0, 0.119, 0.078, 0.12);
  egg(gold, 0.025, -0.375, 0.104, 0.056, 0.08, 0.03);
  add(new T.CylinderGeometry(0.154, 0.249, 0.419, 18), 0xf04368, -0.374, 0, 0, 1, 1, 1, PI / 2);
  tube(navy, -0.597, 0, 0, 0.169, 0.065, 0.169, PI / 2);
  egg(cream, 0.094, 0.023, 0.29, 0.137, 0.14, 0.034);
  for (let i = 0; i < 5; i++)
    egg(
      aqua,
      0.092 + 0.077 * sin(i * 1.257),
      0.026 + 0.077 * cos(i * 1.257),
      0.321,
      0.028,
      0.049,
      0.019,
      -i * 1.257,
    );
  egg(gold, 0.094, 0.023, 0.333, 0.043, 0.044, 0.017);
  for (let i = -2; i <= 2; i++) egg(navy, 0.41 - 0.018 * i * i, i * 0.076, 0.181, 0.053, 0.018, 0.019, 0.26);
  const blower = bake(parent);
  const wind = instances(
    blower,
    new T.SphereGeometry(1, 8, 4),
    new T.MeshBasicMaterial({ color: 0xfbffff, transparent: true, opacity: 0.66, depthWrite: false }),
    17,
  );
  return (t, p) => {
    blower.visible = p > 0 && p < 1;
    if (!blower.visible) return;
    const arc = clamp(Math.min(p * 7, (1 - p) * 6));
    blower.position.set(4.2 - arc * 2.25, 2.25 + 0.43 * sin(5 * t), 0.75);
    blower.rotation.set(0.04, -0.18, 0.27 * sin(5 * t) + 0.12);
    for (let i = 0; i < 17; i++) {
      const f = (t * 2.93 + noise(i)) % 1;
      wind.set(
        i,
        -0.67 - 0.82 * f,
        (noise(i + 22) - 0.5) * (0.25 + f * 0.76),
        noise(i + 100) * 0.24,
        0.124 * sin(f * PI),
        0.013,
        0.013,
      );
    }
  };
}

// A thin iridescent film with two painted glints. All bubbles share the
// same normal-based colors, avoiding a texture lookup or refraction pass.
function bubbles(parent) {
  const geom = new T.SphereGeometry(1, 20, 14);
  const n = geom.attributes.normal,
    colors = new Float32Array(n.count * 4);
  const color = new T.Color();
  for (let i = 0; i < n.count; i++) {
    const x = n.getX(i),
      y = n.getY(i),
      z = n.getZ(i);
    const highlight = (x + 0.44) ** 2 + (y - 0.65) ** 2 < 0.052 || (x - 0.57) ** 2 + (y + 0.58) ** 2 < 0.014;
    color.set(highlight ? 0xffffff : y < -0.52 ? 0xff9ade : x > 0.45 ? 0xffde99 : 0x8efaff);
    color.toArray(colors, i * 4);
    colors[4 * i + 3] = highlight ? 0.94 : 0.095 + 0.84 * (1 - Math.abs(z)) ** 2;
  }
  geom.setAttribute('color', new T.BufferAttribute(colors, 4));
  const film = instances(
    parent,
    geom,
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
    36,
  );
  return (t, amount) => {
    film.mesh.count = Math.floor(36 * amount);
    for (let i = 0; i < film.mesh.count; i++) {
      const f = (noise(i + 30) + t * (0.145 + 0.165 * noise(i))) % 1;
      const x = (i % 2 ? 1 : -1) * (0.756 + noise(i + 61) * 1.45 + 0.32 * cos(t * 2 + i));
      const r = (0.047 + 0.218 * noise(i + 32)) * clamp(Math.min(f * 10, (1 - f) * 13));
      film.set(i, x, 0.854 + f * 3.1, 0.31 + noise(i + 21) * 1.24, r, r, r, 0, -0.21);
    }
  };
}

export function createBath(group, puppy) {
  const duck = basin(group),
    film = bubbles(group),
    air = dryer(group),
    splash = fountain(group, 0x90ecff);
  const { hair, shampoo, beard } = fuzz(puppy.grip.parent);
  const foam = instances(
    group,
    new T.SphereGeometry(1, 8, 6),
    new T.MeshLambertMaterial({ color: 0xfcfeff }),
    116,
  );
  return {
    hide() {
      hair.visible = shampoo.visible = beard.visible = false;
    },
    update(t, { id, p, elapsed }) {
      const wash = id === 'espuma',
        dive = id === 'mergulho',
        dry = id === 'secador';
      const suds = wash ? clamp(p * 6) : dive ? clamp((elapsed - 2.33) * 4) : 0;
      const fluffy = dry ? clamp(p * 2.65) : 0;
      hair.visible = dry;
      hair.scale.setScalar(0.46 + 0.54 * fluffy + 0.038 * sin(t * 19) * fluffy);
      hair.rotation.z = 0.26 * fluffy * (1 - p) + 0.04 * sin(t * 23);
      beard.visible = wash && suds > 0.05;
      beard.scale.setScalar(suds);
      beard.rotation.z = 0.057 * sin(t * 8);
      shampoo.visible = suds > 0.02;
      shampoo.scale.setScalar(suds * (1 + 0.06 * sin(t * 6)));
      duck.position.set(-1.072, 1.045 + 0.189 * suds + 0.043 * sin(t * 4), 0.55 + 0.037 * cos(t * 3));
      duck.rotation.z = 0.145 * cos(t * 4);
      air(t, dry ? p : 0);
      film(t, dry ? 0.17 : wash ? 0.92 : 0.39);
      splash(0, 0.81, 0, dive ? elapsed - (elapsed < 5.1 ? 2.4 : 5.4) : -1, 1.02);
      for (let i = 0; i < 116; i++) {
        const a = i * 2.399,
          r = 0.39 + noise(i) * 0.59;
        const s = (0.083 + 0.133 * noise(i + 17)) * (1 + suds * 0.35);
        const y = 0.837 + 0.046 * sin(t * 3 + a) + 0.079 * noise(i + 11) + suds * 0.24 * noise(i + 8);
        foam.set(i, 1.68 * r * cos(a), y, r * sin(a), s, s, s);
      }
    },
  };
}
