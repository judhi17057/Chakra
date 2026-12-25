/**
 * His mela: a little round island that turns like a wheel. Every ride has one fixed place
 * for ever, so he always knows where to find it.
 */
import * as THREE from 'three';
import { PLOTS, type RideId } from '../state/melaRules';
import {
  approach,
  at,
  bake,
  ball,
  box,
  clay,
  cone,
  cyl,
  disposeTree,
  ease,
  group,
  hoop,
  M,
  rod,
  settle,
  slab,
} from './clay';
import { invalidate, lightScene, type View } from './renderer';
import { makeRide, type Ride } from './rides';
import { treeShape } from './toys';

const TAU = Math.PI * 2;
const PLOT_R = 5.5;
const CANDY = [M.rani, M.marigold, M.peacock, M.leaf, M.plum, M.orange, M.sky, M.brick];

export interface MelaView extends View {
  /** Go close to one ride, or back out with null. */
  focus(id: RideId | null): void;
  focused(): RideId | null;
  /** The fan-regulator speed of the ride in focus. */
  setSpeed(v: number): void;
  /** Turn the island with a finger (pixels), or push the ride in focus. */
  drag(dx: number): void;
  release(velocity: number): void;
  /** Which ride is under this point of the view (0–1, from the top left)? */
  pick(x: number, y: number): RideId | null;
  dispose(): void;
}

function cloud(s: number): THREE.Group {
  const g = group(
    at(ball(0.6, M.white, 16), 0, 0, 0),
    at(ball(0.45, M.white, 14), 0.6, -0.08, 0.05),
    at(ball(0.42, M.white, 14), -0.58, -0.1, 0),
    at(ball(0.36, M.white, 14), 0.18, 0.22, 0.22),
  );
  g.scale.set(s, s * 0.72, s);
  return g;
}

function lampPost(c: string): THREE.Group {
  return group(
    at(cyl(0.05, 0.07, 1.5, M.woodDark, 12), 0, 0.75, 0),
    at(ball(0.17, M.cream, 16), 0, 1.6, 0),
    at(cone(0.21, 0.16, c, 18), 0, 1.76, 0),
  );
}

/** Shamiana: the striped mela tent in the middle. */
function tent(): THREE.Group {
  const g = group();
  const n = 16;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? M.cream : M.rani;
    const wedge = (top: number, bottom: number, h: number, y: number) => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(top, bottom, h, 3, 1, false, (i * TAU) / n, TAU / n),
        clay(c),
      );
      m.castShadow = m.receiveShadow = true;
      m.position.y = y;
      return m;
    };
    g.add(wedge(0.1, 1.75, 1.15, 2.35), wedge(1.45, 1.55, 1.2, 1.18));
  }
  g.add(
    at(hoop(1.74, 0.07, M.marigold, 48), 0, 1.79, 0),
    at(ball(0.16, M.marigold, 16), 0, 3.0, 0),
    rod([0, 3, 0], [0, 3.7, 0], 0.03, M.wood),
    at(
      slab(
        [
          [0, 0],
          [0.6, 0.17],
          [0, 0.36],
        ],
        0.02,
        M.peacock,
        0.01,
      ),
      0.03,
      3.32,
      0,
    ),
    at(box(0.7, 1.0, 0.14, M.plum, 0.05), 0, 1.05, 1.5),
  );
  return g;
}

/** Decorations he keeps earning after all ten rides stand. */
function extra(i: number): THREE.Group {
  const c = CANDY[i % CANDY.length]!;
  switch (i % 5) {
    case 0:
      return lampPost(c);
    case 1: {
      const t = treeShape(i % 2 ? M.leaf : '#8ac94f', 0.95);
      return t;
    }
    case 2: {
      const g = group(
        at(box(0.7, 0.34, 0.42, c, 0.06), 0, 0.36, 0),
        at(cyl(0.12, 0.12, 0.08, M.ink, 16), 0.22, 0.12, 0.2, Math.PI / 2),
        at(cyl(0.12, 0.12, 0.08, M.ink, 16), -0.22, 0.12, 0.2, Math.PI / 2),
      );
      [-0.2, 0, 0.2, -0.1, 0.12].forEach((x, k) => {
        const y = 1.35 + (k % 3) * 0.26;
        g.add(
          rod([0, 0.5, 0], [x * 1.5, y - 0.15, 0], 0.008, M.ink),
          at(ball(0.17, CANDY[(i + k) % 8]!, 14), x * 1.5, y, (k % 2) * 0.12),
        );
      });
      return g;
    }
    case 3: {
      const g = group(at(cyl(0.4, 0.45, 0.12, M.woodDark, 20), 0, 0.06, 0));
      for (let k = 0; k < 7; k++) {
        const a = (k * TAU) / 7;
        g.add(
          at(ball(0.11, CANDY[(i + k) % 8]!, 12), Math.sin(a) * 0.26, 0.24, Math.cos(a) * 0.26),
        );
      }
      return g;
    }
    default:
      return group(
        at(cyl(0.035, 0.045, 1.9, M.wood, 10), 0, 0.95, 0),
        at(
          slab(
            [
              [0, 0],
              [0.62, 0.2],
              [0, 0.42],
            ],
            0.02,
            c,
            0.01,
          ),
          0.03,
          1.42,
          0,
        ),
      );
  }
}

