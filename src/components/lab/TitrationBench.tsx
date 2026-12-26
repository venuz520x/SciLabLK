import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeft, Volume2, VolumeX, Beaker, BookOpen, Check, ChevronRight, Crosshair, Droplets, Minus, Plus, RotateCcw, Table2 } from 'lucide-react';
import BenchScene, { type BenchAction, type BenchView, type LabTarget, type LabTool } from './BenchScene';
import './titration.css';

const tools: { id: LabTool; label: string }[] = [
  {id:'funnel',label:'පුනීලය'}, {id:'acid',label:'HCl බෝතලය'}, {id:'pipette',label:'පිපෙට්ටුව'},
  {id:'base',label:'NaOH බෝතලය'}, {id:'dropper',label:'බිඳිති නළය'}, {id:'valve',label:'කරාමය'},
];
const steps: { tool: LabTool; target: LabTarget; title: string; help: string }[] = [
  {tool:'funnel',target:'burette',title:'පුනීලය තබන්න',help:'පුනීලය බියුරෙට්ටුවේ ඉහළට ගෙන යන්න.'},
  {tool:'acid',target:'burette',title:'අම්ලය පුරවන්න',help:'HCl බෝතලය පුනීලය වෙත ගෙන යන්න.'},
  {tool:'pipette',target:'base',title:'NaOH මැනගන්න',help:'පිපෙට්ටුව NaOH බෝතලය වෙත ගෙන යන්න.'},
  {tool:'pipette',target:'flask',title:'ෆ්ලාස්කයට දමන්න',help:'පිරුණු පිපෙට්ටුව ෆ්ලාස්කය වෙත ගෙන යන්න.'},
  {tool:'dropper',target:'flask',title:'දර්ශකය එක් කරන්න',help:'BTB දර්ශක බිඳිති නළය ෆ්ලාස්කය වෙත ගෙන යන්න.'},
  {tool:'funnel',target:'shelf',title:'පුනීලය ඉවත් කරන්න',help:'පුනීලය ඉවත් කර තැබීමේ ස්ථානයට ගෙන යන්න.'},
];

// Strong acid / strong base, including water autoionisation at equivalence.
export function titrationPH(acidML: number) {
  const excess = (.1 * 20 - .1 * acidML) / (20 + acidML);
  const root = Math.sqrt(excess * excess + 4e-14);
  const hydrogen = excess >= 0 ? 2e-14 / (root + excess) : (root - excess) / 2;
  return -Math.log10(hydrogen);
}
function indicatorColour(ph: number) {
  const blue = [25,105,230], green = [42,184,99], yellow = [247,200,40];
  const a = ph >= 7 ? green : yellow, b = ph >= 7 ? blue : green;
  const fraction = ph >= 7 ? Math.min(1,(ph-7)/.6) : Math.min(1,Math.max(0,(ph-6)));
  return '#' + a.map((v,i)=>Math.round(v+(b[i]-v)*fraction).toString(16).padStart(2,'0')).join('');
}
function nextDose(value: number) {
  return Math.min(20.5, Math.round((value + (value < 19 ? .5 : .1))*10)/10);
}

