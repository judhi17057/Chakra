/**
 * Turns the app's flat drawings into chunky 3D clay toys.
 *
 * Every filled shape becomes a soft raised slab, later shapes sit on top of earlier ones
 * (like the drawing's own layers), and loose lines become clay "noodles". Parts marked as
 * moving in the drawing (class "spin", "sway-item", …) keep moving in 3D.
 */
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';
import { drawings } from '../illustrations';
import { bake, clay, glass } from './clay';

export type MoveKind = 'spin' | 'spin-slow' | 'sway' | 'bob' | 'float' | 'drip';
const KINDS: [string, MoveKind][] = [
  ['spin-slow', 'spin-slow'],
  ['spin', 'spin'],
  ['sway-item', 'sway'],
  ['bob-item', 'bob'],
  ['float-up', 'float'],
  ['drip', 'drip'],
];

export interface MovingPart {
  group: THREE.Group;
  kind: MoveKind;
}

const KEBAB = /[A-Z]/g;
const escape = (v: unknown) =>
  String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Writes a drawing out as SVG text. The drawings are plain shapes without state, so this
 * is all it takes – and unlike asking React to render, it can run at any moment.
 */
function write(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return escape(node);
  if (Array.isArray(node)) return node.map(write).join('');
  if (!isValidElement(node)) return '';
  const { type, props } = node as ReactElement<Record<string, unknown> & { children?: ReactNode }>;
  if (type === Fragment) return write(props.children);
  if (typeof type === 'function') return write((type as (p: unknown) => ReactNode)(props));
  let attributes = '';
  for (const [key, value] of Object.entries(props)) {
    if (key === 'children' || value === undefined || value === null || value === false) continue;
    if (key === 'className') attributes += ` class="${escape(value)}"`;
    else if (key === 'style')
      attributes += ` style="${Object.entries(value as Record<string, string>)
        .map(([k, v]) => `${k.replace(KEBAB, (c) => `-${c.toLowerCase()}`)}: ${escape(v)}`)
        .join('; ')}"`;
    else attributes += ` ${key.replace(KEBAB, (c) => `-${c.toLowerCase()}`)}="${escape(value)}"`;
  }
  return `<${type as string}${attributes}>${write(props.children)}</${type as string}>`;
}

