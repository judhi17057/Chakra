/**
 * 3D toys for words. His favourites (fans, wheels, washing machine, vehicles) are real
 * hand-built models; every other word is made from its drawing by extrude.ts.
 *
 * A toy stands on y = 0, faces the viewer (+z) and is about 2 units tall.
 * `tick(dt, power)` moves it: power 0 = resting, 1 = working.
 */
import * as THREE from 'three';
import {
  approach,
  at,
  bake,
  ball,
  box,
  capsule,
  coin,
  cone,
  cyl,
  glass,
  group,
  lathe,
  M,
  mover,
  petal,
  ring,
  rod,
  slab,
} from './clay';
import { extrudeDrawing } from './extrude';

export interface Toy {
  object: THREE.Group;
  tick(dt: number, power: number): void;
}

type Maker = () => Toy;

/** Spin-up and spin-down like a real motor. */
function motor(top: number, response = 1.6) {
  let v = 0;
  return (dt: number, power: number) => (v = approach(v, power * top, response, dt)) * dt;
}

// ── Building blocks ───────────────────────────────────────────────────────

/** One curved fan blade pointing up from the hub. */
function blade(len: number, width: number, color: string, twist = 0.35) {
  const w = width / 2;
  const b = petal(
    [
      [-w * 0.4, 0.08],
      [-w * 0.95, len * 0.5],
      [-w * 0.7, len * 0.92],
      [w * 0.1, len],
      [w, len * 0.8],
      [w * 0.85, len * 0.36],
      [w * 0.4, 0.08],
    ],
    0.03,
    color,
    0.035,
  );
  b.rotation.y = twist;
  return b;
}

export function blades(n: number, len: number, width: number, colors: string[]): THREE.Group {
  const g = mover();
  for (let i = 0; i < n; i++) {
    const arm = group(blade(len, width, colors[i % colors.length]!));
    arm.rotation.z = (i * Math.PI * 2) / n;
    g.add(arm);
  }
  return g;
}

/** Road wheel facing +z: tyre, bright rim, spokes that make the turning easy to see. */
export function roadWheel(
  r: number,
  rim: string = M.marigold,
  spokes = 5,
  depth = 0.2,
): THREE.Group {
  const w = mover(
    ring(r * 0.82, r * 0.2, M.ink, 40),
    coin(r * 0.8, depth * 0.7, M.ink),
    coin(r * 0.62, depth * 1.05, rim),
    coin(r * 0.2, depth * 1.5, M.cream),
  );
  for (let i = 0; i < spokes; i++) {
    const a = (i * Math.PI * 2) / spokes;
    const s = box(r * 0.12, r * 0.42, depth * 1.2, M.cream, 0.02);
    s.position.set(Math.sin(a) * r * 0.38, Math.cos(a) * r * 0.38, 0);
    s.rotation.z = -a;
    w.add(s);
  }
  return w;
}

/** Big chakra wheel used for the word "wheel": eight spokes, each its own colour. */
export function chakraWheel(r = 0.95): THREE.Group {
  const colors = [M.rani, M.marigold, M.leaf, M.peacock, M.plum, M.orange, M.sky, M.brick];
  const w = mover(ring(r, r * 0.13, M.wood, 56), ring(r * 0.8, r * 0.045, M.marigold, 48));
  colors.forEach((c, i) => {
    const a = (i * Math.PI * 2) / 8;
    const s = rod([0, 0, 0], [Math.sin(a) * r * 0.95, Math.cos(a) * r * 0.95, 0], r * 0.06, c);
    const bead = ball(r * 0.1, c, 16);
    bead.position.set(Math.sin(a) * r * 0.56, Math.cos(a) * r * 0.56, 0);
    w.add(s, bead);
  });
  w.add(coin(r * 0.24, 0.26, M.cream), at(ball(r * 0.13, M.rani, 18), 0, 0, 0.1));
  return w;
}

function vehicle(body: THREE.Group, wheels: THREE.Group[], r: number): Toy {
  body.userData.mover = true; // it bounces a little on its wheels
  const object = group(body, ...wheels);
  bake(object);
  const spin = motor(7);
  let t = 0;
  return {
    object,
    tick(dt, power) {
      const step = spin(dt, power);
      wheels.forEach((w) => (w.rotation.z -= step));
      t += dt * (2 + power * 16);
      const shake = (step / Math.max(dt, 1e-4) / 7) * 0.012;
      body.position.y = Math.abs(Math.sin(t)) * shake * (r / 0.3);
    },
  };
}

