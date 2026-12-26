import * as THREE from 'three';
import { Liquid, type Profile } from './liquid';
import { GLASS_LAYER, glassMaterial, plasticMaterial, steelMaterial } from './materials';

/** Every piece of apparatus: a group whose origin is at its base. */
export type Item = {
  group: THREE.Group;
  liquid?: Liquid;
  /** pick/anchor box in local units */
  height: number;
  radius: number;
};

const lathe = (profile: Profile) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.001), y)), 40);

function glassShell(profile: Profile, tint?: number): THREE.Mesh {
  const m = new THREE.Mesh(lathe(profile), glassMaterial(tint));
  m.layers.set(GLASS_LAYER);
  m.renderOrder = 6;
  return m;
}
function lip(radius: number, y: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.022, 8, 40).rotateX(Math.PI / 2), glassMaterial(0xffffff, 1.3));
  m.position.y = y;
  m.layers.set(GLASS_LAYER);
  m.renderOrder = 7;
  return m;
}
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  return o;
};

export function textTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function labelBand(radius: number, y: number, h: number, title: string, sub: string, accent: string): THREE.Mesh {
  const map = textTexture(512, 320, (g) => {
    g.fillStyle = '#eef4f2';
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = accent;
    g.fillRect(0, 0, 512, 46);
    g.fillRect(0, 298, 512, 22);
    g.fillStyle = '#0d252d';
    g.textAlign = 'center';
    g.font = '800 124px "Noto Sans Sinhala", sans-serif';
    g.fillText(title, 256, 180);
    g.font = '700 46px "Noto Sans Sinhala", sans-serif';
    g.fillText(sub, 256, 265);
  });
  const arc = Math.PI * 0.95;
  const geo = new THREE.CylinderGeometry(radius, radius, h, 32, 1, true, -arc / 2, arc);
  const m = mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.7, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.28 }), 0, y, 0);
  m.renderOrder = 8;
  return m;
}

export function reagentBottle(title: string, sub: string, accent: string, liquidColor: number, fill = 0.68): Item {
  const group = new THREE.Group();
  const shell: Profile = [[0.01, 0.01], [0.44, 0.02], [0.5, 0.09], [0.5, 1.12], [0.44, 1.28], [0.19, 1.46], [0.17, 1.55], [0.17, 1.72]];
  const liquid = new Liquid([[0.43, 0.06], [0.46, 0.12], [0.46, 1.1], [0.4, 1.24], [0.15, 1.44]], liquidColor, 0.5);
  liquid.setFill(1.44 * fill, true);
  group.add(liquid.mesh, glassShell(shell), lip(0.18, 1.72), labelBand(0.512, 0.66, 0.66, title, sub, accent));
  return { group, liquid, height: 1.75, radius: 0.55 };
}

export function conicalFlask(): Item {
  const group = new THREE.Group();
  const shell: Profile = [[0.01, 0.015], [0.72, 0.02], [0.8, 0.09], [0.76, 0.2], [0.27, 1.18], [0.23, 1.3], [0.23, 1.68]];
  const liquid = new Liquid([[0.68, 0.055], [0.75, 0.1], [0.72, 0.2], [0.23, 1.16], [0.2, 1.3]], 0xcfe9f2, 0.3);
  group.add(liquid.mesh, glassShell(shell), lip(0.245, 1.68));
  const marks = textTexture(128, 256, (g) => {
    g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.85)';
    g.lineWidth = 4;
    g.font = '600 24px sans-serif';
    [['100', 210], ['150', 150], ['200', 90]].forEach(([t, y]) => {
      g.beginPath(); g.moveTo(8, +y); g.lineTo(46, +y); g.stroke();
      g.fillText(String(t), 54, +y + 8);
    });
    g.fillText('250 mL', 20, 40);
  });
  const m = mesh(new THREE.PlaneGeometry(0.3, 0.6), new THREE.MeshBasicMaterial({ map: marks, transparent: true, depthWrite: false }), 0.08, 0.52, 0.62);
  m.rotation.x = -0.46;
  m.renderOrder = 8;
  group.add(m);
  return { group, liquid, height: 1.7, radius: 0.8 };
}