/** SVG text of a drawing. */
export function markup(name: string): string {
  const draw = drawings[name];
  if (!draw) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${write(draw())}</svg>`;
}

interface Slab {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  top: number;
}

const flip = (points: THREE.Vector2[]) => points.map((p) => new THREE.Vector2(p.x, -p.y));

/**
 * The flat drawings use pale pastels. Under studio light those wash out, so the clay
 * version uses the mela palette: same hue, richer colour.
 */
const RICH: Record<string, string> = {
  '#34404f': '#3a3152',
  '#ffffff': '#fbf3e6',
  '#c5ccd6': '#a9b6c9',
  '#e8ecf1': '#dbe3ee',
  '#8a94a3': '#7a88a0',
  '#d7dde5': '#bccadb',
  '#7fb3e6': '#4d9ff0',
  '#cfe5f7': '#b5dcf5',
  '#4f86c0': '#2f6fd0',
  '#6cc4b8': '#1faea3',
  '#c4ebe2': '#9fe0d3',
  '#8cc97a': '#66bf4f',
  '#d6efcc': '#bfe6a8',
  '#5a9a4c': '#3f9a3c',
  '#f6d365': '#ffc42e',
  '#fff1c2': '#ffe59a',
  '#f2a65a': '#f98f32',
  '#fbd6b0': '#ffcb92',
  '#e8887b': '#ea5f4e',
  '#c9655a': '#cf4438',
  '#f4b6c2': '#f78fb0',
  '#b39ddb': '#9d7be6',
  '#e3dcf5': '#cfc0f5',
  '#a9744f': '#a8683d',
  '#e0b98b': '#e3ac68',
  '#fff4d6': '#ffecc0',
  '#c98e62': '#c98a5b',
  '#d9a57a': '#dba271',
  '#a8714b': '#a56c45',
  '#2f2a28': '#372c30',
  '#b9b9b9': '#c9c6cf',
};
function colourOf(value: string | undefined): string | null {
  if (!value || value === 'none' || value === 'transparent') return null;
  return RICH[value.toLowerCase()] ?? value;
}

/** Build the 3D version of a drawing: 100 × 100 drawing units become 2 × 2 world units. */
export function extrudeDrawing(name: string): { object: THREE.Group; moving: MovingPart[] } | null {
  const text = markup(name);
  if (!text) return null;
  const { paths } = new SVGLoader().parse(text);

  const root = new THREE.Group();
  const moving: MovingPart[] = [];
  const homes = new Map<Element, THREE.Group>();
  const slabs: Slab[] = [];

  /** The group a shape belongs to: nested moving parts keep their own pivot. */
  const homeFor = (node: Element | null): THREE.Group => {
    for (let el = node?.parentElement ?? null; el && el.tagName !== 'svg'; el = el.parentElement) {
      const found = KINDS.find(([cls]) => el!.classList?.contains(cls));
      if (!found) continue;
      const known = homes.get(el);
      if (known) return known;
      const at = /transform-origin:\s*([-\d.]+)px\s+([-\d.]+)px/.exec(
        el.getAttribute('style') ?? '',
      );
      const px = at ? Number(at[1]) : 50;
      const py = at ? Number(at[2]) : 50;
      const pivot = new THREE.Group();
      pivot.userData.mover = true;
      pivot.position.set(px, -py, 0);
      const inner = new THREE.Group();
      inner.position.set(-px, py, 0);
      pivot.add(inner);
      homeFor(el).add(pivot);
      homes.set(el, inner);
      moving.push({ group: pivot, kind: found[1] });
      return inner;
    }
    return root;
  };

  /** Rest a new piece on whatever it overlaps. */
  const restOn = (b: Omit<Slab, 'top'>): number => {
    const area = Math.max(0.01, (b.maxX - b.minX) * (b.maxY - b.minY));
    let z = 0;
    for (const s of slabs) {
      const w = Math.min(b.maxX, s.maxX) - Math.max(b.minX, s.minX);
      const h = Math.min(b.maxY, s.maxY) - Math.max(b.minY, s.minY);
      if (w > 0 && h > 0 && w * h > area * 0.3) z = Math.max(z, s.top - 0.7);
    }
    return z;
  };

  for (const path of paths) {
    const style = (path.userData?.style ?? {}) as Record<string, string | number | undefined>;
    const node = (path.userData?.node ?? null) as Element | null;
    const fill = colourOf(style.fill as string | undefined);
    const stroke = colourOf(style.stroke as string | undefined);
    const opacity = Number(style.fillOpacity ?? 1) * Number(style.opacity ?? 1);
    const home = homeFor(node);

    let filled = false;
    if (fill && !['line', 'polyline'].includes(node?.tagName ?? '')) {
      for (const shape of SVGLoader.createShapes(path)) {
        const outline = flip(shape.getPoints(22));
        if (outline.length < 3) continue;
        const b = new THREE.Box2().setFromPoints(outline);
        const size = b.getSize(new THREE.Vector2());
        const thin = Math.min(size.x, size.y);
        if (thin < 0.4) continue;
        const solid = new THREE.Shape(outline);
        solid.holes.push(...shape.holes.map((h) => new THREE.Path(flip(h.getPoints(22)))));
        const depth = THREE.MathUtils.clamp(Math.sqrt(thin) * 1.35, 1.4, 8);
        const bevel = Math.min(1.9, thin * 0.2, depth * 0.45);
        const raw = new THREE.ExtrudeGeometry(solid, {
          depth: depth - bevel,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel * 0.85,
          bevelOffset: -bevel * 0.85,
          bevelSegments: 3,
          curveSegments: 22,
        });
        raw.deleteAttribute('uv');
        raw.deleteAttribute('normal');
        const g = mergeVertices(raw, 0.02);
        g.computeVertexNormals();
        raw.dispose();
        const bounds = { minX: b.min.x, maxX: b.max.x, minY: b.min.y, maxY: b.max.y };
        const z = restOn(bounds);
        const mesh = new THREE.Mesh(
          g,
          opacity < 0.95 ? glass(fill, Math.max(0.35, opacity * 0.8)) : clay(fill),
        );
        mesh.position.z = z + bevel * 0.5;
        mesh.castShadow = opacity >= 0.95;
        mesh.receiveShadow = true;
        home.add(mesh);
        slabs.push({ ...bounds, top: z + depth });
        filled = true;
      }
    }
    if (filled) continue; // outlines are not needed in 3D: the soft edges do that job

    if (stroke) {
      const radius = Math.max(0.7, Number(style.strokeWidth ?? 2) / 2);
      const dashed = !!node?.getAttribute('stroke-dasharray') || !!style.strokeDasharray;
      for (const sub of path.subPaths) {
        const pts = flip(sub.getPoints(8)).filter(
          (p, i, all) => i === 0 || p.distanceTo(all[i - 1]!) > 0.15,
        );
        if (pts.length < 2) continue;
        const b = new THREE.Box2().setFromPoints(pts).expandByScalar(radius);
        const bounds = { minX: b.min.x, maxX: b.max.x, minY: b.min.y, maxY: b.max.y };
        const z = restOn(bounds) + radius * 0.9;
        const add = (g: THREE.BufferGeometry, x = 0, y = 0) => {
          const m = new THREE.Mesh(g, clay(stroke));
          m.position.set(x, y, z);
          m.castShadow = true;
          home.add(m);
        };
        if (dashed) {
          const line = new THREE.Path(pts);
          const n = Math.max(2, Math.round(line.getLength() / (radius * 5)));
          for (let i = 0; i <= n; i++) {
            const p = line.getPointAt(i / n);
            add(new THREE.SphereGeometry(radius * 1.1, 10, 8), p.x, p.y);
          }
        } else {
          const curve = new THREE.CurvePath<THREE.Vector3>();
          for (let i = 1; i < pts.length; i++)
            curve.add(
              new THREE.LineCurve3(
                new THREE.Vector3(pts[i - 1]!.x, pts[i - 1]!.y, 0),
                new THREE.Vector3(pts[i]!.x, pts[i]!.y, 0),
              ),
            );
          add(new THREE.TubeGeometry(curve, Math.min(80, pts.length * 3), radius, 8, false));
          for (const p of [pts[0]!, pts[pts.length - 1]!])
            add(new THREE.SphereGeometry(radius, 10, 8), p.x, p.y);
        }
        slabs.push({ ...bounds, top: z + radius });
      }
    }
  }

  // Centre on the drawing and shrink to world size.
  root.position.set(-50, 50, 0);
  const object = new THREE.Group();
  object.add(root);
  object.scale.setScalar(1 / 50);
  const wrapper = new THREE.Group();
  wrapper.add(object);
  bake(wrapper);
  return { object: wrapper, moving };
}
