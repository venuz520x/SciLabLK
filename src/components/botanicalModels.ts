import * as T from 'three';
import type { DepthKind } from './PracticalDepthScene';

type V = [number, number, number];
type Inputs = { touched?: boolean; energyOn?: boolean; mode?: string };
type Botanical = { root: T.Group; update: (time: number, step: number, count: number, inputs?: Inputs) => void };
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const vec = (v: V) => new T.Vector3(...v);
const standard = (c: number, roughness = .75) => new T.MeshStandardMaterial({ color: c, roughness, side: T.DoubleSide });

function leafTexture(seed: number, variant: 'green' | 'variegated' | 'stained') {
  const random = rng(seed), canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 512;
  const c = canvas.getContext('2d')!;
  const g = c.createLinearGradient(0, 0, 256, 0);
  const colors = variant === 'stained' ? ['#38345b','#4d5280','#252a4b','#555578','#35314e']
    : variant === 'variegated' ? ['#c4c584','#7b9c50','#3b7040','#7d9d51','#c9c98c']
      : ['#4c7137','#638d43','#385f32','#719749','#486e37'];
  [0,.22,.5,.78,1].forEach((p,i) => g.addColorStop(p,colors[i]));
  c.fillStyle = g; c.fillRect(0,0,256,512);
  for(let i=0;i<12000;i++) {
    c.fillStyle = random()>.5 ? 'rgba(226,237,165,.055)' : 'rgba(20,47,20,.07)';
    c.fillRect(random()*256,random()*512,1+random()*2,1+random()*3);
  }
  c.lineCap='round';
  for(let i=0;i<12;i++) for(const side of [-1,1]) {
    const y=488-i*39+(side===1?9:0);
    c.beginPath(); c.moveTo(128,y);
    c.bezierCurveTo(128+side*28,y-17,128+side*76,y-30,128+side*123,y-73);
    c.strokeStyle=variant==='stained'?'rgba(190,175,190,.36)':'rgba(184,199,118,.58)';
    c.lineWidth=2.2-i*.07; c.stroke();
    for(let j=1;j<4;j++) {
      const x=128+side*j*28, yy=y-j*15;
      c.beginPath();c.moveTo(x,yy);c.quadraticCurveTo(x+side*9,yy-12,x+side*17,yy-28);
      c.strokeStyle='rgba(179,194,115,.22)';c.lineWidth=.85;c.stroke();
    }
  }
  c.beginPath();c.moveTo(128,512);c.quadraticCurveTo(124,250,128,0);
  c.strokeStyle=variant==='stained'?'#a79aa0':'#a6b869';c.lineWidth=3.2;c.stroke();
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

function blade(length: number, width: number, seed: number, material: T.Material, serration = .025) {
  const random=rng(seed), bend=.09+random()*.12, twist=(random()-.5)*.1;
  const positions:number[]=[], uv:number[]=[], indices:number[]=[];
  const rows=28, cols=8;
  for(let i=0;i<=rows;i++) {
    const t=i/rows, shape=Math.pow(Math.sin(Math.PI*t),.78)*(1-.18*t);
    for(let j=0;j<=cols;j++) {
      const s=j/cols*2-1;
      const edge=1+serration*Math.sin(t*65)*Math.pow(Math.abs(s),4);
      const x=s*width*.5*shape*edge;
      const y=t*length;
      const z=length*(bend*Math.sin(t*Math.PI)*.55-bend*t*t*.65)
        -width*.11*Math.pow(Math.abs(s),1.3)*shape+twist*s*t*width;
      positions.push(x,y,z);uv.push(j/cols,t);
      if(i<rows&&j<cols) {const a=i*(cols+1)+j;indices.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);}
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  return new T.Mesh(geometry,material);
}

function stem(points: V[], radius: number, color: number, parent: T.Object3D) {
  const path=new T.CatmullRomCurve3(points.map(vec));
  const segments=24, radial=9, geometry=new T.TubeGeometry(path,segments,radius,radial,false);
  const pos=geometry.getAttribute('position');
  for(let i=0;i<=segments;i++) {
    const center=path.getPointAt(i/segments), taper=1-.72*i/segments;
    for(let j=0;j<=radial;j++) {
      const k=i*(radial+1)+j;
      const v=new T.Vector3().fromBufferAttribute(pos,k).sub(center).multiplyScalar(taper).add(center);
      pos.setXYZ(k,v.x,v.y,v.z);
    }
  }
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,standard(color));parent.add(mesh);return mesh;
}

function pot(root: T.Group) {
  const clay=standard(0x986d50,.92);
  const profile=[new T.Vector2(.31,.04),new T.Vector2(.34,.06),new T.Vector2(.43,.47),
    new T.Vector2(.47,.49),new T.Vector2(.47,.55),new T.Vector2(.42,.55),new T.Vector2(.4,.5)];
  root.add(new T.Mesh(new T.LatheGeometry(profile,48),clay));
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
  const sc=shadowCanvas.getContext('2d')!, grad=sc.createRadialGradient(64,64,8,64,64,62);
  grad.addColorStop(0,'rgba(0,0,0,.65)');grad.addColorStop(.55,'rgba(0,0,0,.30)');grad.addColorStop(1,'rgba(0,0,0,0)');
  sc.fillStyle=grad;sc.fillRect(0,0,128,128);
  const shadow=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;root.add(shadow);
  const soil=new T.Mesh(new T.CylinderGeometry(.405,.4,.035,40),standard(0x453b29));
  soil.position.y=.505;root.add(soil);
  const random=rng(83), gritMat=standard(0x69533b);
  for(let i=0;i<38;i++) {
    const a=random()*Math.PI*2,r=Math.sqrt(random())*.37;
    const grit=new T.Mesh(new T.DodecahedronGeometry(.012+random()*.018),gritMat);
    grit.position.set(Math.cos(a)*r,.53,Math.sin(a)*r);grit.scale.y=.45;root.add(grit);
  }
}

function plantScene(type: 'plant' | 'mimosa' | 'germination' | 'layering' | 'graft' | 'flower', mode?: string): Botanical {
  const root=new T.Group(), plant=new T.Group();pot(root);
  plant.position.y=.52;root.add(plant);
  const tex=leafTexture(31,'green');
  const leafMats=[0xe3ebcc,0xc7d9b4,0xeaf0d2].map(color=>new T.MeshStandardMaterial({
    map:tex,color,roughness:.7,side:T.DoubleSide
  }));
  const leaves: { group:T.Group; x:number; y:number; z:number; phase:number; fold?:boolean }[]=[];
  const addLeaf=(parent:T.Object3D, pos:V, len:number, width:number, angles:V, seed:number, fold=false)=>{
    const joint=new T.Group();joint.position.set(...pos);joint.rotation.set(...angles);parent.add(joint);
    joint.add(blade(len,width,seed,leafMats[seed%3],fold?0:.035));
    leaves.push({group:joint,x:angles[0],y:angles[1],z:angles[2],phase:seed*.87,fold});
    return joint;
  };
  if(type==='mimosa') {
    stem([[0,0,0],[.02,.6,0],[.08,1.2,0],[.16,1.8,0]],.045,0x607b3d,plant);
    for(let b=0;b<4;b++) {
      const side=b%2?1:-1, y=.45+b*.32;
      const branch=new T.Group();branch.position.set(.05,y,0);plant.add(branch);
      branch.rotation.z=side*(.8+b*.05);
      stem([[0,0,0],[0,.32,0],[0,.68,0]],.021,0x6d8744,branch);
      for(let j=0;j<6;j++) for(const s of [-1,1]) {
        addLeaf(branch,[0,.12+j*.095,0],.22-j*.009,.075,[.12,s*.12,-s*1.05],b*14+j*2+(s>0?1:0),true);
      }
    }
  } else if(type==='flower') {
    stem([[0,0,0],[.04,.65,0],[0,1.3,0]],.045,0x658046,plant);
    for(let i=0;i<3;i++) addLeaf(plant,[.02,.25+i*.25,0],.55,.24,[.2,0,i%2?-.9:.9],i+2);
    const petalMat=standard(0xc67585);
    for(let i=0;i<5;i++) {
      const g=new T.Group();g.position.y=1.3;g.rotation.z=i*Math.PI*2/5;plant.add(g);
      const petal=blade(.55,.38,17+i,petalMat,0);g.add(petal);
    }
    const center=new T.Mesh(new T.SphereGeometry(.11,20,14),standard(0xb89c51));
    center.position.set(0,1.3,.09);plant.add(center);
  } else if(type==='plant') {
    const direction=mode==='left'?-1:mode==='right'?1:0;
    const main:V[]=[[0,0,0],[-.035,.46,.025],[.045,.98,-.015],[.06,1.46,.02],[.13,1.9,0]];
    stem(main,.042,0x687b3c,plant);
    const random=rng(729);
    for(let i=0;i<8;i++) {
      const y=.25+i*.205, a=i*2.399+0.25, reach=.19+random()*.16;
      const x=Math.cos(a)*reach,z=Math.sin(a)*reach*.65;
      stem([[.02,y,0],[x*.55,y+.08,z*.55],[x,y+.13,z]],.012,0x82974d,plant);
      addLeaf(plant,[x,y+.13,z],.48+random()*.18,.22+random()*.08,
        [Math.sin(a)*.35,Math.cos(a)*.36,-Math.cos(a)*(.78+random()*.32)],i+4);
    }
    for(let b=0;b<2;b++) {
      const sign=b?1:-1, base=.46+b*.33, bx=sign*(.54+b*.12), bz=b?-.22:.18;
      stem([[0,base,0],[bx*.45,base+.28,bz*.4],[bx*.83,base+.58,bz],[bx,base+.84,bz]],.023,0x718342,plant);
      for(let j=0;j<4;j++) {
        const t=(j+1)/4,x=bx*t,y=base+.84*t,z=bz*t,side=j%2?sign:-sign;
        const end:V=[x+side*.09,y+.045,z+.025];
        stem([[x,y,z],end],.009,0x83974c,plant);
        addLeaf(plant,end,.39+random()*.13,.18+random()*.06,[.1+random()*.35,sign*.22,-side*(.75+random()*.4)],b*8+j+12);
      }
    }
    addLeaf(plant,[.13,1.89,0],.35,.14,[.2,.1,-.25],23);
    plant.userData.direction=direction;
  } else if(type==='germination') {
    const seed=new T.Mesh(new T.SphereGeometry(.2,22,14),standard(0x93714b));
    seed.scale.set(1.3,.7,.9);seed.position.set(0,.05,0);plant.add(seed);
    stem([[0,0,0],[-.1,-.2,.02],[.04,-.38,.02]],.045,0xc9ac78,plant);
    stem([[0,.08,0],[-.14,.38,0],[.04,.75,0],[.1,1.1,0]],.04,0x77964e,plant);
    addLeaf(plant,[.1,1.06,0],.42,.22,[.1,0,.9],4);
    addLeaf(plant,[.1,1.06,0],.42,.22,[-.1,0,-.9],5);
  } else {

    const bent=0;
    const tip:V=type==='layering'?[1.3,.95,0]:[bent,1.82,0];
    stem([[0,0,0],[.02,.45,0],type==='layering'?[.75,.78,0]:[bent*.3,1.12,0],tip],.056,0x657d39,plant);
    if(type==='graft') {
      const wrap=new T.Mesh(new T.CylinderGeometry(.065,.065,.17,16),standard(0xb9ac80));
      wrap.position.set(.02,.82,0);plant.add(wrap);
    }
    if(type==='layering') stem([[.88,.73,0],[.94,.45,0],[1,.18,0]],.027,0xc0a477,plant);
    for(let i=0;i<8;i++) {
      const t=i/8, sideLeaf=i%2?1:-1;
      const y=type==='layering'?.25+t*.65:.24+t*1.48;
      const x=type==='layering'?t*1.25:bent*t*t;
      const end:V=[x+sideLeaf*(.16+.08*(1-t)),y+.12,.04*Math.sin(i*2)];
      stem([[x,y,0],[x+sideLeaf*.1,y+.07,0],end],.018,0x77934e,plant);
      addLeaf(plant,end,.5+.16*Math.sin(t*Math.PI),.24+.08*Math.sin(t*Math.PI),
        [.12*Math.cos(i*1.7),sideLeaf*.15,-sideLeaf*(.75+.2*(1-t))],i+3);
    }
    addLeaf(plant,tip,.31,.13,[.1,.05,-.1],13);
  }
  const bends=type==='plant' && mode ? plant.children.filter((o):o is T.Mesh => o instanceof T.Mesh).map(mesh=>({
    mesh, original:Float32Array.from(mesh.geometry.getAttribute('position').array)
  })) : [];
  const joints=leaves.map(l=>({group:l.group, x:l.group.position.x, y:l.group.position.y}));
  let fold=0, lean=0, lastLean=0;
  return {root,update:(time,step,count,input)=>{
    const p=Math.max(0,Math.min(1,step/Math.max(1,count-1)));
    fold+=((input?.touched?1:0)-fold)*.12;
    const target=mode==='left'?1:mode==='right'?-1:0;
    lean+=(target*p-lean)*.07;
    if(bends.length && Math.abs(lean-lastLean)>.001) {
      bends.forEach(({mesh,original})=>{
        const attr=mesh.geometry.getAttribute('position');
        for(let i=0;i<attr.count;i++) {
          const y=original[i*3+1];
          attr.setX(i,original[i*3]-lean*.42*Math.pow(Math.max(0,y)/2,2));
        }
        attr.needsUpdate=true;mesh.geometry.computeVertexNormals();
      });
      joints.forEach(j=>{j.group.position.x=j.x-lean*.42*Math.pow(Math.max(0,j.y)/2,2);});
      lastLean=lean;
    }
    const growth=type==='germination'? .3+.7*p : .84+.16*p;
    plant.scale.y=growth;
    leaves.forEach(l=>{
      const wind=Math.sin(time*1.35+l.phase)*.025+Math.sin(time*.57+l.phase)*.015;
      l.group.rotation.x=l.x+wind+(l.fold?fold*.55:0);
      l.group.rotation.y=l.y+(l.fold?fold*.25:0);
      l.group.rotation.z=l.z+(l.fold?-Math.sign(l.z)*fold*.9:0)+wind*.4;
    });
  }};
}

function tissueScene(type: 'epidermis' | 'potato' | 'stem' | 'meristem' | 'onion' | 'chloroplast'): Botanical {
  const root=new T.Group(), tissue=new T.Group();root.add(tissue);
  const random=rng(107+type.length*19);
  const colors=[0xb3b77c,0xa4ae72,0xbcc18a,0x9ba768,0xc4c490];
  const fills=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.82,side:T.DoubleSide}));
  const nucleus=standard(0x81734d);
  const addOval=(x:number,y:number,z:number,rx:number,ry:number,rz:number,material:T.Material,parent:T.Object3D=tissue)=>{
    const m=new T.Mesh(new T.SphereGeometry(1,12,8),material);m.scale.set(rx,ry,rz);m.position.set(x,y,z);parent.add(m);return m;
  };
  const slide=new T.Mesh(new T.BoxGeometry(3.7,2.62,.035),new T.MeshPhysicalMaterial({
    color:0xa5d4cd,transparent:true,opacity:.2,roughness:.18,depthWrite:false
  }));
  slide.position.set(0,1.4,-.14);root.add(slide);
  if(type==='chloroplast') {
    const cell=new T.Mesh(new T.BoxGeometry(2.8,1.8,.1),fills[1]);cell.position.set(0,1.4,0);tissue.add(cell);
    const chlor=standard(0x467e39),grana=standard(0x32652e);
    for(let i=0;i<15;i++) {
      const x=(random()-.5)*2.45,y=.65+random()*1.5;
      const m=addOval(x,y,.09,.16,.082,.055,chlor);m.rotation.z=random()*3;
      for(let j=-1;j<=1;j++) addOval(x+j*.055,y,.13,.014,.055,.018,grana);
    }
  } else {
    type Point={x:number;y:number};
    const bounds=[-1.62,1.62,.27,2.53];
    const seeds:Point[]=[];
    const cols=type==='onion'?7:type==='meristem'?9:7;
    const rows=type==='onion'?5:type==='meristem'?7:5;
    for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
      const jitter=type==='onion'||type==='meristem'?.12:.37;
      seeds.push({x:bounds[0]+(col+.5+(random()-.5)*jitter*2)*(bounds[1]-bounds[0])/cols,
        y:bounds[2]+(row+.5+(random()-.5)*jitter*2)*(bounds[3]-bounds[2])/rows});
    }
    for(let i=0;i<seeds.length;i++) {
      let poly:Point[]=[{x:bounds[0],y:bounds[2]},{x:bounds[1],y:bounds[2]},{x:bounds[1],y:bounds[3]},{x:bounds[0],y:bounds[3]}];
      const a=seeds[i];
      for(let j=0;j<seeds.length&&poly.length;j++) if(i!==j) {
        const b=seeds[j],nx=b.x-a.x,ny=b.y-a.y,d=(b.x*b.x+b.y*b.y-a.x*a.x-a.y*a.y)/2;
        const clipped:Point[]=[];
        for(let k=0;k<poly.length;k++) {
          const u=poly[k],v=poly[(k+1)%poly.length],du=u.x*nx+u.y*ny-d,dv=v.x*nx+v.y*ny-d;
          if(du<=0) clipped.push(u);
          if((du<=0)!==(dv<=0)) {const t=du/(du-dv);clipped.push({x:u.x+(v.x-u.x)*t,y:u.y+(v.y-u.y)*t});}
        }
        poly=clipped;
      }
      if(poly.length<3) continue;
      const shrink=type==='potato'?.94:.965;
      poly=poly.map(p=>({x:a.x+(p.x-a.x)*shrink,y:a.y+(p.y-a.y)*shrink}));
      const shape=new T.Shape();
      const round=.13;
      const midpoint=(p:Point,q:Point,t:number)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
      const start=midpoint(poly[0],poly[poly.length-1],round);shape.moveTo(start.x,start.y);
      for(let k=0;k<poly.length;k++) {
        const p=poly[k],next=poly[(k+1)%poly.length],out=midpoint(p,next,round);
        shape.quadraticCurveTo(p.x,p.y,out.x,out.y);
        const nextIn=midpoint(next,p,round);shape.lineTo(nextIn.x,nextIn.y);
      }
      const cell=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSize:.008,bevelThickness:.009,bevelSegments:1,steps:1,curveSegments:3}),fills[Math.floor(random()*fills.length)]);
      cell.position.z=-.015+random()*.015;tissue.add(cell);
      if(type==='potato') {
        for(let j=0;j<3;j++) addOval(a.x+(random()-.5)*.15,a.y+(random()-.5)*.14,.052,.035+random()*.025,.024,.015,fills[0]);
      } else if(random()>.22) addOval(a.x,a.y,.043,.035,.045,.015,nucleus);
    }
    if(type==='epidermis') {
      const guard=standard(0x708e43), slit=standard(0x475635);
      for(const [x,y] of [[-.72,1.65],[.65,.85],[.75,2.05]]) {
        addOval(x,y,.07,.045,.14,.015,slit);
        for(const side of [-1,1]) {
          const g=addOval(x+side*.065,y,.075,.065,.17,.035,guard);
          g.rotation.z=side*-.2;
        }
      }
    }
    if(type==='stem') {
      const bundle=standard(0x867845),xylem=standard(0x9f8154);
      for(let i=0;i<9;i++) {
        const a=i*Math.PI*2/9,x=Math.cos(a)*1.17,y=1.4+Math.sin(a)*.81;
        const m=addOval(x,y,.075,.16,.19,.045,bundle);
        m.rotation.z=a;
        for(let j=0;j<3;j++) addOval(x+Math.cos(a)*j*.033,y+Math.sin(a)*j*.033,.12,.035,.035,.018,xylem);
      }
    }
  }
  let focus=0;
  return {root,update:(time,step,count)=>{
    const p=Math.max(0,Math.min(1,step/Math.max(1,count-1)));
    focus+=(p-focus)*.09;
    tissue.position.z=focus*.025;
    tissue.rotation.y=Math.sin(time*.4)*.018;
    tissue.scale.setScalar(.91+focus*.09);
    root.rotation.x=-.08;
  }};
}

