import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowRight, Check, Gauge, Lightbulb, Pause, Play, RotateCcw, ShieldAlert, Sparkles, StepForward } from 'lucide-react';
import CurriculumBenchScene from './CurriculumBenchScene';

type Language = 'en' | 'si';

type Activity = {
  id: string;
  title: string;
  sub: string;
  steps: string[];
  kind: string;
};

const activities: Activity[] = [
  { id: 'classify', title: 'ජීවී හා අජීවී දේ වෙන්කර හඳුනාගැනීම', sub: 'ජීවී ලක්ෂණ හා ජීව ක්‍රියා', kind: 'classification', steps: ['කැරපොත්තා බිත්තරය නිරීක්ෂණය කරන්න.', 'විශේෂිත තත්ත්වයක තබා ඇති පටකය සලකා බලන්න.', 'පොසිලය අතීත ජීවියෙකුගේ සාක්ෂියක් බව හඳුනාගන්න.'] },
  { id: 'micro', title: 'ඒක සෛලික ජීවීන් අන්වීක්ෂයෙන් නිරීක්ෂණය', sub: 'Chlamydomonas · Euglena · Amoeba · Paramecium', kind: 'microscope', steps: ['අඩු විශාලනයෙන් නියැදිය සොයන්න.', 'තෝරාගත් ජීවියාගේ හැඩය නිරීක්ෂණය කරන්න.', 'චලනයට උපකාරී ව්‍යුහ හඳුනාගන්න.', 'වැඩි විශාලනයෙන් සෛලීය කොටස් නිරීක්ෂණය කරන්න.'] },
  { id: 'food', title: 'පෝෂණය, ප්‍රභාසංශ්ලේෂණය හා ආහාර ජාලය', sub: 'ආලෝක ශක්තියෙන් ආහාර ජාලයට ශක්ති ප්‍රවාහය', kind: 'food', steps: ['සූර්ය ශක්තිය ශාක වෙත ලැබේ.', 'ශාක ප්‍රභාසංශ්ලේෂණයෙන් ආහාර නිපදවයි.', 'පළඟැටියා ශාක ආහාරයට ගනී.', 'ගෙම්බා පළඟැටියා ආහාරයට ගනී.', 'සර්පයා ගෙම්බා ආහාරයට ගනී.', 'ගොදුරු කුරුල්ලා සර්පයා ආහාරයට ගනී.'] },
  { id: 'co2', title: 'ශ්වසනයේදී කාබන් ඩයොක්සයිඩ් පිටවීම', sub: 'KOH අවශෝෂකය සහ හුණු දියර දර්ශකය', kind: 'co2', steps: ['ආරම්භක වාතයේ CO₂, KOH මඟින් අවශෝෂණය වේ.', 'CO₂ අඩු කළ වාතය ශ්වසන නියැදිය හරහා ගමන් කරයි.', 'ශ්වසනයේදී නව CO₂ වායුවට එක් වේ.', 'එම වායුව හුණු දියරය කිරි පැහැයට හරවයි.'] },
  { id: 'o2', title: 'ප්‍රරෝහණය වන බීජ මඟින් ඔක්සිජන් අවශෝෂණය', sub: 'Respirometer ආකෘතිය · පීඩන/ජල මට්ටම් වෙනස', kind: 'o2', steps: ['ප්‍රරෝහණය වන බීජ වායුරෝධක බඳුනට දමන්න.', 'KOH බීජ සමඟ සෘජුව ස්පර්ශ නොවන ලෙස තබන්න.', 'කාලය ගතවීමත් සමඟ ජල මට්ටම වෙනස් වන ආකාරය බලන්න.', 'පාලක සැකසුම සමඟ ප්‍රතිඵල සසඳන්න.'] },
  { id: 'stimulus', title: 'උද්දීප්‍යතාව හා ශාක ප්‍රතිචාර', sub: 'නිදිකුම්බා ස්පර්ශ ප්‍රතිචාරය හා ආලෝකයට වර්ධනය', kind: 'stimulus', steps: ['නිදිකුම්බා පත්‍ර සාමාන්‍යයෙන් විවෘතව පවතී.', 'පත්‍රයට ස්පර්ශ උද්දීපකයක් ලබා දෙන්න.', 'පත්‍රිකා හැකිළීම නිරීක්ෂණය කරන්න.', 'ආලෝකය ලැබෙන දිශාවට ශාක අග්‍රය වක්‍රව වර්ධනය වන ආකාරය සසඳන්න.'] },
  { id: 'excretion', title: 'බහිස්‍රාවය – අපද්‍රව්‍ය ඉවත් කරන මාර්ග', sub: 'පෙනහළු · වකුගඩු · සම', kind: 'excretion', steps: ['දේහයේ පරිවෘත්තීය ක්‍රියාවලීන්හි අපද්‍රව්‍ය සෑදේ.', 'පෙනහළු CO₂ හා ජල වාෂ්ප පිට කරයි.', 'වකුගඩු යූරියා, අතිරික්ත ජලය හා ලවණ පෙරයි.', 'සම දහදිය මඟින් ජලය හා ලවණ සුළු ප්‍රමාණයක් පිට කරයි.'] },
  { id: 'reproduction', title: 'ලිංගික හා අලිංගික ප්‍රජනනය', sub: 'ජන්මාණු එක්වීම සහ ශාකමය ප්‍රජනනය', kind: 'reproduction', steps: ['ප්‍රජනන ක්‍රමය තෝරන්න.', 'ලිංගික ප්‍රජනනයේදී ජන්මාණු එක්වේ; අලිංගික ප්‍රජනනයේදී එක් මව් ජීවියෙකුගෙන් නව ජීවියෙක් බිහිවේ.', 'යුක්තාණුව හෝ ශාකමය කොටස වර්ධනය වේ.', 'නව ජීවියෙකු/ශාකයක් ස්ථාපිත වේ.'] },
  { id: 'auxanometer', title: 'Auxanometer මඟින් ශාක වර්ධනය මැනීම', sub: 'ශාක අග්‍රයේ කුඩා දිග වැඩිවීම විශාලනය කර පෙන්වීම', kind: 'auxanometer', steps: ['ශාක අග්‍රයට සැහැල්ලු නූල සවි කරන්න.', 'නූල කප්පිය හරහා දර්ශකයට සම්බන්ධ කරන්න.', 'කාලයත් සමඟ ශාකයේ දිග වැඩිවීම නිරීක්ෂණය කරන්න.', 'දර්ශක කියවීම සටහන් කර වර්ධන අනුපාතය සලකන්න.'] },
  { id: 'levels', title: 'සෛලීය සංවිධානය – සෛලයේ සිට ජීවියා දක්වා', sub: 'සෛල → පටක → අවයව → පද්ධතිය → ජීවියා', kind: 'levels', steps: ['සෛලය ජීවයේ මූලික ව්‍යුහාත්මක හා කෘත්‍යමය ඒකකයයි.', 'සමාන සෛල එකතු වී පටකයක් සෑදේ.', 'පටක කිහිපයක් එක්ව අවයවයක් සාදයි.', 'අවයව කිහිපයක් එකට පද්ධතියක් ලෙස ක්‍රියා කරයි.', 'පද්ධති එකතුව සම්පූර්ණ ජීවියා පවත්වාගෙන යයි.'] },
  { id: 'movement', title: 'චලනය – ජීවීන්ගේ චලන ආකාර', sub: 'ව්‍යාජ පාද · කශිකා · කේශිකා · වරල් · පියාපත් · ශාක අග්‍රය', kind: 'movement', steps: ['ජීවියා හෝ චලන ආකාරය තෝරන්න.', 'චලනයට උපකාරී ව්‍යුහය නිරීක්ෂණය කරන්න.', 'චලනය ආරම්භ කර දිශාව හා රටාව සසඳන්න.', 'ශාක අග්‍රයේ චලනය වර්ධන ප්‍රතිචාරයක් බව හඳුනාගන්න.'] },
  { id: 'breathing', title: 'සතුන්ගේ ශ්වසන චලන', sub: 'මිනිසා · මාළුවා · ගෙම්බා · බල්ලා · තණකොළ පෙත්තා', kind: 'breathing', steps: ['නිරීක්ෂණය කරන ජීවියා තෝරන්න.', 'ශ්වසනයට සම්බන්ධ දේහ කොටස හඳුනාගන්න.', 'රිද්මික ප්‍රසාරණය/සංකෝචනය හෝ චලනය නිරීක්ෂණය කරන්න.'] },
  { id: 'virus', title: 'වෛරස ප්‍රතිවර්ධනය', sub: 'ධාරක සෛලය තුළ පමණක් සිදුවන ප්‍රතිවර්ධන අදියර', kind: 'virus', steps: ['වෛරසය ධාරක සෛලයෙන් පිටත පවතී.', 'ධාරක සෛලයට සම්බන්ධ වී න්‍යෂ්ටික අම්ලය ඇතුළු කරයි.', 'ධාරක සෛලයේ යාන්ත්‍රණ මඟින් වෛරස කොටස් නිපදවයි.', 'නව වෛරස අංශු එකලස් වේ.', 'නව වෛරස අංශු ධාරකයෙන් පිටවිය හැක.'] },
  { id: 'development', title: 'වර්ධනය හා විකසනය', sub: 'සෛල ප්‍රමාණය, සෛල සංඛ්‍යාව හා විශේෂීකරණය', kind: 'development', steps: ['සෛල විශාල වීමෙන් ප්‍රමාණය වැඩි වේ.', 'සෛල විභාජනයෙන් සෛල සංඛ්‍යාව වැඩි වේ.', 'සෛල විශේෂීකරණයෙන් විවිධ කාර්ය සඳහා ව්‍යුහ සකස් වේ.'] },
];

