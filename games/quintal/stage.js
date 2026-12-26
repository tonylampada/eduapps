import { createBox } from './caixa.js';
import { createFrog } from './sapo.js';
import * as T from 'three';
import { createWeather } from './weather.js';
import { createFlight } from './flight.js';
import { createParade, drawings } from './parade.js';
import { createTrain } from './train.js';

const { sin, cos, PI } = Math;
const ease = (x) => T.MathUtils.smoothstep(x, 0, 1);
const arc = (x) => (x < 0 || x > 1 ? 0 : 4 * x * (1 - x));
const tau = PI * 2;
const shot = new T.Vector3(),
  focus = new T.Vector3();

export function createStage(scene, camera, puppy, shade, sound) {
  const dog = puppy.root;
  const sets = {};
  const trainScene = new T.Scene();
  let last,
    previousBeat = -1,
    previousScene,
    train,
    previousTime = 0;
  function open(name, create) {
    if (!sets[name]) {
      const group = new T.Group();
      scene.add(group);
      sets[name] = { group, props: create(group, puppy) };
    }
    const set = sets[name];
    set.group.visible = true;
    return set.props;
  }
  function guide(point) {
    if (last === 'pipa') sets.flight.props.guide(point);
  }
  function hide() {
    guide(null);
    for (const set of Object.values(sets)) {
      if (set.group.visible) set.props.hide?.();
      set.group.visible = false;
    }
    last = null;
  }
  function draw(t, dt, s, action, phase, night) {
    const { episode, id, p, elapsed: e, branch } = s;
    const start = s !== previousScene;
    const cut = start && (last !== episode || s.in || s.cut);
    if (last !== episode) hide();
    last = episode;
    previousScene = s;
    if (start) {
      previousBeat = -1;
      previousTime = -1;
    }
    const cue = (when, key) => {
      if (previousTime < when && e >= when) sound.effect(key);
    };
    const beat = Math.floor(e * 2);
    if (episode === 'caixa' || episode === 'sapo') {
      open(episode, episode === 'caixa' ? createBox : createFrog).draw(s, t, camera, shade);
      return scene;
    }
    if (episode === 'estacao') {
      train ??= createTrain(trainScene);
      if (id === 'estacao' || id === 'viagem' || id === 'tremnoite') cue(0.32, 'apito');
      previousTime = e;
      train.update(t, dt, { ...s, action, phase }, camera, night);
      return trainScene;
    }
    let x = 0,
      y = 0,
      z = 0,
      yaw = 0,
      pose = 'idle',
      u = p;
    let cx = 0.6 * sin(t * 0.45),
      cy = 3.5,
      cz = 8.6,
      tx = 0,
      ty = 1.12,
      tz = 0,
      fov = 43;
    let props;
    if (episode === 'patinho' || episode === 'banda') {
      props = open('parade', createParade);
      const ducks = episode === 'patinho';
      z = ducks ? -0.3 : -0.6;
      if (ducks) {
        cue(0.45, 'pato');
        if (s.directed) {
          const angle = t * 0.47 + s.variant;
          cx = 1.12 * sin(angle);
          cy = 3.67 + 0.7 * cos(angle);
          if (id === 'esconde') {
            cz -= 3.2 * sin(PI * p);
            ty -= 0.41 * sin(PI * p);
          }
          if (id === 'imitam') {
            cy += 3.5 * ease(p);
            ty -= 0.77 * ease(p);
          }
          if (drawings.has(id)) {
            const rise = ease(e / 2.2);
            const finish = id === 'coracao' ? ease((e - 11) / 4.6) : 0;
            cx *= 1 - rise;
            cy = 7.17 + 4.72 * rise - 6.23 * finish;
            cz = 8.6 - 7.36 * rise + 3 * finish;
            ty = 0.35 + 0.36 * finish;
            z *= 1 - rise;
            const spin = (s.variant === 1 ? -1 : 1) * tau * ease((e - 6) / 9);
            if (id === 'estrela') {
              yaw = -spin;
              pose = 'danca';
              u = e % 1;
            } else if (id === 'sorriso') {
              pose = 'pula';
              u = e % 1;
              y = arc(u) * ease((e - 6) / 2) * 0.55;
            } else {
              pose = 'senta';
              u = 0.5 * ease(e / 3);
            }
          }
        }
        if (id === 'cortejo') {
          const a = p * tau;
          x = 2.85 * sin(a);
          z -= 1.15 * (1 - cos(a));
          yaw = Math.atan2(2.85 * cos(a), -1.15 * sin(a));
          cy = 5.2;
          ty = 0.65;
          tx = x * 0.24;
          pose = 'corre';
          cue(3, 'pato');
          cue(6, 'pato');
        } else if (id === 'esconde') {
          pose = 'deita';
          u = 0.5 * ease(e) * ease((1 - p) * 8);
        } else if (id === 'patospulam' || id === 'patosdancam') {
          pose = id === 'patospulam' ? 'pula' : 'danca';
          u = e % 1;
          if (pose === 'pula') y = 0.93 * arc(u);
          else {
            yaw = 0.63 * sin(tau * e);
            x = 0.43 * sin(PI * e);
          }
          if (beat % 4 === 0 && beat !== previousBeat) sound.effect(pose === 'pula' ? 'bounce' : 'danca');
        }
      } else {
        cx = 0.84 * sin(0.77 * t);
        cy = 2.87;
        cz = 8.85;
        if (id === 'bateria' || id === 'show' || id === 'saltoshow' || id === 'teclado') {
          pose = id === 'saltoshow' ? 'pula' : 'danca';
          u = e % 1;
          y = id === 'saltoshow' ? 0.93 * arc(u) : 0.08 * (1 - cos(e * tau * 2));
          yaw = 0.16 * sin(e * tau);
          if (id === 'teclado') tx = -0.95 * sin(PI * p);
        }
      }
    } else if (episode === 'chuva') {
      props = open('storm', createWeather);
      if (s.room) {
        cx = 0.21 * sin(t);
        cy = 2.61;
        cz = 5.96;
        ty = 1.25;
        y = 0.16;
        if (id === 'espuma') {
          pose = 'danca';
          u = (e / 2) % 1;
          cue(0.36, 'bolhas');
          cue(4.1, 'bolhas');
        } else if (id === 'mergulho') {
          const a = e < 4 ? e - 2.1 : e - 5.1;
          y += 0.68 * arc((a + 1.56) / 1.13) - 1.56 * ease((a + 0.46) / 0.46) * (1 - ease((a - 0.15) / 0.55));
          pose = 'pula';
          u = e % 1;
          for (const time of [2, 5]) cue(time, 'splash');
        } else if (id === 'secador') {
          yaw = 0.52 * sin(PI * p);
          cue(0.5, 'secador');
          cue(2.7, 'secador');
        }
      } else {
        cy = 3.2;
        cz = 8.55;
        ty = 1.27;
        if (id === 'poca') {
          const jump = e < 1.7 ? e / 1.7 : e < 3.8 ? (e - 1.7) / 2.1 : (e - 3.8) / 2.1;
          x = 1.9 * ease(e / 1.7);
          z = 0.7 * ease(e / 1.7);
          tx = x * 0.41;
          if (e < 5.9) {
            y = 1.26 * arc(jump);
            pose = 'pula';
            u = jump;
          }
          for (const time of [1.7, 3.8, 5.9]) cue(time, 'splash');
        } else if (id === 'seco') {
          const f = ease(e / 2.35);
          x = -2.15 * f;
          z = 0.3 * f;
          tx = x * 0.43;
          yaw = -1.3 * sin(PI * f);
          pose = f < 1 ? 'corre' : 'senta';
          u = f < 1 ? p : 0.5;
        }
      }
    } else {
      props = open('flight', createFlight);
      cy = 3.17;
      ty = 1.92;
      cz = 9.8;
      cx = 0.3 * sin(t);
      if (episode === 'pipa') {
        x = -1;
        z = 0.4;
        const high = branch === 'disparada' ? 1 : 0.68;
        if (id === 'disparada') {
          x += 2.22 * sin(tau * p);
          yaw = 1.16 * cos(tau * p);
          pose = 'corre';
        }
        if (id === 'rajada') {
          pose = 'pula';
          u = (p * 4) % 1;
          y = 1.37 * arc(u);
        }
        if (id === 'espiral') {
          pose = 'danca';
          u = (p * 5) % 1;
          yaw = 0.47 * sin(tau * e);
        }
        if (id === 'brisa') {
          pose = 'deita';
          u = 0.5 * ease(p * 5);
        }
        if (branch) {
          cz += high * 1.63;
          ty = 2.11;
        }
      } else {
        const rising = id === 'voando',
          air = id === 'pouso',
          landing = id === 'telhado' || id === 'copas';
        if (rising || air || landing) {
          const reach = rising ? ease(p / 0.19) : 1;
          const travel = landing ? ease(p) : 0;
          const lift = rising ? ease((p - 0.13) / 0.8) : 1;
          x = -0.93 * reach * (1 - travel) + (id === 'telhado' ? -6.2 : 7.7) * travel;
          z = -4.7 * travel;
          y =
            5.8 * lift +
            0.18 * sin(t * 3) * lift +
            (rising ? 0.95 * arc(p / 0.32) : 0) -
            5.8 * ease((p - 0.79) / 0.21) * travel;
          y = Math.max(0, y);
          pose = rising && p < 0.29 ? 'pula' : 'corre';
          u = rising && p < 0.29 ? p / 0.29 : p;
          if (landing && p > 0.95) pose = 'idle';
          tx = x;
          tz = z;
          ty = 1.52 + y;
          cy = ty + 1.35 + lift * 2.2;
          cz = z + 9.95;
          cx = x + 1.1 * sin(t * 0.53);
          if (rising) cue(0.85, 'balao');
        } else if (id === 'passaro') {
          pose = 'late';
          u = Math.min(1, p * 3);
          cue(0.14, 'late');
          cue(1.9, 'passarinho');
        } else if (id === 'cacada') {
          pose = 'corre';
          yaw = 1.12;
          x = 3.65 * ease(p);
          tx = x;
          cx = x;
          cue(0.2, 'corre');
        } else if (id === 'fitinha') {
          x = 1.23 * ease(p / 0.58);
          pose = p < 0.58 ? 'walk' : 'danca';
          u = p;
          cue(4.6, 'estrela');
        }
      }
    }
    if (s.film && episode === 'pipa') {
      // Pan with the ribbon, then follow Pipoca's gaze back to the tree.
      const release = id === 'longe' ? ease(p / 0.52) : 0;
      const turn = id === 'longe' ? ease((p - 0.38) / 0.55) : 0;
      const sweep = id === 'espiral' ? sin(tau * p) : 0;
      const run = id === 'disparada' ? sin(PI * p) : 0;
      x = -1 + 1.37 * run + turn;
      yaw = 0.23 + 0.65 * run * cos(PI * p) + 0.21 * sweep - 0.89 * turn;
      pose = run > 0.04 || (turn > 0 && turn < 1) ? 'walk' : 'idle';
      tx = run + sweep * 0.91 + 2.1 * release - 2.99 * turn;
      ty = 2.16 + release * 0.78 - turn * 1.53;
      cx = tx + 0.99 * sweep + 1.34 * run + turn;
      cy = 2.41 - run + 0.19 * sweep;
      cz = 9.46 - 1.6 * turn;
    }
    if (s.film && episode === 'balao') {
      if (id === 'galho') {
        const reveal = ease((p - 0.09) / 0.86);
        yaw = -0.66;
        tx = -1.54 + 0.72 * reveal;
        ty = 2.89 - 1.02 * reveal;
        cx = -2.71 + 2.96 * reveal;
        cy = 3.1 - reveal;
        cz = 5.16 + 2.75 * reveal;
      } else {
        // Sail over the porch and circle back to our opening mark.
        const up = id === 'voando';
        const down = id === 'telhado';
        const lift = up ? ease((p - 0.11) / 0.89) : down ? 1 - ease((p - 0.16) / 0.71) : 1;
        const cross = up ? 0 : down ? 1 - ease(p / 0.8) : ease(p);
        const leap = up ? arc(p / 0.32) : 0;
        x = -0.93 * (up ? ease(p / 0.19) : down ? 1 - ease(p / 0.8) : 1) - 5.66 * cross;
        y = (6.51 + 0.17 * sin(t * 2.6)) * lift + 1.01 * leap;
        z = -3.41 * cross;
        yaw = up ? -0.66 * (1 - ease(p / 0.22)) : (down ? 1 : -1) * 0.41 * sin(PI * p);
        pose = leap > 0 ? 'pula' : y > 0.28 ? 'corre' : 'idle';
        u = leap > 0 ? p / 0.32 : p;
        tx = x + 0.36 - (up ? 1.18 * (1 - ease(p / 0.31)) : 0);
        ty = y + 1.56 + (up ? 0.31 * (1 - ease(p / 0.42)) : 0);
        tz = z;
        cx = tx + 1.07 + 2.01 * cross;
        cy = ty + 0.21 + 1.34 * lift + 1.49 * cross;
        cz = z + 7.91 + 1.47 * cross;
      }
    }
    if (action !== 'idle') {
      pose = action;
      u = phase;
      if (action === 'pula') {
        u = (phase * 3) % 1;
        y += arc(u) * (s.room ? 0.54 : 1.12);
      }
      if (action === 'danca') yaw += 0.46 * sin(phase * PI * 8);
      if (action === 'corre' && !s.room && episode !== 'banda') x += 0.72 * sin(phase * tau);
    }
    dog.position.set(x, y, z);
    dog.rotation.y = yaw;
    puppy.update(t, pose, u);
    shade.position.set(x, 0.049, z);
    shade.material.opacity = 0.4 / (1 + y * y);
    props.update(t, dt, episode === 'pipa' || episode === 'balao' ? s : { ...s, action, phase }, dog);
    previousBeat = beat;
    previousTime = e;
    const follow = cut ? 1 : 1 - Math.exp(-dt * 6);
    camera.fov = Math.max(fov, (2 * Math.atan((s.film ? 0.43 : 0.533) / camera.aspect) * 180) / PI);
    camera.updateProjectionMatrix();
    camera.position.lerp(shot.set(cx, cy, cz), follow);
    focus.lerp(shot.set(tx, ty - (!s.film && camera.aspect < 1 ? 0.39 : 0), tz), follow);
    camera.lookAt(focus);
    return scene;
  }
  return { draw, hide, guide };
}