export function beaker(label: string): Item {
  const group = new THREE.Group();
  const shell: Profile = [[0.01, 0.015], [0.5, 0.02], [0.55, 0.08], [0.55, 1.0], [0.6, 1.08]];
  const liquid = new Liquid([[0.49, 0.055], [0.51, 0.1], [0.51, 1.0]], 0xbfe4ee, 0.35);
  group.add(liquid.mesh, glassShell(shell), lip(0.6, 1.08), labelBand(0.562, 0.55, 0.3, label, 'අපද්‍රව්‍ය', '#6b7d85'));
  return { group, liquid, height: 1.1, radius: 0.6 };
}

export function funnel(): Item {
  const group = new THREE.Group();
  group.add(glassShell([[0.045, 0], [0.055, 0.45], [0.09, 0.55], [0.42, 0.98], [0.44, 1.02]]), lip(0.44, 1.02));
  return { group, height: 1.05, radius: 0.45 };
}

/** 25 mL pipette with a rubber filler bulb. Origin at the tip. */
export function pipette(): Item {
  const group = new THREE.Group();
  const glass = glassShell([[0.018, 0], [0.04, 0.25], [0.045, 0.85], [0.17, 1.05], [0.17, 1.6], [0.045, 1.8], [0.045, 2.55]]);
  const liquid = new Liquid([[0.014, 0.02], [0.028, 0.25], [0.03, 0.85], [0.145, 1.06], [0.145, 1.58], [0.03, 1.79], [0.03, 2.3]], 0x9fd8ff, 0.75);
  const mark = mesh(new THREE.TorusGeometry(0.048, 0.008, 6, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 2.08, 0);
  const bulb = mesh(new THREE.SphereGeometry(0.2, 24, 18), plasticMaterial(0xc2463d, 0.55), 0, 2.76, 0);
  bulb.name = 'bulb';
  bulb.scale.y = 1.15;
  group.add(liquid.mesh, glass, mark, bulb, mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 16), plasticMaterial(0x222a2e), 0, 2.53, 0));
  return { group, liquid, height: 2.95, radius: 0.24 };
}

/** Indicator dropper. Origin at the tip. */
export function dropper(): Item {
  const group = new THREE.Group();
  const liquid = new Liquid([[0.012, 0.02], [0.045, 0.2], [0.045, 0.7]], 0x1f6f66, 0.85);
  liquid.setFill(0.55, true);
  const teat = mesh(new THREE.CapsuleGeometry(0.11, 0.18, 6, 16), plasticMaterial(0x1d2a30, 0.5), 0, 1.22, 0);
  teat.name = 'bulb';
  group.add(liquid.mesh, glassShell([[0.02, 0], [0.065, 0.2], [0.065, 1.0]]), teat, mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.11, 20), plasticMaterial(0x222a2e), 0, 1.0, 0));
  return { group, liquid, height: 1.45, radius: 0.22 };
}

export function indicatorBottle(): Item {
  const group = new THREE.Group();
  const liquid = new Liquid([[0.3, 0.05], [0.33, 0.1], [0.33, 0.62]], 0x1f6f66, 0.8);
  liquid.setFill(0.42, true);
  group.add(liquid.mesh, glassShell([[0.01, 0.01], [0.34, 0.02], [0.37, 0.09], [0.37, 0.66], [0.16, 0.82], [0.16, 0.94]], 0xffd9a0), lip(0.17, 0.94), labelBand(0.382, 0.38, 0.4, 'BTB', 'දර්ශකය', '#1f9c8d'));
  return { group, liquid, height: 0.95, radius: 0.4 };
}

export function whiteTile(): THREE.Mesh {
  return mesh(new THREE.BoxGeometry(1.9, 0.07, 1.25), new THREE.MeshStandardMaterial({ color: 0xe9efee, roughness: 0.35 }), 0, 0.035, 0);
}

/** Burette geometry constants (world units). */
export const BURETTE = { radius: 0.15, zeroY: 6.05, fiftyY: 3.25, bottom: 2.95, top: 6.45, tipY: 2.32 };
export const readingToY = (mL: number) => BURETTE.zeroY - (mL / 50) * (BURETTE.zeroY - BURETTE.fiftyY);

export type Burette = Item & { liquid: Liquid; tipLiquid: THREE.Mesh; tap: THREE.Group };

