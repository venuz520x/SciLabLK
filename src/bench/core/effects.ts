import * as THREE from 'three';

/** A poured liquid stream following a falling curve, with a travelling wobble. */
export class Stream {
  readonly mesh: THREE.Mesh;
  private seg = 18;
  private rad = 8;
  constructor(color: THREE.ColorRepresentation) {
    const g = new THREE.CylinderGeometry(1, 1, 1, this.rad, this.seg, true);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.8, roughness: 0.08, metalness: 0.2, emissive: color, emissiveIntensity: 0.25 }));
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 3;
  }
  set(from: THREE.Vector3, to: THREE.Vector3, width: number, time: number) {
    this.mesh.visible = width > 0.002;
    if (!this.mesh.visible) return;
    const pos = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i <= this.seg; i++) {
      const k = i / this.seg; // 0 = top
      const x = from.x + (to.x - from.x) * Math.sqrt(k);
      const z = from.z + (to.z - from.z) * Math.sqrt(k);
      const y = from.y + (to.y - from.y) * k * (0.35 + 0.65 * k);
      const w = width * (1.15 - 0.45 * k) * (1 + 0.16 * Math.sin(k * 22 - time * 30));
      for (let j = 0; j <= this.rad; j++) {
        const a = (j / this.rad) * Math.PI * 2;
        pos.setXYZ(i * (this.rad + 1) + j, x + Math.cos(a) * w, y, z + Math.sin(a) * w);
      }
    }
    pos.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
  hide() { this.mesh.visible = false; }
}

type Drop = { mesh: THREE.Mesh; vy: number; floor: () => number; onLand: () => void };
type Speck = { mesh: THREE.Mesh; v: THREE.Vector3; life: number };
type Ring = { mesh: THREE.Mesh; life: number; max: number };

/** Falling drops, splash specks and surface rings. */
export class Drops {
  readonly group = new THREE.Group();
  private drops: Drop[] = [];
  private specks: Speck[] = [];
  private rings: Ring[] = [];
  private ball = new THREE.SphereGeometry(1, 10, 8);
  private ringGeo = new THREE.RingGeometry(0.82, 1, 32).rotateX(-Math.PI / 2);

  get busy() { return this.drops.length > 0; }

  spawn(at: THREE.Vector3, color: THREE.ColorRepresentation, size: number, floor: () => number, onLand: () => void = () => {}) {
    const mesh = new THREE.Mesh(this.ball, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.92 }));
    mesh.scale.set(size, size * 1.35, size);
    mesh.position.copy(at);
    mesh.renderOrder = 3;
    this.group.add(mesh);
    this.drops.push({ mesh, vy: -0.4, floor, onLand });
  }

  private impact(at: THREE.Vector3, color: THREE.Color, size: number) {
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(this.ball, new THREE.MeshBasicMaterial({ color }));
      mesh.scale.setScalar(size * 0.34);
      mesh.position.copy(at);
      const a = (i / 6) * Math.PI * 2 + Math.random();
      this.group.add(mesh);
      this.specks.push({ mesh, v: new THREE.Vector3(Math.cos(a) * 0.5, 0.8 + Math.random() * 0.5, Math.sin(a) * 0.5), life: 0.35 });
    }
    const mesh = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
    mesh.position.copy(at);
    mesh.position.y += 0.012;
    mesh.renderOrder = 4;
    this.group.add(mesh);
    this.rings.push({ mesh, life: 0, max: 0.55 });
  }

  private drop(mesh: THREE.Mesh) {
    this.group.remove(mesh);
    (mesh.material as THREE.Material).dispose();
  }

  update(dt: number) {
    this.drops = this.drops.filter((d) => {
      d.vy -= 11 * dt;
      d.mesh.position.y += d.vy * dt;
      const floor = d.floor();
      if (d.mesh.position.y > floor) return true;
      d.mesh.position.y = floor;
      this.impact(d.mesh.position, (d.mesh.material as THREE.MeshStandardMaterial).color, d.mesh.scale.x);
      d.onLand();
      this.drop(d.mesh);
      return false;
    });
    this.specks = this.specks.filter((s) => {
      s.life -= dt;
      s.v.y -= 7 * dt;
      s.mesh.position.addScaledVector(s.v, dt);
      if (s.life > 0) return true;
      this.drop(s.mesh);
      return false;
    });
    this.rings = this.rings.filter((r) => {
      r.life += dt;
      const k = r.life / r.max;
      r.mesh.scale.setScalar(0.04 + k * 0.28);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.7 * (1 - k));
      if (k < 1) return true;
      this.drop(r.mesh);
      return false;
    });
  }
}

/** Pulsing ring that marks the next object to use. */
export function hintMarker(color = 0x5ff2d0): THREE.Group {
  const g = new THREE.Group();
  const make = (inner: number, outer: number, opacity: number) => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(inner, outer, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    );
    m.renderOrder = 20;
    g.add(m);
  };
  make(0.4, 0.46, 0.95);
  make(0.46, 0.62, 0.22);
  return g;
}
