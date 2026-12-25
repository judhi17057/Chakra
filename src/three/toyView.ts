/**
 * One toy to look at, tap and spin. The turntable is the point: he can push it round with
 * a finger and it keeps turning like a real wheel, then comes gently back to face him.
 */
import * as THREE from 'three';
import { approach, at, bake, cyl, disposeTree, group, M } from './clay';
import { invalidate, lightScene, type View } from './renderer';
import { makeToy, type Toy } from './toys';
import './rides'; // rides are toys too: giant wheel, windmill…

export interface ToyControls extends View {
  /** Make it work: the fan turns, the drum spins, the bus drives. */
  play(seconds?: number): void;
  /** Push the turntable. */
  push(speed: number): void;
  hold(down: boolean): void;
  turn(radians: number): void;
  dispose(): void;
}

/** Fit a toy into a 2-unit tall, 2.1-unit wide space, standing on the ground. */
export function fit(toy: Toy, height = 2, width = 2.1): void {
  const box = new THREE.Box3().setFromObject(toy.object);
  const size = box.getSize(new THREE.Vector3());
  const k = Math.min(height / size.y, width / Math.max(size.x, 0.01), 1.25);
  toy.object.scale.multiplyScalar(k);
  const after = new THREE.Box3().setFromObject(toy.object);
  const mid = after.getCenter(new THREE.Vector3());
  toy.object.position.x -= mid.x;
  toy.object.position.y -= after.min.y;
}

function turntable(): THREE.Group {
  const g = group(
    at(cyl(1.28, 1.34, 0.12, M.wood, 48), 0, -0.13, 0),
    at(cyl(1.2, 1.2, 0.05, M.cream, 48), 0, -0.05, 0),
  );
  const colors = [M.rani, M.marigold, M.leaf, M.peacock, M.plum, M.orange, M.sky, M.brick];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    g.add(
      at(
        cyl(0.065, 0.065, 0.05, colors[i % 8]!, 14),
        Math.cos(a) * 1.09,
        -0.02,
        Math.sin(a) * 1.09,
      ),
    );
  }
  return bake(g);
}

export function createToyView(
  el: HTMLElement,
  name: string,
  opts: { still?: boolean; table?: boolean } = {},
): ToyControls | null {
  const toy = makeToy(name);
  if (!toy) return null;
  const table = opts.table ?? true;
  fit(toy);
  const scene = new THREE.Scene();
  lightScene(scene, 2);
  const stand = new THREE.Group();
  stand.add(toy.object);
  if (table) stand.add(turntable());
  else {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 6),
      new THREE.ShadowMaterial({ color: '#5b3f8c', opacity: 0.2 }),
    );
    (floor.material as THREE.ShadowMaterial).userData.own = true;
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
  }
  scene.add(stand);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  let time = 0;
  let playing = 0;
  let speed = 0;
  let held = false;
  let idle = 0;
  let hop = 1;

  const view: ToyControls = {
    el,
    scene,
    camera,
    resize(w, h) {
      // Keep the whole toy in view on tall and wide screens alike.
      const aspect = w / h;
      const need = table ? 3.15 : 2.75;
      const byHeight = need / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(byHeight, byHeight / aspect);
      camera.position.set(0, 0.95 + distance * 0.24, distance);
      camera.lookAt(0, 0.88, 0);
    },
    tick(dt) {
      time += dt;
      playing = Math.max(0, playing - dt);
      const power = playing > 0 ? 1 : 0;
      toy.tick(dt, power);
      if (hop < 1) {
        hop = Math.min(1, hop + dt * 2.2);
        toy.object.position.z = 0;
        stand.position.y = Math.sin(hop * Math.PI) * 0.16;
      }
      if (!held) {
        stand.rotation.y += speed * dt;
        speed *= Math.exp(-0.75 * dt);
        if (Math.abs(speed) < 0.35) {
          idle += dt;
          if (idle > 0.5) {
            // Come home to face him by the shortest way.
            const turnBy = Math.round(stand.rotation.y / (Math.PI * 2)) * Math.PI * 2;
            const sway = opts.still ? 0 : Math.sin(time * 0.9) * 0.2;
            stand.rotation.y = approach(stand.rotation.y, turnBy + sway, 2.2, dt);
          }
        } else idle = 0;
      }
      // Motors need a moment to run down after `playing` ends, so keep going a little.
      if (opts.still) return playing > 0 || held || Math.abs(speed) > 0.01 || hop < 1 || idle < 3;
      return true;
    },
    play(seconds = 3.2) {
      playing = Math.max(playing, seconds);
      if (!opts.still) hop = 0;
      idle = 0;
      invalidate();
    },
    push(v) {
      speed = THREE.MathUtils.clamp(v, -14, 14);
      idle = 0;
      invalidate();
    },
    hold(down) {
      held = down;
      if (down) speed = 0;
      invalidate();
    },
    turn(radians) {
      stand.rotation.y += radians;
      idle = 0;
      invalidate();
    },
    dispose() {
      disposeTree(scene);
    },
  };
  return view;
}