export { activities as livingActivities };

const specimenInfo: Record<string, { label: string; note: string; color: string }> = {
  chlamy: { label: 'Chlamydomonas', note: 'ද්වි කශිකා මඟින් ගමන් කරයි. හරිතප්‍රද අඩංගු බැවින් ප්‍රභාසංශ්ලේෂණය කළ හැක.', color: '#56b985' },
  euglena: { label: 'Euglena', note: 'දිගැටි සිරුරක්, ඉදිරිපස කශිකාවක්, හරිතප්‍රද සහ අක්ෂි ලපයක් නිරීක්ෂණය කළ හැක.', color: '#78bd79' },
  amoeba: { label: 'Amoeba', note: 'ස්ථිර හැඩයක් නැත. ව්‍යාජ පාද දිගු කර ගමන් කරයි; ආහාර රික්තක නිරීක්ෂණය කළ හැක.', color: '#91bec5' },
  paramecium: { label: 'Paramecium', note: 'සෙරෙප්පු හැඩැති දේහය වටා ඇති කේශිකා චලනයට උපකාරී වේ.', color: '#94bdd1' },
};

const motionChoices = [
  { key: 'amoeba', title: 'Amoeba', description: 'ව්‍යාජ පාද දිගු කර සිරුරේ කොටසක් ඉදිරියට ගෙන යයි.' },
  { key: 'euglena', title: 'Euglena', description: 'ඉදිරිපස කශිකාව තරංගාකාරව චලනය කර ඉදිරියට ගමන් කරයි.' },
  { key: 'paramecium', title: 'Paramecium', description: 'දේහය වටා ඇති කේශිකා චලනය වීමෙන් ජලය තුළ ගමන් කරයි.' },
  { key: 'fish', title: 'මාළුවා', description: 'වලිගය හා වරල් චලනය කර ජලය තල්ලු කිරීමෙන් පිහිනයි.' },
  { key: 'bird', title: 'කුරුල්ලා', description: 'පියාපත් ඉහළට හා පහළට ගෙන වාතය තල්ලු කර පියාසර කරයි.' },
  { key: 'plant', title: 'ශාක අග්‍රය', description: 'ආලෝකය දෙසට වක්‍රව වර්ධනය වන ප්‍රතිචාරය පෙන්වයි.' },
] as const;
const breathChoices = [
  { key: 'human', title: 'මිනිසා', description: 'පපුවේ ප්‍රසාරණය හා සංකෝචනය ශ්වසන චලනයට සම්බන්ධය.' },
  { key: 'fish', title: 'මාළුවා', description: 'මුඛය හා කරමල් ආවරණ රිද්මිකව චලනය වන ආකාරය නිරූපණය කරයි.' },
  { key: 'frog', title: 'ගෙම්බා', description: 'උගුර/මුඛ පතුලේ චලනය ශ්වසනයට සම්බන්ධ නිරීක්ෂණයකි.' },
  { key: 'dog', title: 'බල්ලා', description: 'පපුවේ චලනය නිරීක්ෂණය කළ හැක; හති දැමීමද පෙනිය හැක.' },
  { key: 'grasshopper', title: 'තණකොළ පෙත්තා', description: 'උදර කොටසෙහි රිද්මික චලනය ශ්වාසනාල පද්ධතියට සම්බන්ධ වේ.' },
] as const;

