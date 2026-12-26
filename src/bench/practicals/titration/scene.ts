import * as THREE from 'three';
import {
  BURETTE, beaker, buretteStand, conicalFlask, dropper, funnel, indicatorBottle, pipette,
  pipetteRest, readingToY, reagentBottle, whiteTile, type Item,
} from '../../core/apparatus';
import { LabAudio } from '../../core/audio';
import { Drops, Stream, hintMarker } from '../../core/effects';
import { contactShadow } from '../../core/room';
import { Stage } from '../../core/stage';
import { Timeline, ease } from '../../core/tween';
import {
  DROP_ML, EMPTY_READING, FILLED_READING, PIPETTE_ML, excessMl, flaskLook, judge, judgeFinal, judgeInitial,
  judgeStopcock, newState, nextHint, roundReading, type Action, type ItemId, type State, type TargetId,
} from './logic';

export type Snapshot = State & { busy: boolean };
export type Callbacks = { change: (s: Snapshot) => void; warn: (message: string) => void };

type V = [number, number, number];
type Layout = { hcl: V; naoh: V; funnel: V; flask: V; btb: V; pipette: V; wasteAside: V; halfWidth: number };
const WIDE: Layout = { hcl: [-4.1, 0, 0.3], naoh: [-2.7, 0, 0.8], funnel: [-1.45, 0, 1.3], flask: [2.0, 0, 1.1], btb: [3.25, 0, 0.8], pipette: [4.35, 0, 0.5], wasteAside: [2.1, 0, -1.3], halfWidth: 5.1 };
const TALL: Layout = { hcl: [-2.3, 0, 1.5], naoh: [-1.15, 0, 2.5], funnel: [-1.9, 0, -0.9], flask: [0.6, 0, 2.5], btb: [2.05, 0, 2.2], pipette: [2.15, 0, -0.5], wasteAside: [-1.7, 0, -2.2], halfWidth: 2.85 };

const FUNNEL_Y = BURETTE.top - 0.42;
const WATERY = 0xbfe8ff;

/** Titration bench: its own apparatus layout and animations. */
export class TitrationScene {
  state: State = newState();
  readonly audio = new LabAudio();
  private stage: Stage;
  private tl = new Timeline();
  private drops = new Drops();
  private stream = new Stream(WATERY);
  private items: Record<ItemId, Item>;
  private stand = buretteStand();
  private rest = pipetteRest();
  private tile = whiteTile();
  private shadows = new Map<string, THREE.Mesh>();
  private marks = [hintMarker(), hintMarker(0xffb347)];
  private selectMark = hintMarker(0xffffff);
  private layout: Layout = WIDE;
  private busy = false;
  private generation = 0;
  private selected: ItemId | null = null;
  private drag: { id: ItemId; dx: number; dy: number; moved: boolean; x0: number; y0: number; z: number } | null = null;
  private dropTimer = 0;
  private swirl = 0;
  private lastKey = '';
  private cleanup: Array<() => void> = [];
  private dropperHeld = false;

