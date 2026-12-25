/**
 * The mela rides he builds. Every ride is made of exactly FIVE pieces, one for each lit
 * spoke of the wheel, and every ride turns: that is what he loves.
 *
 * A ride stands on y = 0, fits a circle of radius ~1.5 and faces +z.
 * `tick(dt, speed)`: speed 0 = switched off, 1–3 = the regulator, more = pushed by hand.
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
  group,
  hoop,
  lathe,
  M,
  mover,
  ring,
  rod,
  slab,
} from './clay';
import {
  addHandMade,
  autoBody,
  blades,
  engineBody,
  pinwheel,
  roadWheel,
  topShape,
  treeShape,
  washerParts,
} from './toys';
import { extrudeDrawing } from './extrude';
import type { RideId } from '../state/melaRules';

export interface Ride {
  id: RideId;
  object: THREE.Group;
  /** The five pieces, in building order. */
  parts: THREE.Group[];
  tick(dt: number, speed: number): void;
}

const CANDY = [M.rani, M.marigold, M.peacock, M.leaf, M.plum, M.orange, M.sky, M.brick];
const TAU = Math.PI * 2;
const around = (n: number, r: number, f: (x: number, z: number, i: number, a: number) => void) => {
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    f(Math.sin(a) * r, Math.cos(a) * r, i, a);
  }
};

function finish(id: RideId, parts: THREE.Group[], move: (dt: number, v: number) => void): Ride {
  const object = group(...parts);
  parts.forEach((p) => bake(p));
  let v = 0;
  return {
    id,
    object,
    parts,
    tick(dt, speed) {
      v = approach(v, speed, 1.4, dt);
      if (v > 0.001) move(dt, v);
    },
  };
}

/** Striped cloth roof made of coloured wedges. */
function striped(
  rTop: number,
  rBottom: number,
  h: number,
  a: string,
  b: string,
  n = 12,
): THREE.Group {
  const g = group();
  for (let i = 0; i < n; i++) {
    const geo = new THREE.CylinderGeometry(rTop, rBottom, h, 4, 1, false, (i * TAU) / n, TAU / n);
    const m = cyl(0.1, 0.1, 0.1, i % 2 ? a : b);
    m.geometry.dispose();
    m.geometry = geo;
    g.add(m);
  }
  return g;
}

/** Row of small round bulbs around a circle. */
function bulbs(
  n: number,
  r: number,
  y: number,
  size = 0.05,
  colors: string[] = [M.cream, M.marigold],
) {
  const g = group();
  around(n, r, (x, z, i) => g.add(at(ball(size, colors[i % colors.length]!, 10), x, y, z)));
  return g;
}

function flag(c: string, h = 0.34): THREE.Group {
  return group(
    at(cyl(0.018, 0.018, h, M.wood, 8), 0, h / 2, 0),
    at(
      slab(
        [
          [0, 0],
          [0.26, 0.08],
          [0, 0.17],
        ],
        0.015,
        c,
        0.008,
      ),
      0.015,
      h - 0.18,
      0,
    ),
  );
}