export default function Grade10LivingCharacteristicsStudio({ lang }: { lang: Language }) {
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [motionActive, setMotionActive] = useState(true);
  const [specimen, setSpecimen] = useState('chlamy');
  const [magnification, setMagnification] = useState(1);
  const [lightOn, setLightOn] = useState(true);
  const [co2Control, setCo2Control] = useState(false);
  const [o2Time, setO2Time] = useState(0);
  const [touched, setTouched] = useState(false);
  const [lightSide, setLightSide] = useState<'left'|'right'>('left');
  const [organ, setOrgan] = useState('lungs');
  const [reproType, setReproType] = useState<'sexual'|'asexual'|'vegetative'>('sexual');
  const [vegType, setVegType] = useState('root');
  const [days, setDays] = useState(0);
  const [growthRate, setGrowthRate] = useState(1);
  const [moveType, setMoveType] = useState('amoeba');
  const [moving, setMoving] = useState(false);
  const [breathType, setBreathType] = useState('human');
  const [breathing, setBreathing] = useState(false);
  const [classAnswer, setClassAnswer] = useState('');
  const [recordActivity, setRecordActivity] = useState('1');
  const [recordText, setRecordText] = useState({ name: '', aim: '', observation: '', conclusion: '' });

  const activity = activities[activeIndex];
  const livingDepthKind = activity.kind === 'classification' ? 'classification'
    : activity.kind === 'microscope' || activity.kind === 'movement' ? 'organism'
      : activity.kind === 'food' ? 'photosynthesis'
        : activity.kind === 'co2' ? 'gas-exchange'
          : activity.kind === 'o2' ? 'respirometer'
            : activity.kind === 'stimulus' ? 'plant-response'
              : activity.kind === 'excretion' ? 'physiology'
                : activity.kind === 'reproduction' ? 'reproduction'
                  : activity.kind === 'levels' ? 'levels'
                    : activity.kind === 'auxanometer' ? 'auxanometer'
                      : activity.kind === 'breathing' ? 'breathing'
                        : activity.kind === 'virus' ? 'virus'
                          : activity.kind === 'development' ? 'development'
                            : 'biology';
  const movementVariant: Record<string, number> = { amoeba: 40, euglena: 41, paramecium: 42, fish: 43, bird: 44, plant: 45 };
  const breathingVariant: Record<string, number> = { human: 46, fish: 47, frog: 48, dog: 49, grasshopper: 50 };
  const specimenVariant: Record<string, number> = { chlamy: 46, euglena: 41, amoeba: 40, paramecium: 42 };
  const livingDepthVariant = activity.kind === 'movement' ? movementVariant[moveType]
    : activity.kind === 'microscope' ? specimenVariant[specimen]
      : activity.kind === 'breathing' ? breathingVariant[breathType]
        : activity.kind === 'excretion' && organ === 'lungs' ? 27
          : activity.kind === 'excretion' && organ === 'kidneys' ? 28
            : activity.kind === 'excretion' && organ === 'skin' ? 32
              : undefined;
  const sceneMode = activity.kind === 'microscope' ? specimen
    : activity.kind === 'movement' ? moveType
      : activity.kind === 'breathing' ? breathType
        : activity.kind === 'excretion' ? organ
          : activity.kind === 'reproduction' ? reproType
            : activity.kind === 'stimulus' ? lightSide
              : activity.kind === 'co2' ? (co2Control ? 'control' : 'respiration')
                : 'default';
  const sceneProgress = activity.kind === 'o2' ? o2Time / 10
    : activity.kind === 'auxanometer' ? Math.min(1, (days / 30) * (growthRate / 3))
      : activity.kind === 'microscope' ? (magnification - 1) / 2
        : undefined;
  const sceneActive = motionActive && (activity.kind === 'movement' ? moving : activity.kind === 'breathing' ? breathing : true);
  const recordTemplates: Record<string, { aim: string; observation: string; conclusion: string }> = {
    '1': { aim: 'ඒක සෛලික ජීවීන්ගේ හැඩය හා චලන ව්‍යුහ හඳුනාගැනීම.', observation: 'Chlamydomonas – කශිකා; Euglena – කශිකාව හා අක්ෂි ලපය; Amoeba – ව්‍යාජ පාද; Paramecium – කේශිකා.', conclusion: 'ඒක සෛලික ජීවීන්ගේ එක් සෛලය තුළම ජීව ක්‍රියා සිදුවන අතර චලන ව්‍යුහ වෙනස් වේ.' },
    '2': { aim: 'ශ්වසනයේදී කාබන් ඩයොක්සයිඩ් නිපදවන බව හුණු දියරයේ වෙනසෙන් නිරීක්ෂණය කිරීම.', observation: 'ශ්වසන නියැදියෙන් පිටවන වායුව හුණු දියරයට ගිය විට එය කිරි පැහැයට හැරේ.', conclusion: 'ශ්වසනයේදී CO₂ නිපදවන බව නිරීක්ෂණයෙන් තහවුරු කළ හැක.' },
    '3': { aim: 'ප්‍රරෝහණය වන බීජ ශ්වසනයේදී ඔක්සිජන් භාවිත කරන බව පෙන්වීම.', observation: 'KOH මඟින් CO₂ අවශෝෂණය වූ විට වර්ණ ජලය බීජ පැත්තට ගමන් කරයි.', conclusion: 'ප්‍රරෝහණය වන බීජ O₂ භාවිත කරන අතර නිපදවන CO₂ KOH මඟින් අවශෝෂණය වේ.' },
    '4': { aim: 'Auxanometer භාවිතයෙන් කුඩා ශාක වර්ධනයක් දර්ශක චලනයක් ලෙස නිරීක්ෂණය කිරීම.', observation: 'ශාක අග්‍රය දිගින් වැඩෙන විට නූල හා කප්පිය හරහා දර්ශකය චලනය වේ.', conclusion: 'Auxanometer මඟින් කුඩා දිග වැඩිවීමක් විශාල දර්ශක චලනයක් ලෙස නිරීක්ෂණය කළ හැක.' },
  };
  const fillRecordTemplate = () => { const template = recordTemplates[recordActivity]; if (template) setRecordText((current) => ({ ...current, ...template })); };
  const t = lang === 'si'
    ? { prev: 'පෙර පියවර', next: 'ඊළඟ පියවර', play: 'ධාවනය', pause: 'නවතන්න', reset: 'නැවත අරඹන්න', speed: 'වේගය', motionPause: 'සජීවී චලනය නවතන්න', motionResume: 'සජීවී චලනය අරඹන්න', select: 'ජීව ලක්ෂණ සමාකරණ', live: 'REACT 3D LAB', info: 'මෙය සරල කළ ඉගෙනුම් ආකෘතියකි. සැබෑ පරීක්ෂණ ගුරුවරයෙකුගේ අධීක්ෂණයෙන් පමණක් සිදු කරන්න.' }
    : { prev: 'Previous', next: 'Next step', play: 'Play', pause: 'Pause', reset: 'Reset', speed: 'Speed', motionPause: 'Pause live motion', motionResume: 'Resume live motion', select: 'Life characteristics models', live: 'REACT 3D LAB', info: 'This is a simplified learning model. Perform real experiments only under teacher supervision.' };

  const stepCount = activity.steps.length;
  const safeStep = Math.min(step, stepCount - 1);
  const progress = ((safeStep + 1) / stepCount) * 100;

  useEffect(() => {
    if (!playing || stepCount < 2) return undefined;
    if (reducedMotion) { setPlaying(false); return undefined; }
    const timer = window.setInterval(() => setStep((current) => {
      if (current >= stepCount - 1) { setPlaying(false); return current; }
      return current + 1;
    }), 2200 / speed);
    return () => window.clearInterval(timer);
  }, [playing, stepCount, speed, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return undefined;
    if (activity.kind !== 'o2' || !playing) return undefined;
    const timer = window.setInterval(() => setO2Time((current) => current >= 10 ? 0 : current + 1), 500 / speed);
    return () => window.clearInterval(timer);
  }, [activity.kind, playing, speed, reducedMotion]);

  useEffect(() => {
    if (!moving || reducedMotion) return undefined;
    const timer = window.setTimeout(() => setMoving(false), 5600);
    return () => window.clearTimeout(timer);
  }, [moving, reducedMotion, moveType]);

  const chooseActivity = (index: number) => { setActiveIndex(index); setStep(0); setPlaying(false); setMotionActive(true); setClassAnswer(''); setSpecimen('chlamy'); setMagnification(1); setLightOn(true); setCo2Control(false); setO2Time(0); setTouched(false); setLightSide('left'); setOrgan('lungs'); setReproType('sexual'); setVegType('root'); setDays(0); setGrowthRate(1); setMoveType('amoeba'); setMoving(false); setBreathType('human'); setBreathing(false); };
  const reset = () => { setStep(0); setPlaying(false); setMotionActive(true); setSpecimen('chlamy'); setMagnification(1); setLightOn(true); setCo2Control(false); setO2Time(0); setTouched(false); setLightSide('left'); setOrgan('lungs'); setReproType('sexual'); setVegType('root'); setDays(0); setGrowthRate(1); setMoveType('amoeba'); setMoving(false); setBreathType('human'); setBreathing(false); setClassAnswer(''); };
  const next = () => { setPlaying(false); setStep((x) => Math.min(stepCount - 1, x + 1)); };
  const previous = () => { setPlaying(false); setStep((x) => Math.max(0, x - 1)); };
  const start = () => { if (reducedMotion) { setStep(safeStep >= stepCount - 1 ? 0 : safeStep + 1); return; } if (safeStep >= stepCount - 1) setStep(0); setPlaying(true); if (activity.kind === 'o2') setO2Time(0); };



  return (
    <div className="react-practical-workbench living-characteristics-workbench">
      <div className="react-practical-header"><div><span className="section-kicker"><Sparkles size={12}/>GRADE 10 · BIOLOGY · LESSON 08</span><h2>ජීවීන්ගේ ලාක්ෂණික</h2><p>සෛලීය ව්‍යුහ, පෝෂණය, ශ්වසනය, ප්‍රතිචාර, ප්‍රජනනය, චලනය හා වර්ධනය</p></div><div className="react-engine-badge"><span className="react-live-dot"/>{t.live}</div></div>
      <div className="life-studio-grid">
        <aside className="react-activity-rail"><span className="section-kicker">{t.select}</span><div className="react-activity-list">{activities.map((entry, index) => <button key={entry.id} type="button" className={activeIndex === index ? 'active' : ''} onClick={() => chooseActivity(index)}><span>{String(index + 1).padStart(2,'0')}</span><strong>{entry.title}</strong><i>{activeIndex === index ? <Check size={13}/> : <ArrowRight size={12}/>}</i></button>)}</div></aside>
        <section className="react-simulation-column">
          <div className="life-depth-stage">
            <CurriculumBenchScene key={activity.id} kind={livingDepthKind} activityId={activity.id} active={sceneActive} speed={speed} variant={livingDepthVariant ?? activeIndex} lang={lang}
              step={safeStep} stepCount={stepCount} mode={sceneMode} secondaryMode={vegType} energyOn={lightOn} touched={touched} progress={sceneProgress} />
            <div className="life-3d-caption"><span>{String(safeStep + 1).padStart(2, '0')} / {String(stepCount).padStart(2, '0')}</span><div><b>{activity.title}</b><p>{activity.steps[safeStep]}</p></div></div>
          </div>
          <div className="react-sim-progress"><i style={{ width: `${progress}%` }}/></div>
          <div className="react-sim-controls"><div className="react-step-buttons"><button type="button" className="react-control-secondary" onClick={previous} disabled={safeStep === 0}><ArrowLeft size={15}/>{t.prev}</button><button type="button" className="react-control-primary" onClick={playing ? () => setPlaying(false) : start}>{playing ? <Pause size={15}/> : <Play size={15}/>} {playing ? t.pause : t.play}</button><button type="button" className="react-control-secondary" onClick={next} disabled={safeStep >= stepCount - 1}><StepForward size={15}/>{t.next}</button><button type="button" className="react-control-icon" onClick={reset} title={t.reset} aria-label={t.reset}><RotateCcw size={15}/></button><button type="button" className={`react-motion-toggle${motionActive ? ' active' : ''}`} onClick={() => setMotionActive((current) => !current)} aria-pressed={motionActive} title={motionActive ? t.motionPause : t.motionResume}>{motionActive ? <Pause size={14}/> : <Activity size={14}/>}<span>{motionActive ? t.motionPause : t.motionResume}</span></button></div><label className="react-speed-control"><span><Gauge size={14}/>{t.speed}</span><select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={0.6}>0.6×</option><option value={1}>1×</option><option value={1.5}>1.5×</option><option value={2}>2×</option></select></label></div>
          <div className="react-step-status" aria-live="polite"><StepForward size={14}/>{activity.sub}</div>
          <div className="life-control-panel">
            {activity.kind === 'classification' && <div className="life-control-group"><b>තෝරන්න: ජීවී / ජීවී තත්ත්වය මත රඳා පවතී / අජීවී</b><div className="life-choice-row">{['living','depends','nonliving'].map((v) => <button key={v} className={classAnswer === v ? 'active' : ''} onClick={() => setClassAnswer(v)}>{v === 'living' ? 'ජීවී' : v === 'depends' ? 'තත්ත්වය මත රඳා පවතී' : 'අජීවී'}</button>)}</div><p>{classAnswer ? (classAnswer === (safeStep === 0 ? 'living' : safeStep === 1 ? 'depends' : 'nonliving') ? 'නිවැරදියි.' : 'නැවත සලකා බලන්න.') : 'පිළිතුර තෝරා විද්‍යාත්මක හේතුව සාකච්ඡා කරන්න.'}</p></div>}
            {activity.kind === 'microscope' && <div className="life-control-group"><b>නියැදිය තෝරන්න</b><div className="life-choice-row">{Object.entries(specimenInfo).map(([key, info]) => <button key={key} className={specimen === key ? 'active' : ''} onClick={() => setSpecimen(key)}>{info.label}</button>)}</div><label><b>අන්වීක්ෂ විශාලනය: {['අඩු','මධ්‍යම','වැඩි'][magnification-1]}</b><input type="range" min="1" max="3" step="1" value={magnification} onChange={(e) => setMagnification(Number(e.target.value))}/></label><small>{specimenInfo[specimen]?.note}</small></div>}
            {activity.kind === 'food' && <div className="life-control-group"><div className="life-control-head"><b>ප්‍රභාසංශ්ලේෂණ ආලෝකය</b><button className={`life-toggle ${lightOn ? 'on' : ''}`} onClick={() => setLightOn((v) => !v)}><Lightbulb size={14}/>{lightOn ? 'ආලෝකය ON' : 'ආලෝකය OFF'}</button></div><p>{lightOn ? 'ආලෝකය ලැබෙන විට ප්‍රභාසංශ්ලේෂණය සිදුවිය හැක.' : 'ආලෝකය නොමැති විට මෙම ආකෘතියේ ප්‍රභාසංශ්ලේෂණය නවතී.'}</p><small>ආහාර ජාලයේ පියවර: {safeStep + 1} / 6</small></div>}
            {activity.kind === 'co2' && <div className="life-control-group"><label className="life-checkbox"><input type="checkbox" checked={co2Control} onChange={(e) => setCo2Control(e.target.checked)}/> පාලක සැකසුම (ශ්වසන නියැදිය නොමැත)</label><small>{co2Control ? 'පාලකයේ නව CO₂ එකතු නොවන නිසා හුණු දියරය කිරි පැහැයට නොහැරිය යුතුය.' : 'ශ්වසන නියැදියෙන් නිපදවන CO₂ හුණු දියරය වෙනස් කරයි.'}</small></div>}
            {activity.kind === 'o2' && <div className="life-control-group"><label><b>කාලය: මිනිත්තු {o2Time}</b><input type="range" min="0" max="10" value={o2Time} onChange={(e) => setO2Time(Number(e.target.value))}/></label><small>ආකෘතියේ ජල මට්ටමේ වෙනස: {o2Time * 3} ඒකක (සැබෑ මිනුමක් නොවේ).</small></div>}
            {activity.kind === 'stimulus' && <div className="life-control-group"><div className="life-choice-row"><button className={touched ? 'active' : ''} onClick={() => setTouched(true)}>පත්‍රය ස්පර්ශ කරන්න</button><button onClick={() => setTouched(false)}>පත්‍ර නැවත විවෘත කරන්න</button></div><div className="life-choice-row"><button className={lightSide === 'left' ? 'active' : ''} onClick={() => setLightSide('left')}>ආලෝකය වමට</button><button className={lightSide === 'right' ? 'active' : ''} onClick={() => setLightSide('right')}>ආලෝකය දකුණට</button></div></div>}
            {activity.kind === 'excretion' && <div className="life-control-group"><b>අවයවය තෝරන්න</b><div className="life-choice-row">{[['lungs','පෙනහළු'],['kidneys','වකුගඩු'],['skin','සම']].map(([key,label])=><button key={key} className={organ === key ? 'active' : ''} onClick={() => setOrgan(key)}>{label}</button>)}</div><small>{organ === 'lungs' ? 'CO₂ හා ජල වාෂ්ප ප්‍රශ්වාසයෙන් පිටවේ.' : organ === 'kidneys' ? 'රුධිරයෙන් යූරියා, අතිරික්ත ජලය හා ලවණ පෙරා මුත්‍රා සෑදීමට දායක වේ.' : 'දහදිය මඟින් ජලය හා ලවණ සුළු ප්‍රමාණයක් පිටවේ.'}</small></div>}
            {activity.kind === 'reproduction' && <div className="life-control-group"><div className="life-choice-row"><button className={reproType === 'sexual' ? 'active' : ''} onClick={() => {setReproType('sexual');setStep(0);setPlaying(false);}}>ලිංගික ප්‍රජනනය</button><button className={reproType === 'asexual' ? 'active' : ''} onClick={() => {setReproType('asexual');setStep(0);setPlaying(false);}}>අලිංගික ප්‍රජනනය</button><button className={reproType === 'vegetative' ? 'active' : ''} onClick={() => {setReproType('vegetative');setStep(0);setPlaying(false);}}>ශාකමය ප්‍රජනනය</button></div>{reproType === 'vegetative' && <div className="life-choice-row">{[['root','මුල්'],['stem','කඳ'],['leaf','පත්‍ර'],['runner','ධාවක']].map(([key,label])=><button key={key} className={vegType === key ? 'active' : ''} onClick={() => setVegType(key)}>{label}</button>)}</div>}</div>}

            {activity.kind === 'auxanometer' && <div className="life-control-group life-sliders"><label><b>දින: {days}</b><input type="range" min="0" max="30" value={days} onChange={(e) => setDays(Number(e.target.value))}/></label><label><b>දිනකට වර්ධනය: {growthRate} mm</b><input type="range" min="0.5" max="3" step="0.5" value={growthRate} onChange={(e) => setGrowthRate(Number(e.target.value))}/></label></div>}
            {activity.kind === 'levels' && <div className="life-control-group"><b>සංවිධාන මට්ටම</b><div className="life-choice-row"><button onClick={() => {setPlaying(false);setStep((x) => Math.max(0, x - 1));}}>පෙර මට්ටම</button><button onClick={() => {setPlaying(false);setStep((x) => Math.min(4, x + 1));}}>ඊළඟ මට්ටම</button><button onClick={() => {setPlaying(false);setStep(0);}}>මුල සිට</button></div><small>{['සෛලය ජීවයේ මූලික ඒකකයයි. උදා: ස්නායු සෛලය.','සමාන සෛල පටකයක් සාදයි. උදා: පේශි පටකය.','පටක කිහිපයක් එක්ව අවයවයක් සාදයි. උදා: හෘදය.','අවයව කිහිපයක් පද්ධතියක් ලෙස ක්‍රියා කරයි.','පද්ධති එකතුව සම්පූර්ණ ජීවියා පවත්වාගෙන යයි.'][safeStep]}</small></div>}
            {activity.kind === 'movement' && <div className="life-control-group"><div className="life-choice-row">{motionChoices.map((x) => <button key={x.key} className={moveType === x.key ? 'active' : ''} onClick={() => {setMoveType(x.key);setMoving(false);}}>{x.title}</button>)}</div><button className="life-toggle on" onClick={() => setMoving((v) => !v)}>{moving ? <Pause size={14}/> : <Play size={14}/>} {moving ? 'චලනය නවතන්න' : 'චලනය ආරම්භ කරන්න'}</button><small>{activeMotionText(moveType)}</small></div>}
            {activity.kind === 'breathing' && <div className="life-control-group"><div className="life-choice-row">{breathChoices.map((x) => <button key={x.key} className={breathType === x.key ? 'active' : ''} onClick={() => setBreathType(x.key)}>{x.title}</button>)}</div><button className="life-toggle on" onClick={() => setBreathing((v) => !v)}>{breathing ? <Pause size={14}/> : <Play size={14}/>} {breathing ? 'නවතන්න' : 'ශ්වසන චලනය ආරම්භ කරන්න'}</button><small>{breathChoices.find((x)=>x.key===breathType)?.description}</small></div>}
            {activity.kind === 'virus' && <div className="life-control-group"><small>වෛරස අංශු {safeStep < 2 ? 'ධාරකයට ළඟා වෙමින්' : safeStep === 2 ? 'කොටස් නිපදවමින්' : safeStep === 3 ? 'එකලස් වෙමින්' : 'ධාරකයෙන් පිටවෙමින්'} පෙන්වයි. වෛරසය සෛලීය සංවිධානයක් නොපෙන්වයි.</small></div>}
            {activity.kind === 'development' && <div className="life-control-group"><div className="life-choice-row">{['සෛල විශාල වීම','සෛල විභාජනය','සෛල විශේෂීකරණය'].map((x,i)=><button key={x} className={safeStep===i?'active':''} onClick={()=>setStep(i)}>{x}</button>)}</div></div>}
          </div>
        </section>
      </div>

      <section className="life-lab-notes">
        <div className="react-info-card"><h3>අරමුණ</h3><p>ජීවීන්ගේ ලක්ෂණ, සෛලීය සංවිධානය සහ ජීව ක්‍රියා සජීවී ආකෘති මඟින් නිරීක්ෂණය කිරීම.</p></div>
        <div className="react-info-card"><h3>වැදගත් විද්‍යාත්මක කරුණු</h3><p>ශ්වසනයේදී O₂ භාවිත වන අතර CO₂ නිපදවේ. ප්‍රභාසංශ්ලේෂණයට ආලෝකය, ජලය හා CO₂ අවශ්‍ය වේ. ශාක ප්‍රතිචාර බොහෝවිට වර්ධන දිශාව වෙනස් වීමෙන් පෙනේ.</p></div>
        <div className="react-info-card"><h3>ආරක්ෂාව</h3><p>KOH, හුණු දියර, වීදුරු උපකරණ හා අන්වීක්ෂය භාවිත කිරීමේදී ගුරුවරයාගේ උපදෙස් අනුගමනය කරන්න.</p></div>
        <div className="react-info-card life-record-card"><h3>ප්‍රායෝගික වාර්තා සටහන්</h3><select value={recordActivity} onChange={(e)=>setRecordActivity(e.target.value)}><option value="1">අන්වීක්ෂ නිරීක්ෂණය</option><option value="2">CO₂ පිටවීම</option><option value="3">O₂ අවශෝෂණය</option><option value="4">Auxanometer</option></select><input value={recordText.name} onChange={(e)=>setRecordText({...recordText,name:e.target.value})} placeholder="නම / දිනය"/><textarea value={recordText.aim} onChange={(e)=>setRecordText({...recordText,aim:e.target.value})} placeholder="අරමුණ" rows={2}/><textarea value={recordText.observation} onChange={(e)=>setRecordText({...recordText,observation:e.target.value})} placeholder="නිරීක්ෂණ" rows={2}/><textarea value={recordText.conclusion} onChange={(e)=>setRecordText({...recordText,conclusion:e.target.value})} placeholder="නිගමනය" rows={2}/><div className="life-choice-row"><button onClick={fillRecordTemplate}>ආදර්ශ වාර්තාව පුරවන්න</button><button onClick={()=>setRecordText({name:'',aim:'',observation:'',conclusion:''})}>හිස් කරන්න</button><button onClick={()=>window.print()}>වාර්තාව මුද්‍රණය කරන්න</button></div><small>වාර්තාව ඔබගේ සැබෑ නිරීක්ෂණ අනුව පුරවන්න. මුද්‍රණයට පෙර පිටුවේ මුද්‍රණ පෙරදසුන පරීක්ෂා කරන්න.</small></div>
      </section>
      <p className="react-lab-disclaimer"><ShieldAlert size={14}/>{t.info}</p>
    </div>
  );
}

function activeMotionText(key: string) { return motionChoices.find((x) => x.key === key)?.description ?? ''; }
