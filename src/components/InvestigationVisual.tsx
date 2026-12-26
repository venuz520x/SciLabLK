import { useReducedMotion } from 'framer-motion';
import type { Profile } from './investigationProfiles';

export function InstrumentVisual({profile,a,b,opposed=false}:{profile:Profile;a:number;b:number;opposed?:boolean}) {
  const reduced=useReducedMotion();
  const kind=profile.kind;
  const line=(x1:number,y1:number,x2:number,y2:number,color='#74d2c0',dash?:string)=> <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2.5" strokeDasharray={dash} strokeLinecap="round"/>;
  const label=(x:number,y:number,s:string)=> <text x={x} y={y} textAnchor="middle" fill="#b6d1d0" fontSize="13">{s}</text>;
  const block=(x:number,y:number,w:number,h:number,c='#52aa9c')=><rect x={x} y={y} width={w} height={h} rx="5" fill={c} stroke="#b4e4d7" strokeWidth="1.5"/>;
  const arrow=(x:number,y:number,dx:number,dy:number,c='#ffc16c')=><g>{line(x,y,x+dx,y+dy,c)}<path d={'M '+(x+dx)+' '+(y+dy)+' l '+(-9*dx/Math.max(1,Math.hypot(dx,dy))+5*dy/Math.max(1,Math.hypot(dx,dy)))+' '+(-9*dy/Math.max(1,Math.hypot(dx,dy))-5*dx/Math.max(1,Math.hypot(dx,dy)))+' l '+(-10*dy/Math.max(1,Math.hypot(dx,dy)))+' '+(10*dx/Math.max(1,Math.hypot(dx,dy)))+' Z'} fill={c}/></g>;
  let drawing:React.ReactNode=null;
  if(kind==='vectors') {
    drawing=<g>
      <rect x="80" y="214" width="480" height="15" rx="4" fill="#36515a"/>
      {block(278,145,84,65)}
      {arrow(362,167,24+a*6,0)}
      {opposed?arrow(278,183,-24-b*6,0,'#65d4bc'):arrow(362,188,24+b*6,0,'#65d4bc')}
      {label(362+24+a*6,150,a+' N')}
      {label(opposed?278-24-b*6:362+24+b*6,opposed?163:211,b+' N')}
    </g>;
  } else if(kind==='friction' && profile.contactArea) {
    const width=45+a*2.3;
    drawing=<g>
      <rect x="55" y="222" width="530" height="17" rx="4" fill="#36515a"/>
      {block(320-width/2,170,width,50)}
      {arrow(320,170,0,-30-b*2,'#ffc16c')}
      {arrow(320-width/2,195,-35-b*3,0,'#65d4bc')}
      {label(320,260,a+' cm²')}
    </g>;
  } else if(kind==='motion'||kind==='force'||kind==='friction') {
    const distance=kind==='motion'?Math.min(390,a*b*6):kind==='force'?Math.min(390,50*a/b):Math.min(390,35*a*b);
    drawing=<g>
      <rect x="55" y="222" width="530" height="17" rx="4" fill="#36515a"/>
      {Array.from({length:21},(_,i)=>line(65+i*25,222,65+i*25, i%5===0?208:215,'#75939a'))}
      <g>
        {block(75,167,75,39)}
        {kind==='friction'?<rect x="76" y="206" width="72" height="15" fill="#57717a"/>:<><circle cx="90" cy="210" r="10" fill="#91aeb1"/><circle cx="134" cy="210" r="10" fill="#91aeb1"/></>}
        {kind==='force'&&arrow(150,177,20+a*4,0)}
        {kind==='friction'&&arrow(75,183,-15-a*b*2,0)}
        {!reduced&&<animateTransform attributeName="transform" type="translate" from="0 0" to={distance+' 0'} dur="3s" fill="freeze"/>}
      </g>
      {reduced&&<g transform={'translate('+distance+' 0)'} opacity=".35">{block(75,167,75,39)}</g>}
      {label(320,270,'m')}
    </g>;
  } else if(kind==='moment') {
    const d=45+b*155;
    drawing=<g>
      <path d="M320 175 L289 231 L351 231 Z" fill="#ad8a52"/>
      <g transform="rotate(0 320 171)">
        {block(83,162,474,14)}{arrow(320+d,92,0,68,'#ffc16c')}
        <circle cx={320+d} cy="167" r="6" fill="#ffc16c"/>
        {!reduced&&<animateTransform attributeName="transform" type="rotate" values="0 320 171;8 320 171;0 320 171" dur="2s" repeatCount="indefinite"/>}
      </g>
      {line(320,198,320+d,198,'#8da9ab','5 5')}{label(320+d/2,217,b+' m')}{label(320+d,78,a+' N')}
    </g>;
  } else if(kind==='pressure'||kind==='buoyancy'||kind==='hydraulic') {
    if(kind==='hydraulic') drawing=<g>
      <path d="M104 80 V222 H516 V80 H404 V193 H162 V80 Z" fill="#385e7e" stroke="#8fb9bf" strokeWidth="3"/>
      {block(101,83,64,15,'#8fa8ac')}{block(401,83,118,15,'#8fa8ac')}
      {arrow(132,33,0,47)}{arrow(460,80,0,-45,'#69d7b9')}
    </g>;
    else drawing=<g>
      <path d="M170 44 V253 H470 V44" fill="#274352" stroke="#90b0b6" strokeWidth="3"/>
      <rect x="173" y={kind==='pressure'?240-a*82:86} width="294" height={kind==='pressure'?10+a*82:164} fill="#397eaa" opacity=".65"/>
      {kind==='pressure'?<>{arrow(410,240-a*82,22+a*b/55,0)}{line(173,240-a*82,470,240-a*82,'#8dc8e4','4 4')}</>
        :<>{block(270,107,100,88,'#9c7950')}{arrow(320,169,0,-20-a*42,'#69d7b9')}{arrow(350,133,0,25+b,'#ffc16c')}</>}
    </g>;
  } else if(kind==='wave'||kind==='sound') {
    const cycles=kind==='wave'?Math.min(6,4/b):Math.min(7,a/100);
    const amplitude=kind==='sound'?12+b*9:45;
    const pts=Array.from({length:181},(_,i)=>{const x=55+i*530/180;const y=155-amplitude*Math.sin(i/180*Math.PI*2*cycles);return x+','+y;}).join(' ');
    drawing=<g>{line(45,155,595,155,'#66848b','5 5')}
      <polyline points={pts} fill="none" stroke="#61d9bd" strokeWidth="3"/>
      {Array.from({length:18},(_,i)=><circle cx={55+i*530/17} cy={155-amplitude*Math.sin(i/17*Math.PI*2*cycles)} r="4" fill="#ffc16c"/>)}
      {label(320,270,kind==='sound'?'Hz · a.u.':'Hz · m')}
    </g>;
  } else if(kind==='lens'||kind==='mirror') {
    const diverge=Boolean(profile.diverging);
    const f=diverge?-a:a, v=Math.abs(b-f)<.001?Infinity:1/(1/f-1/b);
    const scale=235/Math.max(b,Math.min(Math.abs(v),45),a*1.2);
    const cx=320,oy=160,ox=cx-b*scale,iy=kind==='mirror'?cx-v*scale:cx+v*scale;
    const focal=kind==='mirror'?cx-f*scale:cx+f*scale;
    const h=52, imageHeight=Number.isFinite(v)?Math.max(-95,Math.min(95,h*(-v/b))):0;
    drawing=<g>{line(40,oy,600,oy,'#66848b','5 5')}
      <ellipse cx={cx} cy={oy} rx={diverge?5:12} ry="100" fill="#6c9ea9" fillOpacity=".55" stroke="#a8d4da"/>
      {arrow(ox,oy,0,-h)}<circle cx={focal} cy={oy} r="4" fill="#ffc16c"/>{label(focal,oy+20,'F')}
      {line(ox,oy-h,cx,oy-h,'#ffc16c')}
      {Number.isFinite(v)&&Math.abs(iy-320)<290 ? <>
        {line(cx,oy-h,iy,oy-imageHeight,'#65d4bc')}{line(ox,oy-h,cx,oy,'#ffc16c')}
        {line(cx,oy,iy,oy-imageHeight,'#65d4bc',v<0?'5 4':undefined)}
        {arrow(iy,oy,0,-imageHeight,'#65d4bc')}
      </>:line(cx,oy-h,580,oy-h,'#65d4bc')}
    </g>;
  } else if(kind==='refraction') {
    const angle=a*Math.PI/180,r=Math.asin(Math.sin(angle)/b);
    drawing=<g><rect x="55" y="155" width="530" height="110" fill="#385b73" opacity=".7"/>
      {line(55,155,585,155,'#9db8bd')}{line(320,32,320,270,'#a0b4b8','5 5')}
      {line(320-115*Math.sin(angle),155-115*Math.cos(angle),320,155,'#ffc16c')}
      {line(320,155,320+105*Math.sin(r),155+105*Math.cos(r),'#65d4bc')}
    </g>;
  } else if(kind==='mole') {
    drawing=<g><rect x="140" y="60" width="360" height="190" rx="18" fill="#24434b" stroke="#8db1b7"/>
      {Array.from({length:Math.min(80,Math.max(3,Math.round(a/b*25)))},(_,i)=><circle cx={165+(i%10)*34} cy={224-Math.floor(i/10)*22} r="7" fill="#63b9a6" stroke="#b8e4d8"/>)}
    </g>;
  }
  return <svg className="investigation-visual" viewBox="0 0 640 300" role="img" aria-label="Schematic observation">{drawing}</svg>;
}