const pairOfWheels = (r: number, x: number, z: number, rim?: string) =>
  [z, -z].map((side) => at(roadWheel(r, rim), x, r, side));

// ── Fans ──────────────────────────────────────────────────────────────────

function ceilingFan(mount: 'ceiling' | 'plain'): Toy {
  const turn = blades(4, 0.98, 0.42, [M.peacock, M.aqua]);
  turn.position.y = 0;
  // Lies flat like a real ceiling fan, tipped towards us so he can see it turn.
  const flat = group(turn);
  flat.rotation.x = -Math.PI / 2;
  const rotor = group(
    flat,
    at(cyl(0.24, 0.3, 0.2, M.cream), 0, 0.02, 0),
    at(cyl(0.3, 0.14, 0.12, M.marigold), 0, -0.14, 0),
    at(ball(0.13, M.rani, 18), 0, -0.22, 0),
  );
  const tilt = group(
    rotor,
    at(cyl(0.045, 0.045, 0.85, M.steel), 0, 0.5, 0),
    at(cone(0.16, 0.2, M.cream), 0, 0.2, 0),
  );
  if (mount === 'ceiling')
    tilt.add(
      at(cyl(0.62, 0.7, 0.1, M.wood, 40), 0, 0.99, 0),
      at(cyl(0.2, 0.13, 0.1, M.cream), 0, 0.9, 0),
    );
  else tilt.add(at(cyl(0.16, 0.1, 0.12, M.cream), 0, 0.92, 0));
  tilt.rotation.x = 0.62;
  tilt.position.y = 1.05;
  const object = group(tilt);
  bake(object);
  const spin = motor(11, 1.2);
  return {
    object,
    tick(dt, power) {
      turn.rotation.z += spin(dt, power);
    },
  };
}

function tableFan(): Toy {
  const turn = blades(3, 0.56, 0.42, [M.rani, M.marigold, M.peacock]);
  turn.position.z = 0.1;
  const cage = group(
    at(ring(0.72, 0.035, M.steel), 0, 0, 0.2),
    at(ring(0.72, 0.045, M.steelDark), 0, 0, -0.02),
    at(ring(0.46, 0.014, M.steel), 0, 0, 0.27),
    at(ring(0.24, 0.014, M.steel), 0, 0, 0.3),
  );
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI * 2) / 14;
    cage.add(
      rod(
        [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.31],
        [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.2],
        0.009,
        M.steel,
      ),
    );
  }
  const head = group(
    turn,
    cage,
    at(coin(0.13, 0.08, M.cream), 0, 0, 0.32),
    at(coin(0.24, 0.36, M.cream), 0, 0, -0.18),
  );
  head.userData.mover = true;
  head.position.y = 1.2;
  const object = group(
    head,
    at(cyl(0.07, 0.1, 0.55, M.cream), 0, 0.42, -0.1),
    at(cyl(0.42, 0.5, 0.16, M.peacock), 0, 0.08, 0),
  );
  [-0.18, 0, 0.18].forEach((x, i) =>
    object.add(at(box(0.11, 0.07, 0.09, [M.cream, M.marigold, M.rani][i]!, 0.02), x, 0.17, 0.36)),
  );
  bake(object);
  const spin = motor(15, 1.3);
  let sweep = 0;
  return {
    object,
    tick(dt, power) {
      turn.rotation.z -= spin(dt, power);
      sweep += dt * power;
      head.rotation.y = approach(head.rotation.y, Math.sin(sweep * 0.9) * 0.4 * power, 3, dt);
    },
  };
}

// ── Washing machine ───────────────────────────────────────────────────────