  constructor(host: HTMLElement, private cb: Callbacks) {
    this.stage = new Stage(host);
    this.items = {
      hcl: reagentBottle('HCl', 'සාන්ද්‍රණය ?', '#e0782f', 0xd9f2ff),
      naoh: reagentBottle('NaOH', '0.100 mol/dm³', '#3567c8', 0xcfe6ff),
      btb: indicatorBottle(),
      funnel: funnel(),
      pipette: pipette(),
      dropper: dropper(),
      flask: conicalFlask(),
      waste: beaker('WASTE'),
    };
    const s = this.stage.scene;
    s.add(this.stand.group, this.rest, this.tile, this.drops.group, this.stream.mesh, this.selectMark, ...this.marks);
    for (const [id, item] of Object.entries(this.items)) {
      s.add(item.group);
      const shadow = contactShadow(id === 'pipette' || id === 'dropper' ? 0.001 : item.radius);
      this.shadows.set(id, shadow);
      s.add(shadow);
    }
    const standShadow = contactShadow(1.1);
    standShadow.position.set(0.25, 0.008, -0.8);
    const restShadow = contactShadow(0.45);
    this.shadows.set('rest', restShadow);
    s.add(standShadow, restShadow);

    this.stage.onResize = (portrait) => {
      this.layout = portrait ? TALL : WIDE;
      this.stage?.setFraming({ halfWidth: this.layout.halfWidth, minY: portrait ? -2.1 : -1.15, maxY: portrait ? 8.4 : 8.35 });
      this.arrange();
    };
    this.layout = this.stage.portrait ? TALL : WIDE;
    this.stage.setFraming({ halfWidth: this.layout.halfWidth, minY: this.stage.portrait ? -2.1 : -1.15, maxY: this.stage.portrait ? 8.4 : 8.35 });
    this.arrange();
    this.stage.onFrame = (dt, t) => this.update(dt, t);
    this.bindPointer();
    this.stage.start();
  }

  // ---------- layout ----------
  private home(id: ItemId): THREE.Vector3 {
    const L = this.layout;
    const v = (a: V) => new THREE.Vector3(...a);
    switch (id) {
      case 'hcl': return v(L.hcl);
      case 'naoh': return v(L.naoh);
      case 'btb': return v(L.btb);
      case 'funnel': return this.state.funnelOn ? new THREE.Vector3(0, FUNNEL_Y, 0) : v(L.funnel).setY(1.02);
      case 'pipette': return v(L.pipette).setY(0.12);
      case 'dropper': return this.dropperHeld ? new THREE.Vector3(0, 0, 0).copy(this.flaskMouth(0.55)) : v(L.btb).setY(0.12);
      case 'flask': return this.state.flaskOnStand ? new THREE.Vector3(0, 0.07, 0) : v(L.flask);
      case 'waste': return this.state.flaskOnStand ? v(L.wasteAside) : new THREE.Vector3(0, 0.07, 0);
    }
  }

  private arrange() {
    if (!this.items) return;
    (Object.keys(this.items) as ItemId[]).forEach((id) => {
      const g = this.items[id].group;
      g.position.copy(this.home(id));
      g.rotation.set(0, 0, id === 'funnel' && !this.state.funnelOn ? Math.PI : 0);
    });
    this.rest.position.set(...this.layout.pipette);
    this.shadows.get('rest')!.position.set(this.layout.pipette[0], 0.008, this.layout.pipette[2]);
  }

  private flaskMouth(above = 0): THREE.Vector3 {
    return this.items.flask.group.localToWorld(new THREE.Vector3(0, 1.68 + above, 0));
  }

  // ---------- animation helpers ----------
  private move(o: THREE.Object3D, to: THREE.Vector3, dur: number, arc = 0, rz = o.rotation.z) {
    const from = o.position.clone(), r0 = o.rotation.z;
    return this.tl.run(dur, (k) => {
      const e = ease(k);
      o.position.lerpVectors(from, to, e);
      o.position.y += Math.sin(Math.PI * k) * arc;
      o.rotation.z = r0 + (rz - r0) * e;
    });
  }

  private goHome(id: ItemId) {
    const g = this.items[id].group;
    const rz = id === 'funnel' && !this.state.funnelOn ? Math.PI : 0;
    return this.move(g, this.home(id), 0.55, g.position.distanceTo(this.home(id)) > 0.4 ? 0.5 : 0, rz);
  }

  private async animate(job: (alive: () => boolean) => Promise<void>) {
    const gen = this.generation;
    this.busy = true;
    this.emit();
    await job(() => gen === this.generation);
    if (gen !== this.generation) return;
    this.busy = false;
    this.emit();
  }

