/**
 * Clay kit: simple rounded shapes in mela colours, used to build every 3D toy and ride.
 *
 * Performance rule for cheap phones: build with as many little shapes as you like, then
 * `bake()` them. Baking merges everything that moves together into ONE mesh with painted
 * vertices, so a whole ride costs only a few draw calls.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Mela palette: marigold, rani pink, peacock, leaf… strong but never neon. */
export const M = {
  marigold: '#ffb02e',
  orange: '#f58a3c',
  brick: '#e2603f',
  rani: '#e0457b',
  pink: '#f79ab5',
  plum: '#5b3f8c',
  lilac: '#b79be8',
  peacock: '#1a9aa8',
  aqua: '#7fd4d6',
  sky: '#79bdf0',
  blue: '#3f7fd1',
  leaf: '#62b75f',
  grass: '#8fd070',
  grassDark: '#6fbb58',
  cream: '#fff1d6',
  white: '#ffffff',
  sand: '#f0d3a0',
  wood: '#c98b52',
  woodDark: '#96603a',
  steel: '#cfd8e3',
  steelDark: '#8d9bb0',
  ink: '#3a3152',
  skin: '#c98e62',
  glass: '#bfe6f5',
} as const;

const cache = new Map<string, THREE.MeshStandardMaterial>();

/** Matte clay in a colour. Materials are shared, so never change one in place. */
export function clay(color: string): THREE.MeshStandardMaterial {
  let m = cache.get(color);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0 });
    m.userData.clay = true;
    cache.set(color, m);
  }
  return m;
}

/** See-through clay (glass, bubbles). Not baked. */
export function glass(color: string, opacity = 0.45): THREE.MeshStandardMaterial {
  const key = `glass:${color}:${opacity}`;
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.12,
      metalness: 0,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    cache.set(key, m);
  }
  return m;
}

/** Pale see-through shape that shows where a piece will go. */
export function ghost(opacity: number): THREE.MeshStandardMaterial {
  const key = `ghost:${opacity}`;
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: '#8a78c4',
      roughness: 1,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    cache.set(key, m);
  }
  return m;
}

/** A pale copy of something (shares its shapes, costs almost nothing). */
export function ghostOf(o: THREE.Object3D, opacity: number): THREE.Object3D {
  const copy = o.clone(true);
  copy.traverse((n) => {
    const m = n as THREE.Mesh;
    if (!m.isMesh) return;
    m.material = ghost(opacity);
    m.castShadow = m.receiveShadow = false;
  });
  return copy;
}

const baked = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
baked.userData.baked = true;

function mesh(geometry: THREE.BufferGeometry, color: string): THREE.Mesh {
  const m = new THREE.Mesh(geometry, clay(color));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function box(w: number, h: number, d: number, color: string, r = 0.08): THREE.Mesh {
  return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), color);
}
export function cyl(top: number, bottom: number, h: number, color: string, seg = 32): THREE.Mesh {
  return mesh(new THREE.CylinderGeometry(top, bottom, h, seg), color);
}
/** Cylinder lying along the z axis (a coin facing the viewer). */
export function coin(r: number, depth: number, color: string, seg = 36): THREE.Mesh {
  const g = new THREE.CylinderGeometry(r, r, depth, seg);
  g.rotateX(Math.PI / 2);
  return mesh(g, color);
}
export function ball(r: number, color: string, seg = 24): THREE.Mesh {
  return mesh(new THREE.SphereGeometry(r, seg, Math.max(10, Math.round(seg * 0.7))), color);
}
export function cone(r: number, h: number, color: string, seg = 32): THREE.Mesh {
  return mesh(new THREE.ConeGeometry(r, h, seg), color);
}
/** Ring facing the viewer (z axis). */
export function ring(r: number, tube: number, color: string, seg = 48): THREE.Mesh {
  return mesh(new THREE.TorusGeometry(r, tube, 12, seg), color);
}
/** Ring lying flat on the ground. */
export function hoop(r: number, tube: number, color: string, seg = 48): THREE.Mesh {
  const g = new THREE.TorusGeometry(r, tube, 12, seg);
  g.rotateX(Math.PI / 2);
  return mesh(g, color);
}
export function capsule(r: number, len: number, color: string): THREE.Mesh {
  return mesh(new THREE.CapsuleGeometry(r, len, 6, 16), color);
}
/** Rounded rod between two points. */
export function rod(
  a: [number, number, number],
  b: [number, number, number],
  r: number,
  color: string,
): THREE.Mesh {
  const from = new THREE.Vector3(...a);
  const to = new THREE.Vector3(...b);
  const m = mesh(new THREE.CapsuleGeometry(r, from.distanceTo(to), 4, 10), color);
  m.position.copy(from).add(to).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return m;
}
/** Vase / bell / top shapes: [radius, height] profile spun around the y axis. */
export function lathe(profile: [number, number][], color: string, seg = 40): THREE.Mesh {
  return mesh(
    new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      seg,
    ),
    color,
  );
}
/** A flat shape pushed into 3D with soft edges. Points are [x, y]. */
export function slab(
  points: [number, number][],
  depth: number,
  color: string,
  bevel = 0.03,
): THREE.Mesh {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 12,
  });
  g.translate(0, 0, -depth / 2);
  return mesh(g, color);
}