export function washerParts() {
  const cabinet = group(
    at(box(1.6, 1.8, 1.25, M.cream, 0.14), 0, 0.98, 0),
    at(ring(0.55, 0.05, M.steelDark), 0, 0.82, 0.62),
    at(coin(0.53, 0.06, '#5d7fae'), 0, 0.82, 0.615),
  );
  [-0.6, 0.6].forEach((x) =>
    [-0.42, 0.42].forEach((z) => cabinet.add(at(cyl(0.09, 0.07, 0.1, M.ink), x, 0.05, z))),
  );
  const drum = mover();
  [
    [0.24, 0.06, 0.17, M.rani],
    [-0.16, 0.22, 0.15, M.marigold],
    [-0.12, -0.22, 0.18, M.leaf],
    [0.16, -0.18, 0.12, M.white],
    [0.02, 0.05, 0.13, M.peacock],
  ].forEach(([x, y, r, c]) => {
    const cloth = ball(r as number, c as string, 14);
    cloth.scale.set(1.25, 0.8, 0.5);
    cloth.position.set(x as number, y as number, 0);
    cloth.rotation.z = (x as number) * 5;
    drum.add(cloth);
  });
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    drum.add(
      at(
        box(0.07, 0.17, 0.1, M.steel, 0.03),
        Math.cos(a) * 0.42,
        Math.sin(a) * 0.42,
        0,
        0,
        0,
        a + Math.PI / 2,
      ),
    );
  }
  drum.position.set(0, 0.82, 0.68);
  const door = group(
    at(ring(0.58, 0.085, M.peacock), 0, 0.82, 0.7),
    at(box(0.1, 0.24, 0.12, M.marigold, 0.04), 0.64, 0.82, 0.72),
  );
  const pane = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    glass(M.glass, 0.28),
  );
  pane.rotation.x = Math.PI / 2;
  pane.scale.set(1, 0.32, 1);
  pane.position.set(0, 0.82, 0.72);
  door.add(pane);
  const panel = group(
    at(box(1.46, 0.3, 0.08, M.aqua, 0.05), 0, 1.66, 0.62),
    at(coin(0.1, 0.1, M.rani), -0.52, 1.66, 0.68),
    at(coin(0.1, 0.1, M.marigold), 0.52, 1.66, 0.68),
    at(box(0.42, 0.16, 0.05, M.ink, 0.03), 0, 1.66, 0.67),
  );
  return { cabinet, drum, door, panel };
}

function washingMachine(): Toy {
  const p = washerParts();
  const body = mover(p.cabinet, p.drum, p.door, p.panel);
  const object = group(body);
  bake(object);
  const spin = motor(8, 1);
  let t = 0;
  let v = 0;
  return {
    object,
    tick(dt, power) {
      const step = spin(dt, power);
      p.drum.rotation.z -= step;
      v = approach(v, power, 1.5, dt);
      t += dt * 26;
      body.position.x = Math.sin(t) * 0.007 * v;
    },
  };
}

// ── Wheels and vehicles ───────────────────────────────────────────────────

function wheelToy(): Toy {
  const w = chakraWheel(0.95);
  w.position.y = 1.08;
  const object = group(w);
  bake(object);
  const spin = motor(4, 1.1);
  return {
    object,
    tick(dt, power) {
      w.rotation.z -= spin(dt, power);
    },
  };
}

function tyreToy(): Toy {
  const w = mover(
    ring(0.72, 0.3, M.ink, 56),
    coin(0.52, 0.24, M.steel),
    coin(0.2, 0.34, M.marigold),
  );
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    w.add(
      at(
        box(0.09, 0.08, 0.42, M.steelDark, 0.02),
        Math.cos(a) * 1.0,
        Math.sin(a) * 1.0,
        0,
        0,
        0,
        a + Math.PI / 2,
      ),
    );
  }
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    w.add(at(coin(0.06, 0.3, M.ink), Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0));
  }
  w.position.y = 1.05;
  const object = group(w);
  bake(object);
  const spin = motor(4, 1.1);
  return { object, tick: (dt, power) => void (w.rotation.z -= spin(dt, power)) };
}

const lamp = (x: number, y: number, z: number, r = 0.09, c: string = M.cream) => {
  const l = ball(r, c, 16);
  l.scale.x = 0.55;
  return at(l, x, y, z);
};

