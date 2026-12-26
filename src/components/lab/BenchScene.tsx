import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';

export type LabTool = 'funnel' | 'acid' | 'pipette' | 'base' | 'dropper' | 'valve';
export type LabTarget = 'burette' | 'base' | 'flask' | 'shelf';
export type BenchView = 'bench' | 'board';
export type BenchAction = { kind: 'funnel' | 'acid' | 'pipette-fill' | 'pipette-empty' | 'indicator' | 'remove' | 'drop'; serial: number };
type Props = {
  view: BenchView; zoom: number; action: BenchAction | null;
  funnel: boolean; filled: boolean; pipetteFilled: boolean; indicator: boolean;
  baseVolume: number; delivered: number; colour: string; valveOpen: boolean;
  hint: LabTool | null; onToolDown: (tool: LabTool, event: ReactPointerEvent<HTMLButtonElement>) => void;
  onToolSelect: (tool: LabTool) => void;
  onTarget: (target: LabTarget) => void;
};

const toolLabels: Record<LabTool, string> = {
  funnel: 'පුනීලය', acid: 'HCl බෝතලය', pipette: 'පිපෙට්ටුව', base: 'NaOH බෝතලය',
  dropper: 'දර්ශක බිඳිති නළය', valve: 'බියුරෙට්ටුවේ කරාමය',
};
const targetLabels: Record<LabTarget, string> = {
  burette: 'බියුරෙට්ටුව', base: 'NaOH', flask: 'ෆ්ලාස්කය', shelf: 'තැබීමේ ස්ථානය',
};
const anchors: Record<LabTool | LabTarget, [number, number, number]> = {
  acid: [-3.25, 1.45, .2], pipette: [-1.45, .38, 1.25],
  dropper: [-.65, .45, 1.55], funnel: [1.85, .5, 1.15], valve: [.62, 1.36, 0],
  burette: [.62, 3.55, 0], base: [-2.18, 1.9, .15], flask: [.62, .65, 0], shelf: [2.8, .16, .8],
};

function cylinder(radius: number, height: number, material: THREE.Material, top = radius) {
  return new THREE.Mesh(new THREE.CylinderGeometry(top, radius, height, 32), material);
}
function place(parent: THREE.Object3D, object: THREE.Object3D, x: number, y: number, z: number) {
  parent.add(object); object.position.set(x, y, z); return object;
}
function ring(radius: number, thickness: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, thickness, 8, 36), material);
  mesh.rotation.x = Math.PI / 2; return mesh;
}
function labelTexture(text: string, accent: string) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e9ece5'; ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = accent; ctx.fillRect(0, 0, 256, 14);
  ctx.fillStyle = '#182b32'; ctx.font = 'bold 45px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(text, 128, 72); ctx.font = '15px monospace'; ctx.fillText(text==='HCl'?'SciLab LK  /  C = ?':'SciLab LK  /  0.10 M', 128, 103);
  const texture=new THREE.CanvasTexture(c); texture.colorSpace=THREE.SRGBColorSpace; return texture;
}
function environment(renderer: THREE.WebGLRenderer) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const ctx = c.getContext('2d')!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#778c98'); gradient.addColorStop(.42, '#263c47'); gradient.addColorStop(1, '#101a23');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#def8ff'; ctx.fillRect(65, 48, 105, 20); ctx.fillRect(320, 58, 26, 80);
  ctx.fillStyle = '#ffb96b'; ctx.fillRect(205, 84, 75, 9);
  const texture = new THREE.CanvasTexture(c); texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  const generator = new THREE.PMREMGenerator(renderer);
  const result = generator.fromEquirectangular(texture);
  texture.dispose(); generator.dispose(); return result;
}

