import { createStage } from './stage.js';
import { createRoom } from './room.js';
import { createForest } from './forest.js';
import { journey } from './journey.js';
import * as T from 'three';
import { createYard } from './yard.js';
import { createPuppy } from './puppy.js';

const { sin, cos, PI } = Math;
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

const pickup = 0.3,
  release = 0.765;
const dropX = -0.76,
  dropZ = 1.08;

// Plant the paws before each dip. At full reach the grip is 1.292 units
// ahead of the paws, exactly one ball radius above the lawn.
export function fetchPose(p) {
  const approach = ease(p / 0.22);
  const carry = ease((p - 0.39) / 0.28);
  const leave = ease((p - 0.845) / 0.155);
  const turn = -1.14 * sin(PI * approach) + 0.68 * sin(PI * carry) - 0.62 * (carry - leave);
  const x = -1.68 * (approach - carry) + (dropX + 1.292 * sin(0.62)) * (carry - leave);
  const z =
    0.08 + (0.33 - 1.292 - 0.08) * (approach - carry) + (dropZ - 1.292 * cos(0.62) - 0.08) * (carry - leave);
  const dip = Math.min(Math.abs(p - pickup), Math.abs(p - release));
  const phase = 0.5 * (1 - ease(dip / 0.105));
  const pose = phase > 0 ? 'pega' : p < 0.2 ? 'corre' : 'walk';
  const roll = 1 - (1 - clamp((p - release) / (1 - release))) ** 2;
  return {
    x,
    z,
    turn,
    pose,
    phase,
    ballX: p < pickup ? -1.68 : dropX + (-1.68 - dropX) * roll,
    ballZ: p < pickup ? 0.33 : dropZ + (0.33 - dropZ) * roll,
  };
}