function car(): Toy {
  const body = group(
    at(box(2.1, 0.5, 1.05, M.rani, 0.2), 0, 0.55, 0),
    at(box(1.15, 0.5, 0.92, M.rani, 0.2), -0.1, 0.98, 0),
    at(box(0.98, 0.32, 0.96, M.glass, 0.1), -0.1, 1.0, 0),
    at(box(0.1, 0.36, 0.98, M.rani, 0.03), -0.1, 1.0, 0),
    at(box(2.16, 0.12, 0.8, M.cream, 0.05), 0, 0.4, 0),
    lamp(1.03, 0.6, 0.34),
    lamp(1.03, 0.6, -0.34),
    lamp(-1.03, 0.6, 0.34, 0.07, M.brick),
    lamp(-1.03, 0.6, -0.34, 0.07, M.brick),
  );
  return vehicle(body, [...pairOfWheels(0.29, 0.62, 0.5), ...pairOfWheels(0.29, -0.64, 0.5)], 0.29);
}

function bus(): Toy {
  const body = group(
    at(box(2.5, 1.25, 1.05, M.marigold, 0.16), 0, 0.98, 0),
    at(box(2.52, 0.14, 1.08, M.rani, 0.04), 0, 0.78, 0),
    at(box(2.2, 0.1, 0.8, M.cream, 0.04), 0, 1.63, 0),
    at(box(0.06, 0.5, 0.82, M.glass, 0.03), 1.24, 1.18, 0),
  );
  [-0.92, -0.42, 0.08, 0.58].forEach((x) =>
    body.add(at(box(0.4, 0.42, 1.1, M.glass, 0.06), x, 1.18, 0)),
  );
  body.add(
    at(box(0.32, 0.8, 1.09, M.peacock, 0.05), 1.0, 1.0, 0),
    lamp(1.25, 0.62, 0.36),
    lamp(1.25, 0.62, -0.36),
  );
  return vehicle(
    body,
    [...pairOfWheels(0.3, 0.72, 0.5, M.cream), ...pairOfWheels(0.3, -0.74, 0.5, M.cream)],
    0.3,
  );
}

/** Auto-rickshaw: green body, marigold hood, one wheel at the front. */
export function autoBody(): { body: THREE.Group; wheels: THREE.Group[] } {
  const side = slab(
    [
      [-0.92, 0.36],
      [-0.96, 0.86],
      [0.12, 0.86],
      [0.2, 0.55],
      [0.62, 0.5],
      [0.86, 0.72],
      [1.02, 0.42],
      [0.9, 0.32],
    ],
    0.82,
    M.leaf,
    0.07,
  );
  const hood = slab(
    [
      [-1.0, 1.3],
      [-0.9, 1.62],
      [-0.6, 1.76],
      [0.35, 1.72],
      [0.66, 1.52],
      [0.72, 1.34],
    ],
    0.92,
    M.marigold,
    0.06,
  );
  const body = group(
    side,
    hood,
    at(box(0.1, 0.5, 0.86, M.marigold, 0.04), -0.92, 1.08, 0),
    at(box(0.1, 0.32, 0.86, M.leaf, 0.04), 0.95, 0.62, 0),
    rod([0.88, 0.72, 0.4], [0.68, 1.4, 0.4], 0.035, M.ink),
    rod([0.88, 0.72, -0.4], [0.68, 1.4, -0.4], 0.035, M.ink),
    rod([0.12, 0.86, 0.43], [0.12, 1.4, 0.43], 0.03, M.ink),
    rod([0.12, 0.86, -0.43], [0.12, 1.4, -0.43], 0.03, M.ink),
    at(box(0.44, 0.16, 0.78, M.rani, 0.06), -0.5, 0.92, 0),
    at(box(0.12, 0.34, 0.78, M.rani, 0.05), -0.74, 1.1, 0),
    lamp(1.0, 0.68, 0, 0.13),
    // Driver
    at(capsule(0.14, 0.2, M.sky), 0.28, 0.92, 0),
    at(ball(0.14, M.skin, 18), 0.3, 1.26, 0),
  );
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.66), glass(M.glass, 0.4));
  pane.rotation.y = Math.PI / 2;
  pane.rotation.z = 0;
  pane.position.set(0.8, 1.06, 0);
  body.add(pane);
  return {
    body,
    wheels: [
      at(roadWheel(0.26, M.cream, 5, 0.16), 0.84, 0.26, 0),
      ...pairOfWheels(0.27, -0.6, 0.46, M.cream),
    ],
  };
}
function autoToy(): Toy {
  const a = autoBody();
  return vehicle(a.body, a.wheels, 0.27);
}

