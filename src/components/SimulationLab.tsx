import { useMemo, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, Gauge, Pause, Play, RotateCcw, Sparkles, ZoomIn } from 'lucide-react';
import type { Practical } from '../data';

type SceneKind = 'cell' | 'photosynthesis' | 'heart' | 'waves' | 'optics' | 'reaction' | 'pressure' | 'distillation' | 'molecular' | 'mechanics';

type Props = { item: Practical | null; lang: 'en' | 'si' };

const sceneInfo: Record<SceneKind, { title: string; subtitle: string; parameter: string; unit: string; min: number; max: number; initial: number; readout: (value: number) => string }> = {
  cell: { title: 'Cell explorer', subtitle: 'Explore a magnified biological specimen', parameter: 'Magnification', unit: '×', min: 1, max: 8, initial: 4, readout: (v) => `${v.toFixed(1)}×` },
  photosynthesis: { title: 'Photosynthesis chamber', subtitle: 'Follow light energy, carbon dioxide and oxygen', parameter: 'Light intensity', unit: '%', min: 10, max: 100, initial: 72, readout: (v) => `${Math.round(v)}%` },
  heart: { title: 'Cardiac circulation model', subtitle: 'Observe rhythmic contraction and blood flow', parameter: 'Heart rate', unit: 'bpm', min: 50, max: 140, initial: 76, readout: (v) => `${Math.round(v)} bpm` },
  waves: { title: 'Wave motion studio', subtitle: 'Adjust frequency and observe a travelling wave', parameter: 'Frequency', unit: 'Hz', min: 0.5, max: 3.5, initial: 1.8, readout: (v) => `${v.toFixed(1)} Hz` },
  optics: { title: 'Geometric optics bench', subtitle: 'Trace incident and reflected light rays', parameter: 'Incident angle', unit: '°', min: 15, max: 65, initial: 38, readout: (v) => `${Math.round(v)}°` },
  reaction: { title: 'Reaction rate chamber', subtitle: 'Change temperature to explore reaction activity', parameter: 'Temperature', unit: '°C', min: 20, max: 80, initial: 40, readout: (v) => `${Math.round(v)} °C` },
  pressure: { title: 'Liquid pressure vessel', subtitle: 'Compare pressure at different depths', parameter: 'Depth', unit: 'cm', min: 10, max: 100, initial: 60, readout: (v) => `${Math.round(v)} cm` },
  distillation: { title: 'Separation & distillation', subtitle: 'Follow vapour through a cooling condenser', parameter: 'Heating power', unit: '%', min: 20, max: 100, initial: 68, readout: (v) => `${Math.round(v)}%` },
  molecular: { title: 'Atomic structure explorer', subtitle: 'Explore a simplified electron-shell model', parameter: 'Energy level', unit: '', min: 1, max: 4, initial: 2, readout: (v) => `Level ${Math.round(v)}` },
  mechanics: { title: 'Force & motion track', subtitle: 'Change the applied force and observe motion', parameter: 'Applied force', unit: 'N', min: 10, max: 100, initial: 50, readout: (v) => `${Math.round(v)} N` },
};

function sceneFor(item: Practical | null): SceneKind {
  if (!item) return 'molecular';
  const id = item.id;
  if (id === 'g11-1' || id === 'g10-6' || id === 'g10-8' || id === 'g10-13') return 'cell';
  if (id === 'g11-2' || id === 'g10-14') return 'photosynthesis';
  if (id === 'g11-6') return 'heart';
  if (id === 'g11-4') return 'waves';
  if (id === 'g11-5') return 'optics';
  if (id === 'g11-3') return 'distillation';
  if (id === 'g10-15') return 'pressure';
  if (id === 'g10-17') return 'reaction';
  if (id === 'g10-3' || id === 'g10-7' || id === 'g10-10' || id === 'g10-1') return 'molecular';
  if (item.subject === 'Chemistry') return 'reaction';
  if (item.subject === 'Biology') return 'cell';
  return 'mechanics';
}

