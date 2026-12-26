import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { steelMaterial } from './materials';

/** Original procedural artwork: a dim futuristic school lab, painted once. */
function paintRoom(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext('2d')!;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const bg = g.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#060919');
  bg.addColorStop(0.55, '#0f1841');
  bg.addColorStop(1, '#090d24');
  g.fillStyle = bg;
  g.fillRect(0, 0, 2048, 1024);
  // wall panels
  for (let x = 0; x < 2048; x += 256) {
    g.fillStyle = 'rgba(120,140,200,.05)';
    g.fillRect(x + 8, 60, 240, 900);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(x, 0, 6, 1024);
  }
  const strip = (x: number, y: number, w: number, h: number, color: string) => {
    g.save();
    g.shadowColor = color;
    g.fillStyle = color;
    for (const blur of [90, 40, 12]) { g.shadowBlur = blur; g.fillRect(x, y, w, h); }
    g.fillStyle = 'rgba(255,255,255,.7)';
    g.shadowBlur = 0;
    g.fillRect(x + 2, y + 2, Math.max(1, w - 4), Math.max(1, h - 4));
    g.restore();
  };
  // shelves with softly focused glassware
  const shelf = (x0: number, y: number, w: number) => {
    g.save();
    g.filter = 'blur(2.5px)';
    let x = x0 + 24;
    while (x < x0 + w - 60) {
      const bw = 30 + rnd() * 44, bh = 50 + rnd() * 90, kind = Math.floor(rnd() * 3);
      const hue = [172, 196, 38, 205][Math.floor(rnd() * 4)];
      const body = () => {
        g.beginPath();
        if (kind === 0) g.roundRect(x, y - bh, bw, bh, 9);
        else if (kind === 1) {
          g.moveTo(x + bw * 0.38, y - bh); g.lineTo(x + bw * 0.62, y - bh); g.lineTo(x + bw * 0.62, y - bh * 0.62);
          g.lineTo(x + bw, y); g.lineTo(x, y); g.lineTo(x + bw * 0.38, y - bh * 0.62); g.closePath();
        } else {
          g.arc(x + bw / 2, y - bw / 2, bw / 2, 0, 7);
          g.rect(x + bw * 0.4, y - bh, bw * 0.2, bh - bw * 0.8);
        }
      };
      body(); g.fillStyle = 'rgba(160,220,230,.10)'; g.fill();
      g.save(); body(); g.clip();
      g.fillStyle = `hsla(${hue},80%,52%,.34)`;
      g.fillRect(x, y - bh * (0.2 + rnd() * 0.35), bw, bh);
      g.restore();
      body(); g.strokeStyle = 'rgba(200,212,250,.28)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.fillRect(x + bw * 0.2, y - bh * 0.42, 3, bh * 0.3);
      x += bw + 14 + rnd() * 24;
    }
    g.restore();
    g.fillStyle = '#242e5f';
    g.fillRect(x0, y, w, 14);
    strip(x0 + 10, y + 16, w - 20, 5, y < 400 ? '#62f1ed' : '#ff82ca');
  };
  for (const x of [90, 1438]) { shelf(x, 270, 520); shelf(x, 455, 520); shelf(x, 640, 520); }
  // centre window wall with a faint molecule drawing (our own)
  g.fillStyle = 'rgba(35,54,148,.18)';
  g.beginPath(); g.roundRect(700, 150, 648, 470, 26); g.fill();
  g.strokeStyle = 'rgba(177,139,255,.3)';
  g.lineWidth = 3;
  const hex = (x: number, y: number, r: number) => {
    g.beginPath();
    for (let i = 0; i <= 6; i++) g.lineTo(x + r * Math.cos((i * Math.PI) / 3), y + r * Math.sin((i * Math.PI) / 3));
    g.stroke();
  };
  [[840, 270], [918, 315], [840, 360], [1190, 470], [1268, 425]].forEach(([x, y]) => hex(x, y, 52));
  strip(690, 130, 668, 7, '#62f1ed');
  strip(40, 40, 9, 720, '#62f1ed');
  strip(1999, 40, 9, 720, '#ff82ca');
  strip(668, 150, 6, 480, '#ff82ca');
  strip(1374, 150, 6, 480, '#62f1ed');
  for (const x of [380, 1024, 1668]) strip(x - 150, 14, 300, 14, '#bfcdf8');
  const v = g.createRadialGradient(1024, 470, 260, 1024, 470, 1200);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.72)');
  g.fillStyle = v;
  g.fillRect(0, 0, 2048, 1024);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Environment map for metal and liquid reflections. */
export function makeEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x171f46);
  const panel = (color: number, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel(0x62f1ed, 3, 1.4, 9, -8, 2, 2);
  panel(0xff82ca, 3, 1, 9, 8, 2, 1);
  panel(0xffffff, 2.2, 10, 3, 0, 8, 3);
  panel(0x9fabd0, 1, 8, 4, 0, 2, 10);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.02).texture;
  pm.dispose();
  return tex;
}

function softSpot(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,.85)');
  r.addColorStop(0.55, 'rgba(0,0,0,.4)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

let spot: THREE.CanvasTexture | null = null;
/** Soft contact shadow; cheap enough for low-end phones. */
export function contactShadow(radius: number): THREE.Mesh {
  spot ??= softSpot();
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 3, radius * 2.4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false }),
  );
  m.renderOrder = 1;
  return m;
}

export type Room = { group: THREE.Group; setReflections(on: boolean): void };

export function buildRoom(reflections: boolean): Room {
  const group = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(34, 17), new THREE.MeshBasicMaterial({ map: paintRoom() }));
  wall.position.set(0, 4.2, -7);
  group.add(wall);

  const W = 15, D = 7.4;
  const mirror = new Reflector(new THREE.PlaneGeometry(W, D), { textureWidth: 768, textureHeight: 768, color: 0x6f768c });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, -0.012, -0.2);
  group.add(mirror);
  const topMat = steelMaterial(0x5c68a3, 0.3);
  topMat.transparent = true;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W, D), topMat);
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, 0, -0.2);
  group.add(top);

  const edge = new THREE.Mesh(new THREE.BoxGeometry(W, 0.34, 0.14), steelMaterial(0x8f96aa, 0.28));
  edge.position.set(0, -0.19, D / 2 - 0.2);
  const glow = new THREE.Mesh(new THREE.BoxGeometry(W - 0.6, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: 0x62f1ed }));
  glow.position.set(0, -0.38, D / 2 - 0.16);
  const front = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 5, 0.1), new THREE.MeshStandardMaterial({ color: 0x0c122d, metalness: 0.6, roughness: 0.55 }));
  front.position.set(0, -2.9, D / 2 - 0.35);
  group.add(edge, glow, front);

  const setReflections = (on: boolean) => {
    mirror.visible = on;
    topMat.opacity = on ? 0.8 : 1;
  };
  setReflections(reflections);
  return { group, setReflections };
}
