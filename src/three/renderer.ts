/**
 * One shared 3D canvas for the whole app.
 *
 * Phones allow only a few WebGL contexts and creating them is slow, so there is a single
 * see-through canvas on top of the page. Each `View` draws into the rectangle of its own
 * page element. Drawing stops completely when nothing moves, which saves battery.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useGl } from './gl';

export interface View {
  /** Page element whose rectangle this view fills. */
  el: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Move things. Return true while something is still moving. */
  tick(dt: number): boolean;
  /** Called when the rectangle changes size (CSS pixels). */
  resize?(width: number, height: number): void;
}

type Quality = 'high' | 'low';
const views = new Map<View, { w: number; h: number }>();
let renderer: THREE.WebGLRenderer | null = null;
let environment: THREE.Texture | null = null;
let quality: Quality = 'high';
let locked = false;
let raf = 0;
let last = 0;
let dirty = true;
let frames = 0;
let slowTime = 0;

/** Fix the quality (used when drawing the built-in pictures, never on phones). */
export function lockQuality(q: Quality): void {
  quality = q;
  locked = true;
}

function canUseWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

function start(): THREE.WebGLRenderer | null {
  if (renderer) return renderer;
  if (useGl.getState().works === false) return null;
  if (!canUseWebGL()) {
    useGl.setState({ works: false });
    return null;
  }
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
  } catch {
    useGl.setState({ works: false });
    return null;
  }
  const c = renderer.domElement;
  c.className = 'canvas3d';
  c.setAttribute('aria-hidden', 'true');
  c.addEventListener('webglcontextlost', (e) => {
    // The phone took the graphics memory back: carry on with flat pictures.
    e.preventDefault();
    useGl.setState({ works: false });
  });
  document.body.append(c);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 0);
  applyQuality();
  window.addEventListener('resize', () => {
    applyQuality();
    invalidate();
  });
  useGl.setState({ works: true });
  return renderer;
}

function applyQuality(): void {
  if (!renderer) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = quality === 'high';
}

/** Soft studio light that gives clay its gentle shine. Made once. */
export function studioLight(): THREE.Texture | null {
  if (!renderer || quality === 'low') return null;
  if (!environment) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  return environment;
}

/** Sun, sky and soft shadows shared by every scene. `reach` = half the size of the scene. */
export function lightScene(scene: THREE.Scene, reach = 2.4): THREE.DirectionalLight {
  scene.environment = studioLight();
  scene.environmentIntensity = 0.34;
  scene.add(new THREE.HemisphereLight('#fff7ea', '#b9a8d6', scene.environment ? 0.98 : 2.35));
  const sun = new THREE.DirectionalLight('#fff0d8', 1.85);
  sun.position.set(-reach * 0.9, reach * 2.1, reach * 1.5);
  sun.castShadow = quality === 'high';
  sun.shadow.mapSize.setScalar(reach > 4 ? 2048 : 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02 * reach;
  const c = sun.shadow.camera;
  c.left = c.bottom = -reach * 1.25;
  c.right = c.top = reach * 1.25;
  c.near = 0.1;
  c.far = reach * 6;
  scene.add(sun);
  return sun;
}

/** Ask for a new frame (something changed). */
export function invalidate(): void {
  dirty = true;
  if (!raf && views.size) raf = requestAnimationFrame(frame);
}

/** Slow phone? Quietly turn off shadows and extra pixels instead of stuttering. */
function watchSpeed(dt: number): void {
  if (locked || quality === 'low') return;
  frames++;
  if (frames < 10) return; // ignore the start-up frames
  slowTime += dt;
  if (frames < 60) return;
  if (slowTime / 50 > 0.03) {
    quality = 'low';
    applyQuality();
  }
  frames = 10;
  slowTime = 0;
}

function frame(now: number): void {
  raf = 0;
  const r = renderer;
  if (!r || !views.size) return;
  const raw = (now - last) / 1000;
  const dt = Math.min(0.05, Math.max(0.001, raw));
  const continuous = raw < 0.4;
  last = now;

  let moving = false;
  for (const v of views.keys()) moving = v.tick(dt) || moving;

  if (moving || dirty) {
    dirty = false;
    r.setScissorTest(false);
    r.clear();
    r.setScissorTest(true);
    const height = window.innerHeight;
    for (const [v, size] of views) {
      const b = v.el.getBoundingClientRect();
      if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > height) continue;
      if (Math.abs(b.width - size.w) > 0.5 || Math.abs(b.height - size.h) > 0.5) {
        size.w = b.width;
        size.h = b.height;
        v.camera.aspect = b.width / b.height;
        v.resize?.(b.width, b.height);
        v.camera.updateProjectionMatrix();
      }
      r.setViewport(b.left, height - b.bottom, b.width, b.height);
      r.setScissor(b.left, height - b.bottom, b.width, b.height);
      r.clearDepth();
      r.render(v.scene, v.camera);
    }
    if (moving && continuous) watchSpeed(raw);
  }
  if (moving || dirty) raf = requestAnimationFrame(frame);
}

/** Show a view. Returns a function that removes it. */
export function addView(view: View): () => void {
  const r = start();
  if (!r) return () => undefined;
  views.set(view, { w: 0, h: 0 });
  r.domElement.style.display = 'block';
  last = performance.now();
  invalidate();
  // Pages can move or resize without a window event (fonts, new buttons).
  const watcher = new ResizeObserver(() => invalidate());
  watcher.observe(view.el);
  return () => {
    watcher.disconnect();
    views.delete(view);
    if (!views.size) {
      cancelAnimationFrame(raf);
      raf = 0;
      r.setScissorTest(false);
      r.clear();
      r.domElement.style.display = 'none';
    } else invalidate();
  };
}

/** Make sure 3D is started; false means "use flat pictures". */
export function ready3D(): boolean {
  return !!start();
}

/** Draw a scene off-screen and return it as a picture (used by scripts/render-pictures). */
export function snapshot(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  size: number,
): HTMLCanvasElement {
  const r = start()!;
  const ratio = r.getPixelRatio();
  r.setPixelRatio(1);
  r.setSize(size, size, false);
  r.setScissorTest(false);
  r.setViewport(0, 0, size, size);
  r.clear();
  r.render(scene, camera);
  const out = document.createElement('canvas');
  out.width = out.height = size;
  out.getContext('2d')!.drawImage(r.domElement, 0, 0);
  r.setPixelRatio(ratio);
  applyQuality();
  return out;
}