function leafExperiment(variant: number): Botanical {
  const root=new T.Group(), leafGroup=new T.Group();root.add(leafGroup);
  const texture=leafTexture(43,variant===7?'variegated':'green');
  const material=new T.MeshStandardMaterial({map:texture,color:0xe2e9ce,roughness:.7,side:T.DoubleSide});
  const leaf=blade(2.1,1.2,17,material,.04);
  leafGroup.position.set(-.9,.48,0);leafGroup.rotation.z=-.72;leafGroup.add(leaf);
  stem([[-.98,.22,0],[-.94,.38,0],[-.9,.55,0]],.035,0x708246,root);
  let stain:T.MeshStandardMaterial|undefined;
  if(variant===4 || variant===5 || variant===7) {
    let tex:T.Texture;
    if(variant===4) tex=leafTexture(47,'stained');
    else {
      const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
      const ctx=canvas.getContext('2d')!;
      const stained=leafTexture(47,'stained');
      ctx.drawImage(stained.image as HTMLCanvasElement,0,0,256,512);
      stained.dispose();
      if(variant===5) {
        ctx.fillStyle='#b8a16d';ctx.fillRect(0,170,256,155);
      } else {
        const edge=ctx.createLinearGradient(0,0,256,0);
        edge.addColorStop(0,'#bdb18a');edge.addColorStop(.23,'#bdb18a');
        edge.addColorStop(.29,'rgba(189,177,138,0)');edge.addColorStop(.71,'rgba(189,177,138,0)');
        edge.addColorStop(.77,'#bdb18a');edge.addColorStop(1,'#bdb18a');
        ctx.fillStyle=edge;ctx.fillRect(0,0,256,512);
      }
      tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    }
    stain=new T.MeshStandardMaterial({map:tex,transparent:true,opacity:0,roughness:.85,side:T.DoubleSide,depthWrite:false});
    const overlay=blade(2.1,1.2,17,stain,.04);overlay.position.z=.009;leafGroup.add(overlay);
  }
  const jar=variant===6?new T.Mesh(new T.CylinderGeometry(1.25,1.25,2.65,40,1,true),
    new T.MeshPhysicalMaterial({color:0xb1d5cd,transparent:true,opacity:.13,roughness:.12,side:T.DoubleSide,depthWrite:false})):null;
  if(jar){jar.position.y=1.38;root.add(jar);}
  return {root,update:(time,step,count,input)=>{
    const p=Math.max(0,Math.min(1,step/Math.max(1,count-1)));
    leafGroup.rotation.y=Math.sin(time*.7)*.035;
    if(stain) stain.opacity=Math.max(0,Math.min(1,(p-.45)*2));
    if(input?.energyOn===false) material.color.setHex(0x9eaa8d);else material.color.setHex(0xe2e9ce);
  }};
}

