import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { actionsFor, type Tool, type Target } from './benchRecipes';
import MicroLab3D from './MicroLab3D';
import CurriculumLab3D from './CurriculumLab3D';
import type { DepthKind } from './PracticalDepthScene';

const names:Record<Tool,string>={
  scissors:'කතුර / Scissors',tweezers:'අඬුව / Tweezers',dropper:'බිංදු නළය / Dropper',slide:'කදා පත / Slide',
  iodine:'අයඩීන් / Iodine',biuret:'බියුරෙට් / Biuret',sudan:'සුඩාන් III / Sudan III',
  cover:'ආවරණ පත / Coverslip',microscope:'අන්වීක්ෂය / Microscope',focus:'නාභිගත කිරීම / Focus',
  bottle:'බෝතලය / Bottle',stir:'කලතනය / Stirrer',funnel:'පුනීලය / Funnel',filter:'පෙරහන / Filter',
  heater:'තාපකය / Heater',collector:'එකතු බඳුන / Collector',balance:'තරාදිය / Balance',weight:'භාරය / Weight',
  ruler:'පාලකය / Ruler',spring:'දුනු තරාදිය / Spring balance',push:'තල්ලුව / Push',
  lamp:'ආලෝකය / Light',lens:'කාචය / Lens',mirror:'දර්පණය / Mirror',screen:'තිරය / Screen',
  dial:'සැකසුම් බොත්තම / Dial',syringe:'පිස්ටනය / Piston',valve:'කරාමය / Valve',
  magnet:'චුම්බකය / Magnet',card:'කාඩ්පත / Card',rotate:'කරකවන්න / Rotate',probe:'පරීක්ෂණ දණ්ඩ / Probe',
  clock:'කාලමානය / Timer',play:'ආකෘතිය / Model control',shield:'ආවරණය / Shield',paper:'කඩදාසි / Paper',
  tube:'නළය / Tube',water:'ජලය / Water',plant:'ශාක නියැදිය / Plant sample',observe:'නිරීක්ෂණ කාචය / Observe'
};
const metal='#a9bbc0',edge='#526970',glass='#a9d9d5',amber='#e8aa61',green='#4b9b58';