/** Like `slab`, but the outline is a smooth curve through the points (petals, blades). */
export function petal(
  points: [number, number][],
  depth: number,
  color: string,
  bevel = 0.03,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    true,
    'centripetal',
  );
  return slab(
    curve
      .getPoints(points.length * 6)
      .slice(0, -1)
      .map((p) => [p.x, p.y]),
    depth,
    color,
    bevel,
  );
}

/** Place something and hand it back (keeps model code readable). */
export function at<T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): T {
  o.position.set(x, y, z);
  if (rx || ry || rz) o.rotation.set(rx, ry, rz);
  return o;
}

export function group(...children: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
}

/** A group that moves on its own (blades, wheels): baked separately from its parent. */
export function mover(...children: THREE.Object3D[]): THREE.Group {
  const g = group(...children);
  g.userData.mover = true;
  return g;
}

/** Merge everything that moves together into single meshes. */
export function bake<T extends THREE.Object3D>(root: T): T {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const geometries: THREE.BufferGeometry[] = [];
  const done: THREE.Mesh[] = [];
  const movers: THREE.Object3D[] = [];
  const color = new THREE.Color();

  const walk = (node: THREE.Object3D) => {
    if (node !== root && node.userData.mover) {
      movers.push(node);
      return;
    }
    const m = node as THREE.Mesh;
    const material = m.material as THREE.MeshStandardMaterial | undefined;
    if (m.isMesh && material?.userData.clay) {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const name of Object.keys(g.attributes))
        if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, m.matrixWorld));
      color.copy(material.color);
      const n = g.attributes.position!.count;
      const paint = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) color.toArray(paint, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(paint, 3));
      geometries.push(g);
      done.push(m);
    }
    [...node.children].forEach(walk);
  };
  walk(root);

  for (const m of done) {
    m.removeFromParent();
    m.geometry.dispose();
  }
  if (geometries.length) {
    const merged = mergeGeometries(geometries, false);
    geometries.forEach((g) => g.dispose());
    if (merged) {
      const m = new THREE.Mesh(merged, baked);
      m.castShadow = true;
      m.receiveShadow = true;
      root.add(m);
    }
  }
  movers.forEach((g) => bake(g));
  return root;
}

/** Free the shapes of something that is no longer shown (materials are shared and kept). */
export function disposeTree(root: THREE.Object3D): void {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    const mat = m.material as THREE.MeshStandardMaterial;
    if (mat.userData.own) {
      mat.map?.dispose();
      mat.dispose();
    }
  });
}

/** Smooth 0→1 easing. */
export const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};
/** Easing with a soft landing that goes slightly past and settles. */
export const settle = (t: number) => {
  const x = Math.min(1, Math.max(0, t)) - 1;
  return 1 + 2.1 * x * x * x + 1.1 * x * x;
};
/** Frame-rate independent smoothing towards a target. */
export const approach = (from: number, to: number, speed: number, dt: number) =>
  to + (from - to) * Math.exp(-speed * dt);
