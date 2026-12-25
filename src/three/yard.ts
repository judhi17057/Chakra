/**
 * The building yard. The ride he earned lies here in five pieces; a pale outline shows what
 * it will become. Whichever piece he picks flies to its right place – he cannot go wrong.
 */
import * as THREE from 'three';
import type { RideId } from '../state/melaRules';
import {
  approach,
  at,
  bake,
  cyl,
  disposeTree,
  ease,
  ghostOf,
  group,
  hoop,
  M,
  settle,
} from './clay';
import { invalidate, lightScene, type View } from './renderer';
import { makeRide } from './rides';

export interface YardView extends View {
  /** Put a piece in place. Returns how many are placed now. */
  place(piece?: number): number;
  /** Which waiting piece is under this point (0–1 from the top left)? */
  pick(x: number, y: number): number | null;
  /** Gently show which pieces are waiting (used once if he pauses). */
  hint(): void;
  setSpeed(v: number): void;
  spinBy(dx: number): void;
  dispose(): void;
}

/** One colour per spoke: the same five colours as his wheel. */
const PLATES = [M.rani, M.marigold, M.leaf, M.peacock, M.plum];

export function createYardView(el: HTMLElement, id: RideId, still = false): YardView {
  const scene = new THREE.Scene();
  lightScene(scene, 3.4);
  const floor = bake(
    group(
      at(cyl(2.9, 3.0, 0.22, M.grass, 64), 0, -0.12, 0),
      at(cyl(1.72, 1.76, 0.05, M.sand, 56), 0, 0.005, 0),
      at(hoop(1.74, 0.05, M.cream, 60), 0, 0.02, 0),
    ),
  );
  const stage = group(floor);
  scene.add(stage);

  const ride = makeRide(id);
  const pieces = ride.parts.map((part, i) => {
    const box = new THREE.Box3().setFromObject(part);
    const centre = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const outline = ghostOf(part, 0.16);
    stage.add(outline);
    const inner = group(part);
    inner.position.copy(centre).negate();
    const holder = group(inner);
    stage.add(holder);
    const slot = new THREE.Vector3((i - 2) * 1.08, 0.62, 2.5 - Math.abs(i - 2) * 0.14);
    const small = 1.02 / Math.max(size.x, size.y * 0.95, size.z * 0.7, 0.2);
    const plate = bake(
      group(
        at(cyl(0.46, 0.5, 0.1, PLATES[i]!, 32), 0, 0, 0),
        at(cyl(0.38, 0.38, 0.03, M.cream, 32), 0, 0.06, 0),
      ),
    );
    plate.position.set(slot.x, 0.02, slot.z);
    stage.add(plate);
    return { holder, outline, plate, centre, slot, small, t: 0, placed: false };
  });

  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 60);
  let time = 0;
  let speed = 0;
  let push = 0;
  let spin = 0;
  let glow = 0;
  let finale = 0;
  let distance = 11;

  const aim = () => {
    const k = ease(finale);
    camera.position.set(
      0,
      THREE.MathUtils.lerp(3.5, 2.6, k),
      distance * THREE.MathUtils.lerp(1, 0.86, k),
    );
    camera.lookAt(0, THREE.MathUtils.lerp(1.28, 1.6, k), 0);
  };

  return {
    el,
    scene,
    camera,
    resize(w, h) {
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      distance = Math.max(2.75 / (half * (w / h)), 2.35 / half) + 1.6;
      aim();
    },
    tick(dt) {
      time += dt;
      glow = Math.max(0, glow - dt);
      let busy = false;
      pieces.forEach((p, i) => {
        if (p.placed && p.t < 1) {
          p.t = still ? 1 : Math.min(1, p.t + dt * 0.95);
          busy = true;
        }
        const k = ease(p.t);
        const bob =
          p.placed || still ? 0 : Math.sin(time * 1.5 + i * 0.9) * 0.05 + (glow > 0 ? 0.12 : 0);
        p.holder.position.lerpVectors(p.slot, p.centre, k);
        p.holder.position.y += Math.sin(k * Math.PI) * 1.1 + bob * (1 - k);
        p.holder.scale.setScalar(THREE.MathUtils.lerp(p.small, 1, p.t < 1 ? k : settle(1)));
        p.holder.rotation.y = still
          ? 0
          : (1 - k) * (p.placed ? Math.PI * 2 : Math.sin(time * 0.7 + i) * 0.35);
        p.outline.visible = p.t < 0.92;
        p.plate.scale.setScalar(Math.max(0.001, 1 - p.t * 1.6));
        p.plate.visible = p.t < 0.6;
      });
      const all = pieces.every((p) => p.t >= 1);
      if (all) finale = still ? 1 : approach(finale, 1, 2.2, dt);
      push *= Math.exp(-0.45 * dt);
      ride.tick(dt, all ? speed + Math.abs(push) : 0);
      spin = approach(spin, 0, 1.2, dt);
      stage.rotation.y += spin * dt;
      if (Math.abs(spin) < 0.1)
        stage.rotation.y = approach(
          stage.rotation.y,
          Math.round(stage.rotation.y / (Math.PI * 2)) * Math.PI * 2,
          1.4,
          dt,
        );
      aim();
      return still ? busy || speed > 0 || push > 0.02 || time < 0.3 : true;
    },
    place(piece) {
      const p =
        (piece !== undefined && !pieces[piece]?.placed ? pieces[piece] : undefined) ??
        pieces.find((x) => !x.placed);
      if (p) p.placed = true;
      invalidate();
      return pieces.filter((x) => x.placed).length;
    },
    pick(x, y) {
      const v = new THREE.Vector3();
      let best: number | null = null;
      let min = 0.02;
      pieces.forEach((p, i) => {
        if (p.placed) return;
        p.holder.getWorldPosition(v).project(camera);
        const dx = ((v.x + 1) / 2 - x) * camera.aspect;
        const dy = (1 - v.y) / 2 - y;
        const d = dx * dx + dy * dy;
        if (d < min) {
          min = d;
          best = i;
        }
      });
      return best;
    },
    hint() {
      glow = 1.6;
      invalidate();
    },
    setSpeed(v) {
      speed = v;
      invalidate();
    },
    spinBy(dx) {
      push = THREE.MathUtils.clamp(push + Math.abs(dx) * 0.02, 0, 4);
      invalidate();
    },
    dispose: () => disposeTree(scene),
  };
}