function ToolArt({tool}:{tool:Tool}) {
  const stroke={stroke:metal,strokeWidth:2.5,strokeLinecap:'round' as const,strokeLinejoin:'round' as const};
  const line=(d:string,color=metal,w=2.5)=><path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"/>;
  switch(tool) {
    case 'iodine': case 'biuret': case 'sudan': {
      const color=tool==='iodine'?'#9b642d':tool==='biuret'?'#7a65a7':'#bc6549';
      return <g>
        <path d="M 15 4 H 25 V 12 Q 31 15 31 21 V 34 Q 20 38 9 34 V 21 Q 9 15 15 12 Z" fill={glass} fillOpacity=".52" {...stroke}/>
        <path d="M 11 22 Q 20 20 29 22 V 33 Q 20 36 11 33 Z" fill={color}/>
        <rect x="13" y="2" width="14" height="7" rx="2" fill={color} stroke={metal}/>
        <rect x="11" y="17" width="18" height="10" rx="1" fill="#d9d8c5"/>
        <text x="20" y="24.5" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#37474b">{tool==='iodine'?'I₂':tool==='biuret'?'B':'S III'}</text>
      </g>;
    }
    case 'scissors': return <g>{line('M 12 27 L 31 7 M 19 29 L 8 8')}<ellipse cx="10" cy="31" rx="5" ry="6" fill="none" stroke="#65bca7" strokeWidth="3"/><ellipse cx="22" cy="32" rx="5" ry="6" fill="none" stroke="#65bca7" strokeWidth="3"/><circle cx="17" cy="21" r="2.5" fill={amber}/></g>;
    case 'tweezers': return <g>{line('M 8 34 Q 15 17 31 5 M 12 36 Q 23 20 34 9',metal,3)}{line('M 10 30 L 16 33',edge,3)}</g>;
    case 'dropper': return <g transform="rotate(30 20 20)"><rect x="14" y="2" width="12" height="13" rx="6" fill="#546f77"/><path d="M 15 14 H 25 L 23 30 L 20 37 L 17 30 Z" fill={glass} fillOpacity=".5" {...stroke}/><path d="M 18 23 H 23 L 20 33 Z" fill="#63bfce"/></g>;
    case 'slide': case 'cover': case 'card': case 'paper': return <g transform="rotate(-12 20 20)"><rect x={tool==='cover'?9:3} y={tool==='cover'?9:12} width={tool==='cover'?22:34} height={tool==='cover'?22:16} rx="2" fill={tool==='card'||tool==='paper'?'#d4c5a0':glass} fillOpacity=".65" stroke={metal} strokeWidth="1.8"/>{line('M 7 16 L 30 16','#e3f3ed',1.5)}</g>;
    case 'focus': case 'dial': return <g><circle cx="20" cy="20" r="15" fill="#37545c" stroke={metal} strokeWidth="2"/>{Array.from({length:12},(_,i)=><path key={i} d="M 20 5 V 9" stroke={metal} strokeWidth="2" transform={'rotate('+i*30+' 20 20)'}/>)}{line('M 20 20 L 25 11',amber,3)}<circle cx="20" cy="20" r="3" fill={metal}/></g>;
    case 'microscope': return <g>{line('M 22 12 Q 35 19 26 32 L 14 34',metal,5)}<path d="M 8 34 H 33 L 36 38 H 5 Z" fill="#69878c"/><path d="M 12 3 L 22 8 L 16 22 L 6 17 Z" fill="#789d9e" {...stroke}/>{line('M 11 25 H 24',metal,3)}<circle cx="26" cy="16" r="4" fill={amber}/></g>;
    case 'bottle': case 'water': return <g><path d="M 15 4 H 25 V 12 Q 30 15 30 20 V 34 Q 20 38 10 34 V 20 Q 10 15 15 12 Z" fill={glass} fillOpacity=".45" {...stroke}/><rect x="14" y="2" width="12" height="6" rx="2" fill="#648f93"/><path d="M 11 24 Q 20 21 29 24 V 33 Q 20 36 11 33 Z" fill="#5bafc0"/></g>;
    case 'funnel': case 'filter': return <g><path d="M 3 8 Q 20 3 37 8 L 24 23 L 23 36 L 18 38 L 17 23 Z" fill={glass} fillOpacity=".5" {...stroke}/>{tool==='filter'&&<path d="M 8 10 L 32 10 L 20 22 Z" fill="#d3c59b"/>}</g>;
    case 'stir': case 'probe': return <g>{line('M 8 35 L 31 4',glass,5)}{line('M 10 32 L 30 5','#e4f3ea',1.3)}</g>;
    case 'heater': return <g><rect x="4" y="26" width="32" height="10" rx="3" fill="#647e81" {...stroke}/>{line('M 12 23 Q 7 17 13 11 M 20 23 Q 15 15 21 7 M 28 23 Q 23 17 29 11',amber,2)}</g>;
    case 'collector': case 'tube': return <g><path d="M 10 4 H 30 L 28 31 Q 20 38 12 31 Z" fill={glass} fillOpacity=".4" {...stroke}/><path d="M 13 25 H 27 L 26 31 Q 20 35 14 31 Z" fill="#69b7c4"/></g>;
    case 'balance': return <g><path d="M 5 26 H 35 L 32 36 H 8 Z" fill="#66868a" {...stroke}/>{line('M 20 25 V 8 M 7 12 H 33 M 7 12 L 3 22 H 12 Z M 33 12 L 28 22 H 37 Z',metal,2)}</g>;
    case 'weight': return <g><path d="M 12 12 H 28 L 34 34 H 6 Z" fill="#75898d" {...stroke}/><circle cx="20" cy="8" r="5" fill="none" stroke={metal} strokeWidth="3"/></g>;
    case 'ruler': return <g transform="rotate(-35 20 20)"><rect x="2" y="13" width="36" height="14" rx="2" fill="#bc9961"/>{Array.from({length:8},(_,i)=><path key={i} d={'M '+(5+i*4)+' 13 v '+(i%2?5:9)} stroke="#514936" strokeWidth="1.4"/>)}</g>;
    case 'spring': return <g transform="rotate(30 20 20)"><rect x="12" y="6" width="16" height="25" rx="5" fill={glass} fillOpacity=".35" {...stroke}/>{line('M 20 2 V 8 L 15 11 L 25 14 L 15 17 L 25 20 L 15 23 L 20 27 V 32 Q 29 39 21 39',amber,2)}</g>;
    case 'push': return <g><rect x="15" y="12" width="21" height="19" rx="3" fill="#66868a"/>{line('M 2 21 H 14 M 9 15 L 15 21 L 9 27',amber,3)}</g>;
    case 'lamp': return <g><path d="M 4 12 L 18 6 L 24 21 L 10 27 Z" fill="#69878c" {...stroke}/>{line('M 25 10 L 36 5 M 28 16 H 39 M 27 22 L 37 28',amber,2.5)}</g>;
    case 'lens': case 'mirror': return <g><ellipse cx="20" cy="18" rx={tool==='lens'?8:4} ry="14" fill={glass} fillOpacity=".65" {...stroke}/>{line('M 20 32 V 36 M 10 37 H 30',metal,3)}</g>;
    case 'screen': return <g><rect x="5" y="4" width="30" height="24" rx="3" fill="#9dbab9" {...stroke}/>{line('M 20 28 V 36 M 10 37 H 30',metal,3)}</g>;
    case 'syringe': return <g transform="rotate(-35 20 20)"><rect x="12" y="12" width="16" height="19" rx="2" fill={glass} fillOpacity=".5" {...stroke}/>{line('M 20 3 V 12 M 12 3 H 28 M 20 31 V 38',metal,3)}</g>;
    case 'valve': return <g>{line('M 3 24 H 37',metal,7)}<circle cx="20" cy="23" r="7" fill="#6b8589"/>{line('M 20 17 V 8 M 11 8 H 29',amber,3)}</g>;
    case 'shield': return <g><path d="M 5 5 H 35 V 25 Q 26 35 20 38 Q 10 33 5 25 Z" fill={glass} fillOpacity=".4" {...stroke}/>{line('M 11 10 L 26 25','#d5e8df',2)}</g>;
    case 'plant': return <g>{line('M 19 37 Q 20 20 22 6',green,3)}<path d="M 20 24 Q 2 23 5 8 Q 18 7 20 24 M 21 17 Q 23 1 37 3 Q 37 16 21 17" fill="#5a9f5c" stroke="#9dc58b" strokeWidth="1.3"/></g>;
    case 'clock': return <g><circle cx="20" cy="22" r="14" fill="#38575e" {...stroke}/>{line('M 20 22 V 12 M 20 22 L 28 26 M 16 3 H 24 M 20 3 V 8',amber,2.5)}</g>;
    case 'magnet': return <g>{line('M 8 9 V 24 Q 8 35 20 35 Q 32 35 32 24 V 9','#c77061',8)}{line('M 8 6 V 14 M 32 6 V 14',metal,8)}</g>;
    default: return <g><circle cx="17" cy="17" r="11" fill={glass} fillOpacity=".35" {...stroke}/>{line('M 25 25 L 35 35',amber,4)}</g>;
  }
}

