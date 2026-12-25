import * as T from 'three';
import { createFriend } from './friends.js';

const { sin, cos, PI } = Math;
const smooth = (x) => T.MathUtils.smoothstep(x, 0, 1);
const curves = new Map();
function pathFor(points) {
  if (!curves.has(points))
    curves.set(points, new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))));
  return curves.get(points);
}

function musicalStar() {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5,
      r = i % 2 ? 0.257 : 0.46;
    shape[i ? 'lineTo' : 'moveTo'](r * sin(a), r * cos(a));
  }
  shape.closePath();
  const star = new T.Mesh(
    new T.ExtrudeGeometry(shape, { depth: 0.115, bevelSize: 0.055, bevelThickness: 0.055, bevelSegments: 3 }),
    new T.MeshStandardMaterial({ color: 0xffd236, emissive: 0xff8d00, emissiveIntensity: 0.5 }),
  );
  const note = new T.Shape();
  note.moveTo(-0.02, -0.09);
  note.lineTo(-0.02, 0.18);
  note.lineTo(0.16, 0.13);
  note.lineTo(0.16, 0.04);
  note.lineTo(0.04, 0.09);
  note.lineTo(0.04, -0.09);
  note.absellipse(-0.05, -0.09, 0.09, 0.06, 0, 2 * PI);
  const glyph = new T.Mesh(new T.ShapeGeometry(note), new T.MeshBasicMaterial({ color: 0xbc5022 }));
  glyph.position.z = 0.18;
  star.add(glyph);
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(0.042),
    new T.MeshBasicMaterial({ color: 0xfffcc3 }),
    16,
  );
  star.add(sparks);
  const pose = new T.Object3D();
  return {
    star,
    update(t) {
      star.rotation.set(0, 0.46 * sin(t * 2.8), 0.16 * cos(t * 2));
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4 + t * 0.7,
          r = 0.65 + 0.2 * sin(i * 3 + t);
        pose.position.set(r * cos(a), r * sin(a), 0.12);
        const blink = 0.6 + 0.5 * sin(t * 6 + i);
        pose.scale.set(blink, 2 * blink, blink);
        pose.updateMatrix();
        sparks.setMatrixAt(i, pose.matrix);
      }
      sparks.instanceMatrix.needsUpdate = true;
    },
  };
}

