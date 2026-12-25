/**
 * The sentence train: every word is a wagon behind the engine. When all the words are on
 * board, the sentence can GO – the train drives off with it and comes back round.
 */
import * as THREE from 'three';
import type { WordType } from '../content/types';
import { approach, at, bake, box, disposeTree, ease, ghostOf, group, M, mover, rod } from './clay';
import { invalidate, lightScene, type View } from './renderer';
import { engineBody, makeToy, roadWheel, treeShape, type Toy } from './toys';
import { fit } from './toyView';

export interface TrainCard {
  picture: string;
  text: string;
  type: WordType;
}

export interface TrainView extends View {
  /** Load wagon `i`. `ghost` shows a pale hint of what belongs there. */
  load(i: number, card: TrainCard | null, ghost: number): void;
  /** Softly lift the wagon that is waiting for the next word. */
  waiting(i: number | null): void;
  depart(): void;
  dispose(): void;
}

/** Same colours as the word cards everywhere else in the app. */
const TYPE: Record<WordType, string> = {
  person: '#ffc42e',
  action: '#66bf4f',
  describe: '#4d9ff0',
  thing: '#f98f32',
  place: '#9d7be6',
  social: '#f2709c',
};
const LONG = 1.86;
const FIRST = 1.98;

/** Painted name board (canvas text, so every Indian script shapes correctly). */
function board(text: string): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 150;
  const g = c.getContext('2d')!;
  const paint = () => {
    g.clearRect(0, 0, 512, 150);
    g.fillStyle = '#fffaf0';
    g.beginPath();
    if (typeof g.roundRect === 'function') g.roundRect(4, 4, 504, 142, 44);
    else g.rect(4, 4, 504, 142);
    g.fill();
    g.fillStyle = '#2e2350';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const family =
      getComputedStyle(document.documentElement).getPropertyValue('--font-play') || 'sans-serif';
    let px = 92;
    do {
      g.font = `700 ${px}px ${family}`;
      px -= 6;
    } while (g.measureText(text).width > 462 && px > 34);
    g.fillText(text, 256, 82);
  };
  paint();
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({ map, transparent: true });
  material.userData.own = true;
  void document.fonts?.ready.then(() => {
    paint();
    map.needsUpdate = true;
    invalidate();
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.44), material);
}

