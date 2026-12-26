import * as T from 'three';
import { createRig } from './puppy.js';

const { sin, cos, PI } = Math;
const { smoothstep: ease, lerp: mix, clamp } = T.MathUtils;
const hop = (u) => 4 * u * (1 - u);
const green = 0x78db39,
  lime = 0xcce957,
  jade = 0x279c4e,
  cream = 0xfff5bb,
  ink = 0x231b36;

function prince(group) {
  const { root, joint, oval, gloss, finish } = createRig();
  group.add(root);
  const torso = joint(root),
    face = joint(torso, 0, 0.61, 0.08);
  oval(torso, green, 0, 0.36, -0.04, 0.44, 0.35, 0.36);
  oval(torso, cream, 0, 0.32, 0.153, 0.35, 0.275, 0.207);
  oval(face, green, 0, 0, 0, 0.59, 0.365, 0.405);
  oval(face, lime, 0, -0.133, 0.085, 0.482, 0.2, 0.307);
  const mouth = joint(face, 0, -0.096, 0.397);
  oval(mouth, 0x522035, 0, 0, 0, 0.204, 0.115, 0.037, 0, 0, 0.48);
  oval(mouth, 0xff6382, 0, -0.059, 0.019, 0.115, 0.051, 0.018);
  const eyes = [],
    wings = [],
    legs = [];
  for (const d of [-1, 1]) {
    oval(face, green, d * 0.309, 0.268, 0.033, 0.252, 0.268, 0.234);
    const eye = joint(face, d * 0.309, 0.28, 0.185, gloss);
    eyes.push(eye);
    oval(eye, 0xfffee8, 0, 0, 0, 0.203, 0.219, 0.146);
    oval(eye, 0x6c431c, -d * 0.02, 0.004, 0.06, 0.158, 0.185, 0.122);
    oval(eye, ink, -d * 0.025, 0.02, 0.076, 0.143, 0.153, 0.122);
    oval(eye, 0xffffff, -0.069, 0.09, 0.18, 0.048, 0.048, 0.024);
    oval(eye, cream, 0.035, -0.046, 0.177, 0.022, 0.022, 0.017);
    oval(face, 0xff8975, d * 0.369, -0.064, 0.31, 0.094, 0.057, 0.03, 0, 0.05);
    oval(face, jade, d * 0.074, 0.018, 0.407, 0.016, 0.024, 0.012, d * 0.48);
    oval(torso, jade, d * 0.435, 0.225, -0.07, 0.191, 0.203, 0.268, -d * 0.5);
    oval(torso, green, d * 0.457, 0.24, 0.004, 0.165, 0.178, 0.243, -d * 0.5);
    oval(torso, green, d * 0.237, 0.217, 0.278, 0.081, 0.193, 0.096, d * 0.22);
    const leg = joint(torso, d * 0.46, 0.13, -0.017);
    legs.push(leg);
    for (const toe of [-1, 0, 1]) {
      oval(torso, lime, d * (0.28 + 0.075 * toe), 0.055, 0.38 - 0.032 * toe * toe, 0.057, 0.045, 0.098);
      oval(leg, lime, d * 0.089 * toe, -0.07, 0.104 - 0.035 * toe * toe, 0.069, 0.05, 0.139);
    }
    const wing = joint(torso, d * 0.25, 0.5, -0.21);
    wings.push(wing);
    for (let j = 0; j < 3; j++) {
      const roll = d * (0.7 + 0.385 * j),
        r = 0.78 - 0.134 * j;
      oval(wing, 0x82d7ff, d * (0.63 - 0.06 * j), 0.58 - 0.344 * j, -0.062, r * 0.47, r, 0.103, -roll);
      oval(wing, 0xfffdf2, d * (0.63 - 0.06 * j), 0.58 - 0.344 * j, 0.015, r * 0.43, r * 0.932, 0.101, -roll);
      oval(wing, 0xffce51, d * (0.87 - 0.085 * j), 0.89 - 0.441 * j, 0.103, 0.095, 0.142, 0.038, -roll);
    }
  }
  finish();
  return {
    root,
    mouth,
    animate(t, jump, sleep, open, flight) {
      torso.scale.set(1 - jump * 0.085, 1 + 0.158 * jump - 0.46 * sleep + 0.017 * sin(5 * t), 1);
      face.rotation.z = 0.07 * sin(t * 2.67);
      mouth.scale.y = 0.31 + open * 0.94 + 0.12 * cos(t * 4);
      eyes.forEach((eye, i) => {
        eye.scale.y = 0.06 + 0.94 * (1 - sleep) * Math.min(1, Math.abs((t % 2.78) - 2.49) * 13);
        legs[i].rotation.x = jump * 1.23;
        legs[i].position.y = 0.13 - 0.19 * jump;
        wings[i].visible = flight > 0;
        wings[i].scale.setScalar(flight);
        wings[i].rotation.y = (i * 2 - 1) * (0.35 + 0.86 * sin(15 * t));
      });
    },
  };
}

