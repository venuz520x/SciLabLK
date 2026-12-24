import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowRight, Check, Gauge, Pause, Play, RotateCcw, ShieldAlert, Sparkles, StepForward } from 'lucide-react';
import type { Practical } from '../data';
import grade10ActivitiesRaw from '../data/grade10Activities.json';
import grade11ActivitiesRaw from '../data/grade11Activities.json';
import { getGrade10Scene } from './grade10SceneEngine';
import Grade10LivingCharacteristicsStudio from './Grade10LivingCharacteristicsStudio';
import PracticalMotionPanel from './PracticalMotionPanel';

type Language = 'en' | 'si';
type Grade10Activity = {
  id: string; lesson: number; title: string; aim: string; materials: string; procedure: string;
  observation: string; safety: string; icon: string; steps: string[];
};
type Grade11Step = { description: string; svg: string; action: string | null; buttonLabel: string };
type Grade11Option = { label: string; steps: Grade11Step[] };
type Grade11Activity = { id: number; title: string; need: string; options: Grade11Option[] };
const grade10Activities = grade10ActivitiesRaw as Grade10Activity[];
const grade11Activities = grade11ActivitiesRaw as Grade11Activity[];

const labels = {
  en: {
    kicker: 'REACT-NATIVE PRACTICAL ENGINE', activity: 'Experiment', step: 'Step', of: 'of',
    previous: 'Previous', next: 'Next step', play: 'Play steps', pause: 'Pause', reset: 'Reset',
    speed: 'Playback speed', motionPause: 'Pause live motion', motionResume: 'Resume live motion', materials: 'Apparatus & materials', procedure: 'Method',
    aim: 'Aim', observation: 'Expected observation', safety: 'Safety', choose: 'Choose an activity',
    option: 'Specimen / setup', notes: 'My observation notes', notesHint: 'Write your observations and conclusion here…',
    autoplay: 'Auto sequence', live: 'LIVE SVG SIMULATION', completed: 'Sequence complete',
    note: 'Scientific diagrams are simplified learning models. Follow teacher supervision for real laboratory work.',
    zoom: 'Use the step controls to inspect each stage of the experiment.',
  },
  si: {
    kicker: 'REACT මඟින් ක්‍රියාත්මක ප්‍රායෝගික එන්ජිම', activity: 'ක්‍රියාකාරකම', step: 'පියවර', of: 'න්',
    previous: 'පෙර පියවර', next: 'ඊළඟ පියවර', play: 'ධාවනය', pause: 'නවතන්න', reset: 'නැවත අරඹන්න',
    speed: 'ධාවන වේගය', motionPause: 'සජීවී චලනය නවතන්න', motionResume: 'සජීවී චලනය අරඹන්න', materials: 'අවශ්‍ය ද්‍රව්‍ය', procedure: 'ක්‍රමය',
    aim: 'අරමුණ', observation: 'අපේක්ෂිත නිරීක්ෂණය', safety: 'ආරක්ෂාව', choose: 'ක්‍රියාකාරකමක් තෝරන්න',
    option: 'නියැදිය / සැකසුම', notes: 'මගේ නිරීක්ෂණ සටහන්', notesHint: 'ඔබගේ නිරීක්ෂණ සහ නිගමනය මෙහි සටහන් කරන්න…',
    autoplay: 'ස්වයංක්‍රීය අදියර', live: 'සජීවී SVG සමාකරණය', completed: 'අදියර සම්පූර්ණයි',
    note: 'මෙම රූප සටහන් ඉගෙනුම් ආකෘති වේ. සැබෑ පරීක්ෂණ ගුරුවරයෙකුගේ අධීක්ෂණයෙන් පමණක් සිදු කරන්න.',
    zoom: 'පරීක්ෂණයේ සෑම අදියරක්ම පියවර පාලක භාවිතයෙන් නිරීක්ෂණය කරන්න.',
  },
} satisfies Record<Language, Record<string, string>>;

function numberFromId(id: string) {
  const match = id.match(/g10-(\d+)/);
  return match ? Number(match[1]) : 1;
}

function SvgStage({ grade, markup, action, stepKey }: { grade: 10 | 11; markup: string; action?: string | null; stepKey: string }) {
  if (grade === 10) {
    return <div key={stepKey} className="react-lab-svg-host g10-react-art" dangerouslySetInnerHTML={{ __html: markup }} />;
  }
  return (
    <svg key={stepKey} className={`react-lab-svg g11-react-art g11-action-${action || 'still'}`} viewBox="0 0 400 300" role="img" aria-label="විද්‍යාත්මක සමාකරණය" dangerouslySetInnerHTML={{ __html: markup }} />
  );
}