export function createTrainView(el: HTMLElement, count: number, still = false): TrainView {
  const scene = new THREE.Scene();
  const total = FIRST + count * LONG;
  const reach = Math.max(3.6, total * 0.62);
  lightScene(scene, reach);

  // ── Scenery ──
  const land = group(
    at(box(60, 0.5, 5.2, M.grass, 0.2), 0, -0.42, -0.6),
    at(box(60, 0.12, 1.5, M.sand, 0.04), 0, -0.14, 0),
    at(box(60, 0.05, 0.06, M.steelDark, 0.02), 0, -0.02, 0.47),
    at(box(60, 0.05, 0.06, M.steelDark, 0.02), 0, -0.02, -0.47),
  );
  for (let x = -26; x < 26; x += 0.5)
    land.add(at(box(0.2, 0.06, 1.3, M.woodDark, 0.02), x, -0.07, 0));
  for (let i = 0; i < 12; i++) {
    const t = treeShape(i % 2 ? M.leaf : '#8ac94f', 0.9 + (i % 3) * 0.12);
    land.add(at(t, -15 + i * 2.7 + (i % 3) * 0.4, -0.18, -2.15 - (i % 2) * 0.45));
  }
  scene.add(bake(land));

  // ── Train ──
  const train = new THREE.Group();
  scene.add(train);
  const e = engineBody();
  const engine = group(mover(e.body), ...e.wheels, e.rods);
  engine.scale.setScalar(0.82);
  bake(engine);
  train.add(engine);
  const wheels = [...e.wheels];

  const wagons = Array.from({ length: count }, (_, i) => {
    const g = new THREE.Group();
    g.position.x = FIRST + i * LONG;
    train.add(g);
    return {
      g,
      body: null as THREE.Group | null,
      toy: null as Toy | null,
      stand: null as THREE.Group | null,
      label: null as THREE.Mesh | null,
      drop: 1,
      key: '',
      lift: 0,
    };
  });

  const buildBody = (color: string) => {
    const w = [0.5, -0.5].flatMap((x) =>
      [0.42, -0.42].map((z) => at(roadWheel(0.22, M.cream), x, 0.22, z)),
    );
    const g = group(
      at(box(1.66, 0.56, 1.02, color, 0.1), 0, 0.66, 0),
      at(box(1.5, 0.12, 0.84, M.ink, 0.04), 0, 0.92, 0),
      at(box(1.72, 0.13, 1.08, M.ink, 0.05), 0, 0.38, 0),
      rod([-0.98, 0.4, 0], [-0.8, 0.4, 0], 0.06, M.steelDark),
      ...w,
    );
    bake(g);
    return { g, w };
  };

  // ── Smoke ──
  const puffs = Array.from({ length: 5 }, () => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 14, 10),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }),
    );
    (m.material as THREE.MeshBasicMaterial).userData.own = true;
    scene.add(m);
    return m;
  });

  const camera = new THREE.PerspectiveCamera(24, 1, 0.3, 90);
  let time = 0;
  let trip = -1; // seconds since leaving, -1 = standing
  let x = 0;
  let waiting: number | null = null;
  const middle = (total - LONG / 2 - 1.05) / 2 - 0.02;
  let half = 6;

  const view: TrainView = {
    el,
    scene,
    camera,
    resize(w, h) {
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const aspect = w / h;
      const d = Math.max((total * 0.545) / (tan * aspect), 1.85 / tan);
      half = d * tan * aspect;
      camera.position.set(middle + d * 0.1, 1.15 + d * 0.2, d * 0.99);
      camera.lookAt(middle, 0.92, 0);
    },
    tick(dt) {
      time += dt;
      let v = 0;
      if (trip >= 0) {
        trip += dt;
        const away = half * 2 + total;
        const out = 2.7;
        const back = 3.0;
        const before = x;
        if (trip < out) x = -away * (trip / out) ** 2;
        else if (trip < out + back) x = away * (1 - ease((trip - out) / back) ** 0.75) * 0.72;
        else {
          x = 0;
          trip = -1;
        }
        v = Math.abs(x - before) < 3 ? (x - before) / dt : 0;
      }
      train.position.x = x;
      wheels.forEach((w) => (w.rotation.z -= (v / 0.26) * dt));
      const a = wheels[0]!.rotation.z;
      e.rods.position.set(0.2 + Math.cos(a) * 0.1, 0.32 + Math.sin(a) * 0.1, 0);
      let busy = trip >= 0;
      wagons.forEach((w, i) => {
        if (w.drop < 1 && w.stand) {
          w.drop = still ? 1 : Math.min(1, w.drop + dt * 1.9);
          const k = w.drop;
          const bounce =
            k < 0.55 ? 1 - (k / 0.55) ** 2 : Math.sin(((k - 0.55) / 0.45) * Math.PI) * 0.12;
          w.stand.position.y = 0.98 + bounce * 1.6;
          busy = true;
        }
        const up = waiting === i && !still ? 0.05 + Math.sin(time * 2.2) * 0.035 : 0;
        w.lift = approach(w.lift, up, 5, dt);
        w.g.position.y = w.lift;
        w.toy?.tick(dt, trip >= 0 ? 1 : 0);
      });
      puffs.forEach((p, i) => {
        const u = (time * 0.42 + i / puffs.length) % 1;
        const on = still ? 0 : trip >= 0 ? 0.75 : 0.28;
        const mat = p.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(u * Math.PI) * on;
        p.position.set(x - 0.6 + u * 0.7 - v * u * 0.12, 1.75 + u * 1.15, 0);
        p.scale.setScalar(0.5 + u * 1.5);
      });
      return still ? busy || time < 0.3 : true;
    },
    load(i, card, ghost) {
      const w = wagons[i];
      if (!w) return;
      const key = card ? `${card.picture}|${card.text}|${ghost}` : 'empty';
      if (w.key === key) return;
      const wasGhost = w.key.endsWith('|0') === false;
      w.key = key;
      [...w.g.children].forEach((c) => {
        disposeTree(c);
        c.removeFromParent();
      });
      const full = !!card && ghost === 0;
      const { g, w: ws } = buildBody(full ? TYPE[card.type] : '#d9cfe8');
      w.body = g;
      w.g.add(g);
      wheels.push(...ws);
      w.toy = null;
      w.stand = null;
      if (card && (full || ghost > 0)) {
        const toy = makeToy(card.picture);
        if (toy) {
          fit(toy, 1.42, 1.5);
          const stand = group(full ? toy.object : ghostOf(toy.object, ghost));
          stand.position.y = 0.98;
          w.stand = stand;
          w.g.add(stand);
          if (full) {
            w.toy = toy;
            w.drop = wasGhost ? 0 : 1;
          }
        }
      }
      if (full) {
        const b = board(card.text);
        b.position.set(0, 0.68, 0.535);
        w.label = b;
        w.g.add(b);
      }
      time = Math.min(time, 0.2);
      invalidate();
    },
    waiting(i) {
      waiting = i;
      invalidate();
    },
    depart() {
      if (still) return;
      trip = 0;
      invalidate();
    },
    dispose: () => disposeTree(scene),
  };

  return view;
}