function truck(): Toy {
  const body = group(
    at(box(1.55, 0.95, 1.05, M.orange, 0.08), -0.5, 1.05, 0),
    at(box(1.58, 0.1, 1.09, M.peacock, 0.03), -0.5, 0.8, 0),
    at(box(1.58, 0.1, 1.09, M.rani, 0.03), -0.5, 1.28, 0),
    at(box(0.72, 1.05, 1.0, M.blue, 0.14), 0.78, 0.98, 0),
    at(box(0.5, 0.4, 1.03, M.glass, 0.06), 0.86, 1.2, 0),
    at(box(0.74, 0.22, 0.9, M.marigold, 0.08), 0.76, 1.6, 0),
    at(box(2.5, 0.16, 0.8, M.ink, 0.05), -0.05, 0.44, 0),
    lamp(1.14, 0.66, 0.32),
    lamp(1.14, 0.66, -0.32),
  );
  for (let i = 0; i < 4; i++)
    body.add(at(coin(0.12, 1.1, i % 2 ? M.cream : M.marigold), -1.05 + i * 0.37, 1.04, 0));
  return vehicle(
    body,
    [
      ...pairOfWheels(0.31, 0.72, 0.5),
      ...pairOfWheels(0.31, -0.45, 0.5),
      ...pairOfWheels(0.31, -1.02, 0.5),
    ],
    0.31,
  );
}

/** Steam engine facing left (-x), used by the word "train", the ride and the sentence train. */
export function engineBody(): { body: THREE.Group; wheels: THREE.Group[]; rods: THREE.Group } {
  const boiler = cyl(0.44, 0.44, 1.25, M.peacock);
  boiler.rotation.z = Math.PI / 2;
  const nose = cyl(0.36, 0.44, 0.14, M.marigold);
  nose.rotation.z = Math.PI / 2;
  const bands = [-0.62, -0.18].map((x) => {
    const b = ring(0.445, 0.03, M.marigold, 36);
    b.rotation.y = Math.PI / 2;
    return at(b, x, 1.02, 0, 0, Math.PI / 2, 0);
  });
  const catcher = slab(
    [
      [0, 0],
      [-0.42, 0],
      [0, 0.34],
    ],
    0.8,
    M.rani,
    0.03,
  );
  const body = group(
    at(box(2.3, 0.2, 0.86, M.ink, 0.06), 0, 0.52, 0),
    at(boiler, -0.32, 1.02, 0),
    at(nose, -1.0, 1.02, 0),
    ...bands,
    at(
      lathe(
        [
          [0.0, 0],
          [0.13, 0],
          [0.13, 0.28],
          [0.24, 0.5],
          [0.24, 0.56],
          [0.0, 0.56],
        ],
        M.rani,
      ),
      -0.72,
      1.4,
      0,
    ),
    at(ball(0.2, M.marigold, 20), -0.18, 1.46, 0),
    at(box(0.86, 0.95, 0.98, M.rani, 0.1), 0.72, 1.08, 0),
    at(box(0.5, 0.36, 1.02, M.glass, 0.06), 0.72, 1.28, 0),
    at(box(1.06, 0.13, 1.16, M.marigold, 0.06), 0.72, 1.62, 0),
    at(catcher, -1.08, 0.18, 0),
    lamp(-1.1, 1.02, 0, 0.15),
  );
  const big = pairOfWheels(0.36, 0.62, 0.48);
  const small = [...pairOfWheels(0.27, -0.72, 0.48), ...pairOfWheels(0.27, -0.12, 0.48)];
  const rods = mover(
    at(box(0.98, 0.07, 0.05, M.steel, 0.02), 0, 0, 0.62),
    at(box(0.98, 0.07, 0.05, M.steel, 0.02), 0, 0, -0.62),
  );
  rods.position.set(0.2, 0.32, 0);
  return { body, wheels: [...big, ...small], rods };
}

