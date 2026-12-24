import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowRight, Check, Gauge, Lightbulb, Pause, Play, RotateCcw, ShieldAlert, Sparkles, StepForward } from 'lucide-react';
import PracticalDepthScene from './PracticalDepthScene';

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

function LivingSvg({ kind, step, specimen, magnification, lightOn, foodStep, co2Control, co2Step, o2Time, touched, lightSide, organ, reproType, vegType, days, growthRate, level, moveType, moving, breathType, breathing, virusStep, devStep }: {
  kind: string; step: number; specimen: string; magnification: number; lightOn: boolean; foodStep: number; co2Control: boolean; co2Step: number; o2Time: number; touched: boolean; lightSide: string; organ: string; reproType: string; vegType: string; days: number; growthRate: number; level: number; moveType: string; moving: boolean; breathType: string; breathing: boolean; virusStep: number; devStep: number;
}) {
  const limeCloud = co2Step >= 3 && !co2Control;
  const mimosaFolded = touched || step >= 2;
  const waterY = 260 - o2Time * 8;
  const plantHeight = Math.min(145, days * growthRate * 2.2);
  const activeMotion = motionChoices.find((x) => x.key === moveType) ?? motionChoices[0];
  const breath = breathChoices.find((x) => x.key === breathType) ?? breathChoices[0];
  const organTitle = organ === 'lungs' ? 'පෙනහළු' : organ === 'kidneys' ? 'වකුගඩු' : 'සම';
  const levelNames = ['සෛලය', 'පටකය', 'අවයවය', 'පද්ධතිය', 'ජීවියා'];
  return (
    <svg className={`life-svg life-${kind}${mimosaFolded ? ' is-touched' : ''}${moving ? ' is-moving' : ''}${breathing ? ' is-breathing' : ''}${!lightOn ? ' light-off' : ''}`} viewBox="0 0 760 420" role="img" aria-label="ජීවීන්ගේ ලාක්ෂණික විද්‍යාත්මක සමාකරණය">
      <defs>
        <linearGradient id="life-bg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f2fbfa"/><stop offset="1" stopColor="#e0edf4"/></linearGradient>
        <linearGradient id="life-glass" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".95"/><stop offset="1" stopColor="#8ecbd4" stopOpacity=".48"/></linearGradient>
        <linearGradient id="life-green" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b4e68f"/><stop offset="1" stopColor="#2e9d69"/></linearGradient>
        <radialGradient id="life-cell"><stop stopColor="#d1f0c5"/><stop offset="1" stopColor="#66b58c"/></radialGradient>
        <filter id="life-shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="5"/><feOffset dy="4"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="760" height="420" rx="22" fill="url(#life-bg)"/>
      <path d="M20 70H740M20 350H740" stroke="#83a9af" opacity=".22" strokeDasharray="5 8"/>
      <g className="life-ambient"><circle cx="80" cy="80" r="4" fill="#4db7a7"/><circle cx="690" cy="100" r="3" fill="#539cc5"/><circle cx="655" cy="330" r="5" fill="#91b4cc"/><circle cx="115" cy="315" r="3" fill="#65bd91"/></g>

      {kind === 'classification' && <g>
        {step === 0 ? <g><ellipse cx="380" cy="210" rx="118" ry="88" fill="#d9e4e5" stroke="#8aa2a8" strokeWidth="5"/><ellipse cx="380" cy="205" rx="86" ry="59" fill="#b9d7aa" stroke="#5b9866" strokeWidth="4"/><ellipse cx="380" cy="202" rx="34" ry="25" fill="#e4bd68" stroke="#aa7f36" strokeWidth="3"/><circle cx="365" cy="191" r="7" fill="#8e5e39"/><circle cx="394" cy="210" r="7" fill="#8e5e39"/><text x="380" y="350" textAnchor="middle" className="life-svg-label">ජීවී කළලයක් වර්ධනය විය හැක</text></g> : step === 1 ? <g>{Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={250 + (i % 4) * 65} cy={165 + Math.floor(i / 4) * 65} rx="26" ry="21" fill="#a3d2b1" stroke="#4f946b" strokeWidth="3"/>)}<circle cx="380" cy="185" r="16" fill="#8063a9"/><text x="380" y="350" textAnchor="middle" className="life-svg-label">පටකයේ සෛල ජීව ක්‍රියාකාරීදැයි පරීක්ෂා කළ යුතුය</text></g> : <g><path d="M290 250Q330 160 390 190T490 240" fill="none" stroke="#9b8a72" strokeWidth="18" strokeLinecap="round"/><path d="M290 250Q330 160 390 190T490 240" fill="none" stroke="#e4d8be" strokeWidth="9" strokeLinecap="round"/><circle cx="340" cy="205" r="9" fill="#8b765e"/><circle cx="425" cy="213" r="12" fill="#8b765e"/><text x="380" y="350" textAnchor="middle" className="life-svg-label">පොසිලය දැනට ජීව ක්‍රියා සිදු නොකරයි</text></g>}
      </g>}

      {kind === 'microscope' && <g>
        <circle cx="380" cy="205" r="150" fill="#fff" stroke="#8daeb4" strokeWidth="12" filter="url(#life-shadow)"/><circle cx="380" cy="205" r="139" fill="#e9f6e8"/>
        <g transform={`translate(380 205) scale(${0.6 + magnification * .22}) translate(-380 -205)`}>
          {specimen === 'chlamy' && <g><path d="M350 122Q315 42 292 52M410 122Q445 42 468 52" fill="none" stroke="#398c72" strokeWidth="6" className="life-flagella"/><ellipse cx="380" cy="210" rx="68" ry="90" fill="#7acb9b" stroke="#2d7f5c" strokeWidth="5"/><path d="M335 160Q380 115 425 160V255Q380 290 335 255Z" fill="#3fa56f"/><circle cx="380" cy="204" r="17" fill="#8065a8"/><path d="M327 170Q380 112 433 170Q452 230 380 270Q309 230 327 170Z" fill="none" stroke="#237c50" strokeWidth="7" strokeDasharray="43 18"/></g>}
          {specimen === 'euglena' && <g><path d="M380 120Q300 135 315 220Q330 300 385 296Q450 260 440 205Q434 140 380 120Z" fill="#7dc88e" stroke="#2c8053" strokeWidth="5"/><path d="M385 125Q420 65 448 52" fill="none" stroke="#2c8053" strokeWidth="6" className="life-flagella"/><path d="M335 170Q380 130 420 170M330 215Q385 177 430 220M345 255Q380 230 415 255" fill="none" stroke="#2b8856" strokeWidth="10"/><circle cx="385" cy="206" r="18" fill="#8065a8"/><circle cx="345" cy="160" r="10" fill="#db9c3e"/></g>}
          {specimen === 'amoeba' && <g><path d="M320 185Q275 120 315 96Q355 60 375 113Q420 52 462 100Q500 152 451 189Q500 239 445 275Q400 305 375 260Q325 315 295 270Q275 235 320 215Q260 230 255 195Q253 170 320 185Z" fill="#a9d4d8" stroke="#4d8792" strokeWidth="5"/><circle cx="380" cy="205" r="23" fill="#8064a6"/><circle cx="326" cy="170" r="12" fill="#e6bf76"/><circle cx="438" cy="232" r="14" fill="#e6bf76"/></g>}
          {specimen === 'paramecium' && <g><ellipse cx="380" cy="205" rx="112" ry="67" fill="#b6d6e4" stroke="#54899a" strokeWidth="5"/><path d="M390 140Q350 205 397 270" stroke="#55889a" strokeWidth="7" fill="none"/><ellipse cx="364" cy="203" rx="25" ry="15" fill="#8065a8"/><circle cx="335" cy="174" r="10" fill="#e4b96e"/><circle cx="431" cy="235" r="11" fill="#e4b96e"/>{Array.from({ length: 26 }, (_, i) => <line key={i} x1={380 + 110 * Math.cos(i * Math.PI / 13)} y1={205 + 66 * Math.sin(i * Math.PI / 13)} x2={380 + 126 * Math.cos(i * Math.PI / 13)} y2={205 + 78 * Math.sin(i * Math.PI / 13)} stroke="#52889a" strokeWidth="3" className="life-cilia"/> )}</g>}
        </g>
        <text x="380" y="390" textAnchor="middle" className="life-svg-label">{specimenInfo[specimen]?.label} · සංකල්පමය අන්වීක්ෂ ආකෘතිය</text>
      </g>}

      {kind === 'food' && <g>
        <circle cx="105" cy="100" r="42" fill="#f6c856" stroke="#df9e31" strokeWidth="5" className={lightOn ? 'life-sun-pulse' : ''}/><g stroke="#e6ae40" strokeWidth="5">{Array.from({ length: 8 }, (_, i) => <line key={i} x1={105 + 55 * Math.cos(i * Math.PI / 4)} y1={100 + 55 * Math.sin(i * Math.PI / 4)} x2={105 + 70 * Math.cos(i * Math.PI / 4)} y2={100 + 70 * Math.sin(i * Math.PI / 4)}/>)}</g>
        <path d="M370 310Q366 230 380 160" stroke="#377e4b" strokeWidth="13" fill="none"/><path d="M375 235Q300 170 255 218Q292 282 375 235ZM378 205Q438 140 502 180Q463 250 378 205Z" fill="url(#life-green)" stroke="#397e53" strokeWidth="4"/><path d="M380 308V145" stroke="#286d44" strokeWidth="5"/><text x="380" y="355" textAnchor="middle" className="life-svg-label">ශාකය – නිෂ්පාදකයා</text>
        <path d="M155 100Q230 90 325 170" fill="none" stroke={lightOn ? '#e4ad43' : '#aab5b4'} strokeWidth="5" strokeDasharray="8 10" className={lightOn ? 'life-energy-flow' : ''}/>
        <g transform={`translate(${foodStep >= 2 ? 515 : 0} 0)`} opacity={foodStep >= 2 ? 1 : .2}><ellipse cx="535" cy="245" rx="36" ry="19" fill="#85a94d" stroke="#527a38" strokeWidth="3"/><circle cx="568" cy="225" r="15" fill="#88ae53"/><path d="M515 230l-12-18m20 14l-4-22m18 25l13-17" stroke="#527a38" strokeWidth="4"/><text x="540" y="290" textAnchor="middle" className="life-svg-small">පළඟැටියා</text></g>
        <g opacity={foodStep >= 3 ? 1 : .18}><path d="M575 155Q620 130 650 170Q630 215 590 195Z" fill="#4b9a83" stroke="#276b5b" strokeWidth="4"/><circle cx="635" cy="165" r="5" fill="#fff"/><text x="620" y="235" textAnchor="middle" className="life-svg-small">ගෙම්බා</text></g>
        <g opacity={foodStep >= 4 ? 1 : .16}><path d="M630 290q-12-20 8-35t-8-35t8-35" fill="none" stroke="#3f8f62" strokeWidth="13" strokeLinecap="round"/><circle cx="632" cy="282" r="7" fill="#e3bd68"/><text x="630" y="330" textAnchor="middle" className="life-svg-small">සර්පයා</text></g>
        <g opacity={foodStep >= 5 ? 1 : .14}><path d="M110 285Q145 235 190 270Q150 310 110 285ZM185 275l45-28-8 38Z" fill="#556f8d" stroke="#344b64" strokeWidth="3"/><circle cx="164" cy="269" r="5" fill="#fff"/><text x="160" y="330" textAnchor="middle" className="life-svg-small">ගොදුරු කුරුල්ලා</text></g>
        <text x="380" y="58" textAnchor="middle" className="life-svg-title">{lightOn ? 'ආලෝක ශක්තිය → රසායනික ශක්තිය' : 'ආලෝකය නොමැති විට ප්‍රභාසංශ්ලේෂණය නවතී'}</text>
        <text x="380" y="390" textAnchor="middle" className="life-svg-small">ආහාර ජාලයේ පියවර: {Math.max(0, foodStep + 1)} / 6</text>
      </g>}

      {kind === 'co2' && <g>
        <path d="M115 195H240V100H315V195H450V100H520V195H650" fill="none" stroke="#6c8994" strokeWidth="20" strokeLinecap="round"/><path d="M115 195H240V100H315V195H450V100H520V195H650" fill="none" stroke="#c9eef1" strokeWidth="13" strokeLinecap="round"/>
        <rect x="220" y="135" width="115" height="130" rx="16" fill="url(#life-glass)" stroke="#6c9ca5" strokeWidth="4"/><rect x="232" y="220" width="91" height="62" rx="8" fill="#a9d9db" opacity=".72"/><rect x="430" y="135" width="115" height="130" rx="16" fill="url(#life-glass)" stroke="#6c9ca5" strokeWidth="4"/><rect x="442" y="215" width="91" height="67" rx="8" fill={limeCloud ? '#f8f2cf' : '#c4e1b2'} stroke="#87ae80" strokeWidth="2"/><ellipse cx="488" cy="214" rx="39" ry="9" fill={limeCloud ? '#fff' : '#dcefc7'} opacity=".9"/>
        <g transform={`translate(${co2Step >= 1 ? 0 : -60} 0)`}><circle cx="275" cy="175" r="20" fill="#65af81"/><circle cx="268" cy="170" r="5" fill="#e8f4d6"/><circle cx="282" cy="185" r="5" fill="#e8f4d6"/></g>
        {!co2Control && Array.from({ length: co2Step >= 1 ? 8 : 2 }, (_, i) => <circle key={i} cx={125 + ((i * 53 + co2Step * 20) % 500)} cy={180 - (i % 3) * 14} r="5" fill="#da8c50" className="life-co2-dot" style={{ animationDelay: `${i * -.23}s` }}/>) }
        {limeCloud && <g>{Array.from({ length: 13 }, (_, i) => <circle key={i} cx={458 + (i % 5) * 14} cy={204 + Math.floor(i / 5) * 14} r="6" fill="#fff" opacity=".85" className="life-cloud-dot"/>)}</g>}
        <text x="275" y="310" textAnchor="middle" className="life-svg-small">ශ්වසන නියැදිය</text><text x="488" y="310" textAnchor="middle" className="life-svg-small">හුණු දියරය</text><text x="380" y="70" textAnchor="middle" className="life-svg-title">CO₂ වායු ප්‍රවාහය · පියවර {co2Step + 1}/4</text>
        <text x="380" y="360" textAnchor="middle" className="life-svg-small">{co2Control ? 'පාලකය: ශ්වසන නියැදියක් නොමැත' : limeCloud ? 'හුණු දියරය කිරි පැහැයට හැරේ' : 'ශ්වසනයෙන් CO₂ නිපදවීම නිරීක්ෂණය කරන්න'}</text>
      </g>}

      {kind === 'o2' && <g>
        <rect x="100" y="90" width="280" height="230" rx="25" fill="url(#life-glass)" stroke="#618e9c" strokeWidth="5"/><path d="M380 140H500V290H630" fill="none" stroke="#729eaa" strokeWidth="21" strokeLinecap="round"/><path d="M380 140H500V290H630" fill="none" stroke="#d8f0f2" strokeWidth="12" strokeLinecap="round"/>
        <rect x="115" y={waterY} width="250" height={320 - waterY} rx="12" fill="#68b9d0" opacity=".62"/><path d={`M116 ${waterY}Q165 ${waterY - 8} 220 ${waterY}T365 ${waterY}`} fill="none" stroke="#fff" strokeWidth="4"/>
        {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={155 + (i % 5) * 38} cy={150 + Math.floor(i / 5) * 38} rx="9" ry="7" fill="#7ebd74" stroke="#4d8d58" strokeWidth="2" className="life-seed"/>)}
        <rect x="515" y="155" width="88" height="135" rx="18" fill="url(#life-glass)" stroke="#6c98a3" strokeWidth="4"/><rect x="526" y="238" width="66" height="45" rx="8" fill="#b7d5ad"/><text x="560" y="220" textAnchor="middle" className="life-svg-small">KOH</text>
        <text x="240" y="65" textAnchor="middle" className="life-svg-title">ප්‍රරෝහණය වන බීජ O₂ භාවිත කරයි</text><text x="240" y="350" textAnchor="middle" className="life-svg-small">බීජ සහිත බඳුන</text><text x="560" y="330" textAnchor="middle" className="life-svg-small">CO₂ අවශෝෂකය</text>
        <text x="380" y="390" textAnchor="middle" className="life-svg-title">කාලය: මිනිත්තු {o2Time} · ජල මට්ටමේ ආකෘතිමය වෙනස: {o2Time * 3} ඒකක</text>
      </g>}

      {kind === 'stimulus' && <g>
        <path d="M180 330Q180 250 215 185Q245 125 230 82" fill="none" stroke="#3e8750" strokeWidth="13" strokeLinecap="round"/>
        <g className="mimosa-leaves" transform={mimosaFolded ? 'rotate(50 220 205)' : ''}>
          {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${190 + i * 17} ${210 - i * 7}) rotate(${mimosaFolded ? 55 : -18})`}><path d="M0 0Q-60 -42 -78 -4Q-42 32 0 0Q40 -45 70 -7Q38 30 0 0Z" fill="#69b874" stroke="#347f50" strokeWidth="3"/><path d="M-65 -3H65" stroke="#d6ed9f" strokeWidth="2"/></g>)}
        </g>
        <path d="M220 88Q190 30 160 42" stroke="#367f4b" strokeWidth="8" fill="none"/><circle cx={lightSide === 'left' ? 90 : 670} cy="92" r="34" fill="#f4c65b" stroke="#e4a93e" strokeWidth="5"/><path d={lightSide === 'left' ? 'M130 92L210 115' : 'M630 92L250 115'} stroke="#e4b342" strokeWidth="4" strokeDasharray="8 8" className="life-energy-flow"/>
        <g className="life-phototropism-tip" transform={lightSide === 'left' ? 'rotate(-11 220 90)' : 'rotate(11 220 90)'}><path d="M220 90Q250 45 290 68" fill="none" stroke="#3d8b50" strokeWidth="8" className="life-plant-tip"/></g>
        <text x="380" y="370" textAnchor="middle" className="life-svg-title">{mimosaFolded ? 'ස්පර්ශය ලැබීමෙන් පත්‍රිකා හැකිළේ' : `ආලෝකය ${lightSide === 'left' ? 'වම්' : 'දකුණු'} පසින් ලැබේ`}</text>
      </g>}

      {kind === 'excretion' && <g>
        <path d="M380 88Q315 115 320 200Q325 265 380 285Q435 265 440 200Q445 115 380 88Z" fill="#dbe7e7" stroke="#668d95" strokeWidth="4"/><path d="M340 115Q300 95 285 155Q270 205 315 225Q345 200 340 115ZM420 115Q460 95 475 155Q490 205 445 225Q415 200 420 115Z" fill="#d88f89" stroke="#9d5b60" strokeWidth="4"/><path d="M380 135V260" stroke="#c35c58" strokeWidth="9"/><path d="M380 245Q340 265 340 310M380 245Q420 265 420 310" fill="none" stroke="#e2c45f" strokeWidth="8"/>
        <g className="life-excretion-flow"><circle cx={organ === 'lungs' ? 305 : organ === 'kidneys' ? 340 : 450} cy="170" r="8" fill="#5aa4ca"/><circle cx={organ === 'lungs' ? 455 : organ === 'kidneys' ? 420 : 475} cy="195" r="7" fill="#e5b654"/></g>
        <text x="380" y="55" textAnchor="middle" className="life-svg-title">මානව දේහයේ බහිස්‍රාවී අවයව</text><text x="380" y="370" textAnchor="middle" className="life-svg-title">තෝරාගත් අවයවය: {organTitle}</text>
        <text x="170" y="330" textAnchor="middle" className="life-svg-small">පෙනහළු</text><text x="590" y="330" textAnchor="middle" className="life-svg-small">වකුගඩු හා සම</text>
      </g>}

      {kind === 'reproduction' && <g>
        {reproType === 'sexual' ? <g><circle cx="230" cy="150" r="44" fill="#82c5de" stroke="#427d98" strokeWidth="4"/><circle cx="530" cy="150" r="44" fill="#e9a4b2" stroke="#a65b73" strokeWidth="4"/><path d="M230 195V230M530 195V230" stroke="#8a6e9f" strokeWidth="6"/><path d="M270 155Q380 75 490 155" fill="none" stroke="#8b70a8" strokeWidth="5" strokeDasharray="7 8" className="life-energy-flow"/><circle cx="380" cy="250" r={step >= 2 ? 38 : 25} fill="#e6bd6c" stroke="#a47d39" strokeWidth="4"/><circle cx="370" cy="244" r="8" fill="#fff1c8"/><circle cx="393" cy="260" r="8" fill="#fff1c8"/><text x="230" y="220" textAnchor="middle" className="life-svg-small">පිරිමි ජන්මාණුව</text><text x="530" y="220" textAnchor="middle" className="life-svg-small">ගැහැණු ජන්මාණුව</text><text x="380" y="330" textAnchor="middle" className="life-svg-title">{step < 2 ? 'ජන්මාණු එක්වීම' : 'යුක්තාණුව → විභාජනය → කළලය'}</text></g> : reproType === 'asexual' ? <g><circle cx="290" cy="205" r="62" fill="#a4d4a3" stroke="#4a8d58" strokeWidth="5"/><circle cx="290" cy="205" r="22" fill="#8064a6"/><path d="M350 205H425" stroke="#d28b4e" strokeWidth="5" strokeDasharray="8 7" className="life-energy-flow"/><circle cx="490" cy="205" r={step >= 2 ? 45 : 28} fill="#a4d4a3" stroke="#4a8d58" strokeWidth="5"/><circle cx="490" cy="205" r="16" fill="#8064a6"/><text x="380" y="330" textAnchor="middle" className="life-svg-title">එක් මව් ජීවියෙකුගෙන් නව ජීවියෙක්</text></g> : <g>
          {vegType === 'root' && <g><path d="M380 125V245M380 245Q330 295 300 355M380 245Q430 295 460 355M350 285Q325 315 320 340M410 285Q435 315 440 340" stroke="#9b7956" strokeWidth="9" fill="none" strokeLinecap="round"/><path d="M380 125V175" stroke="#347f4e" strokeWidth="11"/><path d="M380 155Q330 105 290 145Q325 195 380 155ZM380 145Q430 95 470 135Q430 185 380 145Z" fill="#75b879" stroke="#397c4c" strokeWidth="4"/><circle cx="380" cy="125" r="15" fill="#6aa94f"/></g>}
          {vegType === 'stem' && <g><path d="M380 330V95" stroke="#347f4e" strokeWidth="15" strokeLinecap="round"/><path d="M380 205Q300 140 250 185Q295 245 380 205ZM380 155Q455 90 515 135Q470 210 380 155Z" fill="#75b879" stroke="#397c4c" strokeWidth="4"/><path d="M380 265H430M420 255L430 265L420 275" stroke="#9b7956" strokeWidth="7" fill="none"/><circle cx="380" cy="205" r="10" fill="#dfc078"/></g>}
          {vegType === 'leaf' && <g><path d="M380 285Q300 190 255 165Q290 95 380 120Q470 95 505 165Q460 190 380 285Z" fill="#72b879" stroke="#397c4c" strokeWidth="5"/><path d="M380 285V125M380 210L300 160M380 190L460 150" stroke="#d9f0bd" strokeWidth="4"/><circle cx="380" cy="125" r="17" fill="#e3c46c" stroke="#a98242" strokeWidth="3"/><path d="M380 285V340" stroke="#9b7956" strokeWidth="9"/></g>}
          {vegType === 'runner' && <g><path d="M135 275Q245 210 380 245T625 205" stroke="#347f4e" strokeWidth="12" fill="none"/><path d="M230 250Q185 190 145 225Q175 285 230 250ZM430 240Q390 180 350 210Q380 275 430 240Z" fill="#72b879" stroke="#397c4c" strokeWidth="4"/><path d="M250 245Q255 310 245 350M455 225Q465 285 465 350" stroke="#9b7956" strokeWidth="7" fill="none"/><circle cx="245" cy="350" r="12" fill="#e5c67c"/><circle cx="465" cy="350" r="12" fill="#e5c67c"/></g>}
          <text x="380" y="390" textAnchor="middle" className="life-svg-title">{vegType === 'root' ? 'මුල් මඟින් ප්‍රජනනය' : vegType === 'stem' ? 'කඳේ දඩු මඟින් ප්‍රජනනය' : vegType === 'leaf' ? 'පත්‍ර මඟින් නව පැළ' : 'ධාවක මඟින් නව පැළ'}</text>
        </g>}
        <text x="380" y="50" textAnchor="middle" className="life-svg-title">{reproType === 'sexual' ? 'ලිංගික ප්‍රජනනය' : reproType === 'asexual' ? 'අලිංගික ප්‍රජනනය' : 'ශාකමය ප්‍රජනනය'}</text>
      </g>}

      {kind === 'auxanometer' && <g>
        <rect x="95" y="100" width="210" height="250" rx="18" fill="#d7e5e4" stroke="#8ca9a9" strokeWidth="3"/><path d={`M200 320Q200 ${260 - plantHeight * .35} 200 ${290 - plantHeight}`} stroke="#34814b" strokeWidth="13" fill="none" strokeLinecap="round"/><path d={`M200 ${285 - plantHeight}Q145 ${245 - plantHeight} 125 ${270 - plantHeight}Q160 ${305 - plantHeight} 200 ${285 - plantHeight}ZM200 ${250 - plantHeight}Q245 ${205 - plantHeight} 270 ${235 - plantHeight}Q235 ${270 - plantHeight} 200 ${250 - plantHeight}`} fill="#69b879" stroke="#367c4c" strokeWidth="4"/><path d="M200 100V65H500" stroke="#6f8993" strokeWidth="5" fill="none"/><circle cx="500" cy="100" r="30" fill="#d4e1e3" stroke="#6f8993" strokeWidth="5"/><path d={`M500 100L${500 + plantHeight * .55} ${100 - plantHeight * .55}`} stroke="#d17a53" strokeWidth="6" strokeLinecap="round"/><circle cx="500" cy="100" r="8" fill="#d17a53"/><text x="500" y="160" textAnchor="middle" className="life-svg-small">දර්ශකය</text><text x="380" y="385" textAnchor="middle" className="life-svg-title">ආකෘතිමය වර්ධනය: {(days * growthRate).toFixed(1)} mm · දර්ශක විස්ථාපනය: {(days * growthRate * 3).toFixed(1)} mm</text>
      </g>}

      {kind === 'levels' && <g>
        {levelNames.map((name, i) => <g key={name} opacity={i <= level ? 1 : .18} transform={`translate(${100 + i * 140} ${210 - (i % 2) * 25})`}><rect x="-50" y="-60" width="100" height="120" rx="18" fill={['#9ad0a1','#9bc8d4','#c4b1df','#edc17c','#83c3a8'][i]} stroke="#568894" strokeWidth="3"/>{i === 0 ? <><ellipse cx="0" cy="0" rx="34" ry="24" fill="#75b88d"/><circle cx="0" cy="0" r="11" fill="#8063a8"/></> : i === 1 ? Array.from({ length: 5 }, (_, j) => <circle key={j} cx={(j % 3) * 20 - 20} cy={Math.floor(j / 3) * 24 - 12} r="10" fill="#4e9f80"/>) : i === 2 ? <path d="M0 -35Q-27 -10 0 0Q27 10 0 35Q-27 10 0 0Q27 -10 0 -35" fill="#a06a75"/> : i === 3 ? <path d="M0 -38V38M-30 0H30" stroke="#397e9a" strokeWidth="9" strokeLinecap="round"/> : <circle cx="0" cy="-8" r="24" fill="#4e9771"/>}<text x="0" y="88" textAnchor="middle" className="life-svg-small">{name}</text></g>)}
        {level < 4 && <path d={`M${150 + level * 140} 210H${220 + level * 140}`} stroke="#d48b48" strokeWidth="5" strokeDasharray="7 8"/>}
        <text x="380" y="58" textAnchor="middle" className="life-svg-title">ජීවයේ සංවිධාන මට්ටම් · {level + 1}/5</text>
      </g>}

      {kind === 'movement' && <g>
        {moveType === 'amoeba' && <g className="life-creature"><path d="M320 205Q260 130 305 95Q355 55 380 120Q430 50 470 103Q520 165 450 205Q490 265 430 290Q380 315 360 270Q310 310 280 265Q255 230 320 205Z" fill="#9dcbd2" stroke="#4d8792" strokeWidth="5"/><circle cx="380" cy="205" r="20" fill="#8065a8"/></g>}
        {moveType === 'euglena' && <g className="life-creature"><path d="M380 100Q310 140 330 215Q350 290 390 290Q450 245 440 180Q430 120 380 100Z" fill="#7bc98e" stroke="#328258" strokeWidth="5"/><path d="M390 110Q430 58 460 45" stroke="#328258" strokeWidth="6" fill="none" className="life-flagella"/></g>}
        {moveType === 'paramecium' && <g className="life-creature"><ellipse cx="380" cy="205" rx="110" ry="62" fill="#aed5e3" stroke="#4c8798" strokeWidth="5"/>{Array.from({length:24},(_,i)=><line key={i} x1={380+110*Math.cos(i*Math.PI/12)} y1={205+62*Math.sin(i*Math.PI/12)} x2={380+127*Math.cos(i*Math.PI/12)} y2={205+78*Math.sin(i*Math.PI/12)} stroke="#4c8798" strokeWidth="3" className="life-cilia"/>)}</g>}
        {moveType === 'fish' && <g className="life-creature"><path d="M280 205Q380 120 510 205Q380 290 280 205Z" fill="#72b6cf" stroke="#3b7e98" strokeWidth="5"/><path d="M280 205L205 140L205 270Z" fill="#e2ad66" stroke="#986b40" strokeWidth="4"/><circle cx="480" cy="190" r="7" fill="#203f4c"/><path d="M375 145L400 110L430 155" fill="#e6af66" stroke="#986b40" strokeWidth="3"/></g>}
        {moveType === 'bird' && <g className="life-creature"><ellipse cx="390" cy="215" rx="80" ry="40" fill="#b88660" stroke="#76533e" strokeWidth="4"/><path d="M380 205Q300 60 200 120Q275 140 370 235Z" fill="#729e7a" stroke="#3d734b" strokeWidth="4" className="life-wing"/><path d="M400 205Q480 60 580 120Q500 145 410 235Z" fill="#729e7a" stroke="#3d734b" strokeWidth="4" className="life-wing life-wing-two"/><path d="M465 210L510 225L465 235Z" fill="#dfad54"/></g>}
        {moveType === 'plant' && <g className="life-creature"><path d="M380 330Q380 235 390 110Q400 75 455 50" fill="none" stroke="#37844e" strokeWidth="13"/><path d="M390 210Q305 145 260 190Q305 255 390 210ZM398 160Q475 95 540 135Q495 210 398 160Z" fill="#72b879" stroke="#3c8752" strokeWidth="4"/><circle cx="640" cy="90" r="30" fill="#f1c95d"/></g>}
        <path d="M90 310Q210 350 320 315" stroke="#8daeb4" strokeWidth="3" strokeDasharray="7 8" fill="none"/><text x="380" y="58" textAnchor="middle" className="life-svg-title">{activeMotion.title} · {activeMotion.description}</text>
      </g>}

      {kind === 'breathing' && <g>
        {breathType === 'human' && <g className="life-breath-organ"><path d="M380 75V130M380 125Q300 105 270 175Q230 280 335 300Q380 285 380 230Q380 285 425 300Q530 280 490 175Q460 105 380 125Z" fill="#a6d2c6" stroke="#4c8791" strokeWidth="5"/><path d="M380 125V285" stroke="#5b9ca2" strokeWidth="6"/></g>}
        {breathType === 'fish' && <g className="life-breath-organ"><path d="M245 210Q360 100 520 210Q360 320 245 210Z" fill="#8fc5d7" stroke="#457f92" strokeWidth="5"/><path d="M245 210L165 150L170 270Z" fill="#e6ae68" stroke="#9b6d3d" strokeWidth="4"/><g stroke="#bd6d4c" strokeWidth="5">{[0,1,2,3].map(i=><path key={i} d={`M${390+i*20} 150Q${365+i*20} 210 ${390+i*20} 270`} fill="none"/>)}</g></g>}
        {breathType === 'frog' && <g className="life-breath-organ"><ellipse cx="380" cy="215" rx="150" ry="78" fill="#91c780" stroke="#4c874e" strokeWidth="5"/><circle cx="265" cy="150" r="28" fill="#91c780" stroke="#4c874e" strokeWidth="4"/><circle cx="255" cy="140" r="7" fill="#243d24"/><path d="M300 265Q380 330 460 265" stroke="#4c874e" strokeWidth="7" fill="none"/></g>}
        {breathType === 'dog' && <g className="life-breath-organ"><path d="M220 210Q255 115 400 145Q530 145 560 215Q500 285 360 265Q255 260 220 210Z" fill="#d9b994" stroke="#8d6c4c" strokeWidth="5"/><path d="M315 160Q295 220 320 265M410 150Q390 220 415 267" stroke="#a56d57" strokeWidth="7" fill="none"/></g>}
        {breathType === 'grasshopper' && <g className="life-breath-organ"><path d="M220 215Q295 160 380 195Q470 160 550 215Q480 280 380 255Q295 285 220 215Z" fill="#a9c875" stroke="#698648" strokeWidth="5"/>{[0,1,2,3,4].map(i=><ellipse key={i} cx={315+i*32} cy="220" rx="10" ry="17" fill="#6f8d4a"/>)}</g>}
        <text x="380" y="365" textAnchor="middle" className="life-svg-title">{breath.title} – ශ්වසන චලන ආකෘතිය</text>
      </g>}

      {kind === 'virus' && <g>
        <circle cx="425" cy="210" r="125" fill="#d4e7e7" stroke="#638b97" strokeWidth="7"/><circle cx="425" cy="210" r="88" fill="#b8d9d2" stroke="#86aaa3" strokeWidth="3"/><path d="M380 190Q410 155 445 190T485 228T445 260" fill="none" stroke="#735eab" strokeWidth="10" strokeDasharray="12 7"/>
        <g transform={`translate(${virusStep === 0 ? -220 : virusStep === 1 ? -95 : virusStep === 2 ? 0 : virusStep === 3 ? 0 : 220} 0)`} opacity={virusStep === 2 ? .45 : 1}><circle cx="175" cy="210" r="29" fill="#d96f70" stroke="#964b53" strokeWidth="4"/>{Array.from({length:10},(_,i)=><line key={i} x1={175+28*Math.cos(i*Math.PI/5)} y1={210+28*Math.sin(i*Math.PI/5)} x2={175+48*Math.cos(i*Math.PI/5)} y2={210+48*Math.sin(i*Math.PI/5)} stroke="#964b53" strokeWidth="5"/>)}<path d="M162 210Q180 185 193 210T185 232" stroke="#fff" strokeWidth="4" fill="none"/></g>
        {virusStep >= 2 && Array.from({length:virusStep>=3?12:5},(_,i)=><circle key={i} cx={360+(i%4)*33} cy={155+Math.floor(i/4)*40} r="7" fill="#d96f70" className="life-virus-particle" style={{animationDelay:`${i*-.2}s`}}/>)}
        <text x="380" y="55" textAnchor="middle" className="life-svg-title">වෛරසය හා ධාරක සෛලය · අදියර {virusStep + 1}/5</text><text x="175" y="300" textAnchor="middle" className="life-svg-small">වෛරස අංශුව</text><text x="425" y="365" textAnchor="middle" className="life-svg-small">ධාරක සෛලය</text>
      </g>}

      {kind === 'development' && <g>
        {Array.from({length:devStep===0?4:devStep===1?10:10},(_,i)=>{const cols=devStep===0?2:5;const x=260+(i%cols)*62;const y=170+Math.floor(i/cols)*62;const r=devStep===0?22:devStep===1?15:17;return <g key={i} className="life-dev-cell"><circle cx={x} cy={y} r={r} fill={devStep===2?'#9eb9dd':'#9bd2a7'} stroke={devStep===2?'#617fa7':'#4c9566'} strokeWidth="3"/><circle cx={x} cy={y} r={r*.38} fill="#765ca4"/></g>;})}
        <text x="380" y="70" textAnchor="middle" className="life-svg-title">{devStep===0?'සෛල විශාල වීම':devStep===1?'සෛල විභාජනය':'සෛල විශේෂීකරණය'}</text><text x="380" y="345" textAnchor="middle" className="life-svg-title">{devStep===2?'විවිධ කාර්ය සඳහා සෛල විශේෂීකරණය වේ.':'ප්‍රමාණාත්මක වෙනස්වීම = වර්ධනය'}</text>
      </g>}
    </svg>
  );
}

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
  const livingDepthKind = activity.kind === 'food' ? 'photosynthesis'
    : activity.kind === 'auxanometer' ? 'auxanometer'
      : activity.kind === 'stimulus' ? 'plant-response'
        : activity.kind === 'movement' ? 'organism'
          : activity.kind === 'co2' ? 'gas-exchange'
            : activity.kind === 'o2' ? 'respirometer'
              : activity.kind === 'breathing' ? 'breathing'
                : activity.kind === 'virus' ? 'virus'
                  : activity.kind === 'development' ? 'development'
                    : activity.kind === 'excretion' && organ !== 'skin' ? 'physiology'
                      : 'biology';
  const movementVariant: Record<string, number> = { amoeba: 40, euglena: 41, paramecium: 42, fish: 43, bird: 44, plant: 45 };
  const breathingVariant: Record<string, number> = { human: 46, fish: 47, frog: 48, dog: 49, grasshopper: 50 };
  const livingDepthVariant = activity.kind === 'movement' ? movementVariant[moveType]
    : activity.kind === 'breathing' ? breathingVariant[breathType]
      : activity.kind === 'excretion' && organ === 'lungs' ? 27
        : activity.kind === 'excretion' && organ === 'kidneys' ? 28
          : undefined;
  const recordTemplates: Record<string, { aim: string; observation: string; conclusion: string }> = {
    '1': { aim: 'ඒක සෛලික ජීවීන්ගේ හැඩය හා චලන ව්‍යුහ හඳුනාගැනීම.', observation: 'Chlamydomonas – කශිකා; Euglena – කශිකාව හා අක්ෂි ලපය; Amoeba – ව්‍යාජ පාද; Paramecium – කේශිකා.', conclusion: 'ඒක සෛලික ජීවීන්ගේ එක් සෛලය තුළම ජීව ක්‍රියා සිදුවන අතර චලන ව්‍යුහ වෙනස් වේ.' },
    '2': { aim: 'ශ්වසනයේදී කාබන් ඩයොක්සයිඩ් නිපදවන බව හුණු දියරයේ වෙනසෙන් නිරීක්ෂණය කිරීම.', observation: 'ශ්වසන නියැදියෙන් පිටවන වායුව හුණු දියරයට ගිය විට එය කිරි පැහැයට හැරේ.', conclusion: 'ශ්වසනයේදී CO₂ නිපදවන බව නිරීක්ෂණයෙන් තහවුරු කළ හැක.' },
    '3': { aim: 'ප්‍රරෝහණය වන බීජ ශ්වසනයේදී ඔක්සිජන් භාවිත කරන බව පෙන්වීම.', observation: 'KOH මඟින් CO₂ අවශෝෂණය වූ විට වර්ණ ජලය බීජ පැත්තට ගමන් කරයි.', conclusion: 'ප්‍රරෝහණය වන බීජ O₂ භාවිත කරන අතර නිපදවන CO₂ KOH මඟින් අවශෝෂණය වේ.' },
    '4': { aim: 'Auxanometer භාවිතයෙන් කුඩා ශාක වර්ධනයක් දර්ශක චලනයක් ලෙස නිරීක්ෂණය කිරීම.', observation: 'ශාක අග්‍රය දිගින් වැඩෙන විට නූල හා කප්පිය හරහා දර්ශකය චලනය වේ.', conclusion: 'Auxanometer මඟින් කුඩා දිග වැඩිවීමක් විශාල දර්ශක චලනයක් ලෙස නිරීක්ෂණය කළ හැක.' },
  };
  const fillRecordTemplate = () => { const template = recordTemplates[recordActivity]; if (template) setRecordText((current) => ({ ...current, ...template })); };
  const t = lang === 'si'
    ? { prev: 'පෙර පියවර', next: 'ඊළඟ පියවර', play: 'ධාවනය', pause: 'නවතන්න', reset: 'නැවත අරඹන්න', speed: 'වේගය', motionPause: 'සජීවී චලනය නවතන්න', motionResume: 'සජීවී චලනය අරඹන්න', select: 'ජීව ලක්ෂණ සමාකරණ', live: 'REACT SVG LAB', info: 'මෙය සරල කළ ඉගෙනුම් ආකෘතියකි. සැබෑ පරීක්ෂණ ගුරුවරයෙකුගේ අධීක්ෂණයෙන් පමණක් සිදු කරන්න.' }
    : { prev: 'Previous', next: 'Next step', play: 'Play', pause: 'Pause', reset: 'Reset', speed: 'Speed', motionPause: 'Pause live motion', motionResume: 'Resume live motion', select: 'Life characteristics models', live: 'REACT SVG LAB', info: 'This is a simplified learning model. Perform real experiments only under teacher supervision.' };

  const stepCount = activity.steps.length;
  const safeStep = Math.min(step, stepCount - 1);
  const progress = ((safeStep + 1) / stepCount) * 100;
  const activityIndex = activeIndex + 1;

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

  const modelState = useMemo(() => ({ kind: activity.kind, step: safeStep, specimen, magnification, lightOn, foodStep: safeStep, co2Control, co2Step: activity.kind === 'co2' ? safeStep : 0, o2Time, touched, lightSide, organ, reproType, vegType, days, growthRate, level: safeStep, moveType, moving, breathType, breathing, virusStep: activity.kind === 'virus' ? safeStep : 0, devStep: activity.kind === 'development' ? safeStep : 0 }), [activity.kind, safeStep, specimen, magnification, lightOn, co2Control, o2Time, touched, lightSide, organ, reproType, vegType, days, growthRate, moveType, moving, breathType, breathing]);

  return (
    <div className="react-practical-workbench living-characteristics-workbench">
      <div className="react-practical-header"><div><span className="section-kicker"><Sparkles size={12}/>GRADE 10 · BIOLOGY · LESSON 08</span><h2>ජීවීන්ගේ ලාක්ෂණික</h2><p>සෛලීය ව්‍යුහ, පෝෂණය, ශ්වසනය, ප්‍රතිචාර, ප්‍රජනනය, චලනය හා වර්ධනය</p></div><div className="react-engine-badge"><span className="react-live-dot"/>{t.live}</div></div>
      <div className="life-studio-grid">
        <aside className="react-activity-rail"><span className="section-kicker">{t.select}</span><div className="react-activity-list">{activities.map((entry, index) => <button key={entry.id} type="button" className={activeIndex === index ? 'active' : ''} onClick={() => chooseActivity(index)}><span>{String(index + 1).padStart(2,'0')}</span><strong>{entry.title}</strong><i>{activeIndex === index ? <Check size={13}/> : <ArrowRight size={12}/>}</i></button>)}</div></aside>
        <section className="react-simulation-column">
          <div className="life-depth-stage"><PracticalDepthScene kind={livingDepthKind} active={motionActive} speed={speed} variant={livingDepthVariant} lang={lang} /></div>
          <div className="react-svg-stage-shell life-stage-shell">
            <div className="react-svg-stage-top"><span>SCILAB / G10 / LIFE SYSTEMS SVG ENGINE</span><span>{activityIndex} / {activities.length}</span></div>
            <div className={`life-svg-scene${motionActive && !reducedMotion ? '' : ' motion-paused'}`} style={{ '--motion-speed': speed } as CSSProperties}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={activity.id} className="life-svg-motion-frame" initial={reducedMotion ? false : { opacity: 0, y: 10, scale: .99 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reducedMotion ? undefined : { opacity: 0, y: -6 }} transition={{ duration: .3 }}>
                  <LivingSvg {...modelState} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="react-svg-caption"><span className="react-scene-index">{String(safeStep + 1).padStart(2,'0')}</span><div><b>{activity.title}</b><p>{activity.steps[safeStep]}</p></div></div>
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