function auxanometer():Botanical {
  const model=plantScene('plant'),root=new T.Group();
  model.root.position.x=-.65;model.root.scale.setScalar(.85);root.add(model.root);
  const metal=standard(0x87999a,.35), dark=standard(0x435c60,.45);
  const base=new T.Mesh(new T.BoxGeometry(3.05,.12,1.2),dark);base.position.y=.04;root.add(base);
  const pole=new T.Mesh(new T.CylinderGeometry(.045,.055,2.55,16),metal);pole.position.set(.86,1.34,0);root.add(pole);
  const dial=new T.Group();dial.position.set(1.02,1.13,.13);root.add(dial);
  const disc=new T.Mesh(new T.CylinderGeometry(.29,.29,.07,40),standard(0xc9c4a5));disc.rotation.x=Math.PI/2;dial.add(disc);
  for(let i=0;i<16;i++){const a=i*Math.PI*2/16;const tick=new T.Mesh(new T.BoxGeometry(.012,.043,.012),dark);tick.position.set(Math.sin(a)*.23,Math.cos(a)*.23,.045);tick.rotation.z=-a;dial.add(tick);}
  const needle=new T.Mesh(new T.BoxGeometry(.018,.2,.016),standard(0x984d34));needle.geometry.translate(0,.09,0);needle.position.z=.055;dial.add(needle);
  const wheel=new T.Mesh(new T.TorusGeometry(.16,.025,10,32),metal);wheel.position.set(.86,2.57,.02);root.add(wheel);
  stem([[-.53,2.18,.05],[.2,2.42,.05],[.86,2.73,.05],[1.02,2.55,.05],[1.02,1.4,.05]],.009,0xc1b38b,root);
  return {root,update:(time,step,count,input)=>{model.update(time,step,count,input);needle.rotation.z=-.3-step/Math.max(1,count-1)*2.1;}};
}
export function makeBotanicalModel(_kind:DepthKind,variant:number,grade11:boolean,specialId?:string,mode?:string,optionIndex=0):Botanical|null {
  if(grade11 && variant<=2) return tissueScene(variant===1?'meristem':variant===2?'stem':
    optionIndex===1?'potato':optionIndex===2?'stem':'epidermis');
  if(grade11 && variant===3) return tissueScene('chloroplast');
  if(grade11 && variant>=4 && variant<=7) return leafExperiment(variant);
  if(grade11 && variant===8) {
    const root=new T.Group(), random=rng(629);
    const glass=new T.MeshPhysicalMaterial({color:0xa5d4d4,transparent:true,opacity:.16,roughness:.12,side:T.DoubleSide,depthWrite:false});
    const tank=new T.Mesh(new T.BoxGeometry(3.1,1.55,1.25),glass);tank.position.set(0,.83,0);root.add(tank);
    const sand=new T.Mesh(new T.BoxGeometry(3,.12,1.18),standard(0x837857));sand.position.y=.09;root.add(sand);
    const water=new T.Mesh(new T.PlaneGeometry(3.05,1.2),glass);water.rotation.x=-Math.PI/2;water.position.y=1.48;root.add(water);
    const leafMat=new T.MeshStandardMaterial({map:leafTexture(51,'green'),color:0xa9c78b,roughness:.7,side:T.DoubleSide});
    const sprigs:T.Group[]=[];
    for(let k=0;k<5;k++) {
      const g=new T.Group();g.position.set(-.85+k*.37,.16,(random()-.5)*.55);root.add(g);sprigs.push(g);
      const h=.76+random()*.38;
      stem([[0,0,0],[.04,h*.4,0],[-.04,h*.75,.02],[.02,h,0]],.014,0x5f843b,g);
      for(let row=1;row<=5;row++) for(let j=0;j<3;j++) {
        const leaf=blade(.2+random()*.12,.052,43+row+j,leafMat,0);
        const joint=new T.Group();joint.position.y=h*row/6;joint.rotation.set(.3*Math.sin(j*2),j*2.094+row*.6,-.85);
        joint.add(leaf);g.add(joint);
      }
    }
    const funnel=new T.Mesh(new T.CylinderGeometry(.12,.69,.57,32,1,true),glass);funnel.position.set(.2,1.32,0);root.add(funnel);
    const tube=new T.Mesh(new T.CylinderGeometry(.16,.16,.98,28,1,true),glass);tube.position.set(.2,2.12,0);root.add(tube);
    const bubbles:T.Mesh[]=[];
    for(let i=0;i<12;i++){const b=new T.Mesh(new T.SphereGeometry(.025+random()*.014,10,8),glass);root.add(b);bubbles.push(b);}
    return {root,update:(time,step)=>{
      sprigs.forEach((g,i)=>{g.rotation.z=Math.sin(time*.8+i)*.035;});
      bubbles.forEach((b,i)=>{const q=(time*.17+i/12)%1;b.position.set(.2+Math.sin(i*2+q*4)*.055,.75+q*1.8,.04);b.visible=step>0;});
    }};
  }
  if(grade11 && variant===6) {
    const model=plantScene('plant');
    const glass=new T.MeshPhysicalMaterial({color:0xa5d4d4,transparent:true,opacity:.13,roughness:.1,side:T.DoubleSide,depthWrite:false});
    const profile=[new T.Vector2(1.16,.08),new T.Vector2(1.16,2.25),new T.Vector2(1.08,2.55),new T.Vector2(.82,2.76),new T.Vector2(0,2.84)];
    const bell=new T.Mesh(new T.LatheGeometry(profile,40),glass);model.root.add(bell);
    return model;
  }
  if(specialId==='g10-act-6-2') return tissueScene('onion');
  if(specialId==='stimulus') {
    const a=plantScene('mimosa'),b=plantScene('plant',mode),root=new T.Group();
    a.root.position.x=-.92;b.root.position.x=.92;
    a.root.scale.setScalar(.82);b.root.scale.setScalar(.82);root.add(a.root,b.root);
    return {root,update:(t,s,n,input)=>{a.update(t,s,n,input);b.update(t,s,n,input);}};
  }
  if(specialId==='auxanometer') return auxanometer();
  if(specialId==='food' || specialId==='g10-act-13-3') return plantScene('plant',mode);
  if(specialId?.startsWith('g10-act-14-')) {
    const type=variant===2?'layering':variant===3?'graft':variant===4?'flower':variant===5?'germination':'plant';
    return plantScene(type,mode);
  }
  return null;
}