// ── 1. Giant wheel ────────────────────────────────────────────────────────
function giantWheel(): Ride {
  const Y = 1.95;
  const R = 1.36;
  const legs = group(at(box(2.3, 0.14, 1.3, M.wood, 0.06), 0, 0.07, 0));
  [0.42, -0.42].forEach((z) => {
    legs.add(
      rod([-0.86, 0.1, z * 1.25], [0, Y, z], 0.065, M.peacock),
      rod([0.86, 0.1, z * 1.25], [0, Y, z], 0.065, M.peacock),
      rod([-0.5, 0.85, z * 1.15], [0.5, 0.85, z * 1.15], 0.04, M.aqua),
    );
  });
  const wheel = mover();
  wheel.position.y = Y;
  [0.27, -0.27].forEach((z) => {
    wheel.add(
      at(ring(R, 0.055, M.marigold, 64), 0, 0, z),
      at(ring(R * 0.62, 0.03, M.cream, 48), 0, 0, z),
    );
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      wheel.add(rod([0, 0, z], [Math.sin(a) * R, Math.cos(a) * R, z], 0.032, CANDY[i]!));
    }
  });
  around(16, R, (x, y, i) => wheel.add(at(ball(0.05, i % 2 ? M.cream : M.rani, 10), x, y, 0.33)));
  const cabins: THREE.Group[] = [];
  const cabin = (i: number) => {
    const c = CANDY[i]!;
    const g = mover(
      at(
        lathe(
          [
            [0, -0.44],
            [0.17, -0.43],
            [0.23, -0.34],
            [0.22, -0.2],
            [0.19, -0.2],
            [0, -0.24],
          ],
          c,
        ),
        0,
        0,
        0,
      ),
      at(cone(0.24, 0.16, c, 20), 0, 0.02, 0),
      at(ball(0.035, M.cream, 8), 0, 0.11, 0),
      rod([0.16, -0.22, 0], [0.16, -0.04, 0], 0.014, M.cream),
      rod([-0.16, -0.22, 0], [-0.16, -0.04, 0], 0.014, M.cream),
      at(ball(0.075, M.skin, 12), 0, -0.13, 0.02),
    );
    cabins[i] = g;
    return g;
  };
  const place = () =>
    cabins.forEach((c, i) => {
      const a = (i * TAU) / 8 - wheel.rotation.z;
      c.position.set(Math.sin(a) * R, Y + Math.cos(a) * R, 0);
    });
  const cabinsA = group(...[0, 2, 4, 6].map(cabin));
  const cabinsB = group(...[1, 3, 5, 7].map(cabin));
  const crown = group(
    at(coin(0.26, 0.98, M.rani), 0, Y, 0),
    at(coin(0.15, 1.08, M.marigold), 0, Y, 0),
    at(ball(0.09, M.cream, 14), 0, Y, 0.55),
    at(flag(M.rani), -1.05, 0.14, 0.55),
    at(flag(M.leaf), 1.05, 0.14, 0.55),
  );
  place();
  return finish('giantwheel', [legs, group(wheel), cabinsA, cabinsB, crown], (dt, v) => {
    wheel.rotation.z -= dt * v * 0.42;
    place();
    cabins.forEach(
      (c, i) => (c.rotation.z = Math.sin(wheel.rotation.z * 3 + i) * 0.05 * Math.min(2, v)),
    );
  });
}

