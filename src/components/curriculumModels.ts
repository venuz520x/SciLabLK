import * as T from 'three';
import { makeBotanicalModel } from './botanicalModels';
import type { DepthKind } from './PracticalDepthScene';

type V = [number, number, number];
const teal = 0x31c9b6, amber = 0xffb44d, blue = 0x488bdf, red = 0xe66c58, green = 0x5abf74;
const vector = (v: V) => new T.Vector3(...v);
const mat = (color: number, metalness = .12) => new T.MeshStandardMaterial({ color, metalness, roughness: .34 });
const glass = () => new T.MeshPhysicalMaterial({ color: 0xa8e6ec, transparent: true, opacity: .2, roughness: .1, metalness: .1, side: T.DoubleSide, depthWrite: false });
export type Model = { root: T.Group; update: (time: number, step: number, count: number, inputs?: { touched?: boolean; energyOn?: boolean; mode?: string }) => void };

export function makeCurriculumModel(kind: DepthKind, variant: number, grade11 = false, specialId?: string, mode?: string, energyOn?: boolean, optionIndex = 0): Model {
  const botanical = makeBotanicalModel(kind, variant, grade11, specialId, mode, optionIndex);
  if (botanical) return botanical;
  const root = new T.Group();
  const sphere = (p: V, r: number, c: number, scale: V = [1, 1, 1], parent: T.Object3D = root) => {
    const m = new T.Mesh(new T.SphereGeometry(r, 24, 16), mat(c));
    m.position.set(...p); m.scale.set(...scale); parent.add(m); return m;
  };
  const box = (p: V, size: V, c: number, parent: T.Object3D = root) => {
    const m = new T.Mesh(new T.BoxGeometry(...size), mat(c, .35)); m.position.set(...p); parent.add(m); return m;
  };
  const rod = (a: V, b: V, r: number, c: number, parent: T.Object3D = root) => {
    const v = vector(b).sub(vector(a));
    const m = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), 16), mat(c));
    m.position.copy(vector(a).addScaledVector(v, .5));
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); parent.add(m); return m;
  };
  const curve = (pts: V[], r: number, c: number, parent: T.Object3D = root) => {
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(vector)), 40, r, 10, false), mat(c));
    parent.add(m); return m;
  };
  const group = () => { const g = new T.Group(); root.add(g); return g; };
  const ring = (p: V, r: number, c: number, parent: T.Object3D = root) => {
    const m = new T.Mesh(new T.TorusGeometry(r, .025, 10, 64), mat(c));
    m.position.set(...p); parent.add(m); return m;
  };
  const arrow = (a: V, b: V, c: number, parent: T.Object3D = root) => {
    const d = vector(b).sub(vector(a)); const len = d.length();
    const obj = new T.ArrowHelper(d.normalize(), vector(a), len, c, .23, .15); parent.add(obj); return obj;
  };
  const vessel = (x: number, h: number, color: number) => {
    const shell = new T.Mesh(new T.CylinderGeometry(.33, .33, h, 32, 1, true), glass());
    shell.position.set(x, h / 2 + .08, 0); root.add(shell);
    const lip = ring([x, h + .08, 0], .33, 0xa2c9cc); lip.rotation.x = Math.PI / 2;
    const liquid = new T.Mesh(new T.CylinderGeometry(.29, .29, 1, 28), mat(color));
    root.add(liquid); return liquid;
  };
  let animate: (t: number, p: number) => void = () => {};
  if (specialId && !specialId.startsWith('g10-')) {
    if (kind === 'organism') {
      const organism=group();
      if (mode === 'fish' || mode === 'bird') {
        sphere([0,1.25,0],.72,mode==='fish'?blue:amber,[1.6,.7,.55],organism);
        const fin=new T.Mesh(new T.ConeGeometry(.42,.65,3),mat(mode==='fish'?blue:amber));
        fin.rotation.z=-Math.PI/2;fin.position.set(-1.2,1.25,0);organism.add(fin);
        sphere([.83,1.4,.23],.09,0x18252d,[1,1,1],organism);
        const wing=sphere([-.12,1.25,.38],.48,green,[1.1,.32,.3],organism);
        animate=(t,p)=>{organism.position.x=Math.sin(t*1.5)*.45;wing.rotation.z=Math.sin(t*3)*.3;organism.rotation.y=Math.sin(t*2)*.12;organism.scale.setScalar(.9+p*.1);};
      } else {
        const shape=mode==='amoeba'?1.1:.73;
        sphere([0,1.3,0],.82,0x68b794,[shape,1,.62],organism);
        sphere([-.18,1.4,.42],.25,0x766cbd,[1,1,.7],organism);
        for(let i=0;i<7;i++) sphere([Math.cos(i*2.4)*.48,1.3+Math.sin(i*2.4)*.54,.36],.1,green,[1,1,.6],organism);
        if(mode==='paramecium') for(let i=0;i<22;i++){const a=i*Math.PI/11;rod([Math.cos(a)*.65,1.3+Math.sin(a)*.8,0],[Math.cos(a)*.87,1.3+Math.sin(a)*1.02,0],.017,teal,organism);}
        else if(mode==='amoeba') for(let i=0;i<4;i++){const a=i*1.57;sphere([Math.cos(a)*.74,1.3+Math.sin(a)*.7,0],.24,0x68b794,[1,1,.8],organism);}
        else curve([[.2,2,0],[.65,2.35,0],[.85,2.7,0],[1.2,2.75,0]],.025,amber,organism);
        animate=(t,p)=>{organism.position.x=Math.sin(t)*.35;organism.rotation.z=Math.sin(t*1.4)*.1;organism.scale.setScalar(.8+.35*p);};
      }
    } else if(kind==='gas-exchange' || kind==='respirometer') {
      vessel(-1.3,1.55,blue);vessel(0,1.55,amber);vessel(1.3,1.55,0xdce5d5);
      curve([[-1.3,1.6,0],[-.7,2.15,0],[0,1.6,0],[.7,2.15,0],[1.3,1.6,0]],.045,0x90bac2);
      const dots=Array.from({length:9},()=>sphere([0,0,0],.06,teal));
      animate=(t,p)=>dots.forEach((m,i)=>{const q=(t*.22+i/9)%1;m.position.set(-1.3+q*2.6,1.65+Math.abs(Math.sin(q*2*Math.PI))*.4,.08);m.visible=p>0||mode==='respiration';});
    } else if(kind==='plant-response' || kind==='photosynthesis' || kind==='auxanometer') {
      box([0,.13,0],[1.4,.2,1],0x80674e);
      const plant=group();rod([0,.2,0],[0,2.15,0],.065,green,plant);
      const leaves: T.Mesh[]=[];
      for(let i=0;i<5;i++){const m=sphere([i%2?-.4:.4,.65+i*.29,0],.35,green,[1.35,.28,.65],plant);leaves.push(m);}
      const rays=group();
      for(let i=0;i<3;i++) arrow([-2+i*.4,2.8,0],[-1.5+i*.4,2.3,0],amber,rays);
      if(kind==='auxanometer'){rod([1,.15,0],[1,2.7,0],.06,0x91a8b1);ring([1,2.5,0],.24,amber);curve([[0,2.1,0],[1,2.7,0],[1.2,1.2,0]],.02,amber);}
      animate=(_t,p)=>{plant.rotation.z=(mode==='right'?-1:1)*p*.16;plant.scale.y=.75+.3*p;leaves.forEach((m,i)=>{m.rotation.z=(i%2?1:-1)*p*.28;});rays.visible=energyOn!==false;};
    } else if(kind==='breathing' || kind==='physiology') {
      const organ=group();
      if(kind==='breathing'||mode==='lungs'){
        sphere([-.48,1.3,0],.6,red,[.75,1.35,.65],organ);sphere([.48,1.3,0],.6,red,[.75,1.35,.65],organ);rod([0,2.6,0],[0,1.7,0],.1,amber,organ);
      } else if(mode==='skin'){box([0,1.2,0],[2.5,1.5,.65],0xd39b7e,organ);curve([[-.5,.5,.4],[0,.8,.4],[-.3,1.3,.4],[.3,1.9,.4]],.08,blue,organ);}
      else {sphere([0,1.3,0],.85,red,[.75,1.2,.7],organ);rod([.45,1.1,0],[.6,.25,0],.08,amber,organ);}
      animate=(t,p)=>{const s=1+.045*Math.sin(t*2);organ.scale.setScalar(s*(.9+.1*p));};
    } else if(kind==='levels' || kind==='development' || kind==='classification' || kind==='reproduction' || kind==='virus') {
      const nodes=Array.from({length:5},(_,i)=>{
        const g=group();g.position.set(-1.8+i*.9,1.3,0);
        sphere([0,0,0],.32,[teal,green,amber,blue,red][i],[1,1,.75],g);
        sphere([0,0,.19],.12,0x756bc0,[1,1,.7],g);return g;
      });
      animate=(t,p)=>nodes.forEach((g,i)=>{g.scale.setScalar(i<=Math.round(p*4)?1+.08*Math.sin(t*2-i):.68);g.rotation.y=Math.sin(t*.6-i)*.16;});
    } else {
      const m=sphere([0,1.3,0],.8,teal);
      animate=(t,p)=>{m.rotation.y=t*.3;m.scale.setScalar(.85+p*.15);};
    }
  } else
 if (grade11) {
    const moving: T.Object3D[] = [];
    if (variant <= 2) {
      const tissue = group();
      if (variant === 0 && optionIndex === 1) {
        for (let i=0;i<14;i++) {
          const x=Math.sin(i*2.4)*1.1,y=1.3+Math.cos(i*2.4)*.85;
          sphere([x,y,0],.32,0xb9ad76,[1,1,.6],tissue);
          sphere([x,y,.18],.12,amber,[1,1,.5],tissue);
        }
      } else if (variant === 0 && optionIndex === 2) {
        for(let i=0;i<12;i++) {
          const a=i*Math.PI/6;
          sphere([Math.cos(a)*.92,1.3+Math.sin(a)*.92,0],.23,green,[1,1,.65],tissue);
        }
        sphere([0,1.3,0],.55,0xb4c782,[1,1,.5],tissue);
      } else if (variant === 0) {
        for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
          const x = -1.2 + col * .6, y = .4 + row * .57;
          box([x, y, 0], [.56, .53, .48], 0x638c56, tissue);
          sphere([x, y, .25], .13, row % 2 ? green : amber, [1, 1, .4], tissue);
        }
      } else if (variant === 1) {
        for (let row = 0; row < 5; row++) for (let col = 0; col < 5 - Math.floor(row / 2); col++) {
          const x = (col - (4 - Math.floor(row / 2)) / 2) * .43, y = .35 + row * .42;
          sphere([x, y, 0], .23, 0x80bd74, [1, 1, .85], tissue);
          sphere([x, y, .18], .075, 0x7764b4, [1, 1, .5], tissue);
        }
      } else {
        const outer = ring([0, 1.3, 0], 1.02, green, tissue); outer.scale.y = .95;
        ring([0, 1.3, 0], .42, amber, tissue);
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          sphere([Math.cos(a) * .74, 1.3 + Math.sin(a) * .74, .02], .18, 0x8ab77a, [1,1,.7], tissue);
        }
      }
      animate = (t, p) => { tissue.rotation.y = Math.sin(t * .55) * .15; tissue.scale.setScalar(.88 + .12 * p); };
    } else if (variant <= 8) {
      if (variant === 3) {
        const cell = group();
        box([0, 1.25, 0], [2.5, 1.7, .35], 0x6d9c62, cell);
        box([0, 1.25, .2], [2.25, 1.45, .12], 0xaccf83, cell);
        sphere([-.62, 1.2, .34], .23, 0x816abb, [1, 1, .5], cell);
        for (let i = 0; i < 8; i++) {
          const m = sphere([Math.sin(i * 2.4) * .86, 1.25 + Math.cos(i * 2.4) * .55, .37], .16, 0x319e62, [1.4,.65,.55], cell);
          m.rotation.z = i;
        }
        animate = (t,p) => { cell.scale.setScalar(.85 + .15 * p); cell.rotation.y = Math.sin(t * .4) * .1; };
      } else {
        const leaf = sphere([0, 1.2, 0], .93, green, [1.4,.55,.26]);
        leaf.rotation.z = .28;
        rod([-.95,.9,.22],[1.12,1.5,.22],.025,0xbce087);
        if (variant === 5 || variant === 7) {
          box([variant === 5 ? -.52 : .52, 1.36, .27], [.7,.54,.05], variant === 5 ? 0x364858 : 0xb2d98d);
        }
        if (variant === 5) {
          for (let i=0;i<3;i++) arrow([-1.7+i*.5,2.85,0],[-1.3+i*.5,2.38,0],amber);
        }
        if (variant === 6) {
          const bell = new T.Mesh(new T.CylinderGeometry(1.35,1.35,2.5,32,1,true),glass());
          bell.position.y=1.3; root.add(bell);
          box([1.7,.25,0],[.65,.4,.65],0x547b92);
        }
        if (variant === 4) { box([0,.18,0],[2.8,.2,1.4],0x587a8c); }
        if (variant === 8) {
          const cup = new T.Mesh(new T.CylinderGeometry(.64,.64,1.7,32,1,true),glass());
          cup.position.set(1.6,1.05,0); root.add(cup);
          rod([.7,.25,0],[1.6,1.8,0],.055,0x86bac3);
        }
        for(let i=0;i<10;i++) moving.push(sphere([0,0,0],.055,variant===8?blue:amber));
        animate = (t,p) => moving.forEach((m,i) => {
          const q=(t*.24+i*.13)%1;
          m.position.set(variant===8?.7+q*.9:Math.sin(i*2)*.9, .5+q*2.2, .35);
          m.visible = p > 0 || variant===5;
        });
      }
    } else if (variant <= 15) {
      if (variant === 9) {
        const funnel = new T.Mesh(new T.ConeGeometry(.65,.85,32,1,true),glass());
        funnel.rotation.z=Math.PI; funnel.position.y=2.05; root.add(funnel);
        rod([0,1.6,0],[0,1.15,0],.06,0xa3cbd0);
        vessel(0,.95,blue);
        for(let i=0;i<8;i++) moving.push(sphere([0,0,0],.045,i%3?blue:amber));
        animate=(t,p)=>moving.forEach((m,i)=>{const q=(t*.35+i/8)%1; m.position.set(Math.sin(i*3)*.12,1.62-q*.88,0);m.visible=i%3!==0||p<.5;});
      } else if (variant === 10) {
        const liquid=vessel(0,1.35,blue);
        for(let i=0;i<12;i++) {const m=new T.Mesh(new T.OctahedronGeometry(.13),mat(amber));m.position.set(Math.sin(i*2)*.24,.2+Math.floor(i/4)*.17,Math.cos(i*2)*.2);root.add(m);moving.push(m);}
        animate=(t,p)=>{liquid.scale.y=.8-.55*p;liquid.position.y=.09+liquid.scale.y/2;moving.forEach(m=>{m.visible=p>.25;m.rotation.y=t*.2;});};
      } else if (variant === 11) {
        const funnel = new T.Mesh(new T.SphereGeometry(.65,32,20),glass());
        funnel.scale.y=1.4;funnel.position.y=1.8;root.add(funnel);
        rod([0,.9,0],[0,.3,0],.065,0x9dbbc4);
        const layer = sphere([0,1.4,0],.53,blue,[1,.38,1]);
        const top = sphere([0,1.95,0],.56,amber,[1,.5,1]);
        animate=(t,p)=>{layer.position.y=1.4-p*.4;top.rotation.y=t*.4;};
      } else if (variant === 13) {
        box([0,1.35,0],[1.55,2.3,.07],0xd6cbb0);
        box([0,.38,.05],[1.5,.035,.03],0x6c6254);
        for(let i=0;i<3;i++) moving.push(sphere([-.45+i*.45,.5,.09],.13,[blue,amber,red][i],[1,.5,.25]));
        animate=(_t,p)=>moving.forEach((m,i)=>{m.position.y=.5+p*(.65+i*.3);});
      } else {
        vessel(-1.65,1.15,blue); vessel(1.7,.8,teal);
        curve([[-1.65,1.25,0],[-1.2,2.3,0],[-.2,2.15,0],[1.7,1,0]],.075,0x95b8c1);
        if(variant===15) for(let i=0;i<5;i++) ring([-1.2,1.55+i*.21,0],.2,amber).rotation.x=Math.PI/2;
        if(variant===14) rod([-2.2,.4,0],[-1.65,.1,0],.08,amber);
        for(let i=0;i<8;i++) moving.push(sphere([0,0,0],.055,teal));
        animate=(t,p)=>moving.forEach((m,i)=>{const q=(t*.25+i/8)%1; m.position.set(-1.6+q*3.2,1.25+Math.sin(q*Math.PI)*.9,0);m.visible=p>0;});
      }
    } else if (variant <= 19) {
      for(let i=0;i<32;i++) moving.push(sphere([-2.2+i*.14,1.25,0],.09,i%5===0?amber:teal));
      rod([-2.4,.15,0],[2.4,.15,0],.035,0x68838c);
      animate=(t,p)=>moving.forEach((m,i)=>{
        const phase=i*.42-t*(variant===19?3.5:2.1);
        m.position.set(-2.2+i*.14+(variant===18?.19*Math.sin(phase):0),1.25+(variant===18?0:(.25+.48*p)*Math.sin(phase)),variant===16?.13*Math.cos(phase):0);
      });
    } else if (variant <= 26) {
      const lens = variant >= 24;
      const optic = new T.Mesh(new T.SphereGeometry(.85,32,20),lens?glass():mat(0xa5bec6,.8));
      optic.scale.set(variant===26?.10:.20,1,.7);optic.position.set(.25,1.3,0);root.add(optic);
      const diverge = variant===22 || variant===26;
      for(const y of [.75,1.3,1.85]) {
        rod([-2.4,y,0],[.15,y,0],.018,amber);
        if(lens || variant===23) {
          if(variant===23) {rod([.15,y,0],[.45,y-.17,0],.018,teal);rod([.45,y-.17,0],[2.25,y-.17,0],.018,teal);}
          else rod([.15,y,0],[diverge?1.75:1.7,diverge?1.3+(y-1.3)*1.8:1.3,0],.018,teal);
        } else rod([.15,y,0],[-1.35,diverge?y+(y-1.3)*.8:1.3,0],.018,teal);
      }
      for(let i=0;i<4;i++) moving.push(sphere([0,0,0],.045,amber));
      animate=(_t,p)=>moving.forEach((m,i)=>{const q=(_t*.3+i*.25)%1;m.position.set(-2.4+q*2.55,1.3+(i%3-1)*.55,0);m.visible=p>0;});
    } else {
      const organ=group();
      if(variant===27) {
        sphere([-.48,1.3,0],.62,red,[.75,1.35,.65],organ);sphere([.48,1.3,0],.62,red,[.75,1.35,.65],organ);
        rod([0,2.65,0],[0,1.6,0],.11,0xd5a474,organ);
      } else if(variant===28) {
        sphere([0,1.3,0],.86,red,[.75,1.2,.7],organ);
        sphere([.43,1.3,.18],.35,0x8f4e46,[.6,1.1,.8],organ);
        rod([.45,1.2,0],[.65,.2,0],.08,amber,organ);
      } else if(variant===29) {
        curve([[-2,.8,0],[-.7,1.6,0],[.5,1,0],[2,1.8,0]],.18,red,organ);
        curve([[-2,1.8,0],[-.7,1.1,0],[.5,1.7,0],[2,.9,0]],.15,blue,organ);
      } else if(variant===30) {
        sphere([0,1.25,0],.78,red,[.9,1.15,.7],organ);
        rod([-.3,1.8,0],[-.3,2.5,0],.14,blue,organ);rod([.3,1.8,0],[.3,2.5,0],.14,red,organ);
      } else {
        sphere([0,1.3,0],.92,0xd88e83,[1.25,.85,.72],organ);
        for(let i=0;i<8;i++) ring([Math.sin(i*2.4)*.75,1.3+Math.cos(i*2.4)*.5,.42],.18,0xa85e57,organ);
      }
      animate=(t,p)=>{const s=1+.035*Math.sin(t*(variant===30?3:1.8));organ.scale.setScalar(s*(.9+.1*p));};
    }
  } else if (specialId?.startsWith('g10-act-') && kind==='biology') {
    const plant=group(), animal=group();
    box([-1.05,1.25,0],[1.65,1.75,.7],0x6b995d,plant);
    box([-1.05,1.25,.36],[1.42,1.52,.06],0x95bf73,plant);
    sphere([-1,1.25,.42],.53,0x81c9cb,[.8,1.1,.16],plant);
    sphere([-1.57,1.1,.46],.17,0x7465ad,[1,1,.5],plant);
    for(let i=0;i<5;i++) sphere([-1.05+Math.cos(i*1.25)*.58,1.25+Math.sin(i*1.25)*.64,.44],.11,green,[1.4,.7,.5],plant);
    sphere([1.1,1.25,0],.88,0x64b3a4,[1,.95,.65],animal);
    sphere([.94,1.4,.4],.28,0x7465ad,[1,1,.7],animal);
    for(let i=0;i<7;i++) sphere([1.1+Math.cos(i*2.4)*.62,1.25+Math.sin(i*2.4)*.5,.32],.11,i%2?amber:blue,[1.4,.7,.7],animal);
    animate=(t,p)=>{plant.rotation.y=Math.sin(t*.5)*.1;animal.rotation.y=-Math.sin(t*.5)*.16;plant.visible=variant!==3||p<.75;};
  } else if (specialId?.startsWith('g10-act-') && kind==='organism') {
    const organism=group();
    if(variant===1){
      for(let i=0;i<7;i++) sphere([Math.cos(i*2.4)*.5,1.25+Math.sin(i*2.4)*.55,0],.38,0x69b4a0,[1,1,.65],organism);
      sphere([0,1.25,.3],.25,0x7669b4,[1,1,.6],organism);
    } else if(variant===2){
      sphere([0,1.3,0],.85,green,[.65,1.2,.55],organism);
      curve([[0,2.1,0],[.2,2.45,0],[.8,2.7,0]],.025,amber,organism);
      sphere([.22,1.9,.3],.13,red,[1,1,.6],organism);
    } else {
      sphere([0,1.3,0],.8,blue,[.75,1.3,.55],organism);
      for(let i=0;i<18;i++){const a=i*Math.PI/9;rod([Math.cos(a)*.56,1.3+Math.sin(a)*.99,0],[Math.cos(a)*.76,1.3+Math.sin(a)*1.18,0],.02,teal,organism);}
    }
    animate=(t,p)=>{organism.position.x=Math.sin(t)*.35;organism.rotation.z=Math.sin(t*1.4)*.1;organism.scale.setScalar(.9+.1*p);};
  } else if (specialId?.startsWith('g10-act-') && kind==='plant-response') {
    box([0,.15,0],[1.4,.25,1],0x89674c);
    const plant=group();rod([0,.2,0],[0,2.2,0],.07,green,plant);
    const leaves: T.Mesh[]=[];
    for(let i=0;i<5;i++) leaves.push(sphere([i%2?-.4:.4,.65+i*.31,0],.34,green,[1.4,.28,.65],plant));
    const light=group();for(let i=0;i<3;i++)arrow([-2+i*.35,2.8,0],[-1.55+i*.35,2.35,0],amber,light);
    animate=(t,p)=>{plant.rotation.z=variant===1?0:p*.22;leaves.forEach((m,i)=>{m.rotation.z=(i%2?1:-1)*(variant===1?p*.9:0);});light.visible=variant!==1;plant.scale.y=.9+.1*p+.01*Math.sin(t);};
  } else if (specialId?.startsWith('g10-act-') && kind==='labware') {
    const colors=[0x263d85,0x9863bc,0xe1844c,0xb7a17b];
    const liquids=[-1.3,0,1.3].map(x=>vessel(x,1.65,colors[(variant-1)%4]));
    const drop=sphere([0,2.3,0],.09,amber);
    animate=(t,p)=>{
      liquids.forEach((m,i)=>{const h=.55+i*.12;m.scale.y=h;m.position.set((i-1)*1.3,.09+h/2,0);m.material instanceof T.MeshStandardMaterial && m.material.color.setHex(p>.5?colors[(variant-1)%4]:0xb5d6d5);});
      const q=(t*.45)%1;drop.position.set(0,2.3-q*.9,0);drop.visible=p>0;
    };
  } else if (specialId?.startsWith('g10-act-15-')) {
    if (variant===3) {
      box([0,.14,0],[4.6,.2,1.1],0x45636b);
      const small=group(),large=group();
      const piston=(x:number,r:number,g:T.Group)=>{
        const shell=new T.Mesh(new T.CylinderGeometry(r,r,1.35,32,1,true),glass());
        shell.position.set(x,.95,0);root.add(shell);
        const fluid=new T.Mesh(new T.CylinderGeometry(r*.9,r*.9,.75,24),mat(blue));
        fluid.position.set(x,.62,0);root.add(fluid);
        const head=new T.Mesh(new T.CylinderGeometry(r*.88,r*.88,.12,24),mat(0xa4b6bd));
        head.position.set(x,1.18,0);g.add(head);
        rod([x,1.18,0],[x,2.2,0],.065,0xa4b6bd,g);
      };
      piston(-1.35,.32,small);piston(1.1,.65,large);
      curve([[-1.35,.35,0],[-1.35,.23,0],[.1,.23,0],[1.1,.35,0]],.12,blue);
      animate=(t,p)=>{const q=(1-Math.cos(t*1.7))*.25+p*.4;small.position.y=-q*.55;large.position.y=q*.14;};
    } else if(variant===4) {
      vessel(0,2.2,blue);
      rod([0,2.9,0],[0,2.25,0],.025,0xa4b6bd);
      const weight=sphere([0,1.4,0],.4,amber,[.9,1.2,.8]);
      const force=arrow([.8,.7,0],[.8,1.8,0],teal);
      animate=(t,p)=>{weight.position.y=2.65-p*1.3+.02*Math.sin(t);force.visible=p>.35;};
    } else {
      const xs=variant===1?[-1.45,0,1.45]:[0];
      const liquids=xs.map(x=>vessel(x,1.9,blue));
      const arrows=Array.from({length:variant===1?3:4},(_,i)=>{
        const x=variant===1?xs[i]+.34:.5, y=variant===1?.85:.38+i*.43;
        return arrow([x,y,0],[x+.25+(variant===1?.2:(1.8-y)*.3),y,0],amber);
      });
      animate=(_t,p)=>{liquids.forEach((m,i)=>{const h=.55+p*1.1;m.scale.y=h;m.position.set(xs[i],.09+h/2,0);});arrows.forEach(a=>{a.visible=p>.15;});};
    }
  } else if (specialId?.startsWith('g10-act-17-')) {
    const chambers=[-1.25,1.25].map(x=>vessel(x,1.8,0x58a7ba));
    const particles:T.Mesh[]=[];
    for(let i=0;i<36;i++) particles.push(sphere([0,0,0],.055,i%3?amber:teal));
    animate=(t,p)=>{
      chambers.forEach((m,i)=>{m.scale.y=.8;m.position.set(i?1.25:-1.25,.49,0);});
      particles.forEach((m,i)=>{
        const side=i<18?0:1,j=i%18;
        const rate=side?(variant===2?2.2:variant===3?1.2:variant===4?1.8:1.4):.7;
        const phase=t*rate+j*2.4;
        m.position.set((side?1.25:-1.25)+Math.sin(phase*1.7)*.22,.22+((j*.173+t*rate*.2)%1)*.72,Math.cos(phase)*.18);
        m.visible=variant!==3||side===0||j<Math.max(2,Math.round(p*18));
      });
    };
  } else if (specialId?.startsWith('g10-act-4-1')) {
    box([0,.6,0],[1.2,.12,1],0x45636b);
    const card=box([0,1,0],[1.3,.07,.9],amber);
    const coin=new T.Mesh(new T.CylinderGeometry(.24,.24,.09,32),mat(0xcba956,.65));
    root.add(coin);
    animate=(t,p)=>{const q=(t*.65)%1;card.position.x=q*2;coin.position.set(0,1.1-Math.max(0,q-.35)*.45,0);coin.rotation.z=0;card.visible=p>.1;};
  } else if (specialId?.startsWith('g10-act-4-3')) {
    rod([-2.3,1.35,0],[2.3,1.35,0],.035,0xa4b6bd);
    const balloon=group();
    sphere([0,0,0],.65,red,[1.5,.85,.85],balloon);
    rod([-1.2,0,0],[-.8,0,0],.12,red,balloon);
    arrow([-1.25,0,0],[-1.9,0,0],amber,balloon);
    animate=(t,p)=>{const q=(t*.23)%1;balloon.position.set(-.5+q*2,1.35,0);balloon.scale.setScalar(1-q*.55+p*.03);};
  } else if (specialId?.startsWith('g10-act-11-') || specialId?.startsWith('g10-act-12-')) {
    box([0,.12,0],[3,.2,1],0x45636b);
    const pivot=new T.Mesh(new T.ConeGeometry(.34,.75,3),mat(amber));pivot.position.y=.54;root.add(pivot);
    const beam=group();beam.position.y=.92;
    box([0,.08,0],[4,.15,.35],teal,beam);
    const distance=variant===1?1.65:1.1;
    sphere([-distance,.38,0],.25,red,[1,1,1],beam);
    sphere([distance,.38,0],.25,blue,[1,1,1],beam);
    arrow([-distance,1.05,0],[-distance,.52,0],red);
    arrow([distance,1.05,0],[distance,.52,0],blue);
    animate=(t,p)=>{beam.rotation.z=Math.sin(t*1.5)*.2*(1-p)*(variant===1?1:.55);};
  } else if (kind === 'mechanics' || kind === 'friction') {
    box([0, .13, 0], [5, .24, .95], 0x45636b);
    for (let i = -10; i <= 10; i++) box([i * .23, .265, .42], [.025, .02, i % 5 === 0 ? .22 : .1], 0x9bbec4);
    const cart = group(); box([0, .68, 0], [1, .48, .65], teal, cart);
    for (const x of [-.34, .34]) for (const z of [-.36, .36]) sphere([x, .42, z], .16, 0x263844, [1, 1, .55], cart);
    arrow([.48, .78, 0], [1.35, .78, 0], amber, cart);
    if (kind === 'friction') arrow([-.48, .65, 0], [-1.3, .65, 0], red, cart);
    animate = (t, p) => { cart.position.x = Math.sin(t * (kind === 'friction' ? .8 : 1.3)) * (1.05 + p * .3); };
  } else if (kind === 'vectors' || kind === 'equilibrium') {
    const beam = group();
    if (kind === 'equilibrium') {
      box([0, .12, 0], [2.2, .2, .8], 0x46616b);
      const ful = new T.Mesh(new T.ConeGeometry(.35, .72, 3), mat(amber)); ful.position.y = .55; root.add(ful);
      box([0, .98, 0], [4.2, .15, .35], teal, beam);
      sphere([-1.5, 1.3, 0], .28, red, [1, 1, 1], beam); sphere([1.5, 1.3, 0], .28, blue, [1, 1, 1], beam);
      animate = (t, p) => { beam.rotation.z = Math.sin(t * 1.4) * .18 * (1 - p); };
    } else {
      arrow([-1.7, .35, 0], [.1, .35, 0], teal, beam);
      arrow([.1, .35, 0], [.1, 1.9, 0], amber, beam);
      arrow([-1.7, .4, .08], [.1, 1.9, .08], red, beam);
      animate = (t) => { beam.rotation.y = Math.sin(t * .6) * .18; };
    }
  } else if (kind === 'atomic' || kind === 'bonds' || kind === 'mole' || kind === 'reaction') {
    if (kind === 'atomic') {
      sphere([0, 1.35, 0], .33, red);
      const orbiters: T.Mesh[] = [];
      for (let j = 0; j < 3; j++) {
        const g = group(); g.position.y = 1.35; g.rotation.set(.7 + j * .65, j * .9, .4);
        ring([0, 0, 0], .7 + j * .25, 0x528c99, g);
        orbiters.push(sphere([.7 + j * .25, 0, 0], .11, amber, [1, 1, 1], g));
        g.userData.orbit = true;
      }
      const orbits = root.children.filter(o => o.userData.orbit);
      animate = (t) => { orbits.forEach((_o, i) => { const e = orbiters[i]; const r = .7 + i * .25; e.position.set(Math.cos(t * (1 + i * .2)) * r, Math.sin(t * (1 + i * .2)) * r, 0); }); };
    } else if (kind === 'mole') {
      const pts: T.Mesh[] = [];
      for (let i = 0; i < 30; i++) pts.push(sphere([((i % 5) - 2) * .43, .35 + Math.floor(i / 5) * .32, Math.sin(i * 2.4) * .38], .15, i % 2 ? teal : amber));
      animate = (t, p) => pts.forEach((o, i) => { o.visible = i < 5 + Math.round(p * 25); o.rotation.y = t; });
    } else {
      const a = group(), b = group();
      sphere([0, 0, 0], .29, blue, [1, 1, 1], a); sphere([-.34, .23, 0], .17, amber, [1, 1, 1], a);
      sphere([0, 0, 0], .29, red, [1, 1, 1], b); sphere([.34, .23, 0], .17, amber, [1, 1, 1], b);
      const bond = rod([-.3, 1.3, 0], [.3, 1.3, 0], .065, 0xc8cdd0);
      animate = (t, p) => {
        const gap = kind === 'bonds' ? .38 : .35 + .28 * (1 - Math.cos(t * 1.5)) * (1 - p);
        a.position.set(-gap, 1.3, 0); b.position.set(gap, 1.3, 0);
        a.rotation.y = Math.sin(t) * .2; b.rotation.y = -Math.sin(t) * .2; bond.visible = kind === 'bonds' || p > .6;
      };
    }
  } else if (kind === 'labware' || kind === 'separation' || kind === 'fluid' || kind === 'respirometer' || kind === 'gas-exchange' || kind === 'auxanometer') {
    if (kind === 'auxanometer') {
      box([0, .12, 0], [2.8, .2, 1], 0x45636b);
      rod([.85, .2, 0], [.85, 2.8, 0], .06, 0x9aaeb4);
      ring([.85, 2.65, 0], .22, amber);
      const plant = group(); rod([-.55, .3, 0], [-.55, 1.8, 0], .06, green, plant);
      sphere([-.84, 1.2, 0], .3, green, [1, .28, .5], plant);
      sphere([-.25, 1.5, 0], .3, green, [1, .28, .5], plant);
      curve([[-.55, 1.8, 0], [.65, 2.8, 0], [1.1, 1.6, 0]], .018, amber);
      animate = (t, p) => { plant.scale.y = .8 + .3 * p + .02 * Math.sin(t); };
    } else {
      const colors = [blue, amber, teal, green];
      const liquids = [-1.35, 0, 1.35].map((x, i) => vessel(x, 1.65, colors[(i + Math.abs(variant)) % 4]));
      const bubbles: T.Mesh[] = [];
      for (let i = 0; i < 12; i++) bubbles.push(sphere([0, 0, 0], .035, 0xb8f4f1));
      if (kind === 'separation') {
        const funnel = new T.Mesh(new T.ConeGeometry(.47, .55, 32, 1, true), mat(0xd5ac70));
        funnel.rotation.z = Math.PI; funnel.position.set(0, 2.1, 0); root.add(funnel);
      }
      animate = (t, p) => {
        liquids.forEach((m, i) => { const h = .35 + .65 * ((p + i * .18) % 1); m.scale.y = h; m.position.set((i - 1) * 1.35, .09 + h / 2, 0); });
        bubbles.forEach((m, i) => { m.position.set((i % 3 - 1) * 1.35 + Math.sin(i * 4) * .18, .18 + ((t * .35 + i * .17) % 1) * 1.35, .12); });
      };
    }
  } else if (kind === 'waves') {
    const longitudinal = variant === 18;
    const dots: T.Mesh[] = [];
    for (let i = 0; i < 35; i++) dots.push(sphere([-2.3 + i * .135, 1.15, 0], .075, i % 5 === 0 ? amber : teal));
    rod([-2.5, .25, 0], [2.5, .25, 0], .035, 0x66828b);
    animate = (t, p) => dots.forEach((m, i) => {
      const phase = i * .36 - t * (variant === 19 ? 3 : 2);
      m.position.set(-2.3 + i * .135 + (longitudinal ? .18 * Math.sin(phase) : 0), 1.15 + (longitudinal ? 0 : (.25 + .5 * p) * Math.sin(phase)), 0);
    });
  } else if (kind === 'optics') {
    const lens = variant >= 24;
    const optic = new T.Mesh(new T.SphereGeometry(.86, 36, 24), lens ? glass() : mat(0xa6c2cc, .9));
    optic.scale.set(lens ? (variant === 26 ? .12 : .24) : .09, 1, .65);
    optic.position.set(.35, 1.25, 0); root.add(optic);
    const rays = group();
    const focus = variant === 22 || variant === 26 ? -1 : 1.6;
    for (const y of [.65, 1.25, 1.85]) {
      rod([-2.4, y, .04], [.18, y, .04], .022, amber, rays);
      rod([.18, y, .04], [focus, 1.25, .04], .022, teal, rays);
    }
    animate = (t, p) => { rays.rotation.y = Math.sin(t * .5) * .035; optic.rotation.y = (p - .5) * .12; };
  } else if (kind === 'photosynthesis' || kind === 'plant-response' || kind === 'organism' || kind === 'reproduction' || kind === 'development' || kind === 'levels' || kind === 'classification' || kind === 'virus' || kind === 'breathing' || kind === 'physiology' || kind === 'biology') {
    if (kind === 'photosynthesis' || kind === 'plant-response') {
      const plant = group();
      rod([0, .12, 0], [0, 2.1, 0], .07, green, plant);
      for (let i = 0; i < 5; i++) {
        const leaf = sphere([i % 2 ? -.42 : .42, .6 + i * .31, 0], .38, green, [1.35, .28, .65], plant);
        leaf.rotation.z = i % 2 ? .35 : -.35;
      }
      box([0, .14, 0], [1.4, .24, 1], 0x906b50);
      const rays = group(); for (let i = 0; i < 3; i++) arrow([-2 + i * .4, 2.7, .1], [-1.4 + i * .4, 2.15, .1], amber, rays);
      animate = (t, p) => { plant.rotation.z = (kind === 'plant-response' ? .18 * p : .035) * Math.sin(t); rays.visible = p > .05; };
    } else if (kind === 'breathing' || kind === 'physiology') {
      const body = group();
      if (kind === 'breathing' || variant === 27) {
        sphere([-.43, 1.3, 0], .65, red, [.75, 1.3, .65], body);
        sphere([.43, 1.3, 0], .65, red, [.75, 1.3, .65], body);
        rod([0, 2.5, 0], [0, 1.7, 0], .11, amber, body);
      } else if (variant === 28) {
        sphere([0, 1.3, 0], .8, red, [.8, 1.25, .7], body);
        sphere([.4, 1.3, .1], .4, 0x182f3b, [.65, 1, .8], body);
      } else if (variant === 31) {
        sphere([0, 1.35, 0], .95, 0xd48c83, [1.2, .8, .7], body);
        for (let i = 0; i < 6; i++) ring([Math.sin(i * 2) * .5, 1.4 + Math.cos(i * 2) * .4, .46], .18, 0xac685e, body);
      } else if (variant === 30) {
        sphere([0, 1.3, 0], .78, red, [1, 1.1, .7], body);
        rod([-.3, 1.8, 0], [-.3, 2.5, 0], .14, blue, body);
        rod([.3, 1.8, 0], [.3, 2.4, 0], .14, red, body);
      } else {
        curve([[-2, .8, 0], [-.8, 1.5, 0], [.4, 1, 0], [2, 1.7, 0]], .18, red, body);
        curve([[-2, 1.8, 0], [-.8, 1.1, 0], [.4, 1.7, 0], [2, .9, 0]], .15, blue, body);
      }
      animate = (t) => { const s = 1 + .035 * Math.sin(t * 2); body.scale.set(s, s, s); };
    } else {
      const cell = group();
      sphere([0, 1.3, 0], .94, 0x48a898, [1.25, .82, .62], cell);
      sphere([-.22, 1.45, .42], .33, 0x6a72be, [1, 1, .7], cell);
      for (let i = 0; i < 7; i++) sphere([Math.cos(i * 2) * .74, 1.3 + Math.sin(i * 2) * .47, .36], .13, i % 2 ? amber : green, [1.5, .7, .7], cell);
      animate = (t, p) => { cell.rotation.y = Math.sin(t * .7) * .3; cell.scale.setScalar(.88 + p * .12); };
    }
  } else {
    const m = sphere([0, 1.3, 0], .8, teal); animate = (t) => { m.rotation.y = t; };
  }
  return { root, update: (time, step, count) => animate(time, Math.max(0, Math.min(1, step / Math.max(1, count - 1)))) };
}