// Reusable glassware uses a thin transparent shell, a bright lip and highlight
// strips. This avoids a full-screen transmission pass on mobile GPUs.
function glassParts() {
  const refract = window.innerWidth > 900 && (navigator.hardwareConcurrency || 4) >= 6 &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#c4e8eb', metalness: 0, roughness: .08, transparent: !refract,
    opacity: refract ? 1 : .22, side: refract ? THREE.FrontSide : THREE.DoubleSide,
    depthWrite: false, clearcoat: 1, transmission: refract ? .88 : 0, thickness: .08, ior: 1.46,
    envMapIntensity: 1.5,
  });
  const rim = new THREE.MeshStandardMaterial({ color: '#a9dce1', metalness: .55, roughness: .22, transparent: true, opacity: .8 });
  const glint = new THREE.MeshBasicMaterial({ color: '#d3faff', transparent: true, opacity: .52, depthWrite: false });
  return { glass, rim, glint };
}
function liquidMaterial(colour: string) {
  return new THREE.MeshPhysicalMaterial({ color: colour, roughness: .18, metalness: .08,
    transparent: true, opacity: .78, clearcoat: 1, side: THREE.DoubleSide });
}
function makeBottle(text: string, accent: string, parts: ReturnType<typeof glassParts>, liquid: string) {
  const group = new THREE.Group();
  const profile = [[.01,0],[.32,0],[.36,.08],[.36,.91],[.31,1.02],[.16,1.15],[.15,1.36]]
    .map(([x,y]) => new THREE.Vector2(x,y));
  group.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 40), parts.glass));
  const contents=liquidMaterial(liquid); contents.opacity=.42; contents.roughness=.08;
  place(group, cylinder(.315,.79,contents), 0,.44,0);
  place(group, ring(.15,.025,parts.rim), 0,1.35,0);
  const cap = new THREE.MeshStandardMaterial({ color: '#34454d', metalness: .45, roughness: .4 });
  place(group, cylinder(.18,.18,cap),0,1.44,0);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(.51,.26), new THREE.MeshBasicMaterial({ map: labelTexture(text, accent), toneMapped:false, side: THREE.DoubleSide }));
  place(group,label,0,.63,.352);
  place(group,cylinder(.012,.75,parts.glint),-.24,.49,.23);
  return group;
}
function makeFlask(parts: ReturnType<typeof glassParts>) {
  const group = new THREE.Group();
  const profile = [[.01,0],[.36,0],[.43,.06],[.42,.15],[.17,.72],[.13,.83],[.13,1.04],[.16,1.06]]
    .map(([x,y]) => new THREE.Vector2(x,y));
  group.add(new THREE.Mesh(new THREE.LatheGeometry(profile,48),parts.glass));
  place(group,ring(.15,.025,parts.rim),0,1.06,0);
  // Opaque, saturated inner volume is included in the glass transmission pass.
  const liquid = cylinder(.34,1,new THREE.MeshStandardMaterial({
    color:'#147bea', emissive:'#147bea', emissiveIntensity:.32, roughness:.22, metalness:.04,
  }),.23);
  place(group,liquid,0,0,0);
  const surface = new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshStandardMaterial({
    color:'#70b9ff', emissive:'#147bea', emissiveIntensity:.25, roughness:.17,
  }));
  surface.rotation.x = -Math.PI / 2; group.add(surface);
  const glint = cylinder(.012,.51,parts.glint);
  glint.rotation.z = .34; place(group,glint,-.27,.43,.17);
  return { group, liquid, surface };
}
function makePipette(parts: ReturnType<typeof glassParts>, dropper = false) {
  const group = new THREE.Group();
  const length = dropper ? .76 : 1.75;
  place(group,cylinder(dropper ? .055 : .035,length,parts.glass),0,length/2,0);
  if (!dropper) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.15,24,16),parts.glass);
    bulb.scale.y = 2.1; place(group,bulb,0,length*.52,0);
  } else {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.12,20,12),new THREE.MeshStandardMaterial({color:'#ce824c',roughness:.65}));
    bulb.scale.y = 1.65; place(group,bulb,0,length,0);
  }
  const fluid = cylinder(dropper ? .033 : .023,length*.75,liquidMaterial(dropper ? '#28a9c4' : '#8ad4e0'));
  place(group,fluid,0,length*.4,0);
  group.rotation.z = Math.PI/2; return { group, fluid };
}