// ── 2. Merry-go-round ─────────────────────────────────────────────────────
function carousel(): Ride {
  const base = group(
    at(cyl(1.5, 1.58, 0.16, M.plum, 48), 0, 0.08, 0),
    at(bulbs(20, 1.53, 0.1), 0, 0, 0),
  );
  const turn = [mover(), mover(), mover(), mover()];
  const [floor, a, b, roof] = turn as [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  floor.add(
    at(striped(1.4, 1.4, 0.1, M.cream, M.marigold, 16), 0, 0.21, 0),
    at(cyl(0.24, 0.28, 1.75, M.cream, 24), 0, 1.1, 0),
    at(cyl(0.29, 0.29, 0.12, M.rani, 24), 0, 0.62, 0),
    at(cyl(0.29, 0.29, 0.12, M.peacock, 24), 0, 1.3, 0),
  );
  const mounts: { o: THREE.Group; phase: number }[] = [];
  ['horse', 'elephant', 'peacock', 'cow', 'horse', 'elephant'].forEach((name, i) => {
    const ang = (i * TAU) / 6;
    const seat = group();
    seat.position.set(Math.sin(ang) * 1.02, 0, Math.cos(ang) * 1.02);
    seat.rotation.y = ang + Math.PI / 2 - Math.PI / 2;
    const animal = extrudeDrawing(name)!.object;
    animal.scale.multiplyScalar(0.44);
    const bob = mover(animal);
    bob.position.y = 0.84;
    seat.add(at(cyl(0.028, 0.028, 1.6, M.marigold, 10), 0, 1.05, -0.05), bob);
    mounts.push({ o: bob, phase: i });
    (i % 2 ? b : a).add(seat);
  });
  roof.add(
    at(striped(0.12, 1.55, 0.62, M.rani, M.cream, 16), 0, 2.2, 0),
    at(hoop(1.5, 0.06, M.marigold), 0, 1.9, 0),
    bulbs(16, 1.56, 1.9, 0.05),
    at(ball(0.13, M.marigold, 16), 0, 2.56, 0),
    at(flag(M.peacock, 0.4), 0, 2.6, 0),
  );
  let t = 0;
  return finish('carousel', [base, group(floor), group(a), group(b), group(roof)], (dt, v) => {
    t += dt * v * 1.7;
    turn.forEach((g) => (g.rotation.y += dt * v * 0.5));
    mounts.forEach(({ o, phase }) => (o.position.y = 0.84 + Math.sin(t + phase * 1.9) * 0.13));
  });
}

// ── 3. Toy train ──────────────────────────────────────────────────────────
function trainRide(): Ride {
  const R = 1.16;
  const track = group(
    at(cyl(1.55, 1.6, 0.08, M.sand, 48), 0, 0.04, 0),
    at(hoop(R + 0.13, 0.03, M.steelDark, 64), 0, 0.14, 0),
    at(hoop(R - 0.13, 0.03, M.steelDark, 64), 0, 0.14, 0),
  );
  around(24, R, (x, z, _i, a) =>
    track.add(at(box(0.1, 0.05, 0.44, M.woodDark, 0.015), x, 0.1, z, 0, a, 0)),
  );
  const cars: { g: THREE.Group; offset: number; wheels: THREE.Group[] }[] = [];
  const e = engineBody();
  const small = (g: THREE.Object3D, wheels: THREE.Group[], offset: number) => {
    g.scale.setScalar(0.45);
    const holder = mover(g);
    cars.push({ g: holder, offset, wheels });
    return group(holder);
  };
  const engine = small(group(e.body, ...e.wheels), e.wheels, 0);
  const wagon = (c: string, load: string) => {
    const w = [0.6, -0.6].flatMap((x) => [0.48, -0.48].map((z) => at(roadWheel(0.25), x, 0.25, z)));
    return {
      g: group(
        at(box(1.75, 0.6, 1.0, c, 0.1), 0, 0.78, 0),
        at(box(1.85, 0.14, 1.06, M.ink, 0.05), 0, 0.44, 0),
        ...[-0.45, 0, 0.45].map((x, i) => at(ball(0.33, i === 1 ? M.cream : load, 16), x, 1.12, 0)),
        ...w,
      ),
      w,
    };
  };
  const w1 = wagon(M.leaf, M.marigold);
  const w2 = wagon(M.plum, M.pink);
  const wagon1 = small(w1.g, w1.w, 0.9);
  const wagon2 = small(w2.g, w2.w, 1.7);
  const station = group(
    at(box(0.86, 0.1, 0.5, M.cream, 0.03), 0, 0.14, 0),
    at(box(0.62, 0.46, 0.34, M.brick, 0.04), 0, 0.42, 0),
    at(
      slab(
        [
          [-0.46, 0],
          [0, 0.26],
          [0.46, 0],
        ],
        0.5,
        M.marigold,
        0.03,
      ),
      0,
      0.66,
      0,
    ),
    at(box(0.15, 0.27, 0.05, M.peacock, 0.02), 0, 0.33, 0.18),
  );
  const tree = treeShape(M.leaf, 0.8);
  tree.scale.setScalar(0.62);
  station.add(at(tree, -0.5, 0.06, -0.42), at(flag(M.rani, 0.5), 0.5, 0.1, -0.3));
  let a = 0.4;
  const place = () =>
    cars.forEach(({ g, offset }) => {
      const p = a + offset;
      g.position.set(Math.sin(p) * R, 0.15, Math.cos(p) * R);
      g.rotation.y = p;
    });
  place();
  return finish('train', [track, engine, wagon1, wagon2, station], (dt, v) => {
    a -= dt * v * 0.55;
    place();
    cars.forEach(({ wheels }) => wheels.forEach((w) => (w.rotation.z += dt * v * 2.4)));
  });
}

// ── 4. Windmill ───────────────────────────────────────────────────────────
function windmill(): Ride {
  const base = group(
    at(cyl(1.15, 1.25, 0.12, M.grass, 40), 0, 0.06, 0),
    at(cyl(0.7, 0.84, 1.0, M.cream, 32), 0, 0.6, 0),
    at(cyl(0.86, 0.9, 0.14, M.brick, 32), 0, 0.17, 0),
  );
  const tower = group(
    at(cyl(0.53, 0.7, 1.05, M.cream, 32), 0, 1.6, 0),
    at(hoop(0.7, 0.05, M.peacock), 0, 1.1, 0),
  );
  const cap = group(
    at(
      lathe(
        [
          [0.6, 0],
          [0.58, 0.12],
          [0.42, 0.4],
          [0.16, 0.6],
          [0, 0.64],
        ],
        M.rani,
      ),
      0,
      2.12,
      0,
    ),
    at(ball(0.09, M.marigold, 14), 0, 2.78, 0),
  );
  const sails = mover(at(coin(0.13, 0.2, M.marigold), 0, 0, 0));
  for (let i = 0; i < 4; i++) {
    const arm = group(
      rod([0, 0, 0], [0, 1.42, 0], 0.03, M.woodDark),
      at(box(0.36, 0.98, 0.03, [M.marigold, M.rani, M.peacock, M.leaf][i]!, 0.02), 0.19, 0.88, 0),
    );
    for (let k = 0; k < 4; k++)
      arm.add(at(box(0.36, 0.025, 0.05, M.cream, 0.01), 0.19, 0.5 + k * 0.25, 0));
    arm.rotation.z = (i * TAU) / 4 + 0.3;
    sails.add(arm);
  }
  sails.position.set(0, 2.18, 0.72);
  const details = group(
    at(box(0.34, 0.56, 0.1, M.wood, 0.05), 0, 0.42, 0.78),
    at(coin(0.13, 0.1, M.glass), 0, 1.38, 0.6),
    at(ring(0.14, 0.03, M.wood), 0, 1.38, 0.65),
  );
  around(7, 1.0, (x, z, i) =>
    details.add(
      at(ball(0.07, CANDY[i]!, 10), x, 0.2, z),
      at(cyl(0.015, 0.015, 0.12, M.leaf, 6), x, 0.14, z),
    ),
  );
  return finish('windmill', [base, tower, cap, group(sails), details], (dt, v) => {
    sails.rotation.z -= dt * v * 0.95;
  });
}

// ── 5. Pinwheel stand (phirki) ────────────────────────────────────────────
function phirki(): Ride {
  const wheels: THREE.Group[] = [];
  const put = (x: number, y: number, z: number, size: number, shift: number) => {
    const p = pinwheel(
      size,
      [0, 1, 2, 3].map((k) => CANDY[(k + shift) % 6]!),
    );
    const holder = group(p, rod([0, 0, -0.03], [0, -0.05, -0.36], 0.018, M.wood));
    holder.position.set(x, y, z);
    holder.rotation.y = Math.atan2(x, z);
    p.rotation.z = shift;
    wheels.push(p);
    return holder;
  };
  const pot = group(
    at(
      lathe(
        [
          [0, 0],
          [0.42, 0],
          [0.56, 0.3],
          [0.5, 0.56],
          [0.56, 0.62],
          [0.44, 0.62],
          [0, 0.56],
        ],
        M.brick,
      ),
      0,
      0,
      0,
    ),
    at(hoop(0.54, 0.035, M.marigold), 0, 0.34, 0),
    at(cyl(0.07, 0.07, 2.4, M.wood, 16), 0, 1.7, 0),
    at(cyl(0.34, 0.34, 1.5, M.sand, 24), 0, 1.75, 0),
  );
  const layer = (n: number, r: number, y: number, size: number, twist: number, shift: number) => {
    const g = group();
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n + twist;
      g.add(put(Math.sin(a) * r, y, Math.cos(a) * r, size, i + shift));
    }
    return g;
  };
  const low = layer(5, 0.72, 1.18, 0.46, 0, 0);
  const mid = layer(5, 0.7, 1.75, 0.43, TAU / 10, 2);
  const high = layer(5, 0.66, 2.3, 0.4, 0, 4);
  const big = pinwheel(0.68, [M.rani, M.marigold, M.peacock, M.leaf]);
  big.position.set(0, 3.0, 0.14);
  wheels.push(big);
  const top = group(big, at(ball(0.1, M.rani, 14), 0, 2.92, 0));
  return finish('phirki', [pot, low, mid, high, top], (dt, v) => {
    wheels.forEach((w, i) => (w.rotation.z -= dt * v * (1.6 + (i % 4) * 0.35)));
  });
}