function train(): Toy {
  const e = engineBody();
  const toy = vehicle(e.body, e.wheels, 0.36);
  bake(e.rods);
  toy.object.add(e.rods);
  let a = 0;
  let last = e.wheels[0]!.rotation.z;
  return {
    object: toy.object,
    tick(dt, power) {
      toy.tick(dt, power);
      const now = e.wheels[0]!.rotation.z;
      a += now - last;
      last = now;
      e.rods.position.set(0.2 + Math.cos(a) * 0.1, 0.32 + Math.sin(a) * 0.1, 0);
    },
  };
}

// ── Play things ───────────────────────────────────────────────────────────

export function topShape(): THREE.Group {
  return group(
    lathe(
      [
        [0, 0],
        [0.05, 0.02],
        [0.07, 0.2],
      ],
      M.steelDark,
    ),
    lathe(
      [
        [0.07, 0.2],
        [0.34, 0.46],
        [0.62, 0.74],
      ],
      M.rani,
    ),
    lathe(
      [
        [0.62, 0.74],
        [0.78, 0.94],
        [0.8, 1.02],
      ],
      M.marigold,
    ),
    lathe(
      [
        [0.8, 1.02],
        [0.76, 1.12],
        [0.6, 1.24],
      ],
      M.peacock,
    ),
    lathe(
      [
        [0.6, 1.24],
        [0.4, 1.34],
        [0.13, 1.4],
      ],
      M.marigold,
    ),
    lathe(
      [
        [0.13, 1.4],
        [0.09, 1.5],
        [0.09, 1.74],
        [0, 1.78],
      ],
      M.wood,
    ),
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i * Math.PI) / 3;
      return at(
        ball(0.085, i % 2 ? M.cream : M.leaf, 14),
        Math.cos(a) * 0.76,
        1.04,
        Math.sin(a) * 0.76,
      );
    }),
  );
}
function topToy(): Toy {
  const spinner = group(...topShape().children.slice());
  spinner.userData.mover = true;
  const lean = group(spinner);
  const object = group(lean);
  bake(object);
  const spin = motor(16, 0.8);
  let t = 0;
  let v = 0;
  return {
    object,
    tick(dt, power) {
      const step = spin(dt, power);
      v = approach(v, power, 1.2, dt);
      spinner.rotation.y += step;
      t += dt * 2.6;
      const tip = 0.2 - v * 0.13;
      lean.rotation.set(Math.sin(t) * tip, 0, Math.cos(t) * tip);
      if (v < 0.02) t -= dt * 2.6; // rests leaning, without wandering
    },
  };
}

function ballToy(): Toy {
  const b = mover(ball(0.85, M.marigold, 36));
  [M.rani, M.peacock].forEach((c, i) => {
    const r = ring(0.845, 0.075, c, 56);
    r.rotation.y = i ? Math.PI / 2 : 0;
    b.add(r);
  });
  b.add(at(ball(0.2, M.cream, 18), 0, 0.74, 0), at(ball(0.2, M.cream, 18), 0, -0.74, 0));
  b.rotation.set(0.4, 0.5, 0.2);
  const object = group(b);
  b.position.y = 0.9;
  bake(object);
  let t = 0;
  let v = 0;
  return {
    object,
    tick(dt, power) {
      v = approach(v, power, 2.2, dt);
      t += dt * 5.5;
      b.position.y = 0.9 + Math.abs(Math.sin(t)) * 0.55 * v;
      b.rotation.z -= dt * 2.4 * v;
    },
  };
}

function balloon(): Toy {
  const skin = ball(0.72, M.rani, 32);
  skin.scale.set(1, 1.16, 1);
  const b = mover(
    at(skin, 0, 1.35, 0),
    at(cone(0.1, 0.14, M.rani, 16), 0, 0.5, 0),
    at(ball(0.14, M.pink, 14), -0.32, 1.72, 0.52),
  );
  for (let i = 0; i < 9; i++)
    b.add(
      rod(
        [Math.sin(i * 0.9) * 0.05, 0.46 - i * 0.055, 0],
        [Math.sin((i + 1) * 0.9) * 0.05, 0.46 - (i + 1) * 0.055, 0],
        0.012,
        M.ink,
      ),
    );
  const object = group(b);
  bake(object);
  let t = 0;
  return {
    object,
    tick(dt, power) {
      t += dt * (1 + power);
      b.position.y = 0.05 + Math.sin(t) * (0.05 + power * 0.12);
      b.rotation.z = Math.sin(t * 0.7) * 0.06;
    },
  };
}