type Point=[number,number];
type Family='micro'|'food'|'separation'|'mechanics'|'optics'|'waves'|'plant'|'anatomy'|'model';
function familyFor(grade:10|11,lesson:string,id:string):Family {
  if((grade===11&&['0','1','2','3','33'].includes(id))||(grade===10&&(/^g10-act-6-[12]$/.test(id)||id==='micro')))return 'micro';
  if(grade===10&&lesson==='g10-1'&&id!=='g10-act-1-4')return 'food';
  if(grade===11&&lesson==='g11-3')return 'separation';
  if(grade===11&&lesson==='g11-5')return 'optics';
  if(grade===11&&lesson==='g11-4')return 'waves';
  if((grade===10&&['g10-2','g10-4','g10-5','g10-9','g10-11','g10-12','g10-15'].includes(lesson)) )return 'mechanics';
  if((grade===11&&lesson==='g11-2')||(grade===10&&lesson==='g10-14')||['stimulus','auxanometer','food','o2','co2'].includes(id))return 'plant';
  if((grade===11&&lesson==='g11-6')||grade===10&&['g10-8','g10-13'].includes(lesson))return 'anatomy';
  return 'model';
}
const common:Record<Target,Point>={
  source:[125,133],prep:[215,169],drop:[316,133],slide:[302,251],cover:[372,248],scope:[544,152],focus:[594,167],
  vessel:[320,229],reagent:[205,143],mix:[329,205],filter:[328,132],collector:[482,260],heat:[320,276],
  scale:[494,275],track:[337,266],load:[308,206],surface:[230,260],pivot:[355,241],
  left:[193,222],right:[490,222],light:[133,135],lens:[354,171],screen:[523,172],
  wave:[328,167],model:[345,189],plant:[158,174],chamber:[326,186],valve:[440,220],tube:[403,152],sample:[302,204]
};
const microPoints:Partial<Record<Target,Point>>={source:[122,193],prep:[149,189],drop:[302,250],slide:[297,254],cover:[347,250],scope:[515,192],focus:[555,141]};
function Leaf({x,y,cut=false}:{x:number;y:number;cut?:boolean}) {
  return <g transform={'translate('+x+' '+y+') rotate(-12)'}>
    <path d="M 0 46 Q -38 23 -49 -9 Q -60 -39 -34 -48 Q -14 -56 0 -38 Q 25 -57 45 -38 Q 64 -19 42 8 Q 23 31 0 46 Z" fill="url(#leaf)" stroke="#618b54" strokeWidth="1.5"/>
    {Array.from({length:7},(_,i)=><g key={i} stroke="#a1b978" strokeWidth=".8" opacity=".65" fill="none">
      <path d={'M 0 '+(34-i*10)+' Q '+(-18-i*3)+' '+(26-i*10)+' '+(-22-i*4)+' '+(12-i*8)}/>
      <path d={'M 0 '+(34-i*10)+' Q '+(18+i*3)+' '+(23-i*10)+' '+(23+i*4)+' '+(10-i*8)}/>
    </g>)}
    <path d="M -2 56 Q 3 15 0 -37" fill="none" stroke="#b3c58a" strokeWidth="2.7"/>
    {cut&&<path d="M 9 9 L 26 4 L 29 18 L 12 24 Z" fill="#a9c37b" stroke="#d9dcb1" strokeDasharray="3 2"/>}
  </g>;
}
function Scope({focused}:{focused:boolean}) {
  return <g transform="translate(468 50)">
    <path d="M 29 201 Q 110 194 100 111 Q 97 76 65 63" fill="none" stroke="#627b80" strokeWidth="19"/>
    <path d="M 30 198 Q 107 190 98 112" fill="none" stroke="#93a9aa" strokeWidth="4" opacity=".7"/>
    <path d="M 15 205 L 105 193 L 123 205 L 31 220 Z" fill="url(#steel)" stroke={edge}/>
    <path d="M 31 220 L 123 205 V 214 L 32 229 L 15 214 V 205 Z" fill="#40575e" stroke={edge}/>
    <path d="M 29 141 L 84 132 L 96 141 L 40 153 Z" fill="#394d52" stroke={metal}/>
    <path d="M 35 63 L 54 68 L 45 105 L 24 101 Z" fill="url(#steel)" stroke={edge}/>
    <path d="M 24 100 L 45 104 L 41 116 L 21 111 Z" fill="#455a60"/>
    <path d="M 29 112 L 35 113 L 32 132 L 25 131 Z" fill="url(#steel)"/>
    <path d="M 43 16 L 62 22 L 53 70 L 32 65 Z" fill="url(#steel)" stroke={edge}/>
    <path d="M 45 8 L 66 14 L 62 24 L 42 18 Z" fill="#354950" stroke={metal}/>
    <circle cx="87" cy="91" r="13" fill="#394e54" stroke={metal} strokeWidth="2"/>
    <circle cx="87" cy="91" r="7" fill="#667c80" stroke="#a0b2b2"/>
    <ellipse cx="53" cy="181" rx="15" ry="5" fill={focused?'#a6dfb8':'#698b91'} opacity=".85"/>
  </g>;
}
function MicroScene({done,activity,specimen,prepared,working}:{done:number;activity:string;specimen:number;prepared:boolean;working:Tool|null}) {
  const section=activity==='2'||(activity==='0'&&specimen===2),animal=activity==='33'||activity==='g10-act-6-1';
  return <>
    <path d="M 50 207 L 394 188 L 437 301 L 64 318 Z" fill="#203c43" stroke="#47636a"/>
    {prepared ? <g><path d="M 69 141 L 151 130 L 177 153 L 94 166 Z" fill="url(#glass)" stroke="#a6c7c4" strokeWidth="2"/><ellipse cx="123" cy="148" rx="17" ry="6" fill={animal?'#b899a8':'#8eac72'} opacity=".8"/></g> :
      section ? <g transform="translate(83 119)"><path d="M 0 22 L 53 3 L 76 18 L 24 43 Z" fill="#70965c" stroke="#a8be85"/><ellipse cx="26" cy="33" rx="22" ry="10" fill="#bfcb8b" stroke="#72925b"/><ellipse cx="26" cy="33" rx="12" ry="5" fill="#e0d7a7"/></g> :
      activity==='g10-act-6-2'||(activity==='0'&&specimen===1) ? <g transform="translate(79 109)"><path d="M 12 26 Q 35 0 62 26 Q 84 56 45 76 Q 7 70 3 46 Z" fill="#c9a9b9" stroke="#dfcbd2"/><path d="M 34 16 Q 31 1 39 -6 L 46 17" fill="#a0a77a"/><path d="M 20 24 Q 6 49 39 72 M 36 17 Q 22 53 43 72 M 55 23 Q 72 50 46 72" fill="none" stroke="#a796ad" opacity=".7"/></g> : <Leaf x={120} y={178} cut={done>0||working==='scissors'}/>}
    {!prepared&&done>=2&&<path d="M 166 174 Q 180 158 199 178 Q 181 176 168 195 Z" fill="#bfd394" fillOpacity=".75" stroke="#d1d7a7"/>}
    <path d="M 216 251 L 357 237 L 399 258 L 254 276 Z" fill="url(#glass)" stroke="#a6c7c4" strokeWidth="1.6"/>
    <path d="M 254 276 L 399 258 V 262 L 254 281 L 216 256 V 251 Z" fill="#698d91" opacity=".6"/>
    {done>=3&&<ellipse cx="304" cy="253" rx="15" ry="5" fill="#8bcbd4" opacity=".8" stroke="#c7e7df"/>}
    {done>=4&&<path d="M 293 251 Q 306 244 319 251 L 314 256 L 291 258 Z" fill="#a9c482" stroke="#c9d99f"/>}
    {done>=5&&<path d="M 290 248 L 316 245 L 329 252 L 302 256 Z" fill="url(#glass)" stroke="#d0e4dc" strokeWidth="1.5"/>}
    <Scope focused={done>=7}/>
    {done>=6&&<path d="M 490 191 L 530 186 L 544 191 L 500 198 Z" fill="url(#glass)" stroke="#d1e4de"/>}
    {(prepared?done>=2:done>=7)&&<g>
      <circle cx="409" cy="76" r="54" fill="#d0d6a3" stroke="#6b8d80" strokeWidth="5"/>
      <svg x="360" y="27" width="98" height="98" viewBox="0 0 200 200" overflow="hidden" style={{clipPath:'circle(49%)',filter:(prepared?done<3:done<8)?'blur(2px)':undefined}}>
        <MicroscopeCells activity={activity} specimen={specimen}/>
      </svg>
    </g>}
  </>;
}