// ── 6. Swing ride ─────────────────────────────────────────────────────────
function swings(): Ride {
  const base = group(
    at(cyl(1.1, 1.24, 0.16, M.peacock, 44), 0, 0.08, 0),
    at(cyl(0.9, 0.9, 0.06, M.cream, 44), 0, 0.18, 0),
    bulbs(16, 1.17, 0.12),
  );
  const mast = group(at(striped(0.17, 0.26, 2.3, M.cream, M.rani, 12), 0, 1.35, 0));
  const crown = mover(
    at(striped(0.4, 1.12, 0.42, M.marigold, M.plum, 16), 0, 2.62, 0),
    at(hoop(1.1, 0.05, M.rani), 0, 2.42, 0),
    bulbs(16, 1.14, 2.42),
    at(ball(0.2, M.rani, 18), 0, 2.9, 0),
  );
  const seats: THREE.Group[] = [];
  const spinA = mover();
  const spinB = mover();
  around(8, 1.0, (x, z, i, a) => {
    const arm = group();
    arm.position.set(x, 2.42, z);
    arm.rotation.y = a;
    const s = mover(
      rod([0.13, 0, 0], [0.13, -1.12, 0], 0.011, M.ink),
      rod([-0.13, 0, 0], [-0.13, -1.12, 0], 0.011, M.ink),
      at(box(0.32, 0.06, 0.22, CANDY[i]!, 0.03), 0, -1.14, 0),
      at(box(0.32, 0.22, 0.05, CANDY[i]!, 0.02), 0, -1.02, -0.1),
      at(capsule(0.075, 0.1, CANDY[(i + 3) % 8]!), 0, -0.97, 0),
      at(ball(0.08, M.skin, 12), 0, -0.79, 0),
    );
    arm.add(s);
    seats.push(s);
    (i % 2 ? spinB : spinA).add(arm);
  });
  return finish('swings', [base, mast, group(crown), group(spinA), group(spinB)], (dt, v) => {
    [crown, spinA, spinB].forEach((g) => (g.rotation.y += dt * v * 0.75));
    seats.forEach((s) => (s.rotation.x = -Math.min(0.85, 0.2 * v * Math.sqrt(v))));
  });
}