// A single instanced mesh for the chorus, including their contact shadows.
function chorus(group) {
  const { root, joint, oval, finish } = createRig(),
    body = joint(root);
  oval(body, green, 0, 0.48, 0, 0.56, 0.416, 0.43);
  oval(body, cream, 0, 0.29, 0.17, 0.431, 0.258, 0.31);
  oval(body, ink, 0, 0.449, 0.457, 0.152, 0.073, 0.026);
  for (const d of [-1, 1]) {
    oval(body, green, d * 0.298, 0.785, 0, 0.245, 0.25, 0.232);
    oval(body, cream, d * 0.29, 0.789, 0.125, 0.198, 0.206, 0.161);
    oval(body, ink, d * 0.286, 0.787, 0.214, 0.144, 0.151, 0.122);
    oval(body, 0xffffff, d * 0.283 - 0.042, 0.84, 0.328, 0.046, 0.046, 0.028);
    oval(body, lime, d * 0.371, 0.109, 0.13, 0.213, 0.114, 0.31);
  }
  finish();
  const mesh = body.children[0];
  const crowd = new T.InstancedMesh(mesh.geometry, mesh.material, 32);
  const shadows = new T.InstancedMesh(
    new T.CircleGeometry(1, 14),
    new T.MeshBasicMaterial({ color: 0x183e38, transparent: true, opacity: 0.2, depthWrite: false }),
    32,
  );
  const dummy = new T.Object3D();
  crowd.frustumCulled = shadows.frustumCulled = false;
  group.add(crowd, shadows);
  const colors = [0xffffff, 0x81ffd3, 0xffdea5, 0xfffbc3].map((x) => new T.Color(x));
  for (let i = 0; i < 32; i++) crowd.setColorAt(i, colors[i % 4]);
  return (e, v) => {
    for (let i = 0; i < 32; i++) {
      const r = 1.71 + Math.floor(i / 12) * 0.92;
      const a = (((i % 12) + 0.5) * PI) / 6 + 0.1 * v;
      const age = e - 0.075 * i;
      const spawn = ease(age, 0, 1.22);
      const x = mix(-0.77, r * sin(a), spawn),
        z = mix(0.74, r * cos(a), spawn);
      const u = clamp(age / 1.22, 0, 1);
      const wave = clamp((e - 3.3 - 0.04 * (i % 12)) / 1.65, 0, 5) % 1;
      const y = hop(u) * (1.22 + 0.5 * (i % 5)) + hop(wave) * (0.71 + 0.25 * (i % 3));
      const size = (0.45 + 0.025 * (i % 4)) * ease(age, 0, 0.44);
      const sleep = ease(e - 0.039 * i, 12.3, 13.33);
      dummy.position.set(x, y, z);
      dummy.rotation.set(0.28 * sleep, -0.41 * sin(a), 0.13 * hop(wave) * sin(i));
      dummy.scale.set(size, size * (1 - 0.53 * sleep + 0.17 * hop(wave)), size);
      dummy.updateMatrix();
      crowd.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 0.044;
      dummy.rotation.set(-PI / 2, 0, 0);
      dummy.scale.set(0.68 * size, 0.48 * size, 1);
      dummy.updateMatrix();
      shadows.setMatrixAt(i, dummy.matrix);
    }
    shadows.instanceMatrix.needsUpdate = crowd.instanceMatrix.needsUpdate = true;
  };
}