export function journey(scene, camera, sound, shadow) {
  const origin = new T.Vector3(),
    focus = new T.Vector3(),
    view = new T.Vector3(),
    facing = new T.Vector3();
  const companions = ['cat', 'bunny'].map((kind) => {
    const friend = createFriend(kind);
    scene.add(friend.root);
    return { ...friend, kind, shade: shadow(0.57) };
  });
  const { star, update } = musicalStar();
  scene.add(star);
  let previous,
    lastKey = -1;
  function place(state, t, dt, puppy, action, phase) {
    const { id, p, path, at } = state;
    const reset = previous !== state;
    const cut =
      reset &&
      (!previous ||
        state.in ||
        state.cut ||
        (previous.room !== state.room && (!!previous.room || !!state.room)));
    previous = state;
    origin.set(at?.[0] || 0, 0, at?.[1] || 0);
    let turn = 0,
      step = false,
      key = -1;
    if (path) {
      const curve = pathFor(path);
      const u = (1 - Math.cos(PI * p)) / 2;
      curve.getPointAt(u, origin);
      curve.getTangentAt(u, facing);
      turn = Math.atan2(facing.x, facing.z);
      step = p > 0.025 && p < 0.965;
      if (p > 0.84 && !state.out) turn *= 1 - smooth((p - 0.84) / 0.16);
    }
    const piano = id === 'piano';
    if (piano) {
      const u = smooth(p / 0.23) - smooth((p - 0.75) / 0.25);
      const beat = Math.max(0, Math.floor((p - 0.23) * 14));
      key = p >= 0.23 && p < 0.75 ? Math.min(6, beat) : -1;
      origin.set(
        (-4.42 + 2.32 * smooth((p - 0.21) / 0.54)) * u,
        0.32 * u + 0.14 * Math.abs(sin((p - 0.23) * 14 * PI)) * u,
        0.12 * u,
      );
      turn = (p < 0.5 ? -1 : 1) * 1.2 * sin(PI * u);
      step = key < 0;
    }
    if (key !== lastKey && key >= 0) sound.key(key);
    lastKey = key;

    if (reset && state.star) sound.effect('estrela');
    if (reset && id === 'gato') sound.effect('gato');
    if (reset && path) sound.effect('corre');
    star.visible = !!state.star && action !== 'pega';
    if (star.visible) {
      const lift = smooth((p - 0.7) / 0.28);
      star.position.set(origin.x - 1.48 + lift, 1.48 + 0.18 * sin(3 * t) + lift, origin.z + 0.25);
      star.scale.setScalar(smooth(p / 0.15) * (1 - lift));
      update(t);
    }
    for (const friend of companions) {
      const cat = friend.kind === 'cat',
        root = friend.root;
      root.visible = friend.shade.visible = !!state[friend.kind];
      if (!root.visible) continue;
      const sign = cat && state.bunny ? -1 : 1;
      const dx = (state.bunny && state.cat ? 2.1 : 1.82) * sign;
      const intro = id === 'gato' || id === 'coelho' || id === 'festa' ? 1 - smooth(p / 0.29) : 0;
      const jump = id === 'rio' || id === 'coelho' || id === 'pula' || action === 'pula';
      const dance = id === 'festa' || id === 'piano' || action === 'danca';
      const wave = jump ? (t * 1.4) % 1 : phase;
      const hop = jump ? 0.58 * 4 * wave * (1 - wave) : dance ? 0.15 * sin(t * 6) ** 2 : 0;
      const x = origin.x + dx + sign * intro * 2.55,
        z = origin.z + (state.room ? 0.36 : -0.18);
      root.position.set(x, hop, z);
      root.rotation.y = path ? turn : -sign * (0.44 + intro);
      friend.update(t, step || intro ? 'walk' : dance ? 'danca' : jump ? 'pula' : 'idle', wave);
      friend.shade.position.set(x, 0.048, z);
      friend.shade.material.opacity = 0.32 / (1 + hop);
    }
    const close = id === 'gato' || id === 'coelho' || id === 'inicio';
    const friends = state.cat || state.bunny;
    const wide = id === 'rio' || id === 'cabana' || id === 'festa' || path;
    const distance = wide ? 8.65 : close ? 6.85 : 7.55;
    const angle = (state.room ? 0.14 : 0.23) * sin(t * 0.39) + (path ? 0.16 * facing.x : 0);
    focus.set(
      origin.x + (friends && !state.star && !(state.cat && state.bunny) ? 0.56 : 0),
      wide ? 1.22 : 0.94,
      origin.z,
    );
    if (state.cat && state.bunny) focus.x = origin.x;
    if (camera.aspect < 1) focus.y -= 0.45;
    if (!cut) focus.x += T.MathUtils.clamp(puppy.position.x - origin.x, -3, 3) * 0.23;
    if (action === 'pula') focus.y += Math.max(0, puppy.position.y - origin.y) * 0.48;
    view.set(
      focus.x + distance * sin(angle),
      focus.y + (path ? 3.25 : 2.05) + 0.19 * cos(t * 0.6),
      focus.z + distance * cos(angle),
    );
    if (state.film) {
      // Compose from the puppy's eye level, allowing for captions below the action.
      const dolly = smooth(p);
      if (path) {
        view.set(1.6 - dolly, 4.75 - 3.34 * dolly, 8.2 - 3.3 * dolly);
        focus.set(origin.x * 0.92, 0.86, origin.z);
      } else if (id === 'inicio') {
        // Push past Pipoca to the toy, then cut out to follow the chase.
        const find = smooth((p - 0.12) / 0.72);
        focus.set(-0.76 - 0.92 * find, 0.89 - 0.55 * find, 0.33);
        view.set(-2.85 + 0.31 * find, 1.72 - 0.77 * find, 5.55 - 3.38 * find);
        turn = -0.72 * find;
      } else if (action === 'pega') {
        const grab = smooth(p / 0.3) - smooth((p - 0.38) / 0.37);
        const back = smooth((p - 0.71) / 0.26);
        focus.set(-0.83 - 0.8 * grab + 0.51 * sin(PI * smooth((p - 0.32) / 0.5)), 0.81 - 0.19 * grab, 0);
        view.set(-2.52 + 3.51 * dolly, 1.43 + 0.31 * grab, 5.6 - 0.87 * grab + 0.42 * back);
      } else if (action === 'senta') {
        turn = 0.6 * smooth((p - 0.27) / 0.58);
        focus.set(0.32 * dolly, 0.91, 0);
        view.set(1.26 - 2.5 * dolly, 1.87 - 1.04 * dolly, 5.32 - 0.66 * dolly);
      } else if (action === 'deita') {
        turn = 0.14;
        focus.set(0, 0.97 - 0.35 * smooth((p - 0.24) / 0.33), 0.39);
        view.set(2.47 - 1.44 * dolly, 2.14 - 1.31 * dolly, 6 - 1.37 * dolly);
      }
    }
    const follow = cut || (state.film && reset && action === 'pega') ? 1 : 1 - Math.exp(-dt * (path ? 6 : 3));
    camera.position.lerp(view, follow);
    aim.lerp(focus, follow);
    camera.lookAt(aim);
    return { origin, turn, step, cut, piano, key };
  }
  const aim = new T.Vector3();
  return {
    place,
    companions,
    hide() {
      star.visible = false;
      previous = null;
    },
  };
}
