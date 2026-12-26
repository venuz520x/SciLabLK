import * as THREE from 'three';
import { GLASS_LAYER, glassUniforms } from './materials';
import { buildRoom, makeEnvironment, type Room } from './room';

export type Framing = { halfWidth: number; minY: number; maxY: number };
export type Quality = 'high' | 'low';

/**
 * The reusable 3D bench: renderer, camera, room, refraction pass, adaptive quality,
 * zoom and pointer drag. A practical adds its apparatus to `scene` and sets `onFrame`.
 */
export class Stage {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  readonly renderer: THREE.WebGLRenderer;
  onFrame: (dt: number, time: number) => void = () => {};
  onResize: (portrait: boolean) => void = () => {};
  zoom = 1;
  quality: Quality;
  private room: Room;
  private target = new THREE.WebGLRenderTarget(4, 4);
  private raf = 0;
  private last = 0;
  private time = 0;
  private slow = 0;
  private frames = 0;
  private framing: Framing = { halfWidth: 5.2, minY: -0.6, maxY: 7.4 };
  private observer: ResizeObserver;

  constructor(private host: HTMLElement, quality?: Quality) {
    const nav = navigator as Navigator & { deviceMemory?: number };
    this.quality = quality ?? ((nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4 ? 'low' : 'high');
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    host.appendChild(this.renderer.domElement);
    this.scene.environment = makeEnvironment(this.renderer);
    this.scene.add(new THREE.HemisphereLight(0xcdeef2, 0x10191d, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-3, 8, 6);
    const warm = new THREE.PointLight(0xffaa44, 14, 14);
    warm.position.set(5, 3, 0);
    const teal = new THREE.PointLight(0x2fe6cc, 14, 14);
    teal.position.set(-5, 3.5, 0);
    this.scene.add(key, warm, teal);
    this.room = buildRoom(this.quality === 'high');
    this.scene.add(this.room.group);
    this.camera.layers.enable(GLASS_LAYER);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
  }

  get portrait() { return this.host.clientWidth / Math.max(1, this.host.clientHeight) < 1.35; }

  setFraming(f: Framing) { this.framing = f; this.place(); }
  setZoom(z: number) { this.zoom = Math.max(0.75, Math.min(2.2, z)); this.place(); }

  private place() {
    const { halfWidth, minY, maxY } = this.framing;
    const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const halfH = (maxY - minY) / 2;
    const dist = Math.max(halfH / tan, halfWidth / (tan * this.camera.aspect)) / this.zoom;
    const centre = new THREE.Vector3(0, (minY + maxY) / 2 - (this.zoom - 1) * 0.6, 0);
    // Upright screens look down more steeply so the rows of apparatus separate.
    const slope = this.portrait ? 0.4 : 0.2;
    const norm = Math.hypot(1, slope);
    this.camera.position.set(0, centre.y + (dist * slope) / norm, dist / norm);
    this.camera.lookAt(centre);
    this.camera.updateMatrixWorld();
  }

  private resize() {
    const w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight);
    const ratio = Math.min(window.devicePixelRatio || 1, this.quality === 'high' ? 2 : 1.25);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    glassUniforms.uResolution.value.set(Math.floor(w * ratio), Math.floor(h * ratio));
    this.target.setSize(Math.max(1, Math.floor((w * ratio) / 2)), Math.max(1, Math.floor((h * ratio) / 2)));
    this.onResize(this.portrait);
    this.place();
  }

  /** World point → CSS pixels inside the host. */
  project(p: THREE.Vector3): { x: number; y: number } {
    const v = p.clone().project(this.camera);
    return { x: ((v.x + 1) / 2) * this.host.clientWidth, y: ((1 - v.y) / 2) * this.host.clientHeight };
  }

  /** CSS pixels → point on the vertical plane z = `z`. */
  unproject(x: number, y: number, z: number): THREE.Vector3 {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.host.clientWidth) * 2 - 1, -(y / this.host.clientHeight) * 2 + 1), this.camera);
    return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -z), new THREE.Vector3()) ?? new THREE.Vector3();
  }

  start() {
    const loop = (ms: number) => {
      this.raf = requestAnimationFrame(loop);
      if (document.hidden) { this.last = ms; return; }
      const raw = this.last ? (ms - this.last) / 1000 : 0.016;
      this.last = ms;
      const dt = Math.min(raw, 0.1);
      this.time += dt;
      this.onFrame(dt, this.time);
      this.render();
      this.adapt(raw);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private render() {
    const refract = this.quality === 'high';
    glassUniforms.uHasBackground.value = 0;
    glassUniforms.uBackground.value = null;
    if (refract) {
      this.camera.layers.disable(GLASS_LAYER);
      this.renderer.setRenderTarget(this.target);
      this.renderer.render(this.scene, this.camera);
      this.renderer.setRenderTarget(null);
      this.camera.layers.enable(GLASS_LAYER);
      glassUniforms.uBackground.value = this.target.texture;
      glassUniforms.uHasBackground.value = 1;
    }
    this.renderer.render(this.scene, this.camera);
  }

  /** Drop reflections and refraction if the device cannot keep up. */
  private adapt(raw: number) {
    if (this.quality === 'low' || ++this.frames < 30) return;
    this.slow = raw > 1 / 28 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 45) {
      this.quality = 'low';
      this.room.setReflections(false);
      this.resize();
    }
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    const textures = new Set<THREE.Texture>();
    if (this.scene.environment) textures.add(this.scene.environment);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((x) => {
        Object.values(x).forEach((value) => { if (value instanceof THREE.Texture) textures.add(value); });
        x.dispose();
      });
    });
    textures.forEach((texture) => texture.dispose());
    this.target.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