// ── 7. Giant fan ──────────────────────────────────────────────────────────
function giantFan(): Ride {
  const Y = 2.05;
  const base = group(
    at(cyl(0.95, 1.1, 0.2, M.peacock, 44), 0, 0.1, 0),
    at(cyl(0.7, 0.92, 0.12, M.cream, 44), 0, 0.26, 0),
  );
  const stand = group(
    at(cyl(0.11, 0.16, 1.0, M.cream, 24), 0, 0.8, 0),
    at(box(0.52, 0.42, 0.34, M.rani, 0.08), 0, 0.56, 0.12),
    ...[-0.14, 0, 0.14].map((x, i) =>
      at(coin(0.05, 0.05, [M.marigold, M.cream, M.leaf][i]!), x, 0.6, 0.31),
    ),
  );
  const head = [mover(), mover(), mover()] as [THREE.Group, THREE.Group, THREE.Group];
  head.forEach((h) => (h.position.y = Y));
  head[0].add(
    at(coin(0.36, 0.52, M.cream), 0, 0, -0.3),
    at(coin(0.26, 0.2, M.marigold), 0, 0, -0.6),
    at(ring(1.22, 0.055, M.steelDark, 60), 0, 0, -0.06),
  );
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    head[0].add(
      rod(
        [Math.cos(a) * 0.3, Math.sin(a) * 0.3, -0.2],
        [Math.cos(a) * 1.22, Math.sin(a) * 1.22, -0.06],
        0.018,
        M.steelDark,
      ),
    );
  }
  const turn = blades(5, 1.06, 0.62, [M.rani, M.marigold, M.leaf, M.peacock, M.plum]);
  turn.position.z = 0.12;
  head[1].add(turn);
  head[2].add(
    at(ring(1.22, 0.07, M.marigold, 60), 0, 0, 0.28),
    at(ring(0.8, 0.02, M.cream, 48), 0, 0, 0.38),
    at(ring(0.45, 0.02, M.cream, 40), 0, 0, 0.42),
    at(coin(0.2, 0.1, M.rani), 0, 0, 0.44),
    at(ball(0.08, M.cream, 12), 0, 0, 0.5),
  );
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    head[2].add(
      rod(
        [Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.44],
        [Math.cos(a) * 1.22, Math.sin(a) * 1.22, 0.28],
        0.013,
        M.cream,
      ),
    );
  }
  let t = 0;
  return finish('fan', [base, stand, group(head[0]), group(head[1]), group(head[2])], (dt, v) => {
    turn.rotation.z -= dt * v * 3.6;
    t += dt * Math.min(1, v);
    head.forEach((h) => (h.rotation.y = Math.sin(t * 0.5) * 0.45));
  });
}