function WavePath({ frequency, amplitude = 58, phase = 0, running, speed }: { frequency: number; amplitude?: number; phase?: number; running: boolean; speed: number }) {
  const points = Array.from({ length: 181 }, (_, index) => {
    const x = 80 + index * 4.35;
    const y = 236 - Math.sin((index / 180) * Math.PI * 2 * frequency + phase) * amplitude;
    return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  return <g>
    <path d={points} fill="none" stroke="url(#simWave)" strokeWidth="13" strokeLinecap="round" opacity=".13" filter="url(#simGlow)" />
    <motion.path d={points} fill="none" stroke="url(#simWave)" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="13 10"
      animate={running ? { strokeDashoffset: [0, -46] } : { strokeDashoffset: 0 }}
      transition={{ duration: Math.max(.65, 2.8 / (frequency * speed)), repeat: running ? Infinity : 0, ease: 'linear' }} />
  </g>;
}

function CellScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const scale = 0.78 + value * 0.055;
  return <g transform={`translate(475 238) scale(${scale}) translate(-475 -238)`}>
    <ellipse cx="475" cy="238" rx="300" ry="164" fill="url(#simCellFill)" stroke="#75ead0" strokeWidth="7" />
    <ellipse cx="475" cy="238" rx="284" ry="148" fill="none" stroke="#d0fff2" strokeOpacity=".56" strokeWidth="2" strokeDasharray="7 9" />
    <motion.ellipse cx="490" cy="240" rx="91" ry="75" fill="url(#simNucleus)" stroke="#d7c5ff" strokeWidth="4" animate={running ? { scale: [1, 1.035, 1] } : { scale: 1 }} transition={{ duration: 4 / speed, repeat: running ? Infinity : 0, ease: 'easeInOut' }} />
    <ellipse cx="490" cy="240" rx="34" ry="28" fill="#d9c5ff" opacity=".55" />
    {[[300,190,32],[345,296,25],[625,178,28],[654,276,39],[406,140,19],[560,332,20],[715,225,18],[415,350,14]].map(([x,y,r], i) => <motion.g key={i} animate={running ? { x: [0, i % 2 ? 4 : -4, 0], y: [0, i % 2 ? -6 : 5, 0] } : { x: 0, y: 0 }} transition={{ duration: (3.2 + i * .25) / speed, repeat: running ? Infinity : 0, ease: 'easeInOut' }}>
      <ellipse cx={x} cy={y} rx={r} ry={r * .58} transform={`rotate(${i * 19} ${x} ${y})`} fill={i % 2 ? '#7fd8db' : '#b9a6ee'} fillOpacity=".56" stroke={i % 2 ? '#b5fff0' : '#e0d2ff'} strokeOpacity=".72" strokeWidth="2" />
      <path d={`M ${x-r*.5} ${y} q ${r*.45} ${-r*.32} ${r} 0`} stroke="#f4fffa" strokeOpacity=".62" strokeWidth="2" fill="none" />
    </motion.g>)}
    <g fill="#ddfff5" opacity=".7"><circle cx="260" cy="226" r="4"/><circle cx="370" cy="210" r="3"/><circle cx="600" cy="220" r="4"/><circle cx="548" cy="145" r="3"/><circle cx="575" cy="294" r="3"/></g>
  </g>;
}

function PhotosynthesisScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const rayOpacity = 0.22 + value / 150;
  return <g>
    <circle cx="155" cy="106" r="48" fill="#ffd77c" opacity=".95" filter="url(#simGlow)" />
    <circle cx="155" cy="106" r="30" fill="#fff0bd" />
    {Array.from({ length: 7 }, (_, i) => <motion.path key={i} d={`M ${205 + i * 8} ${65 + i * 15} L ${420 + i * 25} ${195 + i * 5}`} stroke="#ffd780" strokeWidth="3" strokeLinecap="round" opacity={rayOpacity} animate={running ? { opacity: [rayOpacity * .45, rayOpacity, rayOpacity * .45] } : { opacity: rayOpacity }} transition={{ duration: 2.8 / speed, repeat: running ? Infinity : 0 }} />)}
    <path d="M 472 410 C 470 300 480 215 474 164" stroke="#69d49c" strokeWidth="15" strokeLinecap="round" />
    <path d="M 475 300 C 400 278 366 231 332 202 M 475 264 C 548 240 579 188 618 160 M 474 340 C 545 325 590 302 650 265" stroke="#69d49c" strokeWidth="8" strokeLinecap="round" fill="none" />
    {[[385,237,-28],[558,200,22],[600,294,18],[410,300,-10],[635,153,22]].map(([x,y,rot], i) => <motion.path key={i} d={`M ${x} ${y} q ${-28} ${-55} ${-83} ${-24} q ${10} 48 83 24Z`} transform={`rotate(${rot} ${x} ${y})`} fill={i % 2 ? '#75d89e' : '#43b985'} stroke="#b1ffd1" strokeWidth="2" animate={running ? { scale: [1, 1.04, 1] } : { scale: 1 }} transition={{ duration: (3 + i * .3) / speed, repeat: running ? Infinity : 0 }} />)}
    <path d="M 295 418 H 655" stroke="#6dd4b3" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
    {Array.from({ length: 9 }, (_, i) => <motion.g key={i} initial={false} animate={running ? { y: [0, -175 - (i % 3) * 25], opacity: [0, .9, 0] } : { y: 0, opacity: .28 }} transition={{ duration: (5.1 - value * .035 + (i % 4) * .22) / speed, repeat: running ? Infinity : 0, delay: i * .28, ease: 'easeOut' }}>
      <circle cx={680 + (i % 3) * 45} cy={390 - (i % 4) * 12} r={5 + (i % 3)} fill="#9beaff" stroke="#e0fbff" strokeWidth="1.5" />
    </motion.g>)}
    <g fill="#d7fff0" fontSize="15" fontWeight="700"><text x="250" y="92">LIGHT</text><text x="692" y="114">O₂</text><text x="300" y="375">CO₂</text></g>
  </g>;
}

function HeartScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const beatDuration = 60 / value / speed;
  return <g>
    <path d="M 270 110 C 220 65 145 110 170 180 C 194 250 330 342 480 415 C 628 335 760 228 776 170 C 796 92 702 64 646 114 C 590 160 530 180 480 222 C 430 178 330 159 270 110Z" fill="none" stroke="#ff7d92" strokeOpacity=".2" strokeWidth="25" />
    <path d="M 270 110 C 220 65 145 110 170 180 C 194 250 330 342 480 415 C 628 335 760 228 776 170 C 796 92 702 64 646 114 C 590 160 530 180 480 222 C 430 178 330 159 270 110Z" fill="url(#simHeart)" stroke="#ff9eaf" strokeWidth="5" />
    <motion.path d="M 480 220 C 445 174 400 160 348 151 M 480 220 C 520 175 565 160 613 145" stroke="#ffd5dc" strokeWidth="18" strokeLinecap="round" fill="none" animate={running ? { scaleY: [1, .96, 1] } : { scaleY: 1 }} transition={{ duration: beatDuration, repeat: running ? Infinity : 0 }} />
    <path d="M 480 218 C 470 150 450 95 420 65 M 480 218 C 500 140 530 92 566 65" stroke="#ff718d" strokeWidth="22" strokeLinecap="round" fill="none" />
    <motion.path d="M 480 210 C 458 174 430 157 388 150 M 480 210 C 504 174 536 155 576 145" fill="none" stroke="#fff2f4" strokeWidth="4" strokeLinecap="round" strokeDasharray="5 16" opacity=".82"
      animate={running ? { strokeDashoffset: [0, -42] } : { strokeDashoffset: 0 }}
      transition={{ duration: beatDuration * 1.8, repeat: running ? Infinity : 0, ease: 'linear' }} />
    <motion.g animate={running ? { scale: [1, 1.07, 1, 1] } : { scale: 1 }} transition={{ duration: beatDuration, repeat: running ? Infinity : 0, times: [0, .18, .36, 1], ease: 'easeInOut' }} style={{ transformOrigin: '480px 238px' }}>
      <path d="M 270 110 C 220 65 145 110 170 180 C 194 250 330 342 480 415 C 628 335 760 228 776 170 C 796 92 702 64 646 114 C 590 160 530 180 480 222 C 430 178 330 159 270 110Z" fill="url(#simHeart)" stroke="#ffb0bd" strokeWidth="5" />
      <path d="M 480 222 C 442 176 400 160 349 151 M 480 222 C 520 176 564 160 613 145" stroke="#ffe0e4" strokeWidth="15" strokeLinecap="round" fill="none" />
    </motion.g>
    {Array.from({ length: 8 }, (_, i) => <motion.circle key={i} cx={350 + i * 38} cy={235 + (i % 3) * 25} r="6" fill={i % 2 ? '#8edbff' : '#ff8c9e'} animate={running ? { x: [0, i % 2 ? 24 : -24, 0], y: [0, -12, 0], opacity: [.3, 1, .3] } : { opacity: .35 }} transition={{ duration: beatDuration * 1.6, delay: i * .19, repeat: running ? Infinity : 0 }} />)}
    <text x="480" y="465" textAnchor="middle" fill="#ffc0cb" fontSize="15" letterSpacing="3">CARDIAC CYCLE</text>
  </g>;
}

function WavesScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const phase = running ? 0 : Math.PI / 5;
  return <g>
    <path d="M 78 236 H 862" stroke="#9dbfc9" strokeOpacity=".35" strokeWidth="2" strokeDasharray="5 9" />
    <path d="M 78 130 V 350 M 862 130 V 350" stroke="#9dbfc9" strokeOpacity=".2" strokeWidth="2" />
    <WavePath frequency={value} phase={phase} running={running} speed={speed} />
    <WavePath frequency={value} amplitude={22} phase={phase + Math.PI / 2} running={running} speed={speed} />
    {Array.from({ length: 15 }, (_, i) => {
      const displacement = Math.sin((i / 14) * Math.PI * 2 * value) * 50;
      return <motion.circle key={i} cx={100 + i * 53} cy="236" r="7" fill="#b9fff0" stroke="#39d9c2" strokeWidth="2" filter="url(#simGlow)"
        animate={running ? { cy: [236 - displacement, 236 + displacement, 236 - displacement] } : { cy: 236 - displacement }}
        transition={{ duration: Math.max(.65, 2.8 / (value * speed)), repeat: running ? Infinity : 0, ease: 'easeInOut', delay: i * .028 }} />;
    })}
    <g fill="#c4e5ef" fontSize="14"><text x="90" y="390">REST POSITION</text><text x="715" y="390">DIRECTION →</text></g>
  </g>;
}

function OpticsScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const radians = value * Math.PI / 180;
  const startX = 470 - Math.cos(radians) * 330;
  const startY = 240 - Math.sin(radians) * 330;
  const endX = 470 + Math.cos(radians) * 330;
  const endY = 240 - Math.sin(radians) * 330;
  return <g>
    <path d="M 470 55 V 420" stroke="#d4e9f1" strokeOpacity=".5" strokeWidth="2" strokeDasharray="7 8" />
    <path d="M 470 90 Q 605 240 470 390" stroke="#84d9ff" strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M 465 92 Q 590 240 465 388" stroke="#effcff" strokeOpacity=".38" strokeWidth="2" fill="none" />
    <path d={`M ${startX} ${startY} L 470 240`} stroke="#ffce78" strokeWidth="5" strokeLinecap="round" />
    <motion.path d={`M 470 240 L ${endX} ${endY}`} stroke="#8ce9ff" strokeWidth="5" strokeLinecap="round" strokeDasharray="12 10" animate={running ? { strokeDashoffset: [0, -44] } : { strokeDashoffset: 0 }} transition={{ duration: 1.4 / speed, repeat: running ? Infinity : 0, ease: 'linear' }} />
    <circle cx="470" cy="240" r="9" fill="#fff" filter="url(#simGlow)" />
    <path d={`M 470 240 L ${470 - Math.sin(radians) * 180} ${240 - Math.cos(radians) * 180}`} stroke="#c8b8ff" strokeWidth="2" strokeDasharray="5 7" />
    <path d="M 470 240 L 470 60" stroke="#9ec5d8" strokeOpacity=".2" strokeWidth="1" />
    <text x="100" y="90" fill="#ffdc9d" fontSize="16" fontWeight="700">INCIDENT RAY</text><text x="620" y="90" fill="#9be9ff" fontSize="16" fontWeight="700">REFLECTED RAY</text>
    <text x="490" y="267" fill="#e5f6ff" fontSize="13">NORMAL</text>
    <text x="100" y="122" fill="#ffd88d" fontSize="13">ANGLE = {Math.round(value)}°</text>
  </g>;
}

function ReactionScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const bubbleCount = Math.round(5 + value / 7);
  const liquid = value > 55 ? '#ffb46f' : '#65d8cf';
  return <g>
    <path d="M 180 380 H 780" stroke="#a7cad1" strokeOpacity=".32" strokeWidth="3" strokeLinecap="round" />
    <g transform="translate(240 90)">
      <path d="M 74 0 H 176 M 92 0 V 105 L 24 278 Q 15 310 52 310 H 198 Q 235 310 226 278 L 158 105 V 0" fill="url(#simGlass)" stroke="#c5fff4" strokeWidth="4" />
      <path d="M 52 222 Q 119 204 198 222 L 225 282 Q 232 305 199 305 H 52 Q 20 305 28 282Z" fill={liquid} fillOpacity=".64" />
      <path d="M 33 230 Q 105 210 214 230" stroke="#e9fff9" strokeOpacity=".78" strokeWidth="3" fill="none" />
      <path d="M 46 35 V 115 M 56 18 V 75" stroke="#f4fffd" strokeOpacity=".42" strokeWidth="5" strokeLinecap="round" />
      {Array.from({ length: bubbleCount }, (_, i) => <motion.circle key={i} cx={52 + (i * 27) % 144} cy={260 + (i % 3) * 15} r={4 + (i % 3) * 2} fill="#e4fff8" opacity=".85" animate={running ? { cy: [270 + (i % 3) * 13, 150 + (i % 4) * 20], opacity: [.1, .95, .1] } : { opacity: .26 }} transition={{ duration: (2.8 - value / 75) / speed, delay: i * .16, repeat: running ? Infinity : 0 }} />)}
    </g>
    <g transform="translate(610 110)">
      <path d="M 30 0 H 150 M 48 0 V 190 Q 48 220 90 220 Q 132 220 132 190 V 0" stroke="#b7eef0" strokeWidth="4" fill="url(#simGlass)" />
      <path d="M 49 148 Q 90 138 131 148 V 190 Q 131 216 90 216 Q 49 216 49 190Z" fill="#69aef0" fillOpacity=".58" />
      <path d="M 50 150 Q 90 137 130 150" stroke="#d7f4ff" strokeWidth="3" fill="none" />
      <motion.path d="M 91 132 C 66 101 109 83 87 56 C 74 41 101 23 91 8" stroke="#9ce9ff" strokeWidth="5" fill="none" strokeDasharray="9 8" animate={running ? { strokeDashoffset: [0, -68] } : { strokeDashoffset: 0 }} transition={{ duration: 2 / speed, repeat: running ? Infinity : 0, ease: 'linear' }} />
    </g>
    <g transform="translate(130 400)"><path d="M 0 0 H 245" stroke="#e7a66c" strokeWidth="5" strokeLinecap="round"/><path d="M 30 0 Q 0 -30 30 -55 Q 60 -30 30 0 M 100 0 Q 70 -37 100 -72 Q 130 -37 100 0 M 170 0 Q 140 -30 170 -55 Q 200 -30 170 0" fill="#ffb16f" opacity=".85"/><path d="M 30 0 Q 0 -30 30 -55 Q 60 -30 30 0 M 100 0 Q 70 -37 100 -72 Q 130 -37 100 0" fill="none" stroke="#ffe7a6" strokeWidth="3" /> </g>
    <text x="300" y="440" fill="#d6f0ec" fontSize="14">REACTANT</text><text x="630" y="390" fill="#d6f0ec" fontSize="14">PRODUCT</text>
  </g>;
}

function PressureScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const waterTop = 110;
  const jetLengths = [45, 100, 165];
  return <g>
    <rect x="245" y={waterTop} width="315" height="300" rx="18" fill="url(#simGlass)" stroke="#d2fff5" strokeWidth="5" />
    <rect x="254" y={waterTop + 10} width="297" height="282" rx="10" fill="#3aa9e3" opacity=".22" />
    <path d={`M 255 ${waterTop + 12} Q 325 ${waterTop + 3} 400 ${waterTop + 12} T 550 ${waterTop + 12}`} stroke="#a6edff" strokeWidth="4" fill="none" />
    {[180,270,360].map((y,i) => <g key={i}>
      <circle cx="560" cy={y} r="8" fill="#d5faff" stroke="#74dfff" strokeWidth="3" />
      <motion.path d={`M 570 ${y} Q ${630 + i * 22} ${y + 4} ${610 + jetLengths[i] * (.4 + value / 130)} ${y + 28 + i * 12}`} fill="none" stroke="#76dfff" strokeWidth={5 + i * 1.6} strokeLinecap="round" strokeDasharray="12 10" animate={running ? { opacity: [.55, 1, .55], strokeDashoffset: [0, -44, 0] } : { opacity: .42, strokeDashoffset: 0 }} transition={{ duration: (2.2 + i * .4) / speed, repeat: running ? Infinity : 0 }} />
    </g>)}
    <path d="M 220 410 H 600" stroke="#9fbdc6" strokeOpacity=".35" strokeWidth="4" />
    <text x="270" y="86" fill="#bfeeff" fontSize="15">WATER LEVEL</text><text x="646" y="196" fill="#a4eaff" fontSize="14">GREATER DEPTH</text>
    <path d="M 215 180 V 385 M 205 180 H 225 M 205 385 H 225" stroke="#b9d6df" strokeWidth="2" />
  </g>;
}

function DistillationScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const vapourOpacity = .28 + value / 135;
  const vapourDuration = Math.max(1.25, 4.5 - value * .032) / speed;
  return <g>
    <path d="M 160 390 H 790" stroke="#aec8d1" strokeOpacity=".32" strokeWidth="4" />
    <path d="M 185 170 H 270 V 235 L 310 315 Q 317 330 300 345 H 170 Q 153 330 160 315 L 200 235 V 170" fill="url(#simGlass)" stroke="#c9fff4" strokeWidth="4" />
    <path d="M 176 290 Q 230 277 295 290 L 310 322 Q 318 338 297 340 H 174 Q 155 339 163 321Z" fill="#e5a96a" fillOpacity=".56" />
    <path d="M 310 240 C 375 240 350 135 438 135 H 620" fill="none" stroke="#b8f2ff" strokeWidth="18" strokeLinecap="round" opacity=".2" />
    <path d="M 310 240 C 375 240 350 135 438 135 H 620" fill="none" stroke="#baf4ff" strokeWidth="4" strokeLinecap="round" />
    <rect x="450" y="104" width="168" height="62" rx="25" fill="url(#simGlass)" stroke="#c2f7ff" strokeWidth="3" />
    {Array.from({ length: 8 }, (_, i) => <motion.circle key={i} r="5" fill="#c4f7ff" animate={running ? { x: [0, 205, 410], opacity: [0, vapourOpacity, 0] } : { opacity: .18 }} transition={{ duration: vapourDuration, delay: i * .24, repeat: running ? Infinity : 0, ease: 'linear' }} style={{ x: 318, y: 240 - i * 12 }} />)}
    <path d="M 618 135 H 692 V 276" stroke="#c2f2ff" strokeWidth="15" strokeLinecap="round" fill="none" opacity=".28" />
    <path d="M 618 135 H 692 V 276" stroke="#d5fbff" strokeWidth="3" strokeLinecap="round" fill="none" />
    <path d="M 640 170 H 745 V 220" stroke="#5ca6dc" strokeWidth="3" strokeDasharray="6 7" fill="none" />
    <path d="M 668 270 Q 692 245 716 270 V 378 Q 716 390 702 390 H 683 Q 668 390 668 378Z" fill="url(#simGlass)" stroke="#c6f5ff" strokeWidth="3" />
    <path d="M 670 342 Q 690 332 714 342 V 378 Q 714 388 702 388 H 683 Q 670 388 670 378Z" fill="#66b7f3" fillOpacity=".7" />
    <path d="M 165 380 Q 155 358 180 333 Q 205 360 195 380 M 210 380 Q 200 355 225 328 Q 248 356 237 380" fill="#ffb16f" stroke="#ffe0a1" strokeWidth="2" />
    <text x="175" y="145" fill="#ffdaa4" fontSize="14">HEAT</text><text x="478" y="88" fill="#c2f6ff" fontSize="14">CONDENSER</text><text x="669" y="420" fill="#c2eaff" fontSize="14">DISTILLATE</text>
  </g>;
}

function MolecularScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const shells = Math.round(value);
  const orbitRadii = [66, 112, 158, 204].slice(0, shells);
  return <g>
    {orbitRadii.map((r,i) => <ellipse key={r} cx="480" cy="238" rx={r * 1.48} ry={r * .72} transform={`rotate(${i * 33 - 40} 480 238)`} fill="none" stroke="#7ccfdf" strokeOpacity={.38 - i * .045} strokeWidth="2" strokeDasharray="7 9" />)}
    <motion.circle cx="480" cy="238" r="49" fill="url(#simNucleus)" stroke="#dfd2ff" strokeWidth="4" animate={running ? { scale: [1,1.06,1] } : { scale: 1 }} transition={{ duration: 3 / speed, repeat: running ? Infinity : 0 }} />
    <circle cx="462" cy="220" r="12" fill="#ffe3a4"/><circle cx="493" cy="255" r="12" fill="#ff9eb5"/><circle cx="500" cy="212" r="10" fill="#a8e9ff"/>
    {orbitRadii.map((r,i) => <motion.g key={r} animate={running ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: (9 + i * 4) / speed, repeat: running ? Infinity : 0, ease: 'linear' }} style={{ transformOrigin: '480px 238px' }}>
      <circle cx={480 + r * 1.48} cy="238" r={8 - i * .7} fill={i % 2 ? '#a8eaff' : '#a6ffdc'} stroke="#effffb" strokeWidth="2" filter="url(#simGlow)" />
    </motion.g>)}
    <text x="480" y="458" fill="#c9e8ef" fontSize="14" textAnchor="middle">NUCLEUS · ELECTRON SHELLS · ENERGY LEVELS</text>
  </g>;
}