export function TissueVisual({sample}:{sample:number}) {
  return <svg className="investigation-visual" viewBox="0 0 640 300" role="img" aria-label="Schematic tissue specimen">
    <rect x="55" y="30" width="530" height="240" rx="12" fill="#d5c5bc" opacity=".18" stroke="#9eb2b1"/>
    {sample===0 ? Array.from({length:24},(_,i)=><g key={i}>
      <rect x={78+i%8*61} y={65+Math.floor(i/8)*58} width="58" height="53" rx="12" fill={i%2?'#c58da8':'#d6a1b5'} stroke="#995d7e"/>
      <ellipse cx={107+i%8*61} cy={92+Math.floor(i/8)*58} rx="10" ry="7" fill="#805b8d"/>
    </g>) : sample===1 ? Array.from({length:8},(_,i)=><g key={i}>
      <path d={'M 80 '+(56+i*26)+' Q 290 '+(20+i*26)+' 560 '+(54+i*26)+' Q 305 '+(80+i*26)+' 80 '+(56+i*26)} fill="#c78fa8" stroke="#9e6781"/>
      <ellipse cx={220+i%3*90} cy={54+i*26} rx="15" ry="4" fill="#78557e"/>
    </g>) : sample===2 ? Array.from({length:5},(_,i)=><g key={i} transform={'translate('+(120+i*98)+' '+(105+i%2*80)+')'}>
      {Array.from({length:7},(_,j)=><path key={j} d="M 0 0 Q 18 -15 28 -35 L 36 -44" transform={'rotate('+j*360/7+')'} stroke="#b88ab4" strokeWidth="3" fill="none"/>)}
      <circle r="13" fill="#bc83a6"/><circle r="5" fill="#755887"/>
      <path d="M 8 7 Q 32 22 45 39" fill="none" stroke="#b88ab4" strokeWidth="4"/>
    </g>) : Array.from({length:25},(_,i)=><ellipse key={i} cx={100+i%9*55} cy={65+Math.floor(i/9)*73} rx="22" ry="13" fill="#c394a5" stroke="#996b81"/>)}
  </svg>;
}

export function FoodVisual({test,control}:{test:number;control:boolean}) {
  const color=control?(test===1?'#78a6c7':test===2?'#d9c9a8':'#b9a46d'):test===1?'#8663ad':test===2?'#d56f47':'#344277';
  return <svg className="investigation-visual" viewBox="0 0 640 300" role="img" aria-label="Observed test tube colour">
    <path d="M 240 38 V 225 Q 240 257 275 257 Q 310 257 310 225 V 38" fill="#a5d3d8" fillOpacity=".14" stroke="#9dc5cb" strokeWidth="3"/>
    <path d="M 247 132 Q 275 126 303 132 V 225 Q 303 249 275 249 Q 247 249 247 225 Z" fill={color} opacity=".9"/>
    <ellipse cx="275" cy="132" rx="28" ry="5" fill={color} stroke="#d1dada"/>
    <path d="M 250 52 V 119 M 300 55 V 118" stroke="#e2f0ec" opacity=".6" strokeWidth="4" strokeLinecap="round"/>
    <ellipse cx="275" cy="38" rx="35" ry="6" stroke="#a7ced0" fill="none" strokeWidth="3"/>
  </svg>;
}
