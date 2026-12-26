import * as T from 'three';
import { createPuppy } from './puppy.js';
import { createFriend } from './friends.js';
import { trainParts, locomotive } from './train-model.js';
import { createValley } from './train-valley.js';

const { PI, sin, cos } = Math;
const ease = (x) => T.MathUtils.smoothstep(x, 0, 1);

export function createTrain(scene) {
  const parts = trainParts();
  const railcar = new T.Group();
  scene.add(railcar);
  const drive = locomotive(railcar, parts);
  const valley = createValley(scene, parts);
  const sky = new T.Color(0x69d4ff),
    dusk = new T.Color(0x292467);
  scene.background = sky.clone();
  scene.fog = new T.Fog(0xb9ecff, 16, 43);
  // The horizon follows the camera, so both the close-up and the tracking
  // shots keep their gradient. Render behind opaque objects with no depth writes.
  const dome = new T.Mesh(
    new T.SphereGeometry(39, 24, 24),
    new T.ShaderMaterial({
      uniforms: { twilight: { value: 0 } },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying float altitude;
     void main(){
       altitude=position.y / 39.;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
      fragmentShader: `uniform float twilight;
     varying float altitude;
     void main(){
       float edge=smoothstep(-.04,.27,altitude);
       vec3 day=mix(vec3(.58,.95,1.),vec3(.059,.512,.986),edge);
       vec3 night=mix(vec3(.175,.087,.381),vec3(.011,.013,.104),edge);
       gl_FragColor=vec4(mix(day,night,twilight),1.);
       #include <colorspace_fragment>
     }`,
    }),
  );
  dome.renderOrder = 2;
  scene.add(dome);
  const sun = new T.DirectionalLight(0xfff2da, 2.4);
  sun.position.set(4, 7, 4);
  const hemi = new T.HemisphereLight(0xfffaff, 0xffd3bc, 1.78);
  const rim = new T.DirectionalLight(0xffdf99, 1.1);
  rim.position.set(-4, 4, -5);
  scene.add(hemi, sun, rim);
  // A shared radial texture adds a diffuse lamp glow without a shadow pass.
  const size = 48,
    pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const d = Math.hypot(((i % size) + 0.5) / size - 0.5, (Math.floor(i / size) + 0.5) / size - 0.5);
    const alpha = Math.max(0, 1 - 2 * d) ** 2;
    pixels.set([255, 255, 255, Math.round(alpha * 255)], i * 4);
  }
  const halo = new T.DataTexture(pixels, size, size);
  halo.magFilter = T.LinearFilter;
  halo.needsUpdate = true;
  const lamp = new T.Sprite(
    new T.SpriteMaterial({ map: halo, color: 0xffd750, depthWrite: false, blending: T.AdditiveBlending }),
  );
  lamp.position.set(3.025, 1.9, 0.18);
  railcar.add(lamp);
  function softShade(x, y, z, w, d) {
    const patch = new T.Mesh(new T.PlaneGeometry(w, d), shade);
    patch.rotation.x = -PI / 2;
    patch.position.set(x, y, z);
    railcar.add(patch);
  }
  const shade = new T.MeshBasicMaterial({
    map: halo,
    color: 0x422444,
    transparent: true,
    depthWrite: false,
    opacity: 0.78,
  });
  const actors = [createPuppy(), createFriend('cat'), createFriend('bunny')];
  actors.forEach(({ root }, i) => {
    root.scale.setScalar([0.845, 1.12, 1.14][i]);
    railcar.add(root);
    softShade([-1.425, -4.16, -6.924][i], 1.345, 0.023, 1.884, 1.365);
  });
  // Soft pooled ground shade under the chassis, in train coordinates.
  for (const [x, w] of [
    [0, 7.885],
    [-4.161, 5.029],
    [-6.931, 5.029],
  ])
    softShade(x, 0.23, 0, w, 4.085);
  const plume = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 7),
    new T.MeshLambertMaterial({ color: 0xfffaf1 }),
    16,
  );
  plume.frustumCulled = false;
  railcar.add(plume);
  const pose = new T.Object3D();
  function update(t, dt, state, camera, night = 0) {
    const { id, p, action, phase } = state;
    const arrival = id === 'estacao',
      boarding = id === 'embarque',
      windowShot = id === 'janela',
      junction = id === 'destino';
    const snow = state.directed && id === 'neve';
    const comet = state.directed && id === 'tremnoite';
    const lift = state.directed && id === 'tremdia' ? ease((state.elapsed - 8) / 6) : 0;
    const finale = id === 'tremdia' || id === 'tremnoite' || snow;
    const moving = !(arrival || boarding || junction);
    const start = arrival ? ease(p * 1.21) : 1;
    const route = finale || junction ? 50 : 0;
    const travel = snow ? Math.min(1, p * 1.58) : p;
    const distance = route + (moving ? 50 * ease(travel) : 0);
    let dark = Number(night);
    if (snow || id === 'tremdia' || windowShot) dark = 0;
    if (id === 'tremnoite') dark = comet ? 1 : ease(p * 3);
    dome.material.uniforms.twilight.value = dark;
    const speed = moving ? sin(PI * travel) : arrival ? sin(PI * start) : 0;
    scene.background.lerpColors(sky, dusk, dark);
    scene.fog.color.copy(scene.background);
    lamp.material.opacity = 0.45 + 0.54 * dark;
    lamp.scale.setScalar(1 + 1.81 * dark);
    sun.intensity = 2.24 - dark * 1.28;
    hemi.intensity = 1.8 - dark * 0.235;
    rim.intensity = 1.06 + dark * 0.73;
    hemi.color.setRGB(1 - dark * 0.47, 0.995 - dark * 0.44, 1);
    railcar.position.x = -14 * (1 - start);
    railcar.position.y = 0.016 * sin(t * 18) * speed + lift * (8 + 0.26 * sin(t * 2));
    railcar.rotation.z = 0.18 * sin(PI * lift) + 0.024 * lift * sin(t * 1.5);
    drive(distance + railcar.position.x);
    valley(t, distance, dark, finale, state, lift);
    actors.forEach(({ root, update }, i) => {
      root.position.set([-1.48, -4.174, -6.903][i], 1.317 + 0.041 * speed * sin(11 * t + i), -0.224);
      root.rotation.y = (windowShot ? 0.776 : 0.249) + 0.18 * sin(1.75 * t + i);
      update(t + i * 0.23, action || 'idle', phase || 0);
    });
    for (let i = 0; i < 16; i++) {
      const u = (t * 0.57 + (i >> 1) / 8) % 1;
      const rise = 1 - (1 - u) ** 2;
      const size = (0.14 + 0.345 * rise) * (1 - u ** 3);
      pose.scale.setScalar(i % 2 ? size * 0.724 : size);
      pose.position.set(
        1.86 - u * (0.87 + speed * 5.9) + 0.172 * sin(i + t),
        3.837 + rise * 2.17 + 0.179 * (i % 2),
        0.12 * sin(i * 3.4 + t),
      );
      pose.updateMatrix();
      plume.setMatrixAt(i, pose.matrix);
    }
    plume.instanceMatrix.needsUpdate = true;
    let x = 3.91,
      y = 3.84,
      z = 12.06,
      aim = -1.62,
      h = 1.83,
      fov = 36.5;
    if (arrival) {
      x += 3.81 * (1 - start);
      z += 2 * (1 - start);
      aim -= 5 * (1 - start);
    } else if (boarding || junction) {
      x += 0.55 * sin(t * 0.59);
      z += 0.493 * cos(t * 0.61);
      if (junction) {
        x -= 2.31;
        h += 0.26;
      }
    } else if (windowShot) {
      // A seat in the cab: the driver peeks into the foreground while the
      // backdrop scrolls through the opposite brass-framed window.
      x = -1.311;
      y = 2.343;
      z = 2.763;
      aim = -1.255;
      h = 2.589;
      fov = 35;
      actors[0].root.rotation.y = 0.48 + 0.31 * sin(t * 1.715);
      actors[0].root.position.x = -1.905;
      actors[0].root.position.z = -0.313;
      if (!action || action === 'idle') {
        actors[0].update(t, 'senta', 0.5);
        actors[0].root.position.y += 0.078;
      }
    } else if (finale) {
      x = 4.14 - 6.1 * ease(p);
      y = 2.553 + 0.48 * cos(p * PI);
      z = 14.25;
      h = 2.619 + 0.181 * ease(p);
      aim = -1.848;
      fov = 36;
      if (snow) {
        const hello = ease((state.elapsed - 8) / 4);
        aim += 3.49 * hello;
        x += 3.8 * hello;
        z -= 1.76 * hello;
        h -= 0.47 * hello;
      } else if (lift) {
        h += 8.53 * lift;
        y += 10.62 * lift;
        z += 1.58 * lift;
      } else if (comet) {
        h += 0.86;
        y += 0.73;
        z += 0.68;
      }
    } else {
      x = 5.882 * cos(p * PI);
      z = 12.44 - 2.55 * sin(PI * p);
      y = 3.31 + 1.91 * cos(p * PI * 2);
      aim = -1.86 - 1.106 * ease(p);
      h = 2.069;
    }
    const targetAspect = windowShot ? 1.32 : 1.376;
    camera.fov = Math.max(
      fov,
      (2 * Math.atan((Math.tan((fov * PI) / 360) * targetAspect) / camera.aspect) * 180) / PI,
    );
    camera.position.set(x, y + 0.027 * sin(t * 2.41), z);
    camera.lookAt(aim, h, 0);
    dome.position.copy(camera.position);
    camera.updateProjectionMatrix();
  }
  return { update };
}