function MechanicsScene({ value, running, speed }: { value: number; running: boolean; speed: number }) {
  const shift = value * 1.4;
  const forceArrowEnd = Math.min(820, 525 + value * 2.35);
  const travelDuration = Math.max(1.7, 5.7 - value * .038) / speed;
  return <g>
    <path d="M 90 360 H 865" stroke="#b4cbd2" strokeWidth="5" strokeLinecap="round" />
    <path d="M 105 370 L 150 370 M 185 370 L 230 370 M 265 370 L 310 370 M 345 370 L 390 370 M 425 370 L 470 370 M 505 370 L 550 370 M 585 370 L 630 370 M 665 370 L 710 370 M 745 370 L 790 370" stroke="#7ca0aa" strokeWidth="3" strokeLinecap="round" />
    <motion.g animate={running ? { x: [0, shift, shift + 35, 0] } : { x: 0 }} transition={{ duration: travelDuration, repeat: running ? Infinity : 0, ease: 'easeInOut' }}>
      <rect x="310" y="245" width="180" height="88" rx="18" fill="url(#simGlass)" stroke="#a6fff0" strokeWidth="4" />
      <rect x="330" y="260" width="140" height="38" rx="10" fill="#65d9cb" fillOpacity=".28" />
      <circle cx="350" cy="345" r="23" fill="#153c49" stroke="#a9d7e0" strokeWidth="5"/><circle cx="450" cy="345" r="23" fill="#153c49" stroke="#a9d7e0" strokeWidth="5"/>
      <path d={`M 490 286 H ${forceArrowEnd} M ${forceArrowEnd - 19} 268 L ${forceArrowEnd} 286 L ${forceArrowEnd - 19} 304`} stroke="#ffca7f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </motion.g>
    <path d="M 130 170 H 280 M 260 151 L 280 170 L 260 189" stroke="#8be9ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <text x="130" y="140" fill="#a8eeff" fontSize="15">APPLIED FORCE</text><text x="310" y="420" fill="#c3e2e9" fontSize="14">LOW-FRICTION TRACK</text>
    <motion.circle cx="735" cy="240" r="31" fill="#8ce9ce" fillOpacity=".18" stroke="#8ce9ce" strokeWidth="2" animate={running ? { scale: [1,1.2,1], opacity: [.4,.9,.4] } : { scale: 1 }} transition={{ duration: 2.2 / speed, repeat: running ? Infinity : 0 }} />
  </g>;
}

function SceneArtwork({ kind, value, running, speed }: { kind: SceneKind; value: number; running: boolean; speed: number }) {
  const sceneProps = { value, running, speed };
  return <svg className="native-sim-svg" viewBox="0 0 960 500" role="img" aria-label={`${sceneInfo[kind].title} interactive science illustration`}>
    <defs>
      <linearGradient id="simGlass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f2fffc" stopOpacity=".34"/><stop offset=".24" stopColor="#79d8e5" stopOpacity=".13"/><stop offset=".68" stopColor="#4c9fb9" stopOpacity=".08"/><stop offset="1" stopColor="#9bafff" stopOpacity=".2"/></linearGradient>
      <linearGradient id="simCellFill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#55ddb8" stopOpacity=".23"/><stop offset="1" stopColor="#5c9de7" stopOpacity=".15"/></linearGradient>
      <radialGradient id="simNucleus"><stop stopColor="#cdb8ff"/><stop offset="1" stopColor="#7959c8"/></radialGradient>
      <linearGradient id="simHeart" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffb3c2"/><stop offset=".46" stopColor="#f16d91"/><stop offset="1" stopColor="#a93a70"/></linearGradient>
      <linearGradient id="simWave" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#5ee6c7"/><stop offset=".5" stopColor="#75cfff"/><stop offset="1" stopColor="#b89cff"/></linearGradient>
      <filter id="simGlow"><feGaussianBlur stdDeviation="10" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="simSoftGlow"><feGaussianBlur stdDeviation="18" result="blur"/><feColorMatrix in="blur" type="saturate" values="1.4"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <pattern id="simGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#9de2e2" strokeOpacity=".08" strokeWidth="1"/></pattern>
      <radialGradient id="simBackdrop"><stop stopColor="#1e6064" stopOpacity=".34"/><stop offset="1" stopColor="#071b27" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="960" height="500" rx="22" fill="#071c27" />
    <rect width="960" height="500" rx="22" fill="url(#simBackdrop)" />
    <rect width="960" height="500" rx="22" fill="url(#simGrid)" />
    <circle cx="790" cy="92" r="110" fill="#58b8d1" opacity=".06" filter="url(#simGlow)" />
    <g opacity=".35" fill="#c1fff1"><circle cx="90" cy="90" r="2"/><circle cx="862" cy="390" r="2.5"/><circle cx="745" cy="62" r="2"/><circle cx="180" cy="432" r="1.8"/><circle cx="650" cy="442" r="2"/></g>
    {Array.from({ length: 12 }, (_, i) => {
      const x = 78 + ((i * 149) % 800);
      const y = 72 + ((i * 83) % 350);
      return <motion.circle key={`ambient-${i}`} cx={x} cy={y} r={1.5 + (i % 3) * .7} fill={i % 3 === 0 ? '#91dfff' : '#9bffe5'} opacity={.24}
        animate={running ? { cy: [y + 7, y - 13, y + 7], opacity: [.12, .5, .12] } : { opacity: .16 }}
        transition={{ duration: (4.2 + (i % 5) * .7) / speed, repeat: running ? Infinity : 0, delay: i * .18, ease: 'easeInOut' }} />;
    })}
    {kind === 'cell' && <CellScene {...sceneProps} />}
    {kind === 'photosynthesis' && <PhotosynthesisScene {...sceneProps} />}
    {kind === 'heart' && <HeartScene {...sceneProps} />}
    {kind === 'waves' && <WavesScene {...sceneProps} />}
    {kind === 'optics' && <OpticsScene {...sceneProps} />}
    {kind === 'reaction' && <ReactionScene {...sceneProps} />}
    {kind === 'pressure' && <PressureScene {...sceneProps} />}
    {kind === 'distillation' && <DistillationScene {...sceneProps} />}
    {kind === 'molecular' && <MolecularScene {...sceneProps} />}
    {kind === 'mechanics' && <MechanicsScene {...sceneProps} />}
  </svg>;
}

