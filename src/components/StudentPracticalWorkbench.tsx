import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, ClipboardPen, FlaskConical, RotateCcw, ShieldCheck } from 'lucide-react';
import type { Practical } from '../data';
import g10raw from '../data/grade10Activities.json';
import g11raw from '../data/grade11Activities.json';
import { livingActivities } from './Grade10LivingCharacteristicsStudio';
import { resolveDepthKind, resolveMotionKind } from './PracticalMotionPanel';
import CurriculumBenchScene from './CurriculumBenchScene';
import { FoodVisual, InstrumentVisual, TissueVisual } from './InvestigationVisual';
import InteractiveBench from './InteractiveBench';
import { MicroscopeView } from './InteractiveBench';
import { profileFor, type Dial, type Language } from './investigationProfiles';
import type { DepthKind } from './PracticalDepthScene';

type G10={id:string;lesson:number;title:string;aim:string;materials:string;procedure:string;observation:string;safety:string;steps:string[]};
type G11={id:number;title:string;need:string;options:{label:string;steps:{description:string}[]}[]};
const g10=g10raw as G10[],g11=g11raw as G11[];
type Activity={id:string;title:string;kind:DepthKind;variant:number;sceneId?:string;options:string[];guide:string;explanation:string;safety?:string;special?:boolean};
const livingKinds:Record<string,DepthKind>={classify:'classification',micro:'organism',food:'photosynthesis',co2:'gas-exchange',o2:'respirometer',stimulus:'plant-response',excretion:'physiology',reproduction:'reproduction',auxanometer:'auxanometer',levels:'levels',movement:'organism',breathing:'breathing',virus:'virus',development:'development'};
const livingOptions:Record<string,string[]>={
  micro:['Chlamydomonas','Euglena','Amoeba','Paramecium'],
  movement:['Amoeba','Euglena','Paramecium','මාළුවා / Fish','කුරුල්ලා / Bird','ශාකය / Plant'],
  breathing:['මිනිසා / Human','මාළුවා / Fish','ගෙම්බා / Frog','බල්ලා / Dog','කෘමියා / Insect'],
  excretion:['පෙනහළු / Lungs','වකුගඩු / Kidneys','සම / Skin'],
  reproduction:['ලිංගික / Sexual','අලිංගික / Asexual','ශාකමය / Vegetative']
};
const livingModes:Record<string,string[]>={micro:['chlamy','euglena','amoeba','paramecium'],movement:['amoeba','euglena','paramecium','fish','bird','plant'],breathing:['human','fish','frog','dog','insect'],excretion:['lungs','kidneys','skin'],reproduction:['sexual','asexual','vegetative']};
const livingVariants:Record<string,number[]>={micro:[46,41,40,42],movement:[40,41,42,43,44,45],breathing:[46,47,48,49,50],excretion:[27,28,32]};
const clean11:Record<number,string>={4:'2.2 පත්‍රයේ පිෂ්ට පරීක්ෂාව',5:'2.3 ආලෝකය හා පත්‍රය',6:'2.4 CO₂ හා පත්‍රය',7:'2.5 හරිතප්‍රද හා පත්‍රය',8:'2.6 ජලජ ශාක නිරීක්ෂණය'};
function activitiesFor(item:Practical):Activity[] {
  if(item.id==='g10-8') return livingActivities.map((x,i)=>({
    id:x.id,title:x.title,kind:livingKinds[x.id]??'biology',variant:i,sceneId:x.id,
    options:livingOptions[x.id]??[],guide:x.steps.slice(0,-1).join('\n'),explanation:x.steps[x.steps.length-1]??'',special:true
  }));
  if(item.grade===10) return g10.filter(x=>x.lesson===Number(item.id.split('-')[1])).map(x=>({
    id:x.id,title:x.title,kind:resolveDepthKind(10,item.id,resolveMotionKind(10,item.id,x.id)),
    variant:Number(x.id.split('-').slice(-1)[0]),sceneId:x.id,options:[],guide:x.procedure,explanation:x.observation,safety:x.safety
  }));
  const start=item.startIndex??0;
  const end=[0,3,9,16,20,27,32].find(n=>n>start)??32;
  const original=g11.filter(x=>x.id>=start&&x.id<Math.min(end,32)).map(x=>({
    id:String(x.id),title:clean11[x.id]??x.title,kind:resolveDepthKind(11,item.id,resolveMotionKind(11,item.id,x.id)),
    variant:x.id,options:x.options.length>1?x.options.map(o=>o.label):[],
    guide:x.options[0]?.steps.slice(0,-1).map(s=>s.description).join('\n')??'',
    explanation:x.options[0]?.steps[x.options[0].steps.length-1]?.description??''
  }));
  if(item.id==='g11-1') original.push({id:'33',title:'1.2 සත්ත්ව පටක නිරීක්ෂණය',kind:'biology',variant:33,options:['අපිච්ඡද / Epithelial','පේශි / Muscle','ස්නායු / Nervous','සම්බන්ධක / Connective'],guide:'සූදානම් කළ පටක රූප සටහන තෝරා හැඩය හා සෛල පිහිටීම සසඳන්න.',explanation:'පටකවල සෛල හැඩය හා පිහිටීම ඒවායේ කාර්යයට සම්බන්ධ වේ. අපිච්ඡද සෛල සමීපව පිහිටයි. පේශි සෛල දිගැටිය. ස්නායු සෛලවල ශාඛා ඇත.'});
  if(item.id==='g11-4') original.push({id:'32',title:'4.3 ශබ්දයේ තාරතාව හා හඬ සැර',kind:'waves',variant:32,options:[],guide:'සංඛ්‍යාතය සහ විස්තාරය එකවර වෙනස් නොකර එක් එක් වෙනස සසඳන්න.',explanation:'තාරතාව සංඛ්‍යාතය සමඟ සම්බන්ධ වේ. හඬ සැර විස්තාරය ඇතුළු සාධක මත රඳා පවතී.'});
  return original;
}
function readTrials(key:string):Trial[] {
  try {const x=JSON.parse(localStorage.getItem(key)??'[]');return Array.isArray(x)?x:[];} catch{return [];}
}
type Trial={prediction:string;note:string;sample:string;a:number;b:number;readings:{label:string;value:number;unit:string}[]};
function format(n:number){return Number(n.toFixed(3)).toString();}
export default function StudentPracticalWorkbench({item,lang,onRecorded}:{item:Practical;lang:Language;onRecorded:()=>void}) {
  const list=useMemo(()=>activitiesFor(item),[item]);
  const [selected,setSelected]=useState(0);
  const activity=list[selected];
  if(!activity) return <p>{lang==='si'?'ක්‍රියාකාරකම් නොමැත.':'No activities available.'}</p>;
  return <div className="react-practical-workbench student-workbench">
    <header className="react-practical-header"><div><span className="section-kicker"><FlaskConical size={13}/> {lang==='si'?'අන්තර්ක්‍රියාකාරී ප්‍රායෝගිකය':'Student investigation'}</span><h2>{item.title}</h2><p>{lang==='si'?'අතථ්‍ය උපකරණ භාවිතයෙන් පරීක්ෂණය සිදු කරන්න.':'Operate the virtual apparatus at your own pace.'}</p></div></header>
    <div className="react-practical-layout">
      <aside className="react-activity-rail"><span className="section-kicker">{lang==='si'?'ක්‍රියාකාරකම':'Activity'}</span>
        <div className="react-activity-list">{list.map((a,i)=><button key={a.id} className={selected===i?'active':''} onClick={()=>setSelected(i)}><span>{String(i+1).padStart(2,'0')}</span><strong>{a.title}</strong><ArrowRight size={13}/></button>)}</div>
      </aside>
      <Investigation key={activity.id} activity={activity} item={item} lang={lang} onRecorded={onRecorded} onNext={selected<list.length-1?()=>setSelected(v=>v+1):undefined}/>
    </div>
  </div>;
}
function Investigation({activity:x,item,lang,onRecorded,onNext}:{activity:Activity;item:Practical;lang:Language;onRecorded:()=>void;onNext?:()=>void}) {
  const si=lang==='si', l=(a:string,b:string)=>si?a:b;
  const p=item.grade===11?profileFor(11,item.id,x.variant===32?19:x.variant):profileFor(10,item.id,Number(x.id.split('-').slice(-1)[0]));
  const [a,setA]=useState(p?.a.initial??0),[b,setB]=useState(p?.b.initial??0);
  const [opposed,setOpposed]=useState(item.id==='g10-12'),[sample,setSample]=useState(0);
  const [phase,setPhase]=useState<'working'|'observed'|'recorded'>('working');
  const [attempt,setAttempt]=useState(0),[note,setNote]=useState(''),[prediction,setPrediction]=useState('');
  const [revealed,setRevealed]=useState(false);
  const key='scilab-investigation-v1:'+item.id+':'+x.id;
  const [trials,setTrials]=useState<Trial[]>(()=>readTrials(key));
  const readings=p?.measure(a,p.kind==='vectors'&&opposed?-b:b)??[];
  const currentOption=x.options[sample]??'';
  const save=()=>{
    if(!note.trim())return;
    const next=[...trials,{prediction:prediction.trim(),note:note.trim(),sample:currentOption,a,b,readings:readings.map(r=>({label:r.label[lang],value:r.value,unit:r.unit}))}];
    setTrials(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{/* Storage unavailable */}
    setPhase('recorded');onRecorded();
  };
  const again=()=>{setPhase('working');setAttempt(v=>v+1);setNote('');setPrediction('');setRevealed(false);};
  const setDial=(d:Dial,value:number,change:(v:number)=>void)=><label className="investigation-dial">
    <span>{d.label[lang]} <b>{format(value)} {d.unit}</b></span>
    <input type="range" min={d.min} max={d.max} step={d.step} value={value} disabled={phase!=='working'} onChange={e=>change(Number(e.target.value))}/>
  </label>;
  const original=item.grade===11?g11.find(v=>v.id===Number(x.id)):undefined;
  const opt=original?.options[sample]??original?.options[0];
  const explanation=opt?.steps[opt.steps.length-1]?.description??x.explanation;
  const guide=opt?.steps.slice(0,-1).map(s=>s.description).join('\n')??x.guide;
  const mode=x.special?(livingModes[x.id]?.[sample]??(x.id==='stimulus'?'left':undefined)):undefined;
  const variant=x.special?(livingVariants[x.id]?.[sample]??x.variant):x.variant;
  return <section className="investigation-panel">
    <div className="investigation-heading"><span className="section-kicker">{l('අන්තර්ක්‍රියාකාරී ප්‍රායෝගිකය','Hands-on practical')}</span><h3>{x.title}</h3></div>
    {phase==='working' && x.options.length>0 && <label className="investigation-field">{l('නියැදිය','Specimen')}
      <select value={sample} onChange={e=>{setSample(Number(e.target.value));setAttempt(v=>v+1);}}>{x.options.map((o,i)=><option key={i} value={i}>{o}</option>)}</select>
    </label>}
    {phase==='working' && p && <details className="bench-settings"><summary>{l('උපකරණ සැකසුම්','Apparatus settings')}</summary>
      <div className="investigation-controls">{setDial(p.a,a,setA)}{setDial(p.b,b,setB)}
        {p.kind==='vectors'&&<label className="investigation-field">{l('දෙවන බලයේ දිශාව','Second force direction')}
          <select value={opposed?'opposite':'same'} onChange={e=>setOpposed(e.target.value==='opposite')}>
            <option value="same">{l('එකම දිශාවට','Same direction')}</option><option value="opposite">{l('විරුද්ධ දිශාවට','Opposite direction')}</option>
          </select></label>}
      </div>
    </details>}
    {phase==='working' ? <InteractiveBench key={attempt} grade={item.grade} lesson={item.id} activity={x.id} kind={x.kind} variant={variant} mode={mode} specimen={sample} lang={lang} onComplete={()=>setPhase('observed')}/> : <>
      <div className="investigation-observation">
        {['0','1','2','3','33','g10-act-6-1','g10-act-6-2','micro'].includes(x.id) ? <MicroscopeView activity={x.id} specimen={sample}/> :
          p ? <InstrumentVisual profile={p} a={a} b={b} opposed={opposed}/> :
          x.id==='33' ? <TissueVisual sample={sample}/> :
          /^g10-act-1-[123]$/.test(x.id) ? <FoodVisual test={x.variant-1} control={false}/> :
          <CurriculumBenchScene kind={x.kind} variant={variant} activityId={x.sceneId} lang={lang}
            active speed={1} step={4} stepCount={5} studentMode mode={mode} optionIndex={sample}/>}
      </div>
      {phase==='observed' && <div className="investigation-controls">
        <label className="investigation-field">{l('ඔබ නිරීක්ෂණය කළ දේ','Your observation')}
          <textarea value={note} onChange={e=>setNote(e.target.value)} rows={3} placeholder={l('ඔබ දුටු දේ සටහන් කරන්න','Record what you saw')}/>
        </label>
        <button className="investigation-primary" disabled={!note.trim()} onClick={save}><Check size={16}/> {l('සටහන සුරකින්න','Save observation')}</button>
      </div>}
      {phase==='recorded' && <div className="investigation-actions">
        <button onClick={again}><RotateCcw size={15}/> {l('නැවත කරන්න','Try again')}</button>
        <button onClick={()=>setRevealed(v=>!v)}><BookOpen size={15}/> {revealed?l('විවරණය සඟවන්න','Hide explanation'):l('විවරණය බලන්න','Reveal explanation')}</button>
      </div>}
      {phase==='recorded' && revealed && <div className="investigation-answer"><h4>{l('විද්‍යාත්මක විවරණය','Scientific explanation')}</h4>
        <p>{p?readings.map(r=>r.label[lang]+' = '+format(r.value)+' '+r.unit).join(' · '):explanation}</p>
        {guide && <details><summary>{l('ගුරු මාර්ගෝපදේශය','Teacher guide')}</summary><p>{guide}</p></details>}
      </div>}
      {onNext && <div className="investigation-actions"><button onClick={onNext}><ArrowRight size={15}/> {l('ඊළඟ ප්‍රායෝගිකය','Next practical')}</button></div>}
    </>}
    {trials.length>0 && <div className="investigation-records"><h4><ClipboardPen size={16}/> {l('මගේ පරීක්ෂණ සටහන්','My trial records')}</h4>
      {trials.map((t,i)=><article key={i}><b>{l('පරීක්ෂණය','Trial')} {i+1}</b>{t.sample&&<small>{t.sample}</small>}
        {t.readings.length>0&&<p>{t.readings.map(r=>r.label+' '+format(r.value)+' '+r.unit).join(' · ')}</p>}
        <p>{t.note}</p></article>)}
    </div>}
    <p className="investigation-safety"><ShieldCheck size={15}/> {x.safety??l('සැබෑ පරීක්ෂණ ගුරුවරයාගේ අධීක්ෂණය යටතේ කරන්න.','Perform real practicals under teacher supervision.')}</p>
  </section>;
}
