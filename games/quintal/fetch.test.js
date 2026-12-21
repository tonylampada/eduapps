import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createPuppy } from './puppy.js';
import { fetchPose } from './world.js';

test('mouth meets the ball on the ground before pickup and release, independent of idle animation', () => {
  const puppy = createPuppy();
  const point = new Vector3();
  for (const offset of [0, 1.1, 3.9, 8.1]) {
    for (let i = 300; i <= 765; i++) {
      const p = i / 1000;
      const f = fetchPose(p);
      puppy.root.position.set(f.x, 0, f.z);
      puppy.root.rotation.y = f.turn;
      puppy.update(offset + 3.4 * p, f.pose, f.phase);
      puppy.grip.getWorldPosition(point);
      assert.ok(point.y >= 0.36);
      if (i === 300 || i === 765) {
        const ground = new Vector3(i === 300 ? -1.68 : f.ballX, 0.365, i === 300 ? 0.33 : f.ballZ);
        assert.ok(point.distanceTo(ground) < 0.003);
      }
    }
  }
});