  // ---------- practical actions ----------
  private perform(action: Action, item: ItemId) {
    const s = this.state;
    switch (action) {
      case 'funnelOn':
        void this.animate(async (alive) => {
          s.funnelOn = true;
          await this.move(this.items.funnel.group, new THREE.Vector3(0, FUNNEL_Y + 0.6, 0), 0.5, 0, 0);
          if (!alive()) return;
          await this.move(this.items.funnel.group, this.home('funnel'), 0.35);
          this.audio.click();
        });
        break;
      case 'funnelOff':
        void this.animate(async () => { s.funnelOn = false; await this.goHome('funnel'); this.audio.click(); });
        break;
      case 'pourHcl': void this.pourAcid(); break;
      case 'fillPipette': void this.fillPipette(); break;
      case 'emptyPipette': void this.emptyPipette(); break;
      case 'addDrop': void this.addIndicator(); break;
      case 'flaskToStand':
        void this.animate(async () => {
          if (this.dropperHeld) await this.returnDropper();
          s.flaskOnStand = true;
          await this.goHome('waste');
          await this.goHome('flask');
          this.audio.click();
          this.items.flask.liquid!.splash(0.03);
        });
        break;
      case 'flaskToBench':
        void this.animate(async () => {
          s.flaskOnStand = false;
          await this.goHome('flask');
          await this.goHome('waste');
        });
        break;
      case 'none':
        void this.animate(async () => { await this.goHome(item); });
    }
  }