function enchantment(group) {
  const bubble = new T.Mesh(
    new T.SphereGeometry(1, 32, 24),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 n;
    void main(){n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 n;
    void main(){
      vec3 v=normalize(n);
      float edge=pow(1.-abs(v.z),1.6);
      vec3 color=.69+.31*cos(4.*v.y+v.x+vec3(1.,3.,5.));
      float glint=smoothstep(.948,.98,dot(v,normalize(vec3(-.46,.64,.57))));
      gl_FragColor=vec4(mix(color,vec3(1.),glint),.23+.77*edge+glint);
      #include <colorspace_fragment>
    }`,
    }),
  );
  const dust = new T.InstancedMesh(
    new T.OctahedronGeometry(0.087),
    new T.MeshBasicMaterial({ color: 0xfff8aa }),
    30,
  );
  dust.frustumCulled = false;
  group.add(bubble, dust);
  const dummy = new T.Object3D();
  return (pos, size, t, burst) => {
    bubble.visible = size > 0;
    bubble.scale.setScalar(size);
    bubble.position.copy(pos);
    dust.visible = size > 0 || burst < 1;
    if (!dust.visible) return;
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4 + t * 0.54,
        b = Math.acos((i - 14.5) / 15);
      const r = size * 1.24 + burst * 3.3;
      dummy.position.set(r * sin(b) * cos(a), r * cos(b), r * sin(b) * sin(a)).add(pos);
      const k = (0.4 + 0.36 * sin(t * 7 + i)) * (1 - burst) * (size + 0.6);
      dummy.scale.set(0.62 * k, 1.64 * k, 0.61 * k);
      dummy.rotation.z = a;
      dummy.updateMatrix();
      dust.setMatrixAt(i, dummy.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
  };
}

export function createFrog(group, puppy) {
  const frog = prince(group),
    pet = puppy.root,
    root = frog.root;
  const magic = enchantment(group);
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.68, 32),
    new T.MeshBasicMaterial({ color: 0x244628, transparent: true, opacity: 0.32, depthWrite: false }),
  );
  shadow.rotation.x = -PI / 2;
  group.add(shadow);
  const extras = new T.Group();
  group.add(extras);
  let updateCrowd;
  const crown = new T.Vector3(),
    soap = new T.Vector3(),
    origin = new T.Vector3();
  function draw(s, t, camera, shade) {
    const { elapsed: e, id, variant: v = 0 } = s;
    const f = (start, len) => clamp((e - start) / len, 0, 1);
    const ramp = (start, len) => ease(e, start, start + len);
    let x = -1.17,
      y = 0,
      z = 0.72,
      yaw = 0.39,
      scale = 1,
      leap = 0,
      perch = 0,
      wings = 0,
      open = 0;
    let px = 1.04,
      py = 0,
      pz = 0,
      turn = -0.63,
      action = 'idle',
      u = 0,
      sleep = 0;
    let tx = 0,
      ty = 1.27,
      width = 5.8,
      height = 4.2,
      az = 0.075 * sin(t * 0.75),
      tilt = 0.19;
    extras.visible = id === 'muitos';
    if (id === 'sapo') {
      const up = f(2.6, 1.94),
        down = f(6.1, 1.85);
      perch = up - down;
      const together = clamp((e - 13) / 1.75, 0, 4) % 1;
      leap = hop(f(0.22, 1.5)) + hop(up) + hop(down) + hop(f(8.5, 1.55)) + hop(together);
      x -= 1.16 * (1 - ramp(0.22, 1.5));
      y = leap * 1.4 + 0.51 * hop(up);
      yaw *= 1 - perch;
      u = f(10.37, 1.65);
      if (e >= 13) u = together;
      action = 'pula';
      py = hop(u) * (e < 13 ? 0.73 : 1.22);
      const sniff = ramp(21, 4);
      turn += perch * 0.63 + (0.08 + 0.07 * v) * hop(u) - sniff * 0.39;
      px -= sniff * (0.21 + 0.05 * sin(t * 10));
      open = ramp(20, 0.7);
      const zoom = ramp(20, 3),
        lift = ramp(1.5, 1.27) - ramp(6.6, 1.8);
      const close = ramp(4.41, 0.82) - ramp(5.48, 0.63);
      height += 1.68 * lift + 0.65 * (ramp(9, 1) - ramp(19, 1)) - 0.84 * zoom - 2.2 * close;
      width += 0.69 * (1 - ramp(0, 2)) - 1.18 * zoom - 2.05 * close;
      tx = lift * 0.49 + close * 0.54 - 0.55 * (1 - ramp(0, 2)) - 0.27 * zoom;
      ty += lift * 0.82 + 0.29 * close + 0.32 * (ramp(10, 1) - ramp(19, 1)) - 0.19 * zoom;
    } else if (id === 'gigante') {
      const grow = ramp(0, 3.1),
        soar = f(3.9, 2.93),
        ride = f(6.71, 3.14);
      scale += grow * (3 + 0.21 * v) + 0.16 * sin(e * 8) * hop(f(0, 3.1));
      leap = hop(soar) + 0.34 * hop(f(11.11, 2.91));
      y = leap * 2.82;
      x += grow * 1.17;
      z -= grow * 1.36;
      yaw *= 1 - grow;
      px = (0.83 + grow * 2.58) * (1 - ride);
      py = hop(ride) * 4.22 + ride * (scale * (0.952 + 0.16 * leap) + y);
      pz = -ride * 0.65;
      turn = -0.93 * (1 - ride);
      action = e < 3.1 ? 'walk' : e >= 10 ? 'senta' : 'pula';
      u = e >= 10 ? ramp(10, 1) * 0.5 : ride;
      ty += 1.92 * grow + leap * 1.42 + hop(ride) * 1.92;
      height += grow * 4.51 + leap * 2.33 + hop(ride) * 3.25;
      width += grow * 4.51 - 2 * ramp(10, 2);
      az = 0.19 * sin(0.59 * e);
    } else if (id === 'muitos') {
      updateCrowd ??= chorus(extras);
      updateCrowd(e, v);
      const wave = clamp((e - 3.3) / 1.65, 0, 5) % 1;
      sleep = ramp(12, 1.11);
      turn *= 1 - ramp(0, 1.22);
      px = 0.85 - ramp(0, 1.22) * 0.38;
      x += 0.42 * ramp(0, 1.22);
      yaw *= 1 - ramp(0, 1.22);
      leap = hop(wave);
      y = leap * 1.1;
      py = leap * 1.24;
      action = e < 12 ? 'pula' : 'deita';
      u = e < 12 ? wave : sleep * 0.5;
      const wide = ramp(0, 2.6) - ramp(13.4, 2.55) * 0.61;
      width += 4.42 * wide;
      height += 5.2 * wide;
      tilt += wide * 0.66;
      az += wide * 0.26 * sin(0.64 * e);
      ty = 1.1 - 0.39 * sleep;
    } else if (id === 'asas') {
      wings = ramp(0, 0.46) - ramp(13.83, 1.92);
      const fly = ramp(0.3, 2.56),
        a = f(2.26, 9.22) * PI * 4;
      perch = ramp(11.45, 2.18);
      x = mix(-1.17, -2.56 * cos(a), fly);
      z = 0.72 + 1.44 * sin(a);
      y = fly * (3.4 + 0.45 * sin(1.5 * a) + 0.1 * cos(t * 8) + 0.12 * v);
      yaw = 0.55 * sin(a);
      turn = -0.62 + 0.85 * fly * (1 - cos(a)) * 0.5 + 0.62 * perch;
      const pan = fly * (1 - perch);
      tx = x * 0.51 * pan + 0.86 * perch;
      ty += 1.63 * pan + 0.76 * perch;
      width += 4.54 * pan - 1.86 * perch;
      height += 4.21 * pan;
      tilt -= 0.21 * pan;
    }
    pet.position.set(px, py, pz);
    pet.rotation.set(0, turn, 0);
    puppy.update(t, action, u, sleep);
    shade.position.set(px, 0.052, pz);
    shade.scale.set(1, 1.26, 1);
    shade.material.opacity = 0.42 / (1 + py * py);
    // Track the animated skull, including the listening tilt and breathing.
    puppy.grip.parent.localToWorld(crown.set(0, 0.58, 0));
    root.position.set(x, 0, z).lerp(crown, perch);
    root.position.y += id === 'asas' ? y * (1 - perch) : y;
    root.rotation.set(0.19 * sin(t * 3) * leap, yaw, -0.13 * leap * cos(t * 3));
    root.scale.setScalar(scale);
    frog.animate(t, leap, sleep, open, wings);
    shadow.position.set(root.position.x, 0.048, root.position.z);
    shadow.scale.set(scale, 0.71 * scale, 1);
    shadow.material.opacity = 0.32 / (1 + root.position.y ** 2);
    if (id === 'sapo') {
      const float = ramp(21.66, 3.23),
        size = 0.57 * ramp(20.3, 3.14);
      frog.mouth.getWorldPosition(origin);
      soap.set(-0.47, 1.39 + 0.07 * sin(t * 4), 1.08);
      origin.lerp(soap, float);
      magic(origin, size, t, 0);
    } else {
      magic(soap.set(-0.47, 1.39, 1.08), 0.57 * (1 - ramp(0, 0.23)), t, ramp(0, 1.03));
    }
    const d = 8.82;
    camera.fov = (360 / PI) * Math.atan(Math.max(height, width / camera.aspect) / (2 * d));
    camera.updateProjectionMatrix();
    camera.position.set(tx + d * sin(az) * cos(tilt), ty + d * sin(tilt), d * cos(az) * cos(tilt));
    camera.lookAt(tx, ty, 0);
  }
  return { draw };
}