function MicroscopeCells({activity,specimen}:{activity:string;specimen:number}) {
  const animal=activity==='g10-act-6-1'||activity==='33';
  const tissue=activity==='33',stem=activity==='2',micro=activity==='micro';
  if(activity==='0'&&specimen===0) {
    const point=(c:number,r:number):Point=>[c*34+Math.sin(c*7+r*3)*5,r*35+Math.cos(c*3-r*5)*5];
    const edgePath=(a:Point,b:Point,bend:number)=>' Q '+((a[0]+b[0])/2+bend)+' '+((a[1]+b[1])/2-bend)+' '+b[0]+' '+b[1];
    return <g><rect width="200" height="200" fill="#e1dfb7"/>
      {Array.from({length:49},(_,i)=>{
        const c=i%7-1,r=Math.floor(i/7)-1;
        const a=point(c,r),b=point(c+1,r),d=point(c,r+1),e=point(c+1,r+1);
        const path='M '+a.join(' ')+edgePath(a,b,3)+edgePath(b,e,-3)+edgePath(e,d,-3)+edgePath(d,a,3)+' Z';
        return <g key={i}><path d={path} fill={i%3===0?'#b5c78d':'#c4d19e'} fillOpacity=".52" stroke="#788e62" strokeWidth="1.35"/>
          <ellipse cx={(a[0]+e[0])/2+4} cy={(a[1]+e[1])/2-3} rx="2.7" ry="4" fill="#788760" opacity=".6"/>
        </g>;
      })}
      {[ [64,67,24],[139,125,-26],[42,151,47] ].map(([x,y,angle],i)=><g key={i} transform={'translate('+x+' '+y+') rotate('+angle+')'}>
        <ellipse rx="10" ry="16" fill="#d5dbaf" stroke="#76895d"/>
        <path d="M -1 -14 Q -15 -10 -9 7 Q -6 15 -1 14 Q -6 2 -1 -14 Z M 1 -14 Q 15 -10 9 7 Q 6 15 1 14 Q 6 2 1 -14 Z" fill="#749853" stroke="#597746"/>
        <path d="M 0 -10 Q -3 0 0 10 Q 3 0 0 -10" fill="#e4e3bd"/>
      </g>)}
    </g>;
  }
  if(activity==='0'&&specimen===1)return <g>
    <rect width="200" height="200" fill="#e3d9bd"/>
    {Array.from({length:45},(_,i)=>{const x=12+i%7*30+Math.sin(i*4)*5,y=14+Math.floor(i/7)*31;return <g key={i}>
      <ellipse cx={x} cy={y} rx="17" ry="15" fill="#d1c7a6" fillOpacity=".45" stroke="#a49b78"/>
      <ellipse cx={x+2} cy={y} rx="5" ry="7" fill="#b7a988" stroke="#97876b"/>
    </g>;})}
  </g>;
  if(micro) return <g>
    <rect width="200" height="200" fill="#d3e0b8"/>
    {Array.from({length:5},(_,i)=>{const x=33+i%3*64,y=43+Math.floor(i/3)*88;return <g key={i} transform={'translate('+x+' '+y+') rotate('+(i*43-30)+')'}>
      {specimen===2?<path d="M -19 0 Q -24 -17 -7 -20 Q 7 -28 16 -13 Q 27 -7 18 8 Q 12 25 -4 18 Q -22 20 -19 0 Z" fill="#9fb483" stroke="#648462"/>:
        <ellipse rx={specimen===3?13:15} ry={specimen===3?27:23} fill={specimen===0?'#7ca75d':'#9ab47c'} stroke="#627d59" strokeWidth="2"/>}
      <circle r="5" fill="#728254"/>{specimen===0&&<path d="M -5 -19 Q -15 -32 -12 -39 M 5 -19 Q 15 -32 12 -39" fill="none" stroke="#66895c" strokeWidth="2"/>}
      {specimen===3&&Array.from({length:16},(_,j)=><path key={j} d="M 0 -24 L 2 -30" stroke="#648462" transform={'rotate('+j*22.5+') scale(.65 1)'}/>)}
      {specimen===1&&<path d="M 0 -22 Q 9 -35 3 -42" fill="none" stroke="#66895c" strokeWidth="2"/>}
    </g>;})}
  </g>;
  if(stem||(activity==='0'&&specimen===2)) return <g>
    <rect width="200" height="200" fill="#d5d8a5"/><circle cx="100" cy="100" r="87" fill="#b5c588" stroke="#6e895f" strokeWidth="4"/>
    {Array.from({length:13},(_,i)=>{const t=i*Math.PI*2/13;return <g key={i} transform={'translate('+(100+66*Math.cos(t))+' '+(100+66*Math.sin(t))+') rotate('+i*360/13+')'}>
      <ellipse rx="12" ry="16" fill="#91a87b" stroke="#657f61" strokeWidth="2"/><ellipse rx="5" ry="9" fill="#b18472"/>
    </g>;})}
  </g>;
  if(animal) return <g>
    <rect width="200" height="200" fill="#d8c5d5"/>
    {Array.from({length:18},(_,i)=>{const x=15+i%5*42+(Math.floor(i/5)%2)*9,y=18+Math.floor(i/5)*51;return <g key={i} transform={'translate('+x+' '+y+') rotate('+i*29+')'}>
      {tissue&&specimen===1?<ellipse rx="8" ry="25" fill="#be8ba2" stroke="#945e79"/>:
        tissue&&specimen===2?<><path d="M -20 -10 L 0 -3 L 18 -20 M 0 -3 L 14 18 M 0 -3 L -15 15" stroke="#9e718c" strokeWidth="3" fill="none"/><circle r="8" fill="#be8ba2"/></>:
        <path d="M -18 -6 Q -14 -21 3 -17 Q 23 -13 19 5 Q 11 22 -8 15 Q -24 10 -18 -6 Z" fill="#c798ae" fillOpacity=".8" stroke="#a57590" strokeWidth="1.3"/>}
      <ellipse rx="4" ry="5" fill="#795677"/>
    </g>;})}
  </g>;
  const small=activity==='1'||activity==='3',cols=small?11:6,rows=small?11:5,w=200/cols,h=200/rows;
  return <g><rect width="200" height="200" fill="#d0d6a3"/>
    {Array.from({length:cols*rows},(_,i)=>{const x=(i%cols)*w,y=Math.floor(i/cols)*h;return <g key={i} transform={'translate('+x+' '+y+')'}>
      <path d={'M 1 2 Q '+w*.45+' -1 '+(w-1)+' 1 L '+(w-2)+' '+(h-1)+' Q '+w*.45+' '+(h+2)+' 1 '+(h-1)+' Z'} fill={i%3===0?'#acbf86':'#b9ca95'} stroke="#778d62" strokeWidth="1.2"/>
      <ellipse cx={w*.47} cy={h*.5} rx={w*.12} ry={h*.15} fill="#74865f"/>
      {activity==='3'&&Array.from({length:5},(_,j)=><ellipse key={j} cx={w*(.2+j%3*.3)} cy={h*(.23+Math.floor(j/3)*.5)} rx={w*.1} ry={h*.1} fill="#50854b"/>)}
    </g>;})}
    {activity==='0'&&<g transform="translate(115 91) rotate(22)"><ellipse cx="-4" rx="5" ry="13" fill="#799e59" stroke="#526e48"/><ellipse cx="4" rx="5" ry="13" fill="#799e59" stroke="#526e48"/></g>}
  </g>;
}