export default function SimulationLab({ item, lang }: Props) {
  const kind = useMemo(() => sceneFor(item), [item]);
  const info = sceneInfo[kind];
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [value, setValue] = useState(info.initial);
  const [resetKey, setResetKey] = useState(0);
  const reduceMotion = useReducedMotion();
  const motionRunning = running && !reduceMotion;

  const localTitle = lang === 'si' ? 'සජීවී අන්තර්ක්‍රියාකාරී සමාකරණය' : 'LIVE INTERACTIVE SIMULATION';
  const localDescription = lang === 'si' ? 'පරාමිතීන් වෙනස් කර විද්‍යාත්මක ක්‍රියාවලිය නිරීක්ෂණය කරන්න.' : 'Adjust the experiment controls and observe how the model responds.';
  const controlText = lang === 'si' ? 'සමාකරණ පාලක' : 'SIMULATION CONTROLS';

  const reset = () => {
    setValue(info.initial);
    setSpeed(1);
    setRunning(true);
    setResetKey((key) => key + 1);
  };

  return (
    <section className="native-sim-panel" aria-label="React interactive science simulation">
      <div className="native-sim-heading">
        <div>
          <div className="native-sim-kicker"><span className="native-sim-live" />{localTitle}<span className="native-sim-react-tag">REACT · SVG</span></div>
          <h2>{info.title}</h2>
          <p>{lang === 'si' ? 'විද්‍යාත්මක ආකෘතියක් සමඟ සජීවීව අත්හදා බලන්න.' : info.subtitle}</p>
        </div>
        <div className="native-sim-status"><Sparkles size={15}/><span>{running ? (lang === 'si' ? 'සජීවීව' : 'LIVE MODEL') : (lang === 'si' ? 'නවතා ඇත' : 'PAUSED')}</span></div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={`${kind}-${resetKey}`} className="native-sim-stage" data-scene={kind} initial={{ opacity: 0, y: 8, scale: .99 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .38 }}>
          <div className="native-sim-corner native-sim-corner-a">SCILAB / VISUAL ENGINE 02</div>
          <div className="native-sim-corner native-sim-corner-b">{item ? `GRADE ${item.grade} · ${item.subject.toUpperCase()}` : 'SCIENCE MODEL'}</div>
          <SceneArtwork kind={kind} value={value} running={motionRunning} speed={speed} />
          <div className="native-sim-stage-footer"><span><Activity size={13}/> {info.subtitle}</span><span>{info.readout(value)}</span></div>
        </motion.div>
      </AnimatePresence>

      <div className="native-sim-controls-wrap">
        <div className="native-sim-control-actions">
          <div className="native-sim-play-group">
            <button className="native-sim-play" onClick={() => setRunning((current) => !current)} aria-label={running ? 'Pause simulation' : 'Play simulation'}>
              {running ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}
              {running ? (lang === 'si' ? 'නවත්වන්න' : 'Pause') : (lang === 'si' ? 'ආරම්භ කරන්න' : 'Play')}
            </button>
            <button className="native-sim-reset" onClick={reset} aria-label="Reset simulation"><RotateCcw size={15}/><span>{lang === 'si' ? 'නැවත සකසන්න' : 'Reset'}</span></button>
          </div>
          <label className="native-sim-speed"><Gauge size={14}/><span>{lang === 'si' ? 'වේගය' : 'Speed'}</span><select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>
        </div>
        <div className="native-sim-slider-row">
          <label htmlFor="native-sim-value"><span><ZoomIn size={14}/>{info.parameter}</span><strong>{info.readout(value)}</strong></label>
          <input id="native-sim-value" type="range" min={info.min} max={info.max} step={kind === 'waves' ? 0.1 : 1} value={value} onChange={(event) => setValue(Number(event.target.value))} style={{ '--sim-slider-progress': `${(value - info.min) / (info.max - info.min) * 100}%` } as CSSProperties & { '--sim-slider-progress': string }}/>
          <div className="native-sim-scale"><span>{info.min} {info.unit}</span><span>{info.max} {info.unit}</span></div>
        </div>
        <div className="native-sim-footnote"><Activity size={13}/><span>{localDescription}</span><span className="native-sim-control-kicker">{controlText}</span></div>
      </div>
    </section>
  );
}
