import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Tool } from './benchRecipes';

type Props={done:number;turn:number;working:Tool|null;prepared:boolean;activity:string;specimen:number;onReady:(ready:boolean)=>void};

/** Lightweight orthographic microscope bench. The SVG view remains available without WebGL. */
export default function MicroLab3D(props:Props) {
  const host=useRef<HTMLDivElement>(null),latest=useRef(props);
  latest.current=props;
  const [available,setAvailable]=useState(true);
  useEffect(()=>{
    const el=host.current;if(!el||!available)return;
    let renderer:THREE.WebGLRenderer;
    try {renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}
    catch {setAvailable(false);latest.current.onReady(false);return;}
    const scene=new THREE.Scene();
    renderer.setClearColor(0x000000,0);
    const camera=new THREE.OrthographicCamera(-6,6,6*310/680,-6*310/680,.1,60);
    camera.position.set(0,8,11);camera.lookAt(0,0,0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setSize(el.clientWidth||680,el.clientHeight||310);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.05;
    el.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xc8e5df,0x344a52,2.1));
    const key=new THREE.DirectionalLight(0xffe0b0,2.8);key.position.set(-4,9,5);scene.add(key);
    const rim=new THREE.DirectionalLight(0x69d8d0,2.2);rim.position.set(4,5,-6);scene.add(rim);
    const material=(color:number,metalness=0,roughness=.55)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
    const steel=material(0x84999d,.68,.29),dark=material(0x344a52,.38,.42),rubber=material(0x20343c,.08,.8);
    const glass=new THREE.MeshPhysicalMaterial({color:0x8fc1b9,metalness:.08,roughness:.17,transparent:true,opacity:.09,side:THREE.DoubleSide,depthWrite:false});
    const green=material(0x4b854b,.06,.48),vein=material(0xa4bd78,.03,.55);
    const water=new THREE.MeshPhysicalMaterial({color:0x68b5c0,roughness:.13,transparent:true,opacity:.67});
    const allMaterials:THREE.Material[]=[steel,dark,rubber,glass,green,vein,water];
    const textures:THREE.Texture[]=[];
    const mesh=(geo:THREE.BufferGeometry,mat:THREE.Material,parent:THREE.Object3D=scene)=>{
      const m=new THREE.Mesh(geo,mat);parent.add(m);return m;
    };
    const box=(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material,parent:THREE.Object3D=scene)=>{
      const m=mesh(new THREE.BoxGeometry(w,h,d),mat,parent);m.position.set(x,y,z);return m;
    };
    const rounded=(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material,parent:THREE.Object3D=scene)=>{
      const m=mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(.06,h/3)),mat,parent);m.position.set(x,y,z);return m;
    };
    const cylinder=(x:number,y:number,z:number,r1:number,r2:number,h:number,mat:THREE.Material,parent:THREE.Object3D=scene)=>{
      const m=mesh(new THREE.CylinderGeometry(r1,r2,h,20),mat,parent);m.position.set(x,y,z);return m;
    };
    const pipe=(points:THREE.Vector3[],r:number,mat:THREE.Material,parent:THREE.Object3D=scene)=>{
      return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),18,r,8,false),mat,parent);
    };
    const pos=(px:number,py:number,height=0)=>{
      const screenY=6*310/680-py*12/680;
      return new THREE.Vector3((px/680-.5)*12,height,(height*11/Math.sqrt(185)-screenY)/(8/Math.sqrt(185)));
    };
    const floor=material(0x273064,.35,.49);allMaterials.push(floor);
    const desk=pos(340,247);
    box(0,-.12,desk.z,24,.2,6.5,floor);
    const grainPoints:number[]=[];
    for(let i=0;i<340;i++){
      const z=desk.z-3.2+(i/340)*6.4,x=-8+((i*71)%160)/10;
      grainPoints.push(x,.001,z,x+.2+(i%7)*.18,.001,z);
    }
    const grainGeo=new THREE.BufferGeometry();grainGeo.setAttribute('position',new THREE.Float32BufferAttribute(grainPoints,3));
    const grainMat=new THREE.LineBasicMaterial({color:0x8a93c8,transparent:true,opacity:.045});allMaterials.push(grainMat);
    scene.add(new THREE.LineSegments(grainGeo,grainMat));
    const mat=material(0x2b356c,.15,.72);allMaterials.push(mat);
    const matCenter=pos(225,242);
    box(matCenter.x,.005,matCenter.z,6.7,.025,2.5,mat);
    const shadowMat=new THREE.MeshBasicMaterial({color:0x080d30,transparent:true,opacity:.28,depthWrite:false});allMaterials.push(shadowMat);
    const shadow=(p:THREE.Vector3,rx:number,rz:number)=>{
      const m=mesh(new THREE.CircleGeometry(1,32),shadowMat);m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);m.position.set(p.x,.036,p.z);
    };
    const source=pos(121,193);
    shadow(source,1.05,.7);
    const specimenGroup=new THREE.Group();scene.add(specimenGroup);specimenGroup.position.copy(source);specimenGroup.scale.setScalar(1.35);
    const makeLeaf=()=>{
      const vertices:number[]=[],indices:number[]=[],uv:number[]=[];
      const segments=80,rings=12;
      for(let j=0;j<=rings;j++)for(let i=0;i<=segments;i++){
        const t=i/segments*Math.PI*2,r=j/rings;
        const x=16*Math.pow(Math.sin(t),3)*.046*r;
        const z=((13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))+3)*.074*r;
        vertices.push(x,.065+.14*(1-r*r)+.018*Math.sin(t*9)*Math.pow(r,3),z);
        uv.push(.5+x/1.55,.5+z/2.25);
        if(j<rings&&i<segments){const n=j*(segments+1)+i;indices.push(n,n+segments+1,n+1,n+1,n+segments+1,n+segments+2);}
      }
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
      const textureCanvas=document.createElement('canvas');textureCanvas.width=256;textureCanvas.height=256;
      const ctx=textureCanvas.getContext('2d');
      if(ctx){
        ctx.fillStyle='#487d46';ctx.fillRect(0,0,256,256);
        let seed=37;
        const random=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
        for(let i=0;i<19000;i++){
          ctx.fillStyle=random()>.5?'rgba(175,199,115,.12)':'rgba(23,68,34,.13)';
          ctx.fillRect(random()*256,random()*256,1+random()*2,1+random()*2);
        }
        ctx.strokeStyle='rgba(168,190,112,.27)';ctx.lineWidth=.7;
        for(let i=0;i<22;i++)for(const side of [-1,1]){
          const y=14+i*10;ctx.beginPath();ctx.moveTo(128,y+18);
          ctx.quadraticCurveTo(128+side*35,y+9,128+side*(47+random()*55),y-12);ctx.stroke();
        }
        const tex=new THREE.CanvasTexture(textureCanvas);tex.colorSpace=THREE.SRGBColorSpace;
        green.map=tex;green.color.set(0xffffff);green.bumpMap=tex;green.bumpScale=.012;green.needsUpdate=true;
        textures.push(tex);
      }
      green.side=THREE.DoubleSide;mesh(geo,green,specimenGroup);
      pipe([new THREE.Vector3(0,.07,1.3),new THREE.Vector3(0,.22,0),new THREE.Vector3(0,.07,-1.04)],.014,vein,specimenGroup);
      for(let i=1;i<8;i++)for(const side of [-1,1]){
        const z=-.94+i*.19;
        let w=0;
        for(let j=0;j<80;j++){
          const t=j/80*Math.PI*2,bz=(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+3)*.074;
          if(Math.abs(bz-(z-.1))<.14)w=Math.max(w,Math.abs(16*Math.pow(Math.sin(t),3)*.046));
        }
        if(w>0)pipe([new THREE.Vector3(0,.19,z+.13),new THREE.Vector3(side*w*.45,.16,z+.01),new THREE.Vector3(side*w*.88,.09,z-.1)],.006,vein,specimenGroup);
      }
    };
    if(props.prepared){
      box(0,.07,0,1.5,.035,.75,glass,specimenGroup);
      const smear=cylinder(0,.1,0,.24,.24,.025,material(props.activity==='33'||props.activity==='g10-act-6-1'?0xb98a9c:0x9aaa74),specimenGroup);
      allMaterials.push(smear.material as THREE.Material);
    } else if(props.activity==='2'||(props.activity==='0'&&props.specimen===2)){
      cylinder(0,.23,0,.57,.6,.38,green,specimenGroup);
      cylinder(0,.43,0,.49,.49,.02,vein,specimenGroup);
    } else if(props.activity==='0'&&props.specimen===1){
      const potato=mesh(new THREE.SphereGeometry(1,28,20),material(0xb79867,.02,.77),specimenGroup);
      allMaterials.push(potato.material as THREE.Material);potato.scale.set(.68,.4,.87);potato.position.y=.4;
      cylinder(0,.7,0,.35,.35,.04,vein,specimenGroup).scale.z=1.3;
    } else if(props.activity==='g10-act-6-2'){
      const bulb=mesh(new THREE.SphereGeometry(1,24,16),material(0xc5a8b9,.02,.44),specimenGroup);
      allMaterials.push(bulb.material as THREE.Material);bulb.scale.set(.62,.35,.73);bulb.position.y=.35;
    } else makeLeaf();
    const cutPatch=mesh(new THREE.PlaneGeometry(.32,.26),vein,specimenGroup);
    cutPatch.rotation.x=-Math.PI/2;cutPatch.rotation.z=.22;cutPatch.position.set(.16,.205,.14);
    const patchEdge=new THREE.LineSegments(new THREE.EdgesGeometry(cutPatch.geometry),new THREE.LineBasicMaterial({color:0xd8e8a3}));
    cutPatch.add(patchEdge);allMaterials.push(patchEdge.material as THREE.Material);
    const slideP=pos(300,254);
    const slideGroup=new THREE.Group();scene.add(slideGroup);slideGroup.position.copy(slideP);
    const slideMat=new THREE.MeshBasicMaterial({color:0x94c8c2,transparent:true,opacity:.045,depthWrite:false});allMaterials.push(slideMat);
    const slideMesh=box(0,.075,0,1.75,.035,.72,slideMat,slideGroup);
    const slideEdgeMat=new THREE.LineBasicMaterial({color:0x95bdb9,transparent:true,opacity:.7});allMaterials.push(slideEdgeMat);
    slideMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(slideMesh.geometry),slideEdgeMat));
    const drop=cylinder(0,.11,0,.19,.19,.026,water,slideGroup);
    const peel=box(0,.13,0,.36,.012,.28,vein,slideGroup);
    const cover=box(0,.155,0,.47,.018,.47,glass,slideGroup);
    const lifted=mesh(new THREE.PlaneGeometry(.34,.25,6,4),vein);
    const liftedPos=lifted.geometry.getAttribute('position');
    for(let i=0;i<liftedPos.count;i++)liftedPos.setZ(i,Math.sin(liftedPos.getX(i)*8)*.055);
    lifted.geometry.computeVertexNormals();lifted.rotation.x=-Math.PI/2;
    const fallingDrop=mesh(new THREE.SphereGeometry(.055,12,10),water);
    const base=pos(529,261);
    shadow(base,1.03,.85);
    const scope=new THREE.Group();scene.add(scope);scope.position.copy(base);scope.scale.setScalar(1.2);
    rounded(0,.12,0,1.48,.2,1.16,dark,scope);
    rounded(0,.25,0,1.35,.07,1.06,steel,scope);
    pipe([new THREE.Vector3(.18,.3,-.32),new THREE.Vector3(.65,.95,-.48),new THREE.Vector3(.54,1.82,-.42),new THREE.Vector3(.05,2.12,-.25)],.16,steel,scope);
    rounded(-.13,1.03,.12,.95,.12,.78,dark,scope);
    rounded(-.13,1.1,.15,.7,.025,.51,steel,scope);
    cylinder(-.14,1.119,.13,.13,.13,.018,rubber,scope);
    box(-.4,1.13,.18,.045,.025,.41,steel,scope);
    box(.12,1.13,.18,.045,.025,.41,steel,scope);
    box(-.14,1.14,.13,.39,.016,.19,glass,scope);
    const tubeGroup=new THREE.Group();scope.add(tubeGroup);tubeGroup.position.set(-.1,1.77,-.14);tubeGroup.rotation.z=-.25;
    cylinder(0,.35,0,.19,.21,.8,steel,tubeGroup);
    cylinder(0,.79,0,.17,.17,.16,rubber,tubeGroup);
    cylinder(0,.89,0,.13,.13,.04,glass,tubeGroup);
    cylinder(-.14,1.72,.02,.23,.23,.11,steel,scope);
    for(let i=0;i<3;i++){
      const t=i*Math.PI*2/3,x=-.14+Math.cos(t)*.13,z=.02+Math.sin(t)*.13;
      cylinder(x,1.57,z,.075,.067,.23,steel,scope);
      cylinder(x,1.45,z,.071,.071,.035,i===0?water:rubber,scope);
    }
    for(let i=0;i<3;i++)cylinder(0,.61+i*.045,0,.177,.177,.012,steel,tubeGroup);
    cylinder(-.14,.41,.12,.2,.2,.08,steel,scope);
    cylinder(-.14,.47,.12,.14,.14,.025,water,scope);
    const knob=new THREE.Group();scope.add(knob);knob.position.set(.55,1.73,-.23);knob.rotation.z=Math.PI/2;
    cylinder(0,0,0,.23,.23,.21,rubber,knob);
    cylinder(0,.12,0,.15,.15,.04,steel,knob);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;
      box(Math.cos(t)*.215,0,Math.sin(t)*.215,.025,.21,.025,steel,knob);
    }
    const activeTool=new THREE.Group();scene.add(activeTool);
    const toolSteel=material(0xb5c5c4,.73,.23);allMaterials.push(toolSteel);
    box(0,0,0,.04,.04,.04,toolSteel,activeTool);
    const toolParts=new THREE.Group();activeTool.add(toolParts);
    const makeTool=(tool:Tool)=>{
      while(toolParts.children.length){const child=toolParts.children[0];toolParts.remove(child);child.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});}
      const v=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
      if(tool==='scissors'||tool==='tweezers'){
        pipe([v(-.08,0,.6),v(-.04,.02,0),v(.12,.02,-.6)],.027,toolSteel,toolParts);
        pipe([v(.08,0,.6),v(.04,.02,0),v(-.12,.02,-.6)],.027,toolSteel,toolParts);
        if(tool==='scissors')for(const x of [-.13,.13]){
          const ring=mesh(new THREE.TorusGeometry(.15,.032,8,18),dark,toolParts);ring.rotation.x=Math.PI/2;ring.position.set(x,0,.74);
        }
      }else if(tool==='dropper'){
        const t=cylinder(0,0,0,.065,.045,.9,glass,toolParts);t.rotation.x=Math.PI/2;
        const bulb=cylinder(0,0,.52,.11,.11,.24,rubber,toolParts);bulb.rotation.x=Math.PI/2;
      }else if(tool==='slide'||tool==='cover')box(0,0,0,tool==='slide'?1.2:.45,.025,.48,glass,toolParts);
      else {const ring=mesh(new THREE.TorusGeometry(.22,.045,8,20),steel,toolParts);ring.rotation.x=Math.PI/2;}
    };
    let previous:Tool|null=null,frame=0,disposed=false,start=performance.now(),last=-1,dirty=true;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate=()=>{
      if(disposed)return;
      const p=latest.current,now=performance.now(),t=reduce?1:Math.min(1,(now-start)/700);
      if(p.working!==previous){previous=p.working;start=now;dirty=true;if(p.working)makeTool(p.working);}
      activeTool.visible=Boolean(p.working);
      if(p.working){
        const targets:Partial<Record<Tool,[number,number]>>={scissors:[121,193],tweezers:p.done===1?[149,189]:[300,254],dropper:[300,254],cover:[347,250],slide:[515,192],focus:[555,141]};
        const target=targets[p.working]??[300,254];
        activeTool.position.copy(pos(target[0],target[1],p.working==='focus'?1.5:.22+Math.sin(t*Math.PI)*.2));
        activeTool.rotation.y=p.working==='focus'?t*Math.PI*2:Math.sin(t*Math.PI*2)*.38;
      }
      cutPatch.visible=!p.prepared&&p.done===1;
      lifted.visible=!p.prepared&&(p.done===2||p.done===3);
      if(lifted.visible){
        lifted.position.copy(pos(149,189,.38));
        if(p.working==='tweezers'&&p.done===3)lifted.position.lerp(pos(300,254,.16),t);
      }
      drop.visible=!p.prepared&&p.done>=3;peel.visible=!p.prepared&&p.done>=4;cover.visible=!p.prepared&&p.done>=5;
      fallingDrop.visible=p.working==='dropper';
      if(fallingDrop.visible)fallingDrop.position.copy(pos(302,250,.12+(1-t)*.55));
      slideGroup.position.copy(slideP);
      if(!p.prepared&&p.done>=6)slideGroup.position.copy(pos(515,192,.95));
      else if(!p.prepared&&p.working==='slide'&&p.done===5)slideGroup.position.lerp(pos(515,192,.95),t);
      if(p.prepared){slideGroup.visible=false;specimenGroup.position.copy(p.done>=1?pos(515,192,.95):source);}
      specimenGroup.rotation.y=p.working==='scissors'?Math.sin(t*Math.PI)*.015:0;
      if(p.done!==last){last=p.done;dirty=true;}
      if(knob.userData.turn!==p.turn||p.working==='focus'){knob.rotation.x=p.turn+(p.working==='focus'?t*Math.PI*2:0);knob.userData.turn=p.turn;dirty=true;}
      if(dirty||p.working)renderer.render(scene,camera);
      dirty=false;frame=requestAnimationFrame(animate);
    };
    const resize=()=>{if(el.clientWidth&&el.clientHeight){renderer.setSize(el.clientWidth,el.clientHeight);dirty=true;}};
    const observer=new ResizeObserver(resize);observer.observe(el);animate();latest.current.onReady(true);
    return ()=>{
      disposed=true;cancelAnimationFrame(frame);observer.disconnect();
      scene.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});
      allMaterials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();
    };
  // The scene is rebuilt when the specimen changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[available,props.activity,props.specimen,props.prepared]);
  return <div className="micro-3d" ref={host} aria-hidden="true"/>;
}