function blocks(): Toy {
  const letter = (ch: 'A' | 'B' | 'C', c: string) => {
    const g = group();
    const add = (a: [number, number], b: [number, number]) =>
      g.add(rod([a[0], a[1], 0], [b[0], b[1], 0], 0.045, c));
    if (ch === 'A') {
      add([-0.17, -0.2], [0, 0.22]);
      add([0, 0.22], [0.17, -0.2]);
      add([-0.1, -0.04], [0.1, -0.04]);
    }
    if (ch === 'B') {
      add([-0.13, -0.2], [-0.13, 0.2]);
      add([-0.13, 0.2], [0.08, 0.2]);
      add([0.08, 0.2], [0.13, 0.1]);
      add([0.13, 0.1], [0.06, 0]);
      add([-0.13, 0], [0.06, 0]);
      add([0.06, 0], [0.16, -0.1]);
      add([0.16, -0.1], [0.08, -0.2]);
      add([0.08, -0.2], [-0.13, -0.2]);
    }
    if (ch === 'C') {
      add([0.15, 0.14], [0.02, 0.21]);
      add([0.02, 0.21], [-0.13, 0.12]);
      add([-0.13, 0.12], [-0.16, -0.06]);
      add([-0.16, -0.06], [-0.06, -0.19]);
      add([-0.06, -0.19], [0.15, -0.15]);
    }
    return g;
  };
  const cube = (c: string, ch: 'A' | 'B' | 'C') =>
    group(box(0.88, 0.88, 0.88, c, 0.1), at(letter(ch, M.cream), 0, 0, 0.45));
  const top = mover(cube(M.marigold, 'A'));
  const object = group(
    at(cube(M.peacock, 'B'), -0.48, 0.45, 0, 0, 0.12, 0),
    at(cube(M.leaf, 'C'), 0.48, 0.45, 0.02, 0, -0.1, 0),
    top,
  );
  top.position.set(0, 1.33, 0);
  bake(object);
  let t = 0;
  let v = 0;
  return {
    object,
    tick(dt, power) {
      v = approach(v, power, 3, dt);
      t += dt * 5;
      top.position.y = 1.33 + Math.abs(Math.sin(t)) * 0.3 * v;
      top.rotation.y = approach(top.rotation.y, Math.sin(t * 0.5) * 0.5 * v, 6, dt);
    },
  };
}

export function treeShape(leaf: string = M.leaf, h = 1): THREE.Group {
  return group(
    at(cyl(0.09, 0.15, 0.7 * h, M.woodDark, 14), 0, 0.35 * h, 0),
    at(ball(0.48, leaf, 18), 0, 1.15 * h, 0),
    at(ball(0.34, leaf, 16), 0.34, 0.92 * h, 0.1),
    at(ball(0.34, leaf, 16), -0.34, 0.95 * h, -0.05),
    at(ball(0.3, leaf, 16), 0.05, 0.92 * h, 0.32),
  );
}
function tree(): Toy {
  const crown = mover();
  const [trunk, ...leaves] = treeShape(M.leaf, 1.15).children.slice();
  crown.add(...leaves);
  [
    [0.35, 1.5, 0.35],
    [-0.38, 1.25, 0.3],
    [0.1, 1.1, 0.6],
    [-0.05, 1.72, 0.3],
  ].forEach(([x, y, z]) => crown.add(at(ball(0.075, M.marigold, 12), x!, y!, z!)));
  const object = group(trunk!, crown, at(cyl(0.6, 0.66, 0.08, M.grass), 0, 0.02, 0));
  object.scale.setScalar(1.12);
  bake(object);
  let t = 0;
  return {
    object,
    tick(dt, power) {
      t += dt * (1 + power * 1.6);
      crown.rotation.z = Math.sin(t) * (0.015 + power * 0.07);
    },
  };
}

