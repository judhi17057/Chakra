/** Developer tool: draws every word as a 3D clay picture. Driven by scripts/render-pictures.mjs. */
import * as THREE from 'three';
import { words, quickPhrases } from '../src/content';
import { drawings } from '../src/illustrations';
import { tileDrawings } from '../src/illustrations/tiles';
import { PLOTS } from '../src/state/melaRules';
import { createMelaView } from '../src/three/mela';
import { disposeTree } from '../src/three/clay';
import { lightScene, lockQuality, ready3D, snapshot } from '../src/three/renderer';
import '../src/three/rides';
import { handMade, makeToy } from '../src/three/toys';

lockQuality('high');
ready3D();
for (const [id, draw] of Object.entries(tileDrawings)) drawings[`tile-${id}`] = draw;

/** Vehicles look best from the front corner; most things from slightly to the side. */
const YAW: Record<string, number> = {
  bus: -0.55,
  car: -0.6,
  auto: -0.6,
  truck: -0.55,
  train: 0.55,
  'washing-machine': -0.42,
  home: -0.45,
  blocks: -0.35,
  'table-fan': -0.35,
  wheel: -0.45,
  tyre: -0.5,
  ball: 0.2,
  fan: 0,
  'ceiling-fan': 0,
  tree: 0,
  top: 0,
};
const POWER = new Set(['bubbles']);

/** The island itself, seen from above, for the word "mela" and the flat home screen. */
function island(size: number): string {
  const v = createMelaView(document.createElement('div'), { rides: PLOTS, still: true });
  v.camera.aspect = 1;
  v.resize?.(100, 100);
  v.camera.zoom = 1.12;
  v.camera.updateProjectionMatrix();
  v.tick(0.01);
  const canvas = snapshot(v.scene, v.camera, size * 2);
  const out = document.createElement('canvas');
  out.width = out.height = size;
  const g = out.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(canvas, 0, 0, size, size);
  v.dispose();
  return out.toDataURL('image/webp', 0.86);
}

function picture(name: string, size: number): string | null {
  if (name === 'mela') return island(size);
  const toy = makeToy(name);
  if (!toy) return null;
  if (POWER.has(name)) toy.tick(0.4, 1);
  const scene = new THREE.Scene();
  const turn = new THREE.Group();
  turn.add(toy.object);
  turn.rotation.y = YAW[name] ?? (handMade(name) ? -0.4 : -0.26);
  scene.add(turn);
  const box = new THREE.Box3().setFromObject(turn);
  const mid = box.getCenter(new THREE.Vector3());
  turn.position.sub(mid);
  lightScene(scene, 1.7);
  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 50);
  const dir = new THREE.Vector3(0, 0.22, 1).normalize();
  camera.position.copy(dir).multiplyScalar(10);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  // Fit exactly: project every corner and pull the camera to fill 94 % of the frame.
  const fitBox = new THREE.Box3().setFromObject(turn, true);
  let reach = 0;
  for (const x of [fitBox.min.x, fitBox.max.x])
    for (const y of [fitBox.min.y, fitBox.max.y])
      for (const z of [fitBox.min.z, fitBox.max.z]) {
        const p = new THREE.Vector3(x, y, z).project(camera);
        reach = Math.max(reach, Math.abs(p.x), Math.abs(p.y));
      }
  camera.zoom = 0.96 / reach;
  camera.updateProjectionMatrix();
  const canvas = snapshot(scene, camera, size * 2);
  const out = document.createElement('canvas');
  out.width = out.height = size;
  const g = out.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(canvas, 0, 0, size, size);
  disposeTree(scene);
  return out.toDataURL('image/webp', 0.86);
}

const names = [
  ...new Set([
    ...words.map((w) => w.picture ?? w.id),
    ...quickPhrases.map((q) => q.picture),
    'phrase',
    'folder',
    ...['talk', 'choices', 'sentences', 'trace'].map((t) => `tile-${t}`),
    ...PLOTS.map((r) => `ride-${r}`),
  ]),
];
Object.assign(window, { pictureNames: names, drawPicture: picture });