// ── 8. Washing machine ────────────────────────────────────────────────────
function washer(): Ride {
  const p = washerParts();
  const S = 1.28;
  const parts = [group(p.cabinet), group(p.drum), group(p.door), group(p.panel)];
  parts.forEach((g) => g.scale.setScalar(S));
  const bubbles: THREE.Group[] = [];
  const extras = group(at(cyl(1.4, 1.48, 0.08, M.aqua, 44), 0, -0.02, 0));
  [M.white, M.aqua, M.pink, M.glass, M.white, M.aqua].forEach((c, i) => {
    const b = mover(ball(0.08 + (i % 3) * 0.045, c, 14));
    b.position.set(-0.7 + i * 0.28, 2.5 + (i % 2) * 0.24, 0.35);
    bubbles.push(b);
    extras.add(b);
  });
  let t = 0;
  return finish('washer', [...parts, extras], (dt, v) => {
    p.drum.rotation.z -= dt * v * 2.3;
    t += dt * Math.min(2, v);
    bubbles.forEach((b, i) => {
      const u = (t * 0.22 + i * 0.17) % 1;
      b.position.y = 2.36 + u * 1.1;
      b.position.x = -0.7 + i * 0.28 + Math.sin(t + i) * 0.08;
      b.scale.setScalar(Math.sin(u * Math.PI) * 0.9 + 0.1);
    });
  });
}