/** Fixed places for decorations: between the rides, then around the tent. */
function extraPlace(i: number): [number, number] {
  const outer = i < 10;
  const a = outer ? ((i * 3 + 0.5) * TAU) / 10 : ((i - 10) * 3 * TAU) / 14;
  const r = outer ? 6.85 : 2.75;
  return [Math.sin(a) * r, Math.cos(a) * r];
}

export function createMelaView(
  el: HTMLElement,
  opts: {
    rides: RideId[];
    extras?: number;
    still?: boolean;
    dusk?: boolean;
    arriving?: RideId | null;
  },
): MelaView {
  const scene = new THREE.Scene();
  const sun = lightScene(scene, 7.6);
  const island = new THREE.Group();
  scene.add(island);

  // ── Ground ──
  const ground = group(
    at(cyl(7.7, 7.5, 0.5, M.grass, 72), 0, -0.25, 0),
    at(cyl(7.45, 5.6, 1.2, M.wood, 64), 0, -1.08, 0),
    at(cyl(5.4, 3.4, 0.9, M.woodDark, 56), 0, -2.05, 0),
    at(cyl(3.75, 3.75, 0.04, M.sand, 64), 0, 0.02, 0),
    at(cyl(3.0, 3.0, 0.05, M.grass, 56), 0, 0.035, 0),
    tent(),
  );
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) * TAU) / 10;
    const post = lampPost(CANDY[i % 8]!);
    post.position.set(Math.sin(a) * 4.05, 0, Math.cos(a) * 4.05);
    ground.add(post);
    // A string of little lights from the tent to every lamp.
    for (let k = 1; k < 8; k++) {
      const u = k / 8;
      const r = 0.3 + u * 3.75;
      const y = 3.0 + (1.7 - 3.0) * u - Math.sin(u * Math.PI) * 0.42;
      ground.add(at(ball(0.055, CANDY[(i + k) % 8]!, 8), Math.sin(a) * r, y, Math.cos(a) * r));
    }
  }
  for (let i = 0; i < Math.min(24, opts.extras ?? 0); i++) {
    const [x, z] = extraPlace(i);
    ground.add(at(extra(i), x, 0, z, 0, i * 1.7, 0));
  }

  // ── Rides and waiting places ──
  const rides = new Map<RideId, { ride: Ride; holder: THREE.Group; speed: number }>();
  PLOTS.forEach((id, i) => {
    const a = (i * TAU) / 10;
    const x = Math.sin(a) * PLOT_R;
    const z = Math.cos(a) * PLOT_R;
    if (!opts.rides.includes(id)) {
      const spot = group(
        at(cyl(1.15, 1.2, 0.05, M.sand, 40), 0, 0.03, 0),
        at(hoop(1.0, 0.035, M.cream, 40), 0, 0.07, 0),
      );
      for (let k = 0; k < 5; k++) {
        const b = (k * TAU) / 5;
        spot.add(
          at(cyl(0.09, 0.09, 0.1, M.cream, 14), Math.sin(b) * 0.55, 0.1, Math.cos(b) * 0.55),
        );
      }
      ground.add(at(spot, x, 0, z));
      return;
    }
    const ride = makeRide(id);
    const holder = group(ride.object);
    holder.position.set(x, 0.02, z);
    holder.rotation.y = a;
    holder.userData.mover = true;
    island.add(holder);
    rides.set(id, { ride, holder, speed: 0.9 });
  });
  bake(ground);
  island.add(ground);

  // ── Clouds drift past, slowly ──
  const clouds = [
    [-8.5, 4.4, -6, 1.5],
    [8.8, 5.4, -7, 1.8],
    [-6.6, -3.0, 4.5, 1.3],
    [7.2, -2.6, 3.6, 1.5],
    [0.5, 7.0, -9, 1.4],
  ].map(([x, y, z, s]) => {
    const c = at(bake(cloud(s!)), x!, y!, z!);
    c.traverse((n) => ((n as THREE.Mesh).castShadow = false));
    scene.add(c);
    return c;
  });

  // ── Evening: the mela closes gently ──
  if (opts.dusk) {
    scene.environmentIntensity = 0.16;
    scene.children.forEach((o) => {
      if (o instanceof THREE.HemisphereLight) {
        o.color.set('#a99bea');
        o.groundColor.set('#5a4a94');
        o.intensity = 1.05;
      }
    });
    sun.color.set('#ff9d6b');
    sun.intensity = 1.5;
    sun.position.set(-9, 7, 8);
    const lights = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 10),
      new THREE.MeshBasicMaterial({ color: '#ffe6a6' }),
    );
    (lights.material as THREE.MeshBasicMaterial).userData.own = true;
    for (let i = 0; i < 10; i++) {
      const a = ((i + 0.5) * TAU) / 10;
      const l = lights.clone();
      l.position.set(Math.sin(a) * 4.05, 1.6, Math.cos(a) * 4.05);
      island.add(l);
    }
  }

  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 90);
  let far = 24;
  let near = 9.5;
  let zoom = 0; // 0 = whole island, 1 = close to a ride
  let target: RideId | null = null;
  let shown: RideId | null = null;
  let turn = 0;
  let speed = 0;
  let held = false;
  let push = 0;
  let time = 0;
  let arrive = opts.arriving ? 0 : 1;

  const plotAngle = (id: RideId) => -(PLOTS.indexOf(id) * TAU) / 10;
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const aim = () => {
    const k = ease(zoom);
    eye.set(
      0,
      THREE.MathUtils.lerp(far * 0.47, near * 0.36 + 1.1, k),
      THREE.MathUtils.lerp(far * 0.88, PLOT_R + near * 0.93, k),
    );
    look.set(0, THREE.MathUtils.lerp(0.75, 1.55, k), THREE.MathUtils.lerp(0.4, PLOT_R, k));
    camera.position.copy(eye);
    camera.lookAt(look);
  };

  const view: MelaView = {
    el,
    scene,
    camera,
    resize(w, h) {
      const aspect = w / h;
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      far = Math.max((aspect < 1.2 ? 6.9 : 8.1) / (half * aspect), 5.6 / half) * 1.03;
      near = Math.max(2.15 / (half * aspect), 2.3 / half);
      aim();
    },
    tick(dt) {
      time += dt;
      const goal = target ? 1 : 0;
      zoom = opts.still ? goal : approach(zoom, goal, 2.6, dt);
      if (Math.abs(zoom - goal) < 0.002) zoom = goal;
      if (target) {
        const a = plotAngle(target);
        const to = a + Math.round((turn - a) / TAU) * TAU;
        turn = opts.still ? to : approach(turn, to, 3, dt);
      } else if (!held) {
        turn += speed * dt;
        // Settles into a slow walk-round, like a giant merry-go-round.
        speed = approach(speed, opts.still || opts.dusk ? 0 : 0.045, 0.9, dt);
      }
      island.rotation.y = turn;
      push *= Math.exp(-0.5 * dt);
      const closing = opts.dusk ? Math.max(0, 1 - time / 9) : 1;
      for (const [id, r] of rides) {
        const mine = id === target;
        const v = (mine ? r.speed + Math.abs(push) : opts.still ? 0 : 0.9) * closing;
        r.ride.tick(dt, v);
      }
      if (arrive < 1 && opts.arriving) {
        arrive = Math.min(1, arrive + dt * 0.8);
        const h = rides.get(opts.arriving)?.holder;
        const k = opts.still ? 1 : settle(arrive);
        h?.scale.setScalar(Math.max(0.01, k));
        if (h) h.position.y = 0.02 + (1 - ease(arrive)) * 2.4;
      }
      clouds.forEach((c, i) => {
        if (!opts.still) c.position.x += Math.sin(time * 0.12 + i * 2) * dt * 0.12;
      });
      aim();
      if (opts.dusk) return time < 13;
      if (opts.still)
        return (
          time < 0.3 || held || Math.abs(push) > 0.02 || (!!target && rides.get(target)!.speed > 0)
        );
      return true;
    },
    focus(id) {
      if (id && !rides.has(id)) return;
      target = id;
      if (id) shown = id;
      push = 0;
      time = Math.min(time, 0.29);
      invalidate();
    },
    focused: () => target,
    setSpeed(v) {
      const r = rides.get(target ?? shown ?? opts.rides[0]!);
      if (r) r.speed = v;
      invalidate();
    },
    drag(dx) {
      held = true;
      if (target) push = THREE.MathUtils.clamp(push + Math.abs(dx) * 0.02, 0, 4);
      else {
        turn += (dx / Math.max(200, el.clientWidth)) * 2.4;
        speed = 0;
      }
      invalidate();
    },
    release(v) {
      held = false;
      if (!target) speed = THREE.MathUtils.clamp(v * 0.004, -2.2, 2.2);
      invalidate();
    },
    pick(x, y) {
      let best: RideId | null = null;
      let near2 = 0.035;
      const p = new THREE.Vector3();
      const aspect = camera.aspect;
      let depth = Infinity;
      for (const [id, r] of rides) {
        r.holder.getWorldPosition(p);
        const d = p.distanceTo(camera.position);
        p.y += 1.3;
        p.project(camera);
        const dx = ((p.x + 1) / 2 - x) * aspect;
        const dy = (1 - p.y) / 2 - y;
        const dist = dx * dx + dy * dy;
        if (dist < near2 || (dist < 0.02 && d < depth)) {
          best = id;
          near2 = dist;
          depth = d;
        }
      }
      return best;
    },
    dispose: () => disposeTree(scene),
  };
  if (opts.arriving) {
    target = shown = opts.arriving;
    turn = plotAngle(opts.arriving);
    zoom = 0.6;
  } else if (opts.rides[0]) turn = plotAngle(opts.rides[0]!) + 0.12;

  aim();
  return view;
}