export default function ReactPracticalWorkbench(props: { item: Practical; lang: Language }) {
  if (props.item.id === 'g10-8') return <Grade10LivingCharacteristicsStudio lang={props.lang} />;
  return <StandardPracticalWorkbench {...props} />;
}

function StandardPracticalWorkbench({ item, lang }: { item: Practical; lang: Language }) {
  const t = labels[lang];
  const prefersReducedMotion = useReducedMotion();
  const grade10 = useMemo(() => grade10Activities.filter((activity) => activity.lesson === numberFromId(item.id)), [item.id]);
  const grade11 = useMemo(() => {
    const start = item.startIndex ?? 0;
    return grade11Activities.slice(start, start + item.count);
  }, [item.startIndex, item.count]);
  const activities = item.grade === 10 ? grade10 : grade11;
  const [activeId, setActiveId] = useState<string | number>(() => activities[0]?.id ?? '');
  const [optionIndex, setOptionIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [motionActive, setMotionActive] = useState(true);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setActiveId(activities[0]?.id ?? '');
    setOptionIndex(0);
    setStepIndex(0);
    setPlaying(false);
    setMotionActive(true);
    setNotes('');
  }, [item.id]);

  const active10 = item.grade === 10 ? grade10.find((activity) => activity.id === activeId) ?? grade10[0] : undefined;
  const active11 = item.grade === 11 ? grade11.find((activity) => activity.id === activeId) ?? grade11[0] : undefined;
  const options = active11?.options ?? [];
  const currentOption = options[Math.min(optionIndex, Math.max(0, options.length - 1))];
  const steps = active10?.steps ?? currentOption?.steps.map((s) => s.description) ?? [];
  const stepCount = steps.length;
  const safeStep = Math.min(stepIndex, Math.max(0, stepCount - 1));
  const currentStepText = steps[safeStep] ?? '';
  const svgMarkup = useMemo(() => {
    if (active10) return getGrade10Scene(active10.id, safeStep);
    if (!currentOption?.steps[safeStep]) return '';
    return currentOption.steps[safeStep].svg;
  }, [active10, currentOption, safeStep]);
  const currentAction = active11?.options[optionIndex]?.steps[safeStep]?.action ?? null;
  const progress = stepCount ? ((safeStep + 1) / stepCount) * 100 : 0;

  useEffect(() => {
    if (!playing || stepCount < 2) return undefined;
    if (prefersReducedMotion) {
      setPlaying(false);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setStepIndex((current) => {
        if (current >= stepCount - 1) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 2400 / speed);
    return () => window.clearInterval(timer);
  }, [playing, stepCount, speed, prefersReducedMotion]);

  const chooseActivity = (id: string | number) => {
    setActiveId(id);
    setOptionIndex(0);
    setStepIndex(0);
    setPlaying(false);
    setNotes('');
  };
  const chooseOption = (index: number) => {
    setOptionIndex(index);
    setStepIndex(0);
    setPlaying(false);
  };
  const goToStep = (next: number) => {
    setStepIndex(Math.max(0, Math.min(stepCount - 1, next)));
    setPlaying(false);
  };
  const play = () => {
    if (prefersReducedMotion) {
      goToStep(stepIndex >= stepCount - 1 ? 0 : stepIndex + 1);
      return;
    }
    if (stepIndex >= stepCount - 1) setStepIndex(0);
    setPlaying(true);
  };

  const activityTitle = active10?.title ?? active11?.title ?? item.title;
  const aim = active10?.aim ?? active11?.need ?? '';
  const materials = active10?.materials ?? active11?.need ?? '';
  const procedure = active10?.procedure ?? (currentOption?.steps.map((s, i) => `${i + 1}. ${s.description}`).join('\n') ?? '');
  const observation = active10?.observation ?? currentOption?.steps[currentOption.steps.length - 1]?.description ?? '';
  const safety = active10?.safety ?? (lang === 'si' ? 'සියලු වීදුරු භාණ්ඩ, දැල්ල සහ උපකරණ ගුරුවරයාගේ අධීක්ෂණය යටතේ පමණක් භාවිත කරන්න.' : 'Use glassware, flames and laboratory equipment only under teacher supervision.');

  return (
    <div className="react-practical-workbench">
      <div className="react-practical-header">
        <div><span className="section-kicker"><Sparkles size={12}/>{t.kicker}</span><h2>{activityTitle}</h2><p>{item.english} · {t.activity} {item.grade === 10 ? `${numberFromId(item.id)}.${grade10.findIndex((x) => x.id === activeId) + 1}` : (Number(active11?.id ?? 0) + 1)}</p></div>
        <div className="react-engine-badge"><span className="react-live-dot"/>{t.live}</div>
      </div>

      <div className="react-practical-layout">
        <aside className="react-activity-rail">
          <span className="section-kicker">{t.choose}</span>
          <div className="react-activity-list">
            {activities.map((activity, index) => {
              const id = activity.id;
              const selected = id === activeId;
              const title = activity.title;
              return <button key={id} type="button" className={selected ? 'active' : ''} onClick={() => chooseActivity(id)}><span>{String(index + 1).padStart(2, '0')}</span><strong>{title}</strong><i>{selected ? <Check size={13}/> : <ArrowRight size={12}/>}</i></button>;
            })}
          </div>
          {active11 && options.length > 1 && <div className="react-option-picker"><span className="section-kicker">{t.option}</span>{options.map((option, index) => <button key={`${option.label}-${index}`} type="button" className={optionIndex === index ? 'active' : ''} onClick={() => chooseOption(index)}>{option.label || `${t.option} ${index + 1}`}</button>)}</div>}
        </aside>

        <section className="react-simulation-column">
          <div className="react-svg-stage-shell">
            <div className="react-svg-stage-top"><span>SCILAB / {item.grade === 10 ? 'G10' : 'G11'} / SVG ENGINE</span><span>{t.step} {safeStep + 1} {t.of} {stepCount}</span></div>
            <div className={`react-svg-scene${motionActive && !prefersReducedMotion ? '' : ' motion-paused'}`} data-speed={String(speed)} style={{ '--motion-speed': speed } as CSSProperties}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={`${activeId}-${optionIndex}-${safeStep}`} className="react-svg-motion-frame" initial={prefersReducedMotion ? false : { opacity: 0, y: 9, scale: .992 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={prefersReducedMotion ? undefined : { opacity: 0, y: -5 }} transition={{ duration: .28 }}>
                  <SvgStage grade={item.grade} markup={svgMarkup} action={currentAction} stepKey={`${activeId}-${optionIndex}-${safeStep}`} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="react-svg-caption"><span className="react-scene-index">{String(safeStep + 1).padStart(2, '0')}</span><p>{currentStepText}</p></div>
          </div>
          <PracticalMotionPanel grade={item.grade} lessonId={item.id} activityId={active10?.id ?? active11?.id} lang={lang} active={motionActive} speed={speed} />
          <div className="react-sim-progress"><i style={{ width: `${progress}%` }}/></div>
          <div className="react-sim-controls">
            <div className="react-step-buttons">
              <button type="button" className="react-control-secondary" onClick={() => goToStep(safeStep - 1)} disabled={safeStep === 0}><ArrowLeft size={15}/>{t.previous}</button>
              <button type="button" className="react-control-primary" onClick={playing ? () => setPlaying(false) : play}>{playing ? <Pause size={15}/> : <Play size={15}/>} {playing ? t.pause : t.play}</button>
              <button type="button" className="react-control-secondary" onClick={() => goToStep(safeStep + 1)} disabled={safeStep >= stepCount - 1}>{t.next}<ArrowRight size={15}/></button>
              <button type="button" className="react-control-icon" onClick={() => { setStepIndex(0); setPlaying(false); }} title={t.reset} aria-label={t.reset}><RotateCcw size={15}/></button>
              <button type="button" className={`react-motion-toggle${motionActive ? ' active' : ''}`} onClick={() => setMotionActive((current) => !current)} aria-pressed={motionActive} title={motionActive ? t.motionPause : t.motionResume}>{motionActive ? <Pause size={14}/> : <Activity size={14}/>}<span>{motionActive ? t.motionPause : t.motionResume}</span></button>
            </div>
            <label className="react-speed-control"><span><Gauge size={14}/>{t.speed}</span><select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={0.6}>0.6×</option><option value={1}>1×</option><option value={1.5}>1.5×</option><option value={2}>2×</option></select></label>
          </div>
          <div className="react-step-status" aria-live="polite">{safeStep === stepCount - 1 ? <><Check size={14}/>{t.completed}</> : <><StepForward size={14}/>{t.zoom}</>}</div>
        </section>
      </div>

      <div className="react-practical-info-grid">
        <InfoCard title={t.aim} text={aim}/>
        <InfoCard title={t.materials} text={materials}/>
        <InfoCard title={t.procedure} text={procedure}/>
        <InfoCard title={t.observation} text={observation}/>
        <div className="react-info-card react-safety-card"><h3><ShieldAlert size={15}/>{t.safety}</h3><p>{safety}</p></div>
        <div className="react-info-card react-notes-card"><h3>{t.notes}</h3><textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={t.notesHint} rows={3}/></div>
      </div>
      <p className="react-lab-disclaimer"><ShieldAlert size={14}/>{t.note}</p>
    </div>
  );
}

function InfoCard({ title, text }: { title: string; text: string }) {
  return <div className="react-info-card"><h3>{title}</h3><p>{text}</p></div>;
}
