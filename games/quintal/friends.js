import { createRig } from './puppy.js';

const { PI, sin, cos } = Math;
const cream = 0xfff4db,
  rose = 0xff96a0,
  lilac = 0xc4a4ee,
  stripe = 0xb6491d;

export function createFriend(kind) {
  const cat = kind === 'cat';
  const { root, joint, oval, eyeAt, finish } = createRig();
  const pet = joint(root);
  pet.scale.setScalar(cat ? 0.78 : 0.652);
  const fur = cat ? 0xff8639 : cream;
  const torso = joint(pet, 0, 0.61, 0);
  oval(torso, fur, 0, 0, -0.046, 0.414, 0.445, cat ? 0.625 : 0.506);
  oval(torso, cat ? cream : 0xfffafa, 0, -0.022, 0.304, 0.324, 0.408, 0.311);
  const head = joint(torso, 0, 0.636, 0.317);
  oval(head, fur, 0, 0, 0, 0.664, 0.581, 0.572, 0, 0, -0.16);
  const ears = [],
    eyes = [],
    legs = [];

  if (cat) {
    // Three forehead stripes, with matching markings on the back.
    for (let i = -1; i <= 1; i++) {
      oval(
        head,
        stripe,
        0.13 * i,
        0.416,
        0.38 - 0.019 * i * i,
        0.045,
        0.205 - 0.047 * i * i,
        0.054,
        -0.35 * i,
        -0.85,
        0.15,
      );
      oval(torso, stripe, 0, 0.385 - i * i * 0.027, -0.11 + 0.203 * i, 0.226, 0.076, 0.075);
    }
    oval(torso, 0x087987, 0, 0.263, 0.284, 0.514, 0.154, 0.457);
    oval(torso, 0x0bc5bd, 0, 0.214, 0.409, 0.428, 0.145, 0.345, -0.11);
    oval(torso, 0xffcb37, 0, 0.09, 0.676, 0.113, 0.114, 0.106);
    oval(torso, 0x97500a, 0, 0.067, 0.778, 0.093, 0.01, 0.011);
    oval(torso, 0x97500a, 0, 0.067, 0.781, 0.026, 0.025, 0.011);
  } else {
    oval(head, 0xfff9ee, 0, 0.508, 0.052, 0.081, 0.204, 0.118, -0.6, 0, -0.47);
    oval(torso, 0x9766d4, 0, 0.186, 0.652, 0.111, 0.109, 0.089);
  }

  for (const side of [-1, 1]) {
    const ear = joint(head, side * 0.35, 0.343, -0.013);
    ears.push({ ear, side });
    if (cat) {
      oval(ear, fur, 0, 0.107, 0, 0.234, 0.359, 0.163, 0, 0, -0.62);
      oval(ear, 0xff9895, 0, 0.127, 0.07, 0.154, 0.278, 0.117, 0, 0, -0.61);
      for (const sign of [-1, 1]) {
        oval(head, stripe, side * 0.554, sign * 0.058 - 0.075, 0.269, 0.107, 0.037, 0.08, side * sign * 0.19);
        oval(
          head,
          0x5c3442,
          side * 0.383,
          -0.219 + sign * 0.049,
          0.52,
          0.253,
          0.01,
          0.01,
          side * sign * 0.16,
        );
      }
    } else {
      oval(ear, lilac, 0, 0.45, -0.012, 0.178, 0.544, 0.126, 0, 0, 0.143, side * 0.187);
      oval(ear, cream, 0, 0.403, 0.015, 0.175, 0.49, 0.126, 0, 0, 0.143, side * 0.171);
      oval(ear, 0xffadc0, 0, 0.462, 0.085, 0.104, 0.363, 0.082, 0, 0, 0.15);
      oval(head, 0xffacb6, side * 0.369, -0.141, 0.447, 0.117, 0.057, 0.046, side * 0.085);
      oval(torso, lilac, side * 0.16, 0.186, 0.622, 0.111, 0.151, 0.075, -side * 0.36);
    }
    eyes.push(eyeAt(head, side, 0.259, 0.039, 0.513, cat ? 0x0eb996 : 0x80409e));
    oval(head, cat ? stripe : 0x986d82, side * 0.245, 0.246, 0.467, 0.073, 0.026, 0.022, -side * 0.264);
    oval(head, 0x502d3c, side * 0.081, -0.221, 0.579, 0.106, 0.079, 0.092);
    oval(head, 0xfff7e8, side * 0.084, -0.194, 0.573, 0.126, 0.092, 0.109);
    for (const front of [true, false]) {
      const leg = joint(pet, side * 0.245, 0.518, front ? 0.298 : -0.354);
      oval(leg, fur, 0, -0.163, 0, 0.151, 0.248, front ? 0.133 : 0.203);
      oval(leg, cat ? cream : lilac, 0, -0.393, 0.058, 0.149, 0.125, 0.195);
      legs.push({ leg, side, front });
    }
  }
  oval(head, cat ? 0x854046 : rose, 0, -0.144, 0.669, 0.084, 0.06, 0.055, 0, 0, 0.387);
  if (!cat) oval(head, 0xffffff, 0, -0.275, 0.599, 0.052, 0.073, 0.042);

  const tail = joint(torso, 0, 0, -0.49);
  if (cat) {
    // A curved striped plume, tapering to a pale tuft.
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      oval(
        tail,
        i === 9 ? cream : i % 3 === 1 ? stripe : fur,
        0.126 * sin(PI * u * 1.4),
        0.829 * u,
        -0.368 * sin(PI * u * 0.68),
        0.122,
        0.144,
        0.122,
      );
    }
  } else {
    oval(tail, 0xffffff, 0, 0, 0, 0.222, 0.224, 0.21);
    oval(tail, cream, 0.06, 0.124, 0.043, 0.136, 0.161, 0.132);
  }
  finish();

  function update(t, action = 'idle', phase = 0) {
    const arc = sin(PI * phase);
    const dance = action === 'danca' ? arc : 0;
    const leap = action === 'pula' ? arc : 0;
    const walk = action === 'walk' || action === 'corre' ? 1 : 0;
    const sway = dance * sin(10 * t);
    const step = t * (cat ? 11 : 8);
    const hop = cat ? 0 : walk * Math.max(0, sin(step));
    const time = t + (cat ? 0.37 : 1.73);

    pet.position.y = hop * 0.283 * pet.scale.y;
    torso.position.y = 0.61 + 0.019 * sin(time * 3.7) + 0.086 * Math.abs(sway) + walk * 0.029 * sin(2 * step);
    torso.rotation.set(-0.156 * leap - 0.152 * hop, 0.21 * sway, -0.26 * sway);
    head.rotation.set(
      -0.135 + 0.045 * sin(time * 2.7),
      0.174 * sin(time * 1.41),
      0.097 * sin(time * 1.86) - 0.12 * sway,
    );
    tail.rotation.z = 0.53 * sin(time * 3.4);
    const blink = Math.min(1, Math.abs((time % 3.49) - 1.64) * 12);
    for (const eye of eyes) eye.scale.y = 0.065 + 0.935 * blink;
    for (const { ear, side } of ears) {
      ear.rotation.z = -side * ((cat ? 0.468 : 0.287) + 0.11 * sin(4 * time + side) + 0.39 * leap);
      ear.rotation.x = -0.249 * walk - 0.08 * sin(5 * time) + 0.143 * sway;
    }
    for (const { leg, side, front } of legs) {
      const sign = front ? 1 : -1;
      const swing = cat ? side * sign * cos(step) : sin(step) * sign;
      leg.rotation.x =
        walk * 0.53 * swing - leap * 0.76 * sign - (front ? 0.83 * Math.max(0, side * sway) : 0);
      leg.position.y =
        0.518 - 0.04 * walk * swing ** 2 + (cat ? walk * 0.104 * Math.max(0, side * sign * sin(step)) : 0);
    }
  }
  update(0);
  return { root, update };
}