  private pourAcid() {
    return this.animate(async (alive) => {
      const bottle = this.items.hcl.group, liquid = this.items.hcl.liquid!;
      const tilt = -1.7;
      const lip = new THREE.Vector3(-0.22, FUNNEL_Y + 1.32, 0);
      const offset = new THREE.Vector3(0.16, 1.72, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), tilt);
      await this.move(bottle, new THREE.Vector3(lip.x - 0.9, lip.y - 0.9, 0), 0.7, 0.4, 0);
      if (!alive()) return;
      await this.move(bottle, lip.clone().sub(offset), 0.55, 0, tilt);
      const from = this.state.reading, fill0 = liquid.fillHeight;
      this.audio.pour(true);
      await this.tl.run(2.6, (k) => {
        this.state.reading = from + (FILLED_READING - from) * k;
        liquid.setFill(fill0 - 0.16 * k);
        const landing = new THREE.Vector3(-0.04, FUNNEL_Y + 0.68, 0);
        this.stream.set(lip, landing, 0.05 * Math.min(1, k * 8, (1 - k) * 8), performance.now() / 1000);
        this.stand.liquid.splash(0.004);
        this.emit();
      });
      this.stream.hide();
      this.audio.pour(false);
      if (!alive()) return;
      await this.move(bottle, new THREE.Vector3(lip.x - 1.2, lip.y - 1.2, 0), 0.45, 0, 0);
      await this.goHome('hcl');
    });
  }

  private fillPipette() {
    return this.animate(async (alive) => {
      const p = this.items.pipette, source = this.items.naoh;
      const bulb = p.group.getObjectByName('bulb')!;
      const at = source.group.position;
      await this.move(p.group, new THREE.Vector3(at.x, 2.0, at.z), 0.65, 0.5);
      if (!alive()) return;
      await this.move(p.group, new THREE.Vector3(at.x, 0.2, at.z), 0.55);
      await this.tl.run(0.35, (k) => bulb.scale.set(1 - 0.35 * ease(k), 1.15 - 0.25 * ease(k), 1 - 0.35 * ease(k)));
      const h0 = source.liquid!.fillHeight;
      await this.tl.run(1.5, (k) => {
        bulb.scale.set(0.65 + 0.35 * k, 0.9 + 0.25 * k, 0.65 + 0.35 * k);
        p.liquid!.setFill(2.08 * ease(k)); // up to the 25 mL mark
        source.liquid!.setFill(h0 - 0.1 * k);
        source.liquid!.splash(0.002);
      });
      if (!alive()) return;
      this.state.pipetteFull = true;
      this.audio.click();
      await this.move(p.group, new THREE.Vector3(at.x, 2.05, at.z), 0.55);
      await this.goHome('pipette');
    });
  }

  private emptyPipette() {
    return this.animate(async (alive) => {
      const p = this.items.pipette, flask = this.items.flask;
      const mouth = this.flaskMouth();
      await this.move(p.group, mouth.clone().add(new THREE.Vector3(0, 0.55, 0)), 0.65, 0.6);
      if (!alive()) return;
      await this.move(p.group, mouth.clone().add(new THREE.Vector3(0, -0.45, 0)), 0.4);
      this.audio.pour(true);
      await this.tl.run(2.0, (k) => {
        p.liquid!.setFill(2.08 * (1 - k));
        flask.liquid!.setFill(0.5 * ease(k));
        flask.liquid!.splash(0.003);
        const tip = p.group.position.clone();
        const surface = new THREE.Vector3(tip.x, Math.max(flask.liquid!.surfaceY(), flask.group.position.y + 0.07), tip.z);
        this.stream.set(tip, surface, 0.017 * Math.min(1, k * 10, (1 - k) * 6), performance.now() / 1000);
      });
      this.stream.hide();
      this.audio.pour(false);
      if (!alive()) return;
      p.liquid!.setFill(0, true);
      this.state.pipetteFull = false;
      this.state.naohMl = PIPETTE_ML;
      await this.move(p.group, mouth.clone().add(new THREE.Vector3(0, 0.55, 0)), 0.35);
      await this.goHome('pipette');
    });
  }

  private addIndicator() {
    return this.animate(async (alive) => {
      const d = this.items.dropper, bulb = d.group.getObjectByName('bulb')!;
      this.dropperHeld = true;
      const above = this.flaskMouth(0.5);
      if (d.group.position.distanceTo(above) > 0.05) {
        const inBottle = d.group.position.distanceTo(new THREE.Vector3(this.layout.btb[0], 0.12, this.layout.btb[2])) < 0.3;
        if (inBottle) await this.move(d.group, new THREE.Vector3(this.layout.btb[0], 1.4, this.layout.btb[2]), 0.35);
        await this.move(d.group, above, 0.55, 0.5);
      }
      if (!alive()) return;
      await this.tl.run(0.28, (k) => { const q = 1 - 0.35 * Math.sin(Math.PI * k); bulb.scale.set(q, 1, q); });
      const flask = this.items.flask;
      await new Promise<void>((done) => this.drops.spawn(d.group.position.clone(), 0x17a590, 0.04,
        () => Math.max(flask.liquid!.surfaceY(), flask.group.position.y + 0.07),
        () => {
          this.state.btbDrops++;
          d.liquid!.setFill(0.55 - this.state.btbDrops * 0.07);
          flask.liquid!.splash(0.03);
          flask.liquid!.patch = 0.9;
          this.swirl = 1.3;
          this.audio.drip();
          done();
        }));
      if (!alive()) return;
      if (this.state.btbDrops >= 3) await this.returnDropper();
    });
  }

  private async returnDropper() {
    const d = this.items.dropper.group;
    this.dropperHeld = false;
    await this.move(d, new THREE.Vector3(this.layout.btb[0], 1.4, this.layout.btb[2]), 0.55, 0.5);
    await this.move(d, this.home('dropper'), 0.3);
  }

  setStopcock(next: 0 | 1 | 2) {
    if (this.busy) return;
    const v = judgeStopcock(this.state, next);
    if (!v.ok) return this.reject(v.message);
    const prev = this.state.stopcock;
    this.state.stopcock = next;
    this.dropTimer = 0;
    if (prev !== next) this.audio.click();
    if (next !== 2) this.audio.pour(false);
    if (next && this.dropperHeld) void this.returnDropper();
    this.emit();
  }

  /** Let exactly one drop (0.05 mL) out. */
  oneDrop() {
    if (this.busy || this.drops.busy) return;
    const v = judgeStopcock(this.state, 1);
    if (!v.ok) return this.reject(v.message);
    if (this.state.stopcock) return this.setStopcock(0);
    if (this.dropperHeld) void this.returnDropper();
    const tap = this.stand.tap;
    void this.tl.run(0.4, (k) => { tap.rotation.z = Math.sin(Math.PI * k) * 0.9; });
    this.releaseDrop();
  }

  recordInitial() {
    const v = judgeInitial(this.state);
    if (!v.ok) return this.reject(v.message);
    this.state.initial = roundReading(this.state.reading);
    this.audio.click();
    this.emit();
  }

  recordFinal() {
    if (this.drops.busy) return;
    const v = judgeFinal(this.state);
    if (!v.ok) return this.reject(v.message);
    this.state.final = roundReading(this.state.reading);
    this.audio.success();
    this.emit();
  }

  swirlFlask() {
    if (this.items.flask.liquid!.fillHeight > 0.05) this.swirl = 1.6;
  }

  private receiver() {
    const item = this.state.flaskOnStand ? this.items.flask : this.items.waste;
    return { item, floor: () => Math.max(item.liquid!.surfaceY(), item.group.position.y + 0.07) };
  }

  private deliver(mL: number) {
    const s = this.state, { item } = this.receiver();
    if (s.flaskOnStand) {
      s.acidMl += mL;
      const x = excessMl(s);
      item.liquid!.setFill(Math.min(1.0, (s.naohMl ? 0.5 : 0) + s.acidMl * 0.0085));
      if (s.btbDrops && s.naohMl && x > -5 && x < 0.3) item.liquid!.patch = Math.max(item.liquid!.patch, 0.35 + 0.65 * Math.max(0, 1 + x / 5));
      this.swirl = Math.max(this.swirl, 0.7);
    } else {
      item.liquid!.setFill(Math.min(0.9, item.liquid!.fillHeight + mL * 0.035));
    }
  }

  private releaseDrop() {
    const s = this.state;
    s.reading += DROP_ML;
    this.stand.tipLiquid.visible = true;
    const { item, floor } = this.receiver();
    this.drops.spawn(new THREE.Vector3(0, BURETTE.tipY, 0), WATERY, 0.045, floor, () => {
      this.deliver(DROP_ML);
      item.liquid!.splash(0.022);
      this.audio.drip();
      this.emit();
    });
    this.emit();
  }

  private flow(dt: number, t: number) {
    const s = this.state;
    this.stand.tap.rotation.z += ((s.stopcock * Math.PI) / 4 - this.stand.tap.rotation.z) * (s.stopcock ? Math.min(1, dt * 12) : 0);
    if (!s.stopcock) {
      if (this.stand.tap.rotation.z > 0 && !this.drops.busy) this.stand.tap.rotation.z = Math.max(0, this.stand.tap.rotation.z - dt * 6);
      if (!this.busy) this.stream.hide();
      return;
    }
    if (s.reading >= 50) {
      s.stopcock = 0;
      this.audio.pour(false);
      this.reject('බියුරෙට්ටුවේ පාඨාංක පරාසය අවසන් විය.');
      return;
    }
    if (s.stopcock === 1) {
      this.dropTimer -= dt;
      if (this.dropTimer <= 0) { this.dropTimer += 0.25; this.releaseDrop(); }
    } else {
      const mL = Math.min(1.5 * dt, 50 - s.reading);
      s.reading += mL;
      this.stand.tipLiquid.visible = true;
      this.deliver(mL);
      const { item, floor } = this.receiver();
      this.stream.set(new THREE.Vector3(0, BURETTE.tipY, 0), new THREE.Vector3(0, floor(), 0), 0.022, t);
      item.liquid!.splash(dt * 0.12);
      this.audio.pour(true);
      this.emit();
    }
  }

  private update(dt: number, t: number) {
    this.tl.update(dt);
    this.flow(dt, t);
    this.drops.update(dt);
    const s = this.state;

    // burette column
    const topY = s.reading >= EMPTY_READING - 0.01 ? BURETTE.bottom : readingToY(s.reading);
    this.stand.liquid.setFill(topY - BURETTE.bottom, s.stopcock > 0);

    // flask: swirl motion and gradual colour
    const flask = this.items.flask, liq = flask.liquid!;
    this.swirl = Math.max(0, this.swirl - dt);
    const w = Math.min(1, this.swirl) * (liq.fillHeight > 0.03 ? 1 : 0);
    if (!this.busy && !this.drag && s.flaskOnStand) {
      flask.group.position.set(Math.cos(t * 11) * 0.055 * w, 0.07, Math.sin(t * 11) * 0.055 * w);
      flask.group.rotation.set(Math.sin(t * 11) * 0.035 * w, 0, -Math.cos(t * 11) * 0.035 * w);
    }
    liq.swirl = w;
    const look = flaskLook(s);
    liq.color.lerp(new THREE.Color(look.color), Math.min(1, dt * (1.2 + w * 4)));
    liq.opacity = 0.3 + 0.48 * look.strength;
    liq.patch = liq.patch * Math.exp(-dt * (0.35 + w * 1.6));

    Object.values(this.items).forEach((i) => i.liquid?.update(dt, t));
    this.stand.liquid.update(dt, t);

    for (const [id, shadow] of this.shadows) {
      if (id === 'rest') continue;
      const g = this.items[id as ItemId].group;
      const base = id === 'funnel' && g.rotation.z > 1.5 ? g.position.y - 1.02 : g.position.y;
      shadow.position.set(g.position.x, 0.01, g.position.z);
      (shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - base * 0.7);
    }
    this.tile.position.set(0, 0.035, 0.12);
    this.updateMarks(t);
  }

  private anchor(id: TargetId | ItemId): THREE.Vector3 {
    if (id === 'burette') {
      const flaskGoing = !this.state.flaskOnStand && this.hint().item === 'flask';
      return new THREE.Vector3(0, flaskGoing ? 0.8 : BURETTE.top + 0.35, 0);
    }
    if (id === 'bench') return new THREE.Vector3(this.layout.funnel[0], 0.5, this.layout.funnel[2]);
    const item = this.items[id as ItemId];
    const y = id === 'funnel' && !this.state.funnelOn ? -item.height / 2 : item.height / 2;
    return item.group.position.clone().add(new THREE.Vector3(0, y, 0));
  }

  private hint() { return nextHint(this.state); }

  private updateMarks(t: number) {
    const h = this.hint();
    const pulse = 1 + 0.12 * Math.sin(t * 4.5);
    const place = (m: THREE.Group, p: THREE.Vector3 | null, size: number) => {
      m.visible = !!p && !this.busy;
      if (!p) return;
      m.position.copy(p);
      m.quaternion.copy(this.stage.camera.quaternion);
      m.scale.setScalar(size * pulse);
    };
    let first: THREE.Vector3 | null = null, second: THREE.Vector3 | null = null;
    if (h.item) { first = this.anchor(h.item); second = h.target ? this.anchor(h.target) : null; }
    else if (h.control === 'stopcock') first = new THREE.Vector3(0, 2.72, 0.35);
    place(this.marks[0], this.drag ? null : first, h.control ? 0.6 : 1);
    place(this.marks[1], second, 1);
    place(this.selectMark, this.selected ? this.anchor(this.selected) : null, 1.15);
  }

  // ---------- pointer ----------
  /** Screen-space box of a pickable thing, padded for fingers. */
  private box(id: ItemId | 'tap' | 'column') {
    let lo: THREE.Vector3, hi: THREE.Vector3, r: number;
    if (id === 'tap') { lo = new THREE.Vector3(0, 2.45, 0.3); hi = new THREE.Vector3(0, 3.0, 0.3); r = 0.35; }
    else if (id === 'column') { lo = new THREE.Vector3(0, 0, 0); hi = new THREE.Vector3(0, 7.6, 0); r = 0.95; }
    else {
      const item = this.items[id];
      const p = item.group.position;
      const flipped = id === 'funnel' && !this.state.funnelOn;
      lo = new THREE.Vector3(p.x, p.y - (flipped ? item.height : 0), p.z);
      hi = new THREE.Vector3(p.x, p.y + (flipped ? 0 : item.height), p.z);
      r = item.radius;
    }
    const a = this.stage.project(lo), b = this.stage.project(hi);
    const half = Math.max(16, Math.abs(this.stage.project(lo.clone().add(new THREE.Vector3(r, 0, 0))).x - a.x));
    return { x0: a.x - half, x1: a.x + half, y0: Math.min(a.y, b.y) - 8, y1: Math.max(a.y, b.y) + 8 };
  }

  private hit(x: number, y: number, ids: Array<ItemId | 'tap' | 'column'>) {
    let best: ItemId | 'tap' | 'column' | null = null, score = Infinity;
    for (const id of ids) {
      const b = this.box(id);
      if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) continue;
      const d = Math.abs(x - (b.x0 + b.x1) / 2) / (b.x1 - b.x0) + Math.abs(y - (b.y0 + b.y1) / 2) / (b.y1 - b.y0);
      if (d < score) { score = d; best = id; }
    }
    return best;
  }

  private targetAt(x: number, y: number, dragged: ItemId): TargetId {
    const others = (['flask', 'hcl', 'naoh', 'btb'] as ItemId[]).filter((i) => i !== dragged);
    const found = this.hit(x, y, others) as TargetId | null;
    // The flask under the burette is the target for droppers and pipettes there.
    if (found && !(dragged === 'funnel' && found === 'flask')) return found;
    return this.hit(x, y, ['column']) ? 'burette' : 'bench';
  }

  private reject(message: string) {
    this.audio.wrong();
    this.cb.warn(message);
    this.emit();
  }

  private attempt(item: ItemId, target: TargetId) {
    const v = judge(this.state, item, target);
    if (v.ok) this.perform(v.action, item);
    else {
      this.reject(v.message);
      if (!(item === 'dropper' && this.dropperHeld)) void this.animate(async () => { await this.goHome(item); });
    }
  }

  private bindPointer() {
    const el = this.stage.renderer.domElement;
    const local = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const movable: ItemId[] = ['dropper', 'pipette', 'funnel', 'hcl', 'naoh', 'btb', 'flask', 'waste'];

    const down = (e: PointerEvent) => {
      const p = local(e);
      pointers.set(e.pointerId, p);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y) / this.stage.zoom;
        if (this.drag) { const id = this.drag.id; this.drag = null; void this.goHome(id); }
        return;
      }
      if (this.busy) return;
      if (this.hit(p.x, p.y, ['tap'])) return this.setStopcock(this.state.stopcock ? 0 : 1);
      const id = this.hit(p.x, p.y, movable) as ItemId | null;
      // second tap on a destination (tap-to-use, no dragging needed)
      if (this.selected && id !== this.selected) {
        const chosen = this.selected;
        this.selected = null;
        return this.attempt(chosen, this.targetAt(p.x, p.y, chosen));
      }
      if (!id) {
        if (this.hit(p.x, p.y, ['column'])) this.swirlFlask();
        return;
      }
      el.setPointerCapture(e.pointerId);
      const g = this.items[id].group;
      const q = this.stage.project(g.position);
      this.drag = { id, dx: q.x - p.x, dy: q.y - p.y, moved: false, x0: p.x, y0: p.y, z: g.position.z };
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, p);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        this.stage.setZoom(Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, pinch));
        return;
      }
      const d = this.drag;
      if (!d) {
        el.style.cursor = this.hit(p.x, p.y, [...movable, 'tap']) ? 'grab' : 'default';
        return;
      }
      if (!d.moved && Math.hypot(p.x - d.x0, p.y - d.y0) < 8) return;
      d.moved = true;
      el.style.cursor = 'grabbing';
      const g = this.items[d.id].group;
      const w = this.stage.unproject(p.x + d.dx, p.y + d.dy, d.z);
      w.y = Math.max(d.id === 'funnel' && g.rotation.z > 1.5 ? 1.02 : 0.05, w.y);
      g.position.copy(w);
      if (d.id === 'funnel') g.rotation.z = 0;
    };
    const up = (e: PointerEvent) => {
      const p = local(e);
      pointers.delete(e.pointerId);
      const d = this.drag;
      this.drag = null;
      if (!d) return;
      if (!d.moved) {
        if (d.id === 'dropper' && this.dropperHeld) return this.attempt('dropper', 'flask');
        if (d.id === 'flask' && this.state.flaskOnStand) return this.swirlFlask();
        this.selected = this.selected === d.id ? null : d.id;
        return;
      }
      this.selected = null;
      const target = this.targetAt(p.x, p.y, d.id);
      if (d.id === 'dropper' && this.dropperHeld && target === 'bench') return void this.animate(() => this.returnDropper());
      this.attempt(d.id, target);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    const wheel = (e: WheelEvent) => { e.preventDefault(); this.stage.setZoom(this.stage.zoom * (e.deltaY > 0 ? 0.92 : 1.08)); };
    el.addEventListener('wheel', wheel, { passive: false });
    this.cleanup.push(() => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
    });
  }

  zoomBy(f: number) { this.stage.setZoom(this.stage.zoom * f); }
  zoomReset() { this.stage.setZoom(1); }

  private emit() {
    const s = this.state;
    const key = [s.funnelOn, s.reading.toFixed(2), s.stopcock, s.pipetteFull, s.naohMl, s.btbDrops, s.flaskOnStand, s.initial, s.final, s.acidMl.toFixed(2), this.busy].join();
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.cb.change({ ...s, busy: this.busy });
  }

  reset() {
    this.generation++;
    this.tl.clear();
    this.audio.pour(false);
    this.stream.hide();
    this.drops.update(100);
    this.drops.update(100);
    this.state = newState();
    this.busy = false;
    this.selected = null;
    this.drag = null;
    this.swirl = 0;
    this.dropperHeld = false;
    this.lastKey = '';
    this.arrange();
    const reagent = (id: 'hcl' | 'naoh') => this.items[id].liquid!.setFill(1.44 * 0.68, true);
    reagent('hcl'); reagent('naoh');
    for (const id of ['flask', 'waste', 'pipette'] as ItemId[]) this.items[id].liquid!.setFill(0, true);
    this.items.dropper.liquid!.setFill(0.55, true);
    for (const id of ['pipette', 'dropper'] as ItemId[]) this.items[id].group.getObjectByName('bulb')!.scale.set(1, id === 'pipette' ? 1.15 : 1, 1);
    this.items.flask.liquid!.patch = 0;
    this.stand.liquid.setFill(0, true);
    this.stand.tipLiquid.visible = false;
    this.stand.tap.rotation.z = 0;
    this.emit();
  }

  /** Screen centre of an item or target (used by automated browser tests). */
  screenOf(id: ItemId | 'burette' | 'tap' | 'bench') {
    if (id === 'burette') return this.stage.project(new THREE.Vector3(0, BURETTE.top, 0));
    if (id === 'bench') return this.stage.project(new THREE.Vector3(this.layout.funnel[0], 0.3, this.layout.funnel[2]));
    const b = this.box(id);
    return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
  }

  dispose() {
    this.generation++;
    this.tl.clear();
    this.cleanup.forEach((f) => f());
    this.audio.dispose();
    this.stage.dispose();
  }
}