export function MicroscopeView({activity,specimen}:{activity:string;specimen:number}) {
  return <svg className="investigation-visual" viewBox="0 0 640 300" role="img" aria-label="Microscope field">
    <svg x="215" y="15" width="210" height="270" viewBox="0 0 200 200">
      <defs><clipPath id="field-circle"><circle cx="100" cy="100" r="94"/></clipPath></defs>
      <g clipPath="url(#field-circle)"><MicroscopeCells activity={activity} specimen={specimen}/></g>
      <circle cx="100" cy="100" r="95" fill="none" stroke="#66888a" strokeWidth="4"/>
    </svg>
  </svg>;
}

function GeneralScene({family,done}:{family:Family;done:number}) {
  const vessel=(x:number,y:number,level:number)=><g transform={'translate('+x+' '+y+')'}>
    <path d="M 0 0 L 5 66 Q 29 74 54 65 L 59 0" fill="url(#glass)" stroke="#9bbab9" strokeWidth="2"/>
    {level>0&&<path d={'M 4 '+(65-level)+' Q 30 '+(60-level)+' 55 '+(65-level)+' L 52 65 Q 27 72 7 65 Z'} fill="#56a9b7" opacity=".65"/>}
    <ellipse cx="29" cy="0" rx="30" ry="5" fill="none" stroke="#bad3ce" strokeWidth="2"/>
  </g>;
  if(family==='food'||family==='separation')return <>
    <path d="M 120 268 L 510 268 L 543 293 L 92 293 Z" fill="#3b555c" stroke="#61777b"/>
    {vessel(150,159,done>0?31:0)}{vessel(300,159,done>1?36:0)}{vessel(462,159,done>2?28:0)}
    {family==='separation'&&<g><path d="M 310 95 L 351 95 L 334 143 L 329 159 H 322 L 320 143 Z" fill="url(#glass)" stroke={metal} strokeWidth="2"/>{done>0&&<path d="M 314 104 L 347 104 L 329 136 Z" fill="#c8ba91"/>}</g>}
    {done>1&&<path d="M 309 184 Q 325 178 346 183" fill="none" stroke={amber} strokeWidth="3"/>}
  </>;
  if(family==='optics')return <>
    <path d="M 80 261 H 595 L 620 281 H 61 Z" fill="#405a61" stroke="#71888b"/>
    <path d="M 98 240 H 576" stroke={metal} strokeWidth="5"/>
    <g transform="translate(132 165)"><path d="M 0 0 L 36 -12 L 42 15 L 6 27 Z" fill="#70898a" stroke={metal}/><path d="M 16 22 V 74" stroke={metal} strokeWidth="5"/></g>
    <ellipse cx="355" cy="169" rx="14" ry="69" fill="url(#glass)" stroke="#a5d2c9" strokeWidth="2"/>
    <path d="M 355 234 V 246 M 333 247 H 379" stroke={metal} strokeWidth="4"/>
    <path d="M 513 107 L 551 116 V 220 L 513 211 Z" fill="#a3b7b3" stroke={metal}/>
    {done>0&&<path d="M 166 177 L 340 157" stroke={amber} strokeWidth="2.5" filter="url(#glow)"/>}
    {done>2&&<path d="M 366 157 L 525 183" stroke="#70dac0" strokeWidth="2.5" filter="url(#glow)"/>}
  </>;
  if(family==='mechanics')return <>
    <path d="M 72 244 L 565 244 L 606 270 L 44 270 Z" fill="#425c62" stroke="#71888b"/>
    <path d="M 100 239 H 544" stroke={metal} strokeWidth="4"/>
    {Array.from({length:22},(_,i)=><path key={i} d={'M '+(105+i*20)+' 245 v '+(i%5===0?10:5)} stroke="#a6b4b1"/>)}
    <path d="M 250 206 L 330 196 L 356 213 L 273 227 Z" fill="#b58b58" stroke="#dfbd85"/>
    <path d="M 273 227 L 356 213 V 233 L 273 245 L 250 222 V 206 Z" fill="#806740" stroke="#aa9066"/>
    <path d="M 356 217 L 420 209" stroke={metal} strokeWidth="3"/>
    <g transform="translate(415 185) rotate(75)"><ToolArt tool="spring"/></g>
    {done>1&&<g fill="#687c80" stroke={metal}><path d="M 274 201 L 300 197 L 311 205 L 283 210 Z"/><path d="M 283 210 L 311 205 V 211 L 283 216 Z"/></g>}
  </>;
  if(family==='waves')return <>
    <rect x="95" y="96" width="475" height="144" rx="12" fill="#193941" stroke="#57777b" strokeWidth="2"/>
    {Array.from({length:20},(_,i)=><path key={i} d={'M '+(110+i*23)+' 106 V 230'} stroke="#31525a"/>)}
    <path d={'M '+Array.from({length:161},(_,i)=>(105+i*2.8)+' '+(168+Math.sin(i/160*Math.PI*2*(done>1?4:2))*(done>0?42:20))).join(' L ')} stroke="#6ad2b5" strokeWidth="3" fill="none"/>
  </>;
  if(family==='plant')return <g transform="translate(212 67) scale(3.4)"><ToolArt tool="plant"/></g>;
  if(family==='anatomy')return <>
    <ellipse cx="336" cy="277" rx="124" ry="15" fill="#263e45"/>
    <path d="M 292 255 H 382 L 394 268 H 278 Z" fill="url(#steel)" stroke={edge}/>
    <g transform={'translate(330 166) rotate('+(done*8-18)+')'}>
      <ellipse rx="67" ry="89" fill="#728f79" fillOpacity=".5" stroke="#9ab29b" strokeWidth="2"/>
      {Array.from({length:9},(_,i)=><ellipse key={i} cx={Math.sin(i*2.4)*37} cy={Math.cos(i*2.4)*58} rx={14+i%3*4} ry={18+i%2*8} fill={i%2?'#a87975':'#a8ad7d'} stroke="#d0b69c" strokeWidth="1.5" opacity=".85"/>)}
    </g>
  </>;
  return <><ellipse cx="330" cy="258" rx="145" ry="18" fill="#263e45"/><path d="M 224 247 L 420 247 L 440 260 L 205 260 Z" fill="url(#steel)" stroke={edge}/>
    <g transform={'translate(330 165) rotate('+done*10+')'}>{Array.from({length:12},(_,i)=><circle key={i} cx={Math.cos(i*Math.PI/6)*65} cy={Math.sin(i*Math.PI/6)*65} r="11" fill={i%2?'#6d9c9a':'#bc9d70'} stroke={metal}/>)}<circle r="28" fill="#55767b" stroke={metal} strokeWidth="2"/></g></>;
}