export default function BenchScene(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props); latest.current = props;
  const markers = useRef(new Map<string, HTMLButtonElement>());
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!host.current || !canvas.current) return;
    const el = host.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.current, antialias: true, powerPreference: 'low-power' });
    } catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a151d');
    scene.fog = new THREE.Fog('#0a151d',16,35);
    const env = environment(renderer); scene.environment = env.texture;
    const camera = new THREE.PerspectiveCamera(26,1,.1,60);
    const grainCanvas=document.createElement('canvas'); grainCanvas.width=256; grainCanvas.height=256;
    const grain=grainCanvas.getContext('2d')!;
    for(let y=0;y<256;y++){
      const shade=115+Math.round(18*Math.sin(y*17.31)+9*Math.cos(y*2.8));
      grain.fillStyle=`rgb(${shade},${shade},${shade})`; grain.fillRect(0,y,256,1);
    }
    const brushed=new THREE.CanvasTexture(grainCanvas); brushed.wrapS=brushed.wrapT=THREE.RepeatWrapping;
    brushed.repeat.set(3,3);
    const steel = new THREE.MeshStandardMaterial({color:'#455e67',metalness:.78,roughness:.34,bumpMap:brushed,bumpScale:.012});
    const dark = new THREE.MeshStandardMaterial({color:'#182a32',metalness:.6,roughness:.4});
    const parts = glassParts();
    const box = (x:number,y:number,z:number,mat:THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(x,y,z),mat);
    const wall = new THREE.MeshStandardMaterial({color:'#0e202a',roughness:.86});
    place(scene,box(26,10,.25,wall),0,3,-5);
    // Original laboratory shelving and integrated LED strips.
    const tealLight = new THREE.MeshStandardMaterial({color:'#37d8d1',emissive:'#11a9a2',emissiveIntensity:1.5});
    const amberLight = new THREE.MeshStandardMaterial({color:'#ffc77d',emissive:'#ff8a27',emissiveIntensity:1.5});
    const shelfGlass=new THREE.MeshPhysicalMaterial({color:'#79b6bd',transparent:true,opacity:.25,
      metalness:.2,roughness:.16,depthWrite:false,side:THREE.DoubleSide});
    const shelfLiquid=new THREE.MeshStandardMaterial({color:'#37747a',transparent:true,opacity:.42,roughness:.35});
    for(let x=-8;x<=8;x+=4) {
      place(scene,box(.035,7,.08,dark),x,3,-4.8);
    }
    for (const y of [1.7,3.15,4.65]) {
      place(scene,box(18,.13,1.05,steel),0,y,-4.2);
      place(scene,box(17.5,.035,.045,y===3.15 ? amberLight : tealLight),0,y-.08,-3.66);
      for (let i=-6;i<=6;i++) {
        const b = new THREE.Group();
        const h = .37 + ((i*i+Math.round(y*10))%5)*.095;
        const profile=(i%3===0
          ? [[.01,0],[.17,0],[.18,.05],[.08,h*.72],[.065,h],[.065,h+.08]]
          : [[.01,0],[.14,0],[.16,.04],[.16,h*.75],[.07,h],[.065,h+.08]])
          .map(([r,v])=>new THREE.Vector2(r,v));
        b.add(new THREE.Mesh(new THREE.LatheGeometry(profile,20),shelfGlass));
        place(b,cylinder(.11,h*.29,shelfLiquid),0,h*.18,0);
        place(b,cylinder(.072,.06,dark),0,h+.07,0);
        place(scene,b,i*.92+(y%1)*.2,y+.08,-4.15);
      }
    }
    const bench = box(11,.24,5.7,steel); bench.receiveShadow = true;
    place(scene,bench,0,-.13,.12);
    place(scene,box(11,.32,.14,dark),0,-.22,2.98);
    place(scene,box(10.8,.025,.025,tealLight),0,-.19,3.06);
    const grid = new THREE.GridHelper(11,44,0x526d75,0x526d75);
    (grid.material as THREE.Material).transparent = true; (grid.material as THREE.Material).opacity = .025;
    grid.scale.z=.51; grid.position.y=.002; scene.add(grid);
    const hemi = new THREE.HemisphereLight('#a3ddf3','#18303b',2.1); scene.add(hemi);
    const key = new THREE.DirectionalLight('#e1f5ff',3.2); key.position.set(-3,8,5);
    key.castShadow=true; key.shadow.mapSize.set(1024,1024);
    key.shadow.camera.left=-7; key.shadow.camera.right=7; key.shadow.camera.top=7; key.shadow.camera.bottom=-7;
    key.shadow.bias=-.0005; scene.add(key);
    const warm = new THREE.PointLight('#ffad58',35,12); warm.position.set(2.8,3.8,-2); scene.add(warm);
    const cool = new THREE.PointLight('#38dcd3',25,11); cool.position.set(-4,3,-2); scene.add(cool);

    const acid = makeBottle('HCl','#e0803e',parts,'#c6e4ea'); place(scene,acid,-3.25,.02,.15);
    const base = makeBottle('NaOH','#248f91',parts,'#9ecbd9'); place(scene,base,-2.18,.02,.15);
    const flask = makeFlask(parts); place(scene,flask.group,.62,.04,0);
    const pipette = makePipette(parts); place(scene,pipette.group,-2.1,.22,1.28);
    const dropper = makePipette(parts,true); place(scene,dropper.group,-.95,.18,1.65);
    const stand = new THREE.Group(); place(scene,stand,1.18,.01,-.25);
    const standBase = box(1.35,.11,.85,dark); standBase.castShadow=true; standBase.receiveShadow=true; place(stand,standBase,0,.055,0);
    place(stand,cylinder(.045,4.25,steel),.3,2.18,-.13);
    place(stand,box(.89,.075,.1,steel),-.12,2.78,-.10);
    const tube = cylinder(.075,3.05,parts.glass); place(scene,tube,.62,2.63,0);
    place(scene,ring(.076,.014,parts.rim),.62,4.15,0);
    place(scene,cylinder(.009,2.9,parts.glint),.566,2.65,.035);
    const buretteLiquid = cylinder(.054,1,liquidMaterial('#96cdd5')); place(scene,buretteLiquid,.62,2,0);
    const tap = new THREE.Group(); place(scene,tap,.62,1.26,0);
    place(tap,cylinder(.105,.18,parts.rim),0,0,0);
    const lever=box(.34,.055,.08,new THREE.MeshStandardMaterial({color:'#f49b43',roughness:.4}));
    place(tap,lever,0,0,.09);
    place(scene,cylinder(.035,.31,parts.glass),.62,1.03,0);
    // Graduations on the burette, with longer marks every fifth division.
    const tickMat = new THREE.MeshBasicMaterial({color:'#d1eff0',transparent:true,opacity:.8});
    for(let i=0;i<=50;i++){
      const tick=box(i%5===0?.105:.052,.009,.012,tickMat);
      place(scene,tick,.64,1.19+i*.058,.073);
    }
    const scaleCanvas=document.createElement('canvas'); scaleCanvas.width=128; scaleCanvas.height=1024;
    const scaleCtx=scaleCanvas.getContext('2d')!;
    scaleCtx.fillStyle='#e4f4ef'; scaleCtx.font='bold 36px monospace'; scaleCtx.textAlign='left';
    for(let i=0;i<=5;i++) scaleCtx.fillText(String(i*10),5,34+i*193);
    const scaleTexture=new THREE.CanvasTexture(scaleCanvas); scaleTexture.colorSpace=THREE.SRGBColorSpace;
    const scaleFace=new THREE.Mesh(new THREE.PlaneGeometry(.27,2.9),
      new THREE.MeshBasicMaterial({map:scaleTexture,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
    place(scene,scaleFace,.86,2.65,.08);
    const funnel = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(.32,.055,.42,32,1,true),parts.glass);
    place(funnel,cone,0,.32,0); place(funnel,cylinder(.045,.24,parts.glass),0,0,0);
    place(funnel,ring(.32,.018,parts.rim),0,.53,0);
    funnel.rotation.z=Math.PI/2; place(scene,funnel,1.7,.18,1.25);
    for(const object of [acid,base,flask.group,pipette.group,dropper.group,funnel]) {
      object.traverse(o => { if(o instanceof THREE.Mesh) o.castShadow = false; });
    }
    const shadowCanvas=document.createElement('canvas'); shadowCanvas.width=shadowCanvas.height=64;
    const shadowCtx=shadowCanvas.getContext('2d')!;
    const fade=shadowCtx.createRadialGradient(32,32,2,32,32,31);
    fade.addColorStop(0,'rgba(0,0,0,.65)'); fade.addColorStop(1,'rgba(0,0,0,0)');
    shadowCtx.fillStyle=fade; shadowCtx.fillRect(0,0,64,64);
    const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
    const shadowMat=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false});
    for(const [x,z,w,d] of [[-3.25,.15,1.25,1.1],[-2.18,.15,1.25,1.1],[.62,0,1.5,1.15],[1.18,-.25,2,1.4]]){
      const shadow=new THREE.Mesh(new THREE.PlaneGeometry(w,d),shadowMat);
      shadow.rotation.x=-Math.PI/2; place(scene,shadow,x,.012,z);
    }
    const drop = new THREE.Mesh(new THREE.SphereGeometry(.042,14,10),liquidMaterial('#b5edf4'));
    scene.add(drop);
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(.026,.038,1,12),liquidMaterial('#b5edf4'));
    scene.add(stream);
    const ripple = ring(1,.035,new THREE.MeshBasicMaterial({color:'#b6f3ff',transparent:true,opacity:.45,depthWrite:false}));
    scene.add(ripple);
    const swirl=ring(.15,.008,new THREE.MeshBasicMaterial({color:'#c6f4f2',transparent:true,opacity:.65,depthWrite:false}));
    scene.add(swirl);
    const acidHome = acid.position.clone(), pipetteHome = pipette.group.position.clone();
    const funnelHome = funnel.position.clone(), dropperHome = dropper.group.position.clone();
    const markerVector = new THREE.Vector3();
    const resize = () => {
      const w=el.clientWidth, h=el.clientHeight;
      if(!w||!h) return;
      renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize); observer.observe(el); resize();
    let inView=true;
    const visibility=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;});
    visibility.observe(el);
    let frame=0, last=0, actionStart=0, actionSerial=-1, currentLevel=0, baseLevel=0, funnelProgress=0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vec = new THREE.Vector3(), end = new THREE.Vector3(), direction = new THREE.Vector3();
    function draw(now:number) {
      frame=requestAnimationFrame(draw);
      if(!inView || latest.current.view==='board' || document.hidden) return;
      if(now-last<32) return;
      const dt=Math.min(.1,(now-last)/1000); last=now;
      const p=latest.current;
      if(p.action?.serial !== actionSerial) { actionSerial=p.action?.serial ?? -1; actionStart=now; }
      const elapsed=(now-actionStart)/1000;
      const phase=Math.min(1,Math.max(0,elapsed/1.55));
      const swing=!reduced && phase<1 ? Math.sin(phase*Math.PI) : 0;
      const kind=p.action?.kind;
      acid.position.copy(acidHome);
      acid.rotation.z=0;
      if(kind==='acid' && swing>0) {
        acid.position.lerp(new THREE.Vector3(-.74,4.91,0),swing);
        acid.rotation.z=-1.9*swing;
      }
      acid.children[3].visible=!(kind==='acid' && swing>.25);
      base.children[3].visible=!(kind==='pipette-fill' && swing>.25);
      pipette.group.position.copy(pipetteHome); pipette.group.rotation.z=Math.PI/2;
      if((kind==='pipette-fill'||kind==='pipette-empty') && swing>0) {
        pipette.group.position.lerp(kind==='pipette-fill'?new THREE.Vector3(-2.18,.8,.15):new THREE.Vector3(.62,1.1,0),swing);
        pipette.group.rotation.z=(1-swing)*Math.PI/2;
      }
      dropper.group.position.copy(dropperHome); dropper.group.rotation.z=Math.PI/2;
      if(kind==='indicator' && swing>0) {
        dropper.group.position.lerp(new THREE.Vector3(.62,1.12,0),swing);
        dropper.group.rotation.z=(1-swing)*Math.PI/2;
      }
      funnelProgress=THREE.MathUtils.lerp(funnelProgress,p.funnel?1:0,reduced?1:Math.min(1,dt*4));
      funnel.position.copy(funnelHome).lerp(new THREE.Vector3(.62,4.2,0),funnelProgress);
      funnel.position.y+=Math.sin(funnelProgress*Math.PI)*.35;
      funnel.rotation.z=(1-funnelProgress)*Math.PI/2;
      tap.rotation.z=p.valveOpen ? Math.PI/2 : 0;
      pipette.fluid.visible=p.pipetteFilled || (kind==='pipette-empty' && elapsed<1.2);
      pipette.fluid.scale.y=kind==='pipette-empty' ? Math.max(0,1-elapsed/1.2) : 1;
      const pourProgress=kind==='acid' && !reduced ? THREE.MathUtils.smoothstep(phase,.3,.75) : 1;
      const desiredLevel=p.filled ? .015+(Math.max(.06,(50-p.delivered)/50)-.015)*pourProgress : .015;
      currentLevel=THREE.MathUtils.lerp(currentLevel,desiredLevel,reduced?1:Math.min(1,dt*6));
      const tubeH=2.86*currentLevel;
      buretteLiquid.scale.y=tubeH; buretteLiquid.position.y=1.2+tubeH/2;
      baseLevel=THREE.MathUtils.lerp(baseLevel,Math.min(1,(p.baseVolume+p.delivered)/45),Math.min(1,dt*4));
      const fluidH=Math.max(.015,.68*baseLevel);
      flask.liquid.visible=p.baseVolume>0;
      flask.liquid.scale.set(1,fluidH,1); flask.liquid.position.y=.06+fluidH/2;
      const flaskMaterial=flask.liquid.material as THREE.MeshStandardMaterial;
      flaskMaterial.color.lerp(new THREE.Color(p.colour),Math.min(1,dt*5));
      flaskMaterial.emissive.copy(flaskMaterial.color);
      flask.surface.visible=p.baseVolume>0; flask.surface.position.y=.06+fluidH;
      flask.surface.scale.setScalar(.23);
      const surfaceMaterial=flask.surface.material as THREE.MeshStandardMaterial;
      surfaceMaterial.color.copy(flaskMaterial.color); surfaceMaterial.emissive.copy(flaskMaterial.color);
      const dropping=(kind==='drop' && elapsed<.65) || (kind==='indicator' && elapsed>.65 && elapsed<1.25);
      const dropPhase=kind==='drop'?Math.min(1,elapsed/.65):Math.max(0,Math.min(1,(elapsed-.65)/.6));
      drop.visible=dropping;
      drop.position.set(.62,THREE.MathUtils.lerp(kind==='drop'?1.04:1.4,.35,dropPhase),0);
      stream.visible=kind==='acid' && swing>.65;
      if(stream.visible) {
        vec.set(0,1.36,0).applyEuler(acid.rotation).add(acid.position); end.set(.62,4.2,0); direction.subVectors(end,vec);
        stream.position.copy(vec).addScaledVector(direction,.5);
        stream.scale.y=direction.length(); stream.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
      }
      ripple.visible=(kind==='drop' && elapsed<1.15) || (kind==='indicator' && elapsed>1 && elapsed<1.6);
      const r=kind==='drop'?Math.max(0,elapsed-.48):Math.max(0,elapsed-1);
      ripple.position.set(.62,.065+fluidH,0); ripple.scale.setScalar(.04+r*.24);
      swirl.visible=(kind==='drop'||kind==='indicator') && elapsed<1.3;
      swirl.position.set(.62+Math.cos(elapsed*12)*.035,.07+fluidH,Math.sin(elapsed*12)*.035);
      swirl.scale.setScalar(.5+Math.max(0,1-elapsed/1.3)*.55);
      const view=p.view==='board';
      const aspect=camera.aspect;
      const fit=Math.max(1,1.75/aspect);
      const dist=fit/Math.max(.75,p.zoom);
      if(view) { camera.position.set(0,2.65+1.2*dist,10.8*dist); camera.lookAt(-.5,1.9,0); }
      else { camera.position.set(3.8*dist,4.1*dist,10*dist); camera.lookAt(-.55,1.65,0); }
      camera.updateMatrixWorld();
      // Accessible DOM hit targets track their apparatus in both camera views.
      const w=el.clientWidth,h=el.clientHeight;
      markers.current.forEach((node,key)=>{
        const a=anchors[key as LabTool|LabTarget]; if(!a) return;
        markerVector.set(...a).project(camera);
        node.style.left=`${(markerVector.x*.5+.5)*w}px`;
        node.style.top=`${(-markerVector.y*.5+.5)*h}px`;
      });
      renderer.render(scene,camera);
    }
    frame=requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect();
      scene.traverse(o=>{ if(o instanceof THREE.Mesh || o instanceof THREE.GridHelper) {
        o.geometry.dispose(); const mats=Array.isArray(o.material)?o.material:[o.material];
        mats.forEach(m=>{ if('map' in m && m.map instanceof THREE.Texture) m.map.dispose(); m.dispose(); });
      }});
      brushed.dispose(); shadowTexture.dispose(); env.dispose(); renderer.dispose();
    };
  }, []);

  const toolKeys: LabTool[]=['acid','base','pipette','dropper','funnel','valve'];
  const targetKeys: LabTarget[]=['burette','base','flask','shelf'];
  return <div className={'bench-render '+(failed?'is-failed':'')} ref={host}>
    <canvas ref={canvas} aria-label="ත්‍රිමාණ අම්ල භෂ්ම අනුමාපන විද්‍යාගාරය" />
    {failed && <div className="bench-fallback">3D දර්ශනය ලබාගත නොහැක. පහත උපකරණ සහ ඉලක්ක බොත්තම් භාවිත කරන්න.</div>}
    {targetKeys.map(key=><button key={'target-'+key} className={'bench-marker target-marker target-'+key}
      ref={node=>{if(node) markers.current.set(key,node); else markers.current.delete(key);}}
      data-lab-target={key} onClick={()=>props.onTarget(key)}>{targetLabels[key]}</button>)}
    {toolKeys.filter(key=>key!=='valve').map(key=><button key={'tool-'+key}
      className={'bench-marker tool-marker '+(props.hint===key?'is-hint':'')}
      ref={node=>{if(node) markers.current.set(key,node); else markers.current.delete(key);}}
      onPointerDown={e=>props.onToolDown(key,e)} onClick={e=>{if(e.detail===0) props.onToolSelect(key);}}
      title={toolLabels[key]}>{toolLabels[key]}</button>)}
    {props.hint==='valve' && <button className="bench-marker tool-marker is-hint"
      ref={node=>{if(node) markers.current.set('valve',node); else markers.current.delete('valve');}}
      onClick={()=>props.onToolSelect('valve')}>{toolLabels.valve}</button>}
    {props.view==='board' && <div className="lab-board">
      <div className="board-kicker">SCILAB LK / සංකල්ප පුවරුව</div>
      <div className="board-content">
        <svg viewBox="0 0 170 230" aria-label="Burette and conical flask diagram">
          <g stroke="#8dcacb" strokeWidth="2" fill="none" strokeLinejoin="round">
            <path d="M73 10h15v132l-5 8v15h-5v-15l-5-8z"/>
            <path d="M71 151h23m-11 0v12M108 13v192m-20 0h47"/>
            <path d="M70 173h18v13l21 32q3 6-4 6H52q-7 0-4-6l22-32z"/>
          </g>
          {Array.from({length:23},(_,i)=><path key={i} d={`M74 ${18+i*5}h${i%5===0?12:6}`} stroke="#b8d9d8"/>)}
          <path d="M60 202h37l10 17q1 3-4 3H53q-5 0-3-3z" fill={props.colour} opacity=".9"/>
          <path d="M76 14h9v126h-9z" fill="#62cbd0" opacity={props.filled?.6:.05}/>
        </svg>
        <div><h2>අම්ල–භෂ්ම අනුමාපනය</h2><p>HCl + NaOH → NaCl + H₂O</p>
          <strong>{props.delivered.toFixed(2)} mL</strong><small>බියුරෙට් කියවීම</small>
          <div className="board-swatch" style={{background:props.colour}}/>
        </div>
      </div>
    </div>}
  </div>;
}