export default function TitrationBench({ onBack }: { onBack: () => void }) {
  const [step,setStep]=useState(0);
  const [selected,setSelected]=useState<LabTool|null>(null);
  const [action,setAction]=useState<BenchAction|null>(null);
  const [delivered,setDelivered]=useState(0);
  const [valve,setValve]=useState(false);
  const [recorded,setRecorded]=useState(false);
  const [report,setReport]=useState(true);
  const [view,setView]=useState<BenchView>('bench');
  const [zoom,setZoom]=useState(1);
  const [sound,setSound]=useState(false);
  const [message,setMessage]=useState('');
  const [drag,setDrag]=useState<{tool:LabTool;x:number;y:number}|null>(null);
  const dragRef=useRef<{tool:LabTool;x:number;y:number;moved:boolean}|null>(null);
  const audio=useRef<AudioContext|null>(null);
  const ph=titrationPH(delivered);
  const endpoint=step===6 && ph>=6 && ph<=7.6;
  const overshot=step===6 && ph<6;
  const hint=step<6 ? steps[step].tool : 'valve';
  const emit=(kind:BenchAction['kind'])=>setAction(prev=>({kind,serial:(prev?.serial??0)+1}));
  const beep=()=>{
    if(!sound) return;
    try {
      const context=audio.current??new AudioContext(); audio.current=context;
      void context.resume();
      const oscillator=context.createOscillator(), gain=context.createGain();
      oscillator.type='sine'; oscillator.frequency.value=620;
      gain.gain.setValueAtTime(.025,context.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.08);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(); oscillator.stop(context.currentTime+.09);
    } catch { /* Audio is optional. */ }
  };
  const reset=()=>{
    setStep(0); setSelected(null); setAction(null); setDelivered(0); setValve(false);
    setRecorded(false); setMessage(''); setDrag(null); dragRef.current=null;
  };
  const selectTool=(tool:LabTool)=>{
    if(tool==='valve') {
      if(step!==6 || recorded || overshot || endpoint) { setMessage('දැන් කරාමය භාවිත කළ නොහැක. දී ඇති පියවර අනුගමනය කරන්න.'); return; }
      setSelected(null); setValve(v=>!v); setMessage(''); beep(); return;
    }
    setSelected(tool); setMessage('ඉලක්කය තෝරන්න හෝ උපකරණය එයට ඇදගෙන යන්න.');
  };
  const target=(destination:LabTarget, tool:LabTool|null=selected)=>{
    if(!tool) { setMessage('පළමුව උපකරණයක් තෝරන්න.'); return; }
    if(step>=6) { setMessage('කරාමය භාවිතයෙන් අම්ලය බිඳිති ලෙස එක් කරන්න.'); return; }
    const current=steps[step];
    if(tool!==current.tool || destination!==current.target) {
      setMessage('එම ක්‍රියාව මේ පියවරට නොගැළපේ. ' + current.help); return;
    }
    const animations:BenchAction['kind'][]=['funnel','acid','pipette-fill','pipette-empty','indicator','remove'];
    emit(animations[step]); setStep(s=>s+1); setSelected(null); setMessage(''); beep();
  };
  useEffect(()=>{
    if(!valve) return;
    const timer=window.setTimeout(()=>{
      const next=nextDose(delivered);
      setDelivered(next); emit('drop'); beep();
      const nextPH=titrationPH(next);
      if((nextPH>=6 && nextPH<=7.6) || nextPH<6 || next>=20.5) setValve(false);
    }, delivered<19 ? 680 : 850);
    return ()=>window.clearTimeout(timer);
  },[valve,delivered,sound]);
  useEffect(()=>()=>{void audio.current?.close();},[]);
  useEffect(()=>{
    const move=(e:PointerEvent)=>{
      const current=dragRef.current; if(!current) return;
      if(Math.hypot(e.clientX-current.x,e.clientY-current.y)>7) current.moved=true;
      if(current.moved) setDrag({tool:current.tool,x:e.clientX,y:e.clientY});
    };
    const up=(e:PointerEvent)=>{
      const current=dragRef.current; if(!current) return;
      if(current.moved) {
        const node=document.elementFromPoint(e.clientX,e.clientY) as HTMLElement|null;
        const dest=node?.closest<HTMLElement>('[data-lab-target]')?.dataset.labTarget as LabTarget|undefined;
        if(dest) target(dest,current.tool);
        else setMessage('උපකරණය දීප්තිමත් ඉලක්කයට ගෙන යන්න.');
      } else selectTool(current.tool);
      dragRef.current=null; setDrag(null);
    };
    const cancel=()=>{dragRef.current=null;setDrag(null);};
    window.addEventListener('pointermove',move); window.addEventListener('pointerup',up); window.addEventListener('pointercancel',cancel);
    return ()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);};
  });
  const down=(tool:LabTool,e:ReactPointerEvent<HTMLButtonElement>)=>{
    if(e.button!==0) return;
    e.preventDefault(); dragRef.current={tool,x:e.clientX,y:e.clientY,moved:false};
  };
  const singleDrop=()=>{
    if(step!==6 || recorded || valve || delivered>=20.5) return;
    setDelivered(v=>Math.round((v+.1)*10)/10); emit('drop'); beep();
  };
  const record=()=>{
    if(!endpoint) {setMessage('BTB දර්ශකය කොළ පැහැයට ආ විට පමණක් අවසාන කියවීම සටහන් කරන්න.');return;}
    setValve(false); setRecorded(true); setReport(true); setMessage(''); beep();
  };
  const reportRows = [
    ['NaOH පරිමාව',step>=4?'20.00 mL':'—'],
    ['NaOH සාන්ද්‍රණය','0.10 M'],
    ['ආරම්භක බියුරෙට් කියවීම',step>=2?'0.00 mL':'—'],
    ['වත්මන් කියවීම',step>=2?`${delivered.toFixed(2)} mL`:'—'],
    ['අවසාන කියවීම',recorded?`${delivered.toFixed(2)} mL`:'—'],
    ['HCl සාන්ද්‍රණය',recorded?`${(.1*20/delivered).toFixed(3)} M`:'—'],
  ];
  return <div className="titration-page">
    <div className="lab-heading">
      <button className="lab-back" onClick={onBack}><ArrowLeft size={16}/> ප්‍රධාන පිටුව</button>
      <div className="lab-heading-main"><div className="lab-eyebrow"><span/> SCILAB LK / VIRTUAL LAB</div>
        <h1>අම්ල–භෂ්ම අනුමාපනය</h1><p>Acid–base titration · Grade 11 Chemistry</p></div>
      <div className="lab-heading-actions">
        <button onClick={()=>setReport(v=>!v)} aria-pressed={report}><Table2 size={17}/> වාර්තාව</button>
        <button onClick={reset}><RotateCcw size={17}/> නැවත</button>
      </div>
    </div>
    <div className={'lab-workspace '+(!report?'report-hidden':'')}>
      <section className="lab-stage">
        <div className="stage-top"><span><i/> LIVE BENCH</span><span>HCl / NaOH · BTB</span></div>
        <BenchScene view={view} zoom={zoom} action={action} funnel={step>=1 && step<6} filled={step>=2}
          pipetteFilled={step===3} indicator={step>=5} baseVolume={step>=4?20:0}
          delivered={delivered} colour={step>=5?indicatorColour(ph):'#c2e2e8'} valveOpen={valve}
          hint={hint} onToolDown={down} onToolSelect={selectTool} onTarget={t=>target(t)} />
        <div className="stage-controls">
          <div className="control-group"><button onClick={()=>setSound(v=>!v)} aria-label={sound?'Mute sound':'Enable sound'}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>} ශබ්දය</button></div>
          <div className="control-group zoom-controls"><button onClick={()=>setZoom(v=>Math.max(.8,Math.round((v-.1)*10)/10))} aria-label="Zoom out"><Minus size={15}/></button><span>{Math.round(zoom*100)}%</span><button onClick={()=>setZoom(v=>Math.min(1.2,Math.round((v+.1)*10)/10))} aria-label="Zoom in"><Plus size={15}/></button></div>
          <div className="control-group view-controls"><button aria-pressed={view==='bench'} onClick={()=>setView('bench')}>Bench</button><button aria-pressed={view==='board'} onClick={()=>setView('board')}>Board</button></div>
        </div>
      </section>
      {report && <aside className="lab-report">
        <div className="report-title"><BookOpen size={18}/><h2>විද්‍යාගාර වාර්තාව</h2></div>
        <p>Live results</p>
        <table><tbody>{reportRows.map(([label,value])=><tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table>
        <div className="report-equation"><span>ගණනය</span><strong>M₁V₁ / n₁ = M₂V₂ / n₂</strong>
          <small>HCl : NaOH = 1 : 1</small>
          {recorded && <b>{(.1*20/delivered).toFixed(3)} × {delivered.toFixed(2)} = 0.10 × 20.00</b>}
        </div>
      </aside>}
    </div>
    <section className="lab-instructions">
      <div className="instruction-icon">{recorded?<Check size={22}/>:<Crosshair size={22}/>}</div>
      <div className="instruction-copy"><div className="lab-eyebrow">STEP {recorded?'COMPLETE':`${Math.min(step+1,7)} / 7`}</div>
        <h2>{recorded?'ප්‍රතිඵල සටහන් කළා':step<6?steps[step].title:'කරාමය විවෘත කර අම්ලය එක් කරන්න'}</h2>
        <p>{recorded?'ඔබගේ කියවීම් අනුව ගණනය වාර්තාවේ දැක්වේ.':step<6?steps[step].help:'BTB කොළ පැහැයට එන විට කරාමය වසා අවසාන කියවීම සටහන් කරන්න.'}</p>
        <div className="step-track">{Array.from({length:7},(_,i)=><i key={i} className={i<step || recorded?'done':i===step?'current':''}/>)}</div>
      </div>
      {step===6 && <div className="titration-actions">
        <span className="live-reading"><Droplets size={16}/> {delivered.toFixed(2)} mL · pH {ph.toFixed(2)}</span>
        <button disabled={recorded||endpoint||overshot} onClick={()=>selectTool('valve')}>{valve?'කරාමය වසන්න':'කරාමය විවෘත කරන්න'}</button>
        <button disabled={recorded||valve||delivered>=20.5} onClick={singleDrop}>+ 0.10 mL</button>
        <button disabled={!endpoint||recorded} onClick={record}>අවසාන කියවීම සටහන් කරන්න <ChevronRight size={16}/></button>
        {overshot && <small>අවසාන ලක්ෂ්‍යය ඉක්මවා ඇත. නැවත ආරම්භ කරන්න.</small>}
      </div>}
    </section>
    {step<6 && <section className="lab-tooltray"><div><Beaker size={19}/><strong>උපකරණ තැටිය</strong><span>ඇදගෙන යන්න හෝ තෝරා ඉලක්කය ඔබන්න</span></div>
      <div className="tray-buttons">{tools.map(tool=><button key={tool.id}
        className={selected===tool.id?'selected':hint===tool.id?'suggested':''}
        aria-pressed={selected===tool.id} onPointerDown={e=>down(tool.id,e)}
        onClick={e=>{if(e.detail===0) selectTool(tool.id);}}>{tool.label}</button>)}</div>
      {selected && <div className="target-buttons"><span>ඉලක්කය</span>{([
        ['burette','බියුරෙට්ටුව'],['base','NaOH'],['flask','ෆ්ලාස්කය'],['shelf','තැබීමේ ස්ථානය']
      ] as [LabTarget,string][]).map(([id,label])=><button data-lab-target={id} key={id} onClick={()=>target(id)}>{label}</button>)}</div>}
    </section>}
    {message && <div className="lab-message" role="status">{message}</div>}
    {drag && <div className="lab-drag-ghost" style={{left:drag.x,top:drag.y}}>{tools.find(t=>t.id===drag.tool)?.label}</div>}
  </div>;
}