export function houseShape(wall: string = M.cream, roof: string = M.brick): THREE.Group {
  const r = slab(
    [
      [-0.98, 0],
      [0, 0.72],
      [0.98, 0],
    ],
    1.4,
    roof,
    0.05,
  );
  return group(
    at(box(1.6, 1.05, 1.2, wall, 0.05), 0, 0.53, 0),
    at(r, 0, 1.05, 0),
    at(box(0.38, 0.66, 0.08, M.peacock, 0.05), 0, 0.34, 0.6),
    at(ball(0.035, M.marigold, 10), 0.11, 0.34, 0.66),
    at(box(0.32, 0.32, 0.06, M.glass, 0.03), -0.52, 0.62, 0.6),
    at(box(0.32, 0.32, 0.06, M.glass, 0.03), 0.52, 0.62, 0.6),
    at(box(0.22, 0.42, 0.22, wall, 0.03), 0.48, 1.58, -0.2),
  );
}
function house(): Toy {
  const object = group(houseShape());
  bake(object);
  return { object, tick: () => undefined };
}

/** Pinwheel (phirki): four curled sails. */
export function pinwheel(size: number, colors: string[]): THREE.Group {
  const g = mover();
  for (let i = 0; i < 4; i++) {
    const sail = slab(
      [
        [0, 0],
        [size, 0.02],
        [size * 0.72, size * 0.62],
        [size * 0.1, size * 0.16],
      ],
      0.02,
      colors[i % colors.length]!,
      0.015,
    );
    sail.rotation.set(0.12, -0.28, (i * Math.PI) / 2, 'ZYX');
    g.add(sail);
  }
  g.add(at(ball(size * 0.13, M.cream, 14), 0, 0, 0.05));
  return g;
}
function pinwheelToy(): Toy {
  const p = pinwheel(0.72, [M.rani, M.marigold, M.peacock, M.leaf]);
  p.position.set(0, 1.32, 0.12);
  const object = group(at(cyl(0.045, 0.045, 1.35, M.wood, 14), 0, 0.68, 0), p);
  bake(object);
  const spin = motor(9, 1.2);
  return { object, tick: (dt, power) => void (p.rotation.z -= spin(dt, power)) };
}

// ── Lookup ────────────────────────────────────────────────────────────────

const HAND_MADE: Record<string, Maker> = {
  fan: () => ceilingFan('plain'),
  'ceiling-fan': () => ceilingFan('ceiling'),
  'table-fan': tableFan,
  'washing-machine': washingMachine,
  wheel: wheelToy,
  tyre: tyreToy,
  car,
  bus,
  auto: autoToy,
  truck,
  train,
  top: topToy,
  ball: ballToy,
  balloon,
  blocks,
  tree,
  home: house,
  pinwheel: pinwheelToy,
};

export const handMade = (id: string) => id in HAND_MADE;
/** Lets rides.ts offer its rides as words too (giant wheel, windmill…). */
export function addHandMade(id: string, make: Maker): void {
  HAND_MADE[id] = make;
}

function fromDrawing(name: string): Toy | null {
  const made = extrudeDrawing(name);
  if (!made) return null;
  const object = group(made.object);
  made.object.position.y = 1;
  const spin = motor(7, 1.4);
  let t = 0;
  let v = 0;
  const home = made.moving.map((m) => m.group.position.clone());
  return {
    object,
    tick(dt, power) {
      const step = spin(dt, power);
      v = approach(v, power, 2, dt);
      t += dt;
      made.moving.forEach(({ group: g, kind }, i) => {
        const at0 = home[i]!;
        if (kind === 'spin') g.rotation.z -= step;
        else if (kind === 'spin-slow') g.rotation.z -= step * 0.12;
        else if (kind === 'sway') g.rotation.z = Math.sin(t * 2.4) * 0.1 * v;
        else if (kind === 'bob') g.position.y = at0.y + Math.abs(Math.sin(t * 3)) * 7 * v;
        else if (kind === 'float') g.position.y = at0.y + (Math.sin(t * 2) * 0.5 + 0.5) * 9 * v;
        else g.position.y = at0.y - (Math.sin(t * 4) * 0.5 + 0.5) * 5 * v;
      });
    },
  };
}

/** The 3D toy for a picture name, or null when there is neither a model nor a drawing. */
export function makeToy(name: string): Toy | null {
  const hand = HAND_MADE[name];
  return hand ? hand() : fromDrawing(name);
}