export default function InteractiveBench({grade,lesson,activity,lang,kind,variant,mode,specimen=0,onComplete}:{grade:10|11;lesson:string;activity:string;lang:'si'|'en';kind:DepthKind;variant:number;mode?:string;specimen?:number;onComplete:()=>void}) {
  const actions=useMemo(()=>actionsFor(grade,lesson,activity,specimen),[grade,lesson,activity,specimen]);
  const family=familyFor(grade,lesson,activity);
  const [done,setDone]=useState(0),[selected,setSelected]=useState<Tool|null>(null);
  const [busy,setBusy]=useState(false),[wrong,setWrong]=useState(false);
  const [threeReady,setThreeReady]=useState(false);
  const [turn,setTurn]=useState(0);
  const [cutValue,setCutValue]=useState(0);
  const cutDrag=useRef(false);
  const [pullValue,setPullValue]=useState(0);
  const pullDrag=useRef<number|null>(null);
  const turnDrag=useRef<{x:number;distance:number}|null>(null);
  const turned=useRef(false);
  const [ghost,setGhost]=useState<{tool:Tool;x:number;y:number}|null>(null);
  const scene=useRef<SVGSVGElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const drag=useRef<{x:number;y:number;tool:Tool;moved:boolean}|null>(null),suppress=useRef(false);
  const id=useId().replace(/:/g,'');
  const current=actions[done];
  const cutting=Boolean(current?.tool==='scissors'&&current.target==='source'&&selected==='scissors');
  const pulling=Boolean(current?.tool==='tweezers'&&current.target==='prep'&&selected==='tweezers');
  const prepared=actions[0]?.tool==='slide';
  const direct=current&&['focus','dial','valve','clock','play','observe','rotate'].includes(current.tool);
  const tools=[...new Set(actions.map(a=>a.tool))];
  const point=(target:Target):Point=>family==='micro'?(microPoints[target]??common[target]):common[target];
  const finish=(tool:Tool,target:Target)=>{
    if(busy||!current)return;
    if(tool!==current.tool||target!==current.target){setWrong(true);setSelected(null);return;}
    setWrong(false);setSelected(tool);setBusy(true);
    timer.current=setTimeout(()=>{
      const next=done+1;setDone(next);setBusy(false);setSelected(null);setCutValue(0);setPullValue(0);cutDrag.current=false;pullDrag.current=null;
      if(next===actions.length)onComplete();
    },750);
  };
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  const hit=(x:number,y:number):Target|null=>{
    const rect=scene.current?.getBoundingClientRect();if(!rect||!current)return null;
    const sx=(x-rect.left)/rect.width*680,sy=(y-rect.top)/rect.height*310;
    const [tx,ty]=point(current.target);
    return Math.hypot(sx-tx,sy-ty)<42?current.target:null;
  };
  const reset=()=>{if(timer.current)clearTimeout(timer.current);setDone(0);setSelected(null);setBusy(false);setWrong(false);setGhost(null);setTurn(0);setCutValue(0);setPullValue(0);cutDrag.current=false;pullDrag.current=null;turned.current=false;};
  return <div className="hands-bench">
    <div className="hands-top"><div className="hands-progress" aria-label={lang==='si'?'ප්‍රගතිය':'Progress'}>
      {actions.map((_,i)=><i key={i} className={i<done?'complete':i===done?'current':''}/>)}
    </div><button className="hands-reset" onClick={reset} aria-label={lang==='si'?'බංකුව නැවත සකසන්න':'Reset bench'}><RotateCcw size={16}/></button></div>
    <div className="hands-stage">
    {family==='micro'&&<MicroLab3D done={done} turn={turn} working={busy?current?.tool??null:null} prepared={prepared} activity={activity} specimen={specimen} onReady={setThreeReady}/>}
    {family!=='micro'&&<CurriculumLab3D kind={kind} variant={variant} grade={grade} activity={activity} mode={mode} specimen={specimen} turn={turn} progress={done/Math.max(1,actions.length)} increment={1/Math.max(1,actions.length)} working={busy} onReady={setThreeReady}/>}
    <svg ref={scene} className="hands-scene" viewBox="0 0 680 310" role="group" aria-label={lang==='si'?'අන්තර්ක්‍රියාකාරී විද්‍යා බංකුව':'Interactive laboratory bench'}>
      <defs>
        <linearGradient id="steel" x1="0" x2=".8" y1="0" y2="1"><stop stopColor="#d0ddda"/><stop offset=".28" stopColor="#819a9c"/><stop offset=".53" stopColor="#a5b8b7"/><stop offset="1" stopColor="#526b72"/></linearGradient>
        <linearGradient id="glass"><stop stopColor="#b6e3de" stopOpacity=".46"/><stop offset=".18" stopColor="#7faeae" stopOpacity=".13"/><stop offset=".75" stopColor="#b6e3de" stopOpacity=".2"/><stop offset="1" stopColor="#d6eee4" stopOpacity=".5"/></linearGradient>
        <radialGradient id="leaf" cx=".3" cy=".25" r=".9"><stop stopColor="#83ac65"/><stop offset=".45" stopColor="#477f46"/><stop offset="1" stopColor="#254d34"/></radialGradient>
        <linearGradient id="bench" x2=".2" y2="1"><stop stopColor="#3c555b"/><stop offset=".35" stopColor="#293e46"/><stop offset="1" stopColor="#172b34"/></linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <clipPath id="microfield"><circle cx="409" cy="76" r="49"/></clipPath>
      </defs>
      {!threeReady&&<><rect width="680" height="310" fill="#13252d"/>
      <path d="M 0 49 H 680 M 0 100 H 680 M 0 148 H 680" stroke="#294149" strokeWidth="1"/>
      <path d="M 0 159 L 680 159 L 680 310 H 0 Z" fill="url(#bench)"/>
      <path d="M 0 161 H 680" stroke="#537b7d" strokeWidth="2"/>
      {Array.from({length:11},(_,i)=><path key={i} d={'M '+(i*70-20)+' 160 L '+(i*85-80)+' 310'} stroke="#50656a" opacity=".16"/>)}
      {family==='micro'?<MicroScene done={done} activity={activity} specimen={specimen} prepared={prepared} working={busy?current?.tool??null:null}/>:<GeneralScene family={family} done={done}/>}</>}
      {family==='micro'&&threeReady&&(prepared?done>=2:done>=7)&&<g>
        <circle cx="409" cy="76" r="54" fill="#d0d6a3" stroke="#6b8d80" strokeWidth="5"/>
        <svg x="360" y="27" width="98" height="98" viewBox="0 0 200 200" style={{clipPath:'circle(49%)',filter:(prepared?done<3:done<8)?'blur(2px)':undefined}}>
          <MicroscopeCells activity={activity} specimen={specimen}/>
        </svg>
      </g>}
      {current&&!busy&&(()=>{const [x,y]=point(current.target);return <g className="hands-target" role="button" tabIndex={0}
        aria-label={lang==='si'?'දීප්තිමත් ඉලක්කය':'Highlighted target'}
        onPointerDown={e=>{if(cutting){cutDrag.current=true;e.currentTarget.setPointerCapture(e.pointerId);return;}if(pulling){pullDrag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);return;}if(direct&&['focus','dial','valve','rotate'].includes(current.tool)){turnDrag.current={x:e.clientX,distance:0};turned.current=false;e.currentTarget.setPointerCapture(e.pointerId);}}}
        onPointerMove={e=>{
          if(pullDrag.current!==null){setPullValue(Math.max(0,Math.min(1,(e.clientX-pullDrag.current)/28)));return;}
          if(cutDrag.current){
            const rect=scene.current?.getBoundingClientRect();if(!rect)return;
            const sx=(e.clientX-rect.left)/rect.width*680,sy=(e.clientY-rect.top)/rect.height*310;
            const [x,y]=point(current.target);
            const v=((sx-(x-20))*40+(sy-(y+10))*(-20))/2000;
            setCutValue(old=>Math.max(old,Math.max(0,Math.min(1,v))));return;
          }
          const d=turnDrag.current;if(!d)return;const dx=e.clientX-d.x;d.x=e.clientX;d.distance+=Math.abs(dx);setTurn(v=>v+dx*.025);
        }}
        onPointerUp={()=>{if(pullDrag.current!==null){pullDrag.current=null;if(pullValue>.8)finish(current.tool,current.target);return;}if(cutDrag.current){cutDrag.current=false;if(cutValue>.82)finish(current.tool,current.target);return;}const d=turnDrag.current;turnDrag.current=null;if(d&&d.distance>10){turned.current=true;finish(current.tool,current.target);}}}
        onPointerCancel={()=>{turnDrag.current=null;cutDrag.current=false;pullDrag.current=null;}}
        onClick={()=>{if(cutting||pulling)return;if(turned.current){turned.current=false;return;}if(direct)finish(current.tool,current.target);else if(selected)finish(selected,current.target);}}
        onKeyDown={e=>{if((e.key==='Enter'||e.key===' ')&&(direct||selected)){e.preventDefault();finish(direct?current.tool:selected!,current.target);}}}>
        <circle cx={x} cy={y} r="22" fill="#50d9ba" fillOpacity=".12" stroke="#70e4c8" strokeWidth="2" strokeDasharray="4 4"/>
        <circle cx={x} cy={y} r="5" fill="#77e4c8"/>
        {direct&&<svg x={x-14} y={y-14} width="28" height="28" viewBox="0 0 40 40"><ToolArt tool={current.tool}/></svg>}
        {cutting&&<g>
          <path d={'M '+(x-20)+' '+(y+10)+' l 40 -20'} stroke="#d4f0a2" strokeWidth="3" strokeDasharray="4 3"/>
          <svg x={x-33+cutValue*40} y={y-11-cutValue*20} width="26" height="26" viewBox="0 0 40 40"><ToolArt tool="scissors"/></svg>
        </g>}
        {pulling&&<g>
          <path d={'M '+x+' '+y+' q '+(10+pullValue*16)+' -16 '+(15+pullValue*24)+' '+(-4-pullValue*14)+' q -15 -2 -22 9 Z'} fill="#d6e4ad" fillOpacity=".7" stroke="#cbe39e"/>
          <svg x={x-12+pullValue*24} y={y-20-pullValue*12} width="26" height="26" viewBox="0 0 40 40"><ToolArt tool="tweezers"/></svg>
        </g>}
      </g>;})()}
      {busy&&current&&(()=>{const [x,y]=point(current.target);return <g transform={'translate('+(x-20)+' '+(y-20)+')'} className="hands-tool-action"><ToolArt tool={current.tool}/></g>;})()}
    </svg>
    </div>
    <div className="hands-tray" aria-label={lang==='si'?'උපකරණ':'Apparatus'}>
      {tools.map(tool=><button key={tool} type="button" className={'hands-tool '+(selected===tool?'selected ':'')+(current?.tool===tool?'hint':'')}
        aria-label={names[tool]} title={names[tool]} disabled={busy||!current}
        onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY,tool,moved:false};suppress.current=false;e.currentTarget.setPointerCapture(e.pointerId);}}
        onPointerMove={e=>{const d=drag.current;if(!d||d.tool!==tool)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>6)d.moved=true;if(d.moved)setGhost({tool,x:e.clientX,y:e.clientY});}}
        onPointerUp={e=>{const d=drag.current;if(!d)return;if(d.moved){suppress.current=true;const target=hit(e.clientX,e.clientY);if(target&&!(tool==='scissors'&&target==='source')&&!(tool==='tweezers'&&target==='prep'))finish(tool,target);else setSelected(tool);}drag.current=null;setGhost(null);}}
        onPointerCancel={()=>{drag.current=null;setGhost(null);}}
        onClick={()=>{if(suppress.current){suppress.current=false;return;}setWrong(false);setSelected(tool);}}>
        <svg viewBox="0 0 40 40" aria-hidden="true"><ToolArt tool={tool}/></svg>
      </button>)}
    </div>
    {wrong&&<div className="hands-feedback" role="status">{lang==='si'?'මෙම උපකරණය මෙහි නොගැළපේ. නැවත තෝරන්න.':'That tool does not fit this step. Try another.'}</div>}
    {ghost&&<div className="hands-ghost" style={{left:ghost.x,top:ghost.y}}><svg viewBox="0 0 40 40"><ToolArt tool={ghost.tool}/></svg></div>}
    <span id={id} className="sr-only">{current?names[current.tool]:lang==='si'?'පරීක්ෂණය අවසන්':'Investigation complete'}</span>
  </div>;
}