// ── 9. Auto-rickshaw roundabout ───────────────────────────────────────────
function autoRide(): Ride {
  const R = 1.08;
  const road = group(
    at(cyl(1.6, 1.64, 0.08, '#6d6685', 52), 0, 0.04, 0),
    at(hoop(1.58, 0.05, M.cream, 60), 0, 0.09, 0),
  );
  around(14, R, (x, z, _i, a) =>
    road.add(at(box(0.22, 0.015, 0.05, M.cream, 0.005), x, 0.088, z, 0, a, 0)),
  );
  const island = group(
    at(cyl(0.5, 0.56, 0.18, M.grass, 32), 0, 0.12, 0),
    at(cyl(0.05, 0.07, 1.5, M.wood, 14), 0, 0.9, 0),
  );
  around(8, 0.42, (x, z, i) => island.add(at(ball(0.075, CANDY[i]!, 10), x, 0.24, z)));
  const signal = group(
    at(box(0.3, 0.74, 0.3, M.ink, 0.06), 0, 1.72, 0),
    ...[M.brick, M.marigold, M.leaf].map((c, i) => at(coin(0.085, 0.36, c), 0, 1.94 - i * 0.22, 0)),
    at(cone(0.26, 0.2, M.marigold, 20), 0, 2.2, 0),
  );
  const make = () => {
    const a = autoBody();
    const g = group(a.body, ...a.wheels);
    g.scale.setScalar(0.62);
    return { holder: mover(g), wheels: a.wheels };
  };
  const one = make();
  const two = make();
  let p = 0.5;
  const place = () =>
    [one, two].forEach((c, i) => {
      const q = p + i * Math.PI;
      c.holder.position.set(Math.sin(q) * R, 0.08, Math.cos(q) * R);
      c.holder.rotation.y = q;
    });
  place();
  return finish('auto', [road, island, signal, group(one.holder), group(two.holder)], (dt, v) => {
    p += dt * v * 0.6;
    place();
    [one, two].forEach((c) => c.wheels.forEach((w) => (w.rotation.z -= dt * v * 2.6)));
  });
}

// ── 10. Giant spinning top (lattu) ────────────────────────────────────────
function lattu(): Ride {
  const all = topShape().children.slice() as THREE.Mesh[];
  const pick = (...idx: number[]) => {
    const g = mover(...idx.map((i) => all[i]!));
    g.scale.setScalar(1.45);
    return g;
  };
  const tip = pick(0, 1);
  const belly = pick(2, 3);
  const shoulder = pick(4, 5);
  const beads = pick(6, 7, 8, 9, 10, 11);
  const spinning = [tip, belly, shoulder, beads];
  const leans = spinning.map((g) => at(group(g), 0, 0.26, 0));
  const stage = group(
    at(cyl(1.35, 1.46, 0.16, M.plum, 48), 0, 0.08, 0),
    at(
      lathe(
        [
          [0, 0.14],
          [0.3, 0.14],
          [0.9, 0.2],
          [1.1, 0.27],
          [1.2, 0.2],
          [1.22, 0.1],
        ],
        M.marigold,
      ),
      0,
      0,
      0,
    ),
    bulbs(18, 1.4, 0.12),
  );
  let t = 0;
  return finish('lattu', [stage, leans[0]!, leans[1]!, leans[2]!, leans[3]!], (dt, v) => {
    t += dt * 2.2;
    const tilt = Math.max(0.03, 0.16 - v * 0.045);
    spinning.forEach((g) => (g.rotation.y += dt * v * 4.2));
    leans.forEach((g) => g.rotation.set(Math.sin(t) * tilt, 0, Math.cos(t) * tilt));
  });
}

const MAKERS: Record<RideId, () => Ride> = {
  giantwheel: giantWheel,
  carousel,
  train: trainRide,
  windmill,
  phirki,
  swings,
  fan: giantFan,
  washer,
  auto: autoRide,
  lattu,
};

export const makeRide = (id: RideId): Ride => MAKERS[id]();

/** Rides are also words he can look at. */
const asToy = (id: RideId) => () => {
  const r = makeRide(id);
  return { object: r.object, tick: (dt: number, power: number) => r.tick(dt, power * 1.8) };
};
addHandMade('giant-wheel', asToy('giantwheel'));
addHandMade('merry-go-round', asToy('carousel'));
addHandMade('windmill', asToy('windmill'));
for (const id of Object.keys(MAKERS) as RideId[]) addHandMade(`ride-${id}`, asToy(id));