/** Retort stand, clamp and burette with stopcock. Origin on the bench, under the burette. */
export function buretteStand(): Burette {
  const group = new THREE.Group();
  const steel = steelMaterial();
  const dark = steelMaterial(0x3d4a50, 0.5);
  const { radius: R, bottom, top, tipY } = BURETTE;
  group.add(
    mesh(new THREE.BoxGeometry(2.1, 0.14, 1.1), dark, 0.25, 0.07, -0.85),
    mesh(new THREE.CylinderGeometry(0.075, 0.075, 6.3, 20), steel, 0.95, 3.25, -0.85),
  );
  for (const y of [4.0, 5.65]) {
    const arm = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.18, 12), steel, 0.5, y, -0.42);
    arm.rotation.set(0, Math.atan2(0.85, 0.95), Math.PI / 2);
    group.add(
      arm,
      mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), dark, 0.95, y, -0.85),
      mesh(new THREE.TorusGeometry(R + 0.035, 0.035, 8, 24).rotateX(Math.PI / 2), dark, 0, y, 0),
    );
  }
  const liquid = new Liquid([[R - 0.03, 0], [R - 0.03, top - bottom - 0.02]], 0xbfe8ff, 0.62);
  liquid.mesh.position.y = bottom;
  const shell = glassShell([[0.05, bottom - 0.08], [R, bottom], [R, top]]);
  group.add(liquid.mesh, shell, lip(R + 0.01, top));

  const scale = textTexture(256, 2048, (g) => {
    const h = 2048;
    const yPx = (mL: number) => {
      const y = readingToY(mL);
      return ((top - y) / (top - bottom)) * h;
    };
    g.strokeStyle = g.fillStyle = '#ffffff';
    g.font = '700 54px sans-serif';
    g.textAlign = 'right';
    for (let mL = 0; mL <= 50; mL++) {
      const major = mL % 5 === 0;
      g.lineWidth = major ? 7 : 4;
      g.beginPath(); g.moveTo(major ? 96 : 128, yPx(mL)); g.lineTo(176, yPx(mL)); g.stroke();
      if (major) g.fillText(String(mL), 252, yPx(mL) + 18);
    }
  });
  const band = mesh(
    new THREE.CylinderGeometry(R + 0.004, R + 0.004, top - bottom, 24, 1, true, -1.1, 2.2),
    new THREE.MeshBasicMaterial({ map: scale, transparent: true, depthWrite: false }),
    0, (top + bottom) / 2, 0,
  );
  band.renderOrder = 9;
  group.add(band);

  // stopcock and jet
  const tap = new THREE.Group();
  tap.position.set(0, 2.72, 0);
  tap.add(
    mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.46, 16).rotateX(Math.PI / 2), plasticMaterial(0xf2f4f4), 0, 0, 0.05),
    mesh(new THREE.BoxGeometry(0.46, 0.11, 0.07), plasticMaterial(0xffa53a, 0.35), 0, 0, 0.29),
  );
  const tipLiquid = mesh(new THREE.CylinderGeometry(0.035, 0.018, 0.56, 12), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.6 }), 0, tipY + 0.3, 0);
  tipLiquid.visible = false;
  group.add(
    tap, tipLiquid,
    mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 16), glassMaterial(0xffffff), 0, 2.72, 0),
    glassShell([[0.022, tipY], [0.055, 2.55], [0.06, 2.95]]),
  );
  group.children.filter((c) => c instanceof THREE.Mesh && c.material instanceof THREE.ShaderMaterial && c !== liquid.mesh).forEach((c) => c.layers.set(GLASS_LAYER));
  return { group, liquid, tipLiquid, tap, height: top, radius: 0.5 };
}

/** Wooden-look rest that holds the pipette upright. */
export function pipetteRest(): THREE.Group {
  const g = new THREE.Group();
  const m = steelMaterial(0x59666c, 0.5);
  g.add(
    mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.1, 28), m, 0, 0.05, 0),
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 10), m, 0, 0.8, -0.28),
    mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 20).rotateX(Math.PI / 2), m, 0, 1.55, 0),
    mesh(new THREE.BoxGeometry(0.05, 0.05, 0.22), m, 0, 1.55, -0.18),
  );
  return g;
}