export function makeWorld(canvas, sound) {
  const effect = sound.effect;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(40, 1, 0.1, 55);
  const sky = new T.Color(0x82d9ff),
    dark = new T.Color(0x253365);
  scene.background = sky.clone();
  scene.fog = new T.Fog(0xc6edff, 11, 32);
  const sun = new T.DirectionalLight(0xffefd8, 2.1);
  sun.position.set(-4, 7, 4);
  const ambient = new T.HemisphereLight(0xfffaff, 0xffdfbf, 1.85);
  const rim = new T.DirectionalLight(0xfff5ce, 1.25);
  rim.position.set(3, 4, -5);
  scene.add(sun, ambient, rim);
  const garden = new T.Group(),
    woods = new T.Group(),
    interior = new T.Group();
  scene.add(garden, woods, interior);
  const yard = createYard(garden),
    forest = createForest(woods),
    room = createRoom(interior),
    puppy = createPuppy(),
    dog = puppy.root;
  scene.add(dog);

  function part(parent, geo, color, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color }));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const brush = document.createElement('canvas');
  brush.width = brush.height = 64;
  const ctx = brush.getContext('2d');
  const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'white');
  fade.addColorStop(0.48, '#ffffffcb');
  fade.addColorStop(1, '#ffffff00');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  const shadowMap = new T.CanvasTexture(brush);
  function shadow(size) {
    const mesh = new T.Mesh(new T.PlaneGeometry(size * 2.65, size * 2.65));
    scene.add(mesh);
    mesh.material = new T.MeshBasicMaterial({
      map: shadowMap,
      color: 0x22421d,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    mesh.rotation.x = -PI / 2;
    mesh.position.y = 0.018;
    return mesh;
  }
  const shade = shadow(0.78),
    ballShade = shadow(0.35);
  const ball = part(scene, new T.SphereGeometry(0.36, 24, 16), 0xff4938);
  for (const side of [-1, 1]) {
    part(ball, new T.TorusGeometry(0.324, 0.04, 6, 28), 0xfff5c6, 0, 0, side * 0.15);
  }
  ball.rotation.y = -0.85;
  const relative = new T.Quaternion(),
    headRotation = new T.Quaternion();
  let held = false,
    rolled = 0;
  const roll = new T.Quaternion(),
    rollAxis = new T.Vector3(0.33 - dropZ, 0, 1.68 + dropX).normalize();
  const pad = new T.Group();
  scene.add(pad);
  pad.position.set(2.5, 0, -1);
  const mat = part(pad, new T.CylinderGeometry(0.87, 0.87, 0.11, 36), 0x175678, 0, 0.34);
  part(pad, new T.TorusGeometry(0.86, 0.115, 10, 40), 0xffb426, 0, 0.37).rotation.x = PI / 2;
  for (let i = 0; i < 6; i++)
    part(
      pad,
      new T.CylinderGeometry(0.063, 0.07, 0.34, 8),
      0x148da8,
      0.76 * cos((i * PI) / 3),
      0.17,
      0.76 * sin((i * PI) / 3),
    );
  const padShade = shadow(0.96);
  padShade.position.set(2.5, 0.015, -1);

  const stage = createStage(scene, camera, puppy, shade, sound);
  let special = false,
    train = false;
  const travel = journey(scene, camera, sound, shadow);
  const paper = new T.InstancedMesh(new T.BoxGeometry(0.075, 0.14, 0.024), new T.MeshBasicMaterial(), 64);
  paper.frustumCulled = false;
  scene.add(paper);
  const particle = new T.Object3D();
  const colors = [0xff5273, 0xffdc47, 0x26deff, 0xfffaf2, 0xcb6eff];
  for (let i = 0; i < paper.count; i++) paper.setColorAt(i, new T.Color(colors[i % 5]));
  let burst = 10,
    originX = 0,
    originZ = 0;
  function celebrate() {
    burst = 0;
    originX = dog.position.x;
    originZ = dog.position.z;
    effect('party');
  }
  function confetti(dt) {
    burst += dt;
    paper.visible = burst < 1.7;
    if (!paper.visible) return;
    for (let i = 0; i < paper.count; i++) {
      const a = i * 2.4,
        r = (1 + (i % 7) * 0.35) * burst;
      particle.position.set(
        originX + r * cos(a),
        0.7 + (5 + (i % 5) * 0.55) * burst - 5 * burst * burst,
        originZ + r * sin(a),
      );
      particle.rotation.set(a + burst * 6, burst * (i % 9), a + burst * 3);
      particle.updateMatrix();
      paper.setMatrixAt(i, particle.matrix);
    }
    paper.instanceMatrix.needsUpdate = true;
  }

  let quality = 1,
    portrait = false;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    portrait = w / h < 1;
    camera.aspect = w / h;
    camera.position.set(0, 3.2, 8);
    camera.fov = Math.max(43, (2 * Math.atan(0.415 / camera.aspect) * 180) / PI);
    camera.lookAt(0, portrait ? 0.48 : 1, 0);
    camera.updateProjectionMatrix();
    // Bound fill cost on Retina. Resize the drawing buffer only on layout changes.
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, Math.sqrt(1600000 / (w * h))) * quality);
    renderer.setSize(w, h, false);
  }
  resize();
  addEventListener('resize', resize);
  const ray = new T.Raycaster();
  const hand = new T.Vector3(),
    plane = new T.Plane(new T.Vector3(0, 0, 1), 0.4);
  function guide(event) {
    if (!event) return stage.guide(null);
    ray.setFromCamera(
      { x: (2 * event.clientX) / canvas.clientWidth - 1, y: 1 - (2 * event.clientY) / canvas.clientHeight },
      camera,
    );
    stage.guide(ray.ray.intersectPlane(plane, hand));
  }
  function pick(x, y) {
    if (train) return;
    ray.setFromCamera({ x: (2 * x) / canvas.clientWidth - 1, y: 1 - (2 * y) / canvas.clientHeight }, camera);
    const picks = [dog, ...travel.companions.filter((a) => a.root.visible).map((a) => a.root)];
    if (pad.visible) picks.push(pad);
    if (ball.visible) picks.push(ball);
    const hit = ray.intersectObjects(picks, true)[0]?.object;
    for (const friend of travel.companions) {
      for (let obj = hit; obj; obj = obj.parent)
        if (obj === friend.root) return friend.kind === 'cat' ? 'danca' : 'pula';
    }
    if (hit === ball || hit?.parent === ball) return 'pega';
    if (hit?.parent === pad) return 'pula';
    if (hit) return 'late';
  }
  let night = 0,
    yaw = 0,
    bounced = 0,
    prize = false,
    slow = 0;
  const warm = sun.color.clone(),
    moon = new T.Color(0x9cbbff);
  const dayFill = ambient.color.clone(),
    nightFill = new T.Color(0x8096de);
  const sunset = new T.Color(0xffb573);
  const dusk = new T.Color(0xa4a7ec);
  const mist = new T.Color(0xffdebd);
  // One gust crosses the yard just before Pipoca looks up at the kite.
  let leaves, meadow;
  function breeze(p) {
    if (!leaves) {
      leaves = new T.InstancedMesh(
        new T.OctahedronGeometry(),
        new T.MeshStandardMaterial({ roughness: 0.85 }),
        16,
      );
      leaves.frustumCulled = false;
      const colors = [0x97ce37, 0xffaf2d, 0x62b738];
      for (let i = 0; i < leaves.count; i++) leaves.setColorAt(i, new T.Color(colors[i % 3]));
      scene.add(leaves);
    }
    leaves.visible = true;
    particle.scale.set(0.15, 0.054, 0.019);
    for (let i = 0; i < leaves.count; i++) {
      const sweep = 1.6 * p - i * 0.036;
      const phase = sweep * PI * 2 + 1.8 * i;
      particle.position.set(
        sweep * 14 - 7,
        0.76 + sweep + 0.59 * sin(phase) + 0.23 * cos(2 * phase),
        -1.16 - 0.39 * (i % 6) + 0.47 * sin(phase),
      );
      particle.rotation.set(2 * phase, 0.46 * cos(phase), 1.17 * cos(phase));
      particle.updateMatrix();
      leaves.setMatrixAt(i, particle.matrix);
    }
    leaves.instanceMatrix.needsUpdate = true;
    particle.scale.setScalar(1);
  }
  const start = (cmd) => {
    if (cmd === 'pega') rolled = 0;
    bounced = 0;
    prize = false;
    effect(cmd);
  };
  function draw(t, dt, action, p, isNight, state) {
    slow = Math.max(0, slow + (dt > 0.045 ? 1 : -1));
    if (slow > 45 && quality > 0.65) {
      quality *= 0.8;
      resize();
      slow = 0;
    }
    night += (Number(isNight) - night) * (1 - Math.exp(-dt * 2));
    scene.background.lerpColors(sky, dark, night);
    scene.fog.color.copy(scene.background);
    sun.color.lerpColors(warm, moon, night);
    ambient.color.lerpColors(dayFill, nightFill, night);
    sun.intensity = 2.1 - night * 1.3;
    rim.intensity = 1.25 + night * 0.4;
    // A portrait lens can see beyond the near edge of the painted yard.
    if (state.film && !meadow) {
      meadow = new T.Mesh(new T.PlaneGeometry(48, 40), new T.MeshLambertMaterial({ color: 0x5eac55 }));
      meadow.rotation.x = -PI / 2;
      meadow.position.y = -0.06;
      garden.add(meadow);
    }
    if (meadow) meadow.visible = !!state.film;
    if (leaves) leaves.visible = false;
    if (state.film) {
      if (action === 'senta') breeze(state.p);
      const gold = action === 'deita' ? 1 : state.id === 'telhado' ? ease(state.p) : 0;
      sun.color.lerp(sunset, gold * 0.78);
      rim.color.lerpColors(warm, sunset, 0.32 + 0.68 * gold);
      rim.intensity = 1.95 + 0.46 * gold;
      ambient.color.lerp(dusk, gold * 0.6);
      scene.background.lerp(dusk, gold);
      scene.fog.color.lerp(mist, 0.33 + 0.59 * gold);
    }
    train = state.episode === 'estacao';
    if (state.episode) {
      special = true;
      for (const friend of travel.companions) friend.root.visible = friend.shade.visible = false;
      travel.hide();
      ball.visible = ballShade.visible = pad.visible = padShade.visible = paper.visible = false;
      garden.visible = !state.room && !train;
      woods.visible = state.id === 'copas' || (garden.visible && state.episode !== 'balao');
      interior.visible = !!state.room;
      if (interior.visible) room(night, -1);
      if (state.episode === 'chuva' && !interior.visible) {
        scene.background.setHex(0x849bb9);
        scene.fog.color.copy(scene.background);
        sun.intensity *= 0.5;
      }
      ambient.intensity = interior.visible ? 2.15 : 1.85;
      const current = stage.draw(t, dt, state, action, p, night);
      if (garden.visible) yard.update(t, night, camera, dog.position);
      if (woods.visible) forest.update(t, night);
      renderer.render(current, camera);
      return;
    }
    if (special) {
      stage.hide();
      special = false;
      resize();
      state.cut = true;
    }
    const {
      origin,
      turn: heading,
      step,
      cut,
      piano,
      key,
    } = travel.place(state, t, dt, puppy.root, action, p);
    interior.visible = !!state.room;
    garden.visible = !state.room && origin.z > -12;
    woods.visible = !state.room && origin.x > -2;
    if (interior.visible) {
      room(night, key);
      ambient.intensity = 2.15;
      sun.intensity = 1.68;
    } else ambient.intensity = 1.85;
    if (garden.visible) yard.update(t, night, camera, origin);
    if (woods.visible) forest.update(t, night);
    const inYard = !state.room && !state.at && !state.path;
    pad.visible = padShade.visible = garden.visible && !state.film;
    ball.visible = ballShade.visible = inYard || action === 'pega';
    let x = 0,
      z = 0.08,
      y = 0,
      turn = 0,
      pose = action,
      phase = p;
    let bx = -1.68,
      by = 0.365,
      bz = 0.33;
    if (state.film) {
      if (action === 'deita') phase = 0.5 * ease((state.p - 0.24) / 0.58);
      if (action === 'deita' || action === 'senta') turn = heading;
      if (state.path) ball.visible = ballShade.visible = true;
    }
    mat.position.y = 0.34;
    if (action === 'corre') {
      const a = p * 2 * PI;
      x = (inYard ? 2.75 : 1.23) * sin(a);
      z = (inYard ? -1.65 : 0.55) * sin(a) ** 2;
      turn = Math.atan2(cos(a), -0.6 * sin(2 * a) + 0.22) * sin(PI * p) ** 0.35;
    } else if (action === 'pula' && !inYard) {
      phase = (p * 3) % 1;
      y = 4 * phase * (1 - phase) * (1 + p * 0.7);
      if (Math.floor(p * 3) > bounced) {
        bounced++;
        effect('bounce');
      }
    } else if (action === 'pula') {
      const across = ease(p / 0.26) - ease((p - 0.76) / 0.24);
      x = 2.5 * across;
      z = -across;
      const jump = clamp((p - 0.26) / 0.5) * 2;
      const u = jump % 1;
      y = 0.41 * across + 4 * u * (1 - u) * (jump < 1 ? 1.15 : 1.94) + 0.57 * sin(PI * across);
      turn = (p < 0.5 ? 1 : -1) * 1.16 * sin(PI * across);
      phase = across === 1 ? u : across;
      if (jump > 0 && bounced < Math.ceil(jump)) {
        effect('bounce');
        bounced = Math.ceil(jump);
      }
      mat.position.y -= 0.09 * across * (1 - sin(PI * u));
      if (jump > 1.35 && !prize) {
        celebrate();
        prize = true;
      }
    } else if (action === 'pega') {
      const fetch = fetchPose(p);
      x = fetch.x;
      z = fetch.z;
      turn = fetch.turn;
      pose = fetch.pose;
      phase = fetch.phase;
      bx = fetch.ballX;
      bz = fetch.ballZ;
    } else if (action === 'danca') {
      turn = 0.5 * sin(p * PI * 8);
      y = 0.22 * sin(p * PI * 8) ** 2;
      if (p > 0.48 && !prize) {
        celebrate();
        prize = true;
      }
    }
    const fetching = action === 'pega';
    const follow = cut || (fetching && p > 0.08) ? 1 : 1 - Math.exp(-dt * 19);
    if (action === 'idle') {
      turn = heading;
      if (step) pose = state.p < 0.22 || state.p > 0.78 || state.seconds < 4 ? 'walk' : 'corre';
      else if (piano) {
        pose = 'danca';
        phase = state.p;
      }
    }
    x += origin.x;
    z += origin.z;
    y += origin.y;
    if (action === 'pega' || inYard) {
      bx += origin.x;
      bz += origin.z;
    }
    if (cut) burst = 10;
    dog.position.lerp(target.set(x, y, z), follow);
    yaw += Math.atan2(sin(turn - yaw), cos(turn - yaw)) * follow;
    dog.rotation.y = yaw;
    const sleep = state.film && action === 'deita' ? ease((state.p - 0.52) / 0.32) : 0;
    puppy.update(t, pose, phase, sleep);
    shade.position.set(dog.position.x, 0.052, dog.position.z);
    shade.material.opacity = 0.44 / (1 + y);
    shade.scale.set(1, 1.26, 1);
    if (fetching && p >= pickup && p <= release) {
      // Resolve after the animated torso, neck, and head have all moved.
      puppy.grip.getWorldPosition(ball.position);
      puppy.grip.getWorldQuaternion(headRotation);
      if (!held) relative.copy(headRotation).invert().multiply(ball.quaternion);
      held = true;
      ball.quaternion.copy(headRotation).multiply(relative);
    } else {
      ball.position.lerp(target.set(bx, by, bz), follow);
      held = false;
      if (fetching && p > release) {
        const distance = Math.hypot(bx - origin.x - dropX, bz - origin.z - dropZ);
        roll.setFromAxisAngle(rollAxis, (distance - rolled) / 0.36);
        rolled = distance;
        ball.quaternion.premultiply(roll);
      }
    }
    ballShade.position.set(ball.position.x, 0.022, ball.position.z);
    ballShade.material.opacity = 0.15 / ball.position.y;
    confetti(dt);
    renderer.render(scene, camera);
  }
  const target = new T.Vector3();
  ball.position.set(-1.68, 0.365, 0.33);
  return { start, draw, pick, guide };
}
