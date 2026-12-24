import { motion, useReducedMotion } from 'framer-motion';
import type { CSSProperties } from 'react';
import PracticalDepthScene from './PracticalDepthScene';

type MotionKind = 'labware' | 'reaction' | 'mechanics' | 'vectors' | 'friction' | 'equilibrium' | 'atomic' | 'mole' | 'bonds' | 'biology' | 'fluid' | 'waves' | 'optics' | 'separation' | 'photosynthesis' | 'physiology';
type Language = 'en' | 'si';

const copy: Record<Language, Record<MotionKind, { title: string; description: string; tag: string }>> = {
  en: {
    labware: { title: 'Reagent and test-tube model', description: 'Separate test tubes show different reagent tests and visible colour changes.', tag: 'QUALITATIVE TESTS' },
    reaction: { title: 'Particle collision model', description: 'Particles move, collide and rearrange to form products.', tag: 'REACTION PATH' },
    mechanics: { title: 'Force and motion model', description: 'A moving body responds to the applied force along a measured path.', tag: 'MOTION TRACK' },
    vectors: { title: 'Resultant-force model', description: 'Force vectors combine by vector addition; equilibrium occurs when their sum is zero.', tag: 'VECTOR DIAGRAM' },
    friction: { title: 'Friction model', description: 'Friction acts opposite to the direction of sliding at the contact surface.', tag: 'CONTACT FORCES' },
    equilibrium: { title: 'Moments and equilibrium model', description: 'Turning effects balance when clockwise and anticlockwise moments are equal.', tag: 'BALANCED MOMENTS' },
    atomic: { title: 'Atomic structure model', description: 'Electrons occupy shells around a compact central nucleus.', tag: 'ELECTRON SHELLS' },
    mole: { title: 'Mole and particle-count model', description: 'A measured sample represents an enormous number of microscopic entities.', tag: 'AVOGADRO SCALE' },
    bonds: { title: 'Chemical bonding model', description: 'Electron transfer forms ions; electron sharing forms covalent bonds.', tag: 'IONIC / COVALENT' },
    biology: { title: 'Cellular activity model', description: 'Cell structures move while the membrane and nucleus remain organised.', tag: 'MICROSCOPIC VIEW' },
    fluid: { title: 'Fluid pressure model', description: 'Pressure vectors become stronger as depth increases.', tag: 'DEPTH / PRESSURE' },
    waves: { title: 'Wave propagation model', description: 'The disturbance travels through the medium while particles oscillate.', tag: 'WAVE MOTION' },
    optics: { title: 'Light-ray model', description: 'Incident rays change direction at an optical surface and form an image.', tag: 'RAY PATH' },
    separation: { title: 'Separation process model', description: 'Vapour travels through the condenser, cools and becomes liquid.', tag: 'VAPOUR / CONDENSATE' },
    photosynthesis: { title: 'Photosynthesis exchange model', description: 'Light reaches the leaf; carbon dioxide enters and oxygen is released.', tag: 'MATTER / ENERGY FLOW' },
    physiology: { title: 'Circulation model', description: 'A rhythmic pump moves blood cells through a branching vessel.', tag: 'BLOOD FLOW' },
  },
  si: {
    labware: { title: 'ප්‍රතිකාරක හා පරීක්ෂණ නළ ආකෘතිය', description: 'වෙනස් ප්‍රතිකාරක පරීක්ෂණ සහ නිරීක්ෂණය කළ හැකි වර්ණ වෙනස්වීම් පෙන්වයි.', tag: 'ගුණාත්මක පරීක්ෂණ' },
    reaction: { title: 'අංශු ගැටීමේ ආකෘතිය', description: 'අංශු චලනය වී ගැටී නැවත සකස් වී ඵල සාදයි.', tag: 'ප්‍රතික්‍රියා මාර්ගය' },
    mechanics: { title: 'බල හා චලිත ආකෘතිය', description: 'යෙදූ බලයට අනුව වස්තුව මනින ලද මාර්ගය ඔස්සේ චලනය වේ.', tag: 'චලිත මාර්ගය' },
    vectors: { title: 'සම්ප්‍රයුක්ත බල ආකෘතිය', description: 'බල දෛශික එකතු කිරීමෙන් සම්ප්‍රයුක්තය ලැබේ; එහි එකතුව ශූන්‍ය වූ විට සමතුලිතතාව පවතී.', tag: 'දෛශික රූප සටහන' },
    friction: { title: 'ඝර්ෂණ ආකෘතිය', description: 'ස්පර්ශ පෘෂ්ඨයේ ලිස්සා යාමට විරුද්ධ දිශාවට ඝර්ෂණ බලය ක්‍රියා කරයි.', tag: 'ස්පර්ශ බල' },
    equilibrium: { title: 'ඝූර්ණ හා සමතුලිතතා ආකෘතිය', description: 'දක්ෂිණාවර්ත හා වාමාවර්ත ඝූර්ණ සමාන වූ විට සමතුලිතතාව පවතී.', tag: 'සමතුලිත ඝූර්ණ' },
    atomic: { title: 'පරමාණුක ව්‍යුහ ආකෘතිය', description: 'ඉලෙක්ට්‍රෝන මධ්‍ය න්‍යෂ්ටිය වටා ශක්ති මට්ටම්වල පවතී.', tag: 'ඉලෙක්ට්‍රෝන කවච' },
    mole: { title: 'මවුල හා අංශු ගණන ආකෘතිය', description: 'මැනූ ද්‍රව්‍ය ප්‍රමාණයක් තුළ ඉතා විශාල අන්වීක්ෂීය අංශු ගණනක් නිරූපණය වේ.', tag: 'ඇවගාඩ්‍රෝ පරිමාණය' },
    bonds: { title: 'රසායනික බන්ධන ආකෘතිය', description: 'ඉලෙක්ට්‍රෝන හුවමාරුවෙන් අයනික බන්ධනත් බෙදාගැනීමෙන් සහසංයුජ බන්ධනත් සෑදේ.', tag: 'අයනික / සහසංයුජ' },
    biology: { title: 'සෛලීය ක්‍රියාකාරිත්ව ආකෘතිය', description: 'සෛල පටලය හා න්‍යෂ්ටිය සකස්ව පවතින අතර සෛලීය කොටස් චලනය වේ.', tag: 'අණ්වීක්ෂීය දර්ශනය' },
    fluid: { title: 'ද්‍රව පීඩන ආකෘතිය', description: 'ගැඹුර වැඩි වන විට පීඩන දෛශිකවල බලපෑම වැඩි වේ.', tag: 'ගැඹුර / පීඩනය' },
    waves: { title: 'තරංග ප්‍රචාරණ ආකෘතිය', description: 'මාධ්‍යයේ අංශු කම්පනය වන අතර කැළඹීම ඉදිරියට ගමන් කරයි.', tag: 'තරංග චලිතය' },
    optics: { title: 'ආලෝක කිරණ ආකෘතිය', description: 'ආලෝක කිරණ ප්‍රකාශ පෘෂ්ඨයකදී දිශාව වෙනස් කර ප්‍රතිබිම්බයක් සාදයි.', tag: 'කිරණ මාර්ගය' },
    separation: { title: 'වෙන් කිරීමේ ක්‍රියාවලි ආකෘතිය', description: 'වාෂ්ප සිසිලකය තුළින් ගමන් කර සිසිල් වී නැවත ද්‍රවයක් බවට පත්වේ.', tag: 'වාෂ්ප / ඝනීභවනය' },
    photosynthesis: { title: 'ප්‍රභාසංශ්ලේෂණ හුවමාරු ආකෘතිය', description: 'ආලෝකය පත්‍රයට ලැබේ; කාබන් ඩයොක්සයිඩ් ඇතුළු වී ඔක්සිජන් පිටවේ.', tag: 'ද්‍රව්‍ය / ශක්ති ප්‍රවාහය' },
    physiology: { title: 'රුධිර සංසරණ ආකෘතිය', description: 'රිද්මික පොම්ප ක්‍රියාවකින් රුධිර සෛල ශාඛාගත නාල තුළ ගමන් කරයි.', tag: 'රුධිර ප්‍රවාහය' },
  },
};

export function resolveMotionKind(grade: 10 | 11, lessonId: string, activityId?: string | number): MotionKind {
  if (grade === 11) {
    const id = Number(activityId ?? 0);
    if (id <= 2) return 'biology';
    if (id >= 3 && id <= 8) return 'photosynthesis';
    if (id >= 9 && id <= 15) return 'separation';
    if (id >= 16 && id <= 19) return 'waves';
    if (id >= 20 && id <= 26) return 'optics';
    return 'physiology';
  }
  const match = lessonId.match(/g10-(\d+)/);
  const lesson = match ? Number(match[1]) : 1;
  if (lesson === 1) return 'labware';
  if ([2, 4].includes(lesson)) return 'mechanics';
  if (lesson === 9 || lesson === 12) return 'vectors';
  if (lesson === 5) return 'friction';
  if (lesson === 11) return 'equilibrium';
  if (lesson === 3) return 'atomic';
  if (lesson === 7) return 'mole';
  if (lesson === 10) return 'bonds';
  if (lesson === 6 || lesson === 13 || lesson === 14) return 'biology';
  if (lesson === 15) return 'fluid';
  if (lesson === 17) return 'reaction';
  return 'reaction';
}

function MotionIllustration({ kind, active, speedFactor, variant }: { kind: MotionKind; active: boolean; speedFactor: number; variant?: number }) {
  const reducedMotion = useReducedMotion();
  const run = active && !reducedMotion;
  const paused = !run;

  return (
    <svg className={`process-motion-svg process-${kind}${paused ? ' process-paused' : ''}`} style={{ '--pm-cycle': `${3.2 / Math.max(.4, speedFactor) }s`, '--pm-fast': `${1.35 / Math.max(.4, speedFactor)}s`, '--pm-slow': `${4.6 / Math.max(.4, speedFactor)}s` } as CSSProperties} viewBox="0 0 600 170" role="img" aria-label={`${kind} animated process illustration`}>
      <defs>
        <linearGradient id="pm-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c9f6f2" stopOpacity=".7"/><stop offset="1" stopColor="#4db4cd" stopOpacity=".16"/></linearGradient>
        <linearGradient id="pm-track" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#48d6b3"/><stop offset="1" stopColor="#62bce9"/></linearGradient>
        <radialGradient id="pm-glow"><stop stopColor="#8df6df" stopOpacity=".75"/><stop offset="1" stopColor="#8df6df" stopOpacity="0"/></radialGradient>
        <filter id="pm-soft-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect x="1" y="1" width="598" height="168" rx="16" fill="#092b37" fillOpacity=".96" stroke="#58d8c5" strokeOpacity=".22"/>
      <path d="M18 32H582" stroke="#92c7cb" strokeOpacity=".13" strokeDasharray="3 7"/>
      <g opacity=".45" fill="#8ddbcf"><circle cx="28" cy="20" r="1.5"/><circle cx="568" cy="145" r="2"/><circle cx="544" cy="19" r="1"/><circle cx="48" cy="145" r="1"/></g>

      {kind === 'reaction' && <g>
        <text x="34" y="24" className="pm-svg-label">REACTANTS</text><text x="566" y="24" textAnchor="end" className="pm-svg-label">PRODUCTS</text>
        <path d="M90 87H510" stroke="#5d9eaa" strokeOpacity=".4" strokeDasharray="5 8" strokeWidth="2"/>
        <g className="pm-reactant-a"><circle cx="100" cy="75" r="13" fill="#56c7d8" stroke="#c4f6f1" strokeWidth="2"/><circle cx="100" cy="75" r="4" fill="#e8ffff"/><circle cx="130" cy="108" r="9" fill="#56c7d8" stroke="#c4f6f1" strokeWidth="2"/></g>
        <g className="pm-reactant-b"><circle cx="500" cy="72" r="13" fill="#ee9e67" stroke="#ffdfbd" strokeWidth="2"/><circle cx="500" cy="72" r="4" fill="#fff4df"/><circle cx="470" cy="108" r="9" fill="#ee9e67" stroke="#ffdfbd" strokeWidth="2"/></g>
        <circle cx="300" cy="88" r="47" fill="url(#pm-glow)" className="pm-collision-glow"/>
        <g className="pm-product"><circle cx="285" cy="82" r="12" fill="#7fd49b" stroke="#dcffe4" strokeWidth="2"/><circle cx="310" cy="96" r="12" fill="#7fd49b" stroke="#dcffe4" strokeWidth="2"/><path d="M292 88L303 92" stroke="#effff2" strokeWidth="4" strokeLinecap="round"/></g>
        <path d="M160 85H245M355 85H440" stroke="#77d9c4" strokeWidth="2" strokeDasharray="7 7" className="pm-flow-line"/>
        <text x="300" y="150" className="pm-svg-caption" textAnchor="middle">Collision → rearrangement → products</text>
      </g>}

      {kind === 'mechanics' && <g>
        <path d="M44 125H556" stroke="#9ac2c7" strokeWidth="5" strokeLinecap="round"/><path d="M44 133H556" stroke="#54808c" strokeWidth="2"/>
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${62 + i * 47} 127v9`} stroke="#8db4b8" strokeWidth="2"/>)}
        <g className="pm-trolley"><rect x="72" y="77" width="74" height="36" rx="9" fill="#4bb8c7" stroke="#b7f3ee" strokeWidth="2"/><rect x="86" y="84" width="24" height="10" rx="4" fill="#ddffff" fillOpacity=".65"/><circle cx="91" cy="119" r="9" fill="#153a4a" stroke="#a8dfe0" strokeWidth="2"/><circle cx="129" cy="119" r="9" fill="#153a4a" stroke="#a8dfe0" strokeWidth="2"/></g>
        <path d="M160 66H280" stroke="#f4b66c" strokeWidth="4" strokeLinecap="round" className="pm-force-arrow"/><path d="M270 56L284 66L270 76" fill="none" stroke="#f4b66c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M350 54H525" stroke="#75d9c4" strokeWidth="2" strokeDasharray="5 7"/><text x="435" y="44" className="pm-svg-label" textAnchor="middle">DISPLACEMENT</text>
        <text x="300" y="155" className="pm-svg-caption" textAnchor="middle">Applied force → acceleration → displacement</text>
      </g>}

      {kind === 'vectors' && <g>
        <path d="M300 135V42M300 135H525" stroke="#86b5bd" strokeWidth="2" strokeOpacity=".45" strokeDasharray="4 6"/>
        <circle cx="300" cy="135" r="5" fill="#d9f7ed"/>
        <path d="M300 135L470 135" stroke="#65d8bc" strokeWidth="4" strokeLinecap="round"/><path d="M455 125L472 135L455 145" fill="none" stroke="#65d8bc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M300 135L390 57" stroke="#f1b16e" strokeWidth="4" strokeLinecap="round"/><path d="M389 72L392 55L375 58" fill="none" stroke="#f1b16e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M390 57L470 135" stroke="#8eb9f0" strokeWidth="3" strokeDasharray="6 5"/><path d="M454 132L473 138L468 119" fill="none" stroke="#8eb9f0" strokeWidth="3"/>
        <path d="M300 135L390 57L470 135" fill="none" stroke="#e6f3da" strokeWidth="2" strokeDasharray="4 6" opacity=".65"/>
        <text x="455" y="120" className="pm-svg-label">R</text><text x="374" y="52" className="pm-svg-label">F₂</text><text x="310" y="119" className="pm-svg-label">F₁</text>
        <text x="300" y="158" className="pm-svg-caption" textAnchor="middle">Vector addition · resultant · equilibrium</text>
      </g>}

      {kind === 'friction' && <g>
        <path d="M55 126H545" stroke="#a9c4c8" strokeWidth="8" strokeLinecap="round"/><path d="M62 119l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14m13-14l8 14" stroke="#6e9aa2" strokeWidth="2"/>
        <g className="pm-friction-block"><rect x="235" y="67" width="112" height="51" rx="9" fill="#cb9a60" stroke="#ffe0aa" strokeWidth="2"/><path d="M248 81h85M248 91h60" stroke="#f5d5a9" strokeOpacity=".65" strokeWidth="2"/><text x="291" y="107" textAnchor="middle" fill="#533d2c" fontSize="11" fontWeight="800">BLOCK</text></g>
        <path d="M350 82H470M458 72L472 82L458 92" fill="none" stroke="#7bdac5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><text x="420" y="65" className="pm-svg-label" textAnchor="middle">APPLIED FORCE</text>
        <path d="M232 103H125M137 93L123 103L137 113" fill="none" stroke="#efa56e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><text x="174" y="88" className="pm-svg-label" textAnchor="middle">FRICTION</text>
        <text x="300" y="155" className="pm-svg-caption" textAnchor="middle">Friction acts opposite to relative motion</text>
      </g>}

      {kind === 'equilibrium' && <g>
        <path d="M88 78H512" stroke="#d6b17b" strokeWidth="10" strokeLinecap="round" className="pm-balance-beam"/><path d="M300 86L267 139H333Z" fill="#72b9c6" stroke="#d6f5f1" strokeWidth="2"/>
        <path d="M155 78V108M445 78V108" stroke="#c7dce0" strokeWidth="3"/><rect x="133" y="108" width="44" height="26" rx="5" fill="#e7ad66" stroke="#ffdfae" strokeWidth="2"/><rect x="423" y="108" width="44" height="26" rx="5" fill="#7eb8d2" stroke="#dcf6ff" strokeWidth="2"/>
        <path d="M155 56V34M445 56V34" stroke="#f2c77f" strokeWidth="3"/><path d="M147 42L155 32L163 42M437 42L445 32L453 42" fill="none" stroke="#f2c77f" strokeWidth="3"/>
        <path d="M155 20H300M300 20H445" stroke="#7dddc9" strokeWidth="2" strokeDasharray="5 7"/><text x="155" y="15" className="pm-svg-label" textAnchor="middle">F₁ × d₁</text><text x="445" y="15" className="pm-svg-label" textAnchor="middle">F₂ × d₂</text>
        <text x="300" y="157" className="pm-svg-caption" textAnchor="middle">Clockwise moment = anticlockwise moment</text>
      </g>}

      {kind === 'atomic' && <g>
        <ellipse cx="300" cy="86" rx="175" ry="49" transform="rotate(-22 300 86)" fill="none" stroke="#70d8d0" strokeWidth="2" strokeOpacity=".75"/>
        <ellipse cx="300" cy="86" rx="175" ry="49" transform="rotate(48 300 86)" fill="none" stroke="#7bbbe8" strokeWidth="2" strokeOpacity=".72"/>
        <ellipse cx="300" cy="86" rx="130" ry="34" transform="rotate(90 300 86)" fill="none" stroke="#a68ce4" strokeWidth="2" strokeOpacity=".65"/>
        <circle cx="300" cy="86" r="28" fill="#e58c71" stroke="#ffd5bf" strokeWidth="2"/><circle cx="288" cy="78" r="9" fill="#f4c27e"/><circle cx="310" cy="91" r="9" fill="#a8b8dc"/><circle cx="302" cy="68" r="7" fill="#f4c27e"/>
        <g className="pm-electron-orbit"><circle cx="472" cy="86" r="7" fill="#83e6dc" stroke="#edffff" strokeWidth="2"/></g><g className="pm-electron-orbit-two"><circle cx="300" cy="-45" r="7" fill="#9ac9f3" stroke="#f0f8ff" strokeWidth="2"/></g><g className="pm-electron-orbit-three"><circle cx="170" cy="86" r="7" fill="#c1a3f2" stroke="#f7edff" strokeWidth="2"/></g>
        <text x="300" y="151" className="pm-svg-caption" textAnchor="middle">Nucleus at centre · electrons in shells</text>
      </g>}

      {kind === 'mole' && <g>
        <path d="M90 57H510" stroke="#8bbdc5" strokeWidth="3" strokeLinecap="round"/>
        <path d="M300 42V126M268 126H332" stroke="#9fd6d8" strokeWidth="5" strokeLinecap="round"/>
        <path d="M160 58L115 105M160 58L205 105M440 58L395 105M440 58L485 105" stroke="#b6d8d8" strokeWidth="2.5"/>
        <path d="M95 105Q160 145 225 105M375 105Q440 145 505 105" stroke="#89d9d1" strokeWidth="3" fill="none"/>
        <path d="M105 103Q160 129 215 103L205 120H115Z" fill="#69b8cb" fillOpacity=".35" stroke="#9ce2e7" strokeWidth="2"/>
        <path d="M385 103Q440 129 495 103L485 120H395Z" fill="#d8a86d" fillOpacity=".35" stroke="#f4d39b" strokeWidth="2"/>
        {Array.from({length:15},(_,i)=><circle key={i} cx={118+(i%5)*18} cy={99+Math.floor(i/5)*7} r="3.4" fill="#a8f2e5" className={`pm-mole-particle pm-mole-${i%5}`}/>)}
        {Array.from({length:12},(_,i)=><circle key={i} cx={400+(i%4)*19} cy={98+Math.floor(i/4)*7} r="3.4" fill="#f6d18d" className={`pm-mole-particle pm-mole-${i%5}`}/>)}
        <text x="160" y="39" className="pm-svg-label" textAnchor="middle">MASS OF SAMPLE</text><text x="440" y="39" className="pm-svg-label" textAnchor="middle">PARTICLE COUNT</text>
        <rect x="205" y="139" width="190" height="22" rx="11" fill="#153d49" stroke="#75d9c9" strokeOpacity=".55"/><text x="300" y="154" textAnchor="middle" className="pm-svg-caption">1 mol = 6.022 × 10²³ entities</text>
      </g>}

      {kind === 'bonds' && <g>
        <text x="145" y="24" className="pm-svg-label" textAnchor="middle">IONIC · NaCl</text><text x="455" y="24" className="pm-svg-label" textAnchor="middle">COVALENT · H₂O</text>
        <circle cx="112" cy="82" r="26" fill="#d98d65" stroke="#ffe0c4" strokeWidth="2"/><text x="112" y="87" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="13">Na</text>
        <circle cx="190" cy="82" r="26" fill="#68b8d6" stroke="#d2f4ff" strokeWidth="2"/><text x="190" y="87" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="13">Cl</text>
        <path d="M139 82H161" stroke="#f5d08a" strokeWidth="3" strokeDasharray="4 4" className="pm-electron-transfer"/><circle cx="151" cy="82" r="5" fill="#ffe08d" className="pm-transfer-electron"/>
        <text x="151" y="126" className="pm-svg-caption" textAnchor="middle">e⁻ transfer → Na⁺ / Cl⁻</text>
        <circle cx="421" cy="80" r="24" fill="#e58a74" stroke="#ffd4c7" strokeWidth="2"/><text x="421" y="85" fill="#fff" textAnchor="middle" fontWeight="800" fontSize="13">O</text>
        <circle cx="365" cy="119" r="17" fill="#8abfe5" stroke="#dcf4ff" strokeWidth="2"/><text x="365" y="123" fill="#fff" textAnchor="middle" fontWeight="800" fontSize="11">H</text>
        <circle cx="477" cy="119" r="17" fill="#8abfe5" stroke="#dcf4ff" strokeWidth="2"/><text x="477" y="123" fill="#fff" textAnchor="middle" fontWeight="800" fontSize="11">H</text>
        <path d="M383 107L404 91M438 91L459 107" stroke="#c9f1de" strokeWidth="7" strokeLinecap="round" className="pm-covalent-bond"/>
        <circle cx="392" cy="99" r="3.5" fill="#fff4b8"/><circle cx="450" cy="99" r="3.5" fill="#fff4b8"/>
        <text x="421" y="153" className="pm-svg-caption" textAnchor="middle">Shared electron pairs form covalent bonds</text>
      </g>}

      {kind === 'biology' && <g>
        <ellipse cx="300" cy="88" rx="145" ry="57" fill="#9edab3" fillOpacity=".12" stroke="#6ab88c" strokeWidth="3" className="pm-cell-membrane"/>
        <ellipse cx="300" cy="88" rx="45" ry="31" fill="#8c78bf" fillOpacity=".84" stroke="#d8c8ff" strokeWidth="2" className="pm-nucleus"/>
        <circle cx="292" cy="84" r="8" fill="#f0d7ff"/><circle cx="315" cy="94" r="5" fill="#d2c0ff"/>
        {[[-80,-12],[-42,27],[65,-23],[95,15],[15,-38]].map(([dx,dy],i)=><g key={i} className={`pm-organelle pm-organelle-${i}`}><ellipse cx={300+dx} cy={88+dy} rx="15" ry="7" transform={`rotate(${i*28} ${300+dx} ${88+dy})`} fill="#68cbb0" stroke="#d1fff1" strokeWidth="1.5"/><path d={`M${292+dx} ${88+dy}q8 -7 16 0`} stroke="#e1fff4" strokeWidth="1.2" fill="none"/></g>)}
        <circle cx="300" cy="88" r="66" fill="none" stroke="#8be3cb" strokeOpacity=".25" strokeDasharray="3 7" className="pm-cell-ring"/>
        <text x="300" y="155" className="pm-svg-caption" textAnchor="middle">Membrane · cytoplasm · nucleus · organelles</text>
      </g>}

      {kind === 'fluid' && <g>
        <path d="M170 42V128Q170 143 185 143H415Q430 143 430 128V42" fill="url(#pm-glass)" stroke="#9bd5df" strokeWidth="3"/>
        <path d="M176 78H424V127Q424 137 414 137H186Q176 137 176 127Z" fill="#4ba7ca" fillOpacity=".26"/>
        {[0,1,2].map((i)=><g key={i} className={`pm-pressure-arrow pm-pressure-${i}`}><path d={`M${225+i*72} ${72+i*24}v${18+i*7}`} stroke="#ffd18a" strokeWidth={2.5+i*1.3} strokeLinecap="round"/><path d={`M${217+i*72} ${84+i*24}l8 9 8-9`} fill="none" stroke="#ffd18a" strokeWidth={2.5+i*1.3} strokeLinecap="round"/></g>)}
        <path d="M450 50V133" stroke="#6bdcc8" strokeWidth="2" strokeDasharray="4 5"/><text x="472" y="66" className="pm-svg-label">h ↑</text><text x="472" y="123" className="pm-svg-label">P ↑</text>
        <text x="300" y="158" className="pm-svg-caption" textAnchor="middle">P = hρg · pressure increases with depth</text>
      </g>}

      {kind === 'waves' && <g>
        <path d="M44 92Q75 38 106 92T168 92T230 92T292 92T354 92T416 92T478 92T540 92" fill="none" stroke="#65d7c4" strokeWidth="3" strokeOpacity=".32"/>
        <path d="M44 92Q75 38 106 92T168 92T230 92T292 92T354 92T416 92T478 92T540 92" fill="none" stroke="#b1fff1" strokeWidth="3" strokeDasharray="15 12" className="pm-wave-trace" filter="url(#pm-soft-glow)"/>
        {Array.from({length:13},(_,i)=><circle key={i} cx={58+i*40} cy="92" r="5.5" fill="#86c9e8" stroke="#e0f8ff" strokeWidth="1.5" className={`pm-wave-particle pm-wave-particle-${i%4}`}/>)}
        <circle cx="44" cy="92" r="9" fill="#ffd28a" className="pm-wave-source"/><text x="300" y="153" className="pm-svg-caption" textAnchor="middle">Energy travels forward; medium particles oscillate</text>
      </g>}

      {kind === 'optics' && (variant === 22 ? <g>
        <path d="M315 32Q350 86 315 140" fill="none" stroke="#9bd9e9" strokeWidth="9" strokeLinecap="round"/><path d="M315 32Q350 86 315 140" fill="none" stroke="#e1fbff" strokeWidth="2"/>
        <path d="M55 55H315M55 120H315" fill="none" stroke="#f3cb7b" strokeWidth="2.5" strokeDasharray="8 6" className="pm-ray-in"/>
        <path d="M315 55L75 20M315 120L75 155" stroke="#8ce6dc" strokeWidth="2.5" strokeDasharray="6 6" className="pm-ray-out"/>
        <path d="M315 55L430 38M315 120L430 139" fill="none" stroke="#91c1d2" strokeDasharray="4 6" strokeWidth="1.5"/><circle cx="405" cy="86" r="12" fill="url(#pm-glow)" className="pm-focus"/>
        <text x="85" y="30" className="pm-svg-label">OBJECT</text><text x="485" y="22" className="pm-svg-label" textAnchor="end">VIRTUAL FOCUS</text><text x="300" y="159" className="pm-svg-caption" textAnchor="middle">Convex mirror · reflected rays diverge</text>
      </g> : variant === 23 ? <g>
        <rect x="250" y="26" width="116" height="116" rx="6" fill="#8fd3e2" fillOpacity=".16" stroke="#a8dce5" strokeWidth="3"/>
        <path d="M65 45L250 72L366 112L540 133" fill="none" stroke="#f1c578" strokeWidth="3" strokeDasharray="8 6" className="pm-ray-in"/><path d="M250 72V133M366 112V26" stroke="#9ac8d3" strokeWidth="1.5" strokeDasharray="4 5"/>
        <path d="M65 45L250 72L366 112L540 133" fill="none" stroke="#83e8db" strokeWidth="2" strokeDasharray="3 8" className="pm-ray-out"/>
        <circle cx="250" cy="72" r="7" fill="#f5d18c" className="pm-focus"/><circle cx="366" cy="112" r="7" fill="#f5d18c" className="pm-focus"/>
        <text x="308" y="18" className="pm-svg-label" textAnchor="middle">GLASS BLOCK</text><text x="300" y="159" className="pm-svg-caption" textAnchor="middle">Refraction at entry · refraction at exit</text>
      </g> : variant === 20 || variant === 21 ? <g>
        <path d="M315 32Q280 86 315 140" fill="none" stroke="#9bd9e9" strokeWidth="10" strokeLinecap="round"/><path d="M315 32Q280 86 315 140" fill="none" stroke="#e1fbff" strokeWidth="2"/>
        <path d="M58 55H315M58 120H315" fill="none" stroke="#f3cb7b" strokeWidth="2.5" strokeDasharray="8 6" className="pm-ray-in"/><path d="M315 55L190 86M315 120L190 86" fill="none" stroke="#8ce6dc" strokeWidth="2.5" strokeDasharray="6 6" className="pm-ray-out"/>
        <path d="M190 40V132" stroke="#91c1d2" strokeWidth="1.5" strokeDasharray="4 6"/><circle cx="190" cy="86" r="12" fill="url(#pm-glow)" className="pm-focus"/><circle cx="190" cy="86" r="4" fill="#f2df9d"/>
        <text x="190" y="27" className="pm-svg-label" textAnchor="middle">FOCUS</text><text x="300" y="159" className="pm-svg-caption" textAnchor="middle">Concave mirror · reflected rays converge</text>
      </g> : variant === 26 ? <g>
        <path d="M300 33Q352 86 300 139Q248 86 300 33Z" fill="#8bc9df" fillOpacity=".08" stroke="#96ddec" strokeWidth="3"/>
        <path d="M58 55L300 86L535 36M58 120L300 86L535 136" fill="none" stroke="#f4ca77" strokeWidth="2.5" strokeDasharray="8 6" className="pm-ray-in"/><path d="M300 86L520 19M300 86L520 153" stroke="#8ce6dc" strokeWidth="2.5" strokeDasharray="6 6" className="pm-ray-out"/>
        <path d="M520 19L300 86M520 153L300 86" stroke="#a7b8ee" strokeDasharray="3 7" strokeWidth="1.6"/><circle cx="300" cy="86" r="12" fill="url(#pm-glow)" className="pm-focus"/>
        <text x="300" y="159" className="pm-svg-caption" textAnchor="middle">Concave lens · emergent rays diverge</text>
      </g> : <g>
        <path d="M300 35Q268 88 300 140Q332 88 300 35Z" fill="#8bc9df" fillOpacity=".12" stroke="#96ddec" strokeWidth="3"/>
        <path d="M54 120L300 88L546 48" fill="none" stroke="#f4ca77" strokeWidth="2.5" strokeDasharray="8 6" className="pm-ray-in"/>
        <path d="M54 120L300 88L520 120" fill="none" stroke="#8ce6dc" strokeWidth="2.5" strokeDasharray="8 6" className="pm-ray-out"/>
        <path d="M300 35V145" stroke="#a3d8e1" strokeOpacity=".35" strokeDasharray="3 5"/>
        <circle cx="300" cy="88" r="16" fill="url(#pm-glow)" className="pm-focus"/><circle cx="300" cy="88" r="4" fill="#f2df9d"/>
        <text x="70" y="49" className="pm-svg-label">OBJECT</text><text x="532" y="36" className="pm-svg-label" textAnchor="end">IMAGE</text><text x="300" y="157" className="pm-svg-caption" textAnchor="middle">Convex lens · parallel rays converge at focus</text>
      </g>)}

      {kind === 'separation' && (variant === 9 ? <g>
        <path d="M245 38H355L327 94H273Z" fill="#d6f4f4" fillOpacity=".18" stroke="#9fdde0" strokeWidth="3"/><path d="M273 94H327L300 128Z" fill="#d6f4f4" fillOpacity=".2" stroke="#9fdde0" strokeWidth="3"/><path d="M300 128V144" stroke="#9bd9df" strokeWidth="5"/>
        <path d="M265 60H335L322 89H278Z" fill="#d3b07b" fillOpacity=".55"/><g className="pm-filter-particles">{[0,1,2,3,4,5].map(i=><circle key={i} cx={275+(i%3)*22} cy={52+Math.floor(i/3)*11} r="3.5" fill="#e6bb78"/>)}</g><g className="pm-filtrate-drop"><circle cx="300" cy="145" r="5" fill="#72d5df"/><circle cx="300" cy="145" r="10" fill="none" stroke="#a9f7f4"/></g>
        <path d="M255 148Q300 158 345 148" stroke="#73c4d7" strokeWidth="3" fill="none"/><text x="300" y="25" className="pm-svg-label" textAnchor="middle">FILTER FUNNEL</text><text x="300" y="165" className="pm-svg-caption" textAnchor="middle">Residue remains · filtrate passes through</text>
      </g> : variant === 10 ? <g>
        <path d="M170 112Q300 155 430 112L410 142H190Z" fill="#8bc8d7" fillOpacity=".2" stroke="#a4dbe0" strokeWidth="3"/><path d="M185 107Q300 128 415 107" fill="none" stroke="#b4e9ec" strokeWidth="2"/>
        {Array.from({length:16},(_,i)=><path key={i} d={`M${225+(i%4)*50} ${90+Math.floor(i/4)*11}l-5 -8 5 -8 5 8Z`} fill="#d7eff1" stroke="#83c4d2" strokeWidth="1.5" className={`pm-crystal pm-crystal-${i%4}`}/>)}
        <path d="M145 62H455" stroke="#f4bd77" strokeWidth="3" strokeDasharray="5 7" className="pm-heating-line"/><text x="300" y="35" className="pm-svg-label" textAnchor="middle">COOLING SATURATED SOLUTION</text><text x="300" y="165" className="pm-svg-caption" textAnchor="middle">Solubility decreases on cooling → crystals form</text>
      </g> : variant === 11 ? <g>
        <path d="M260 34H340V55L328 68V114Q328 129 300 137Q272 129 272 114V68L260 55Z" fill="#d6f4f4" fillOpacity=".16" stroke="#9bd9df" strokeWidth="3"/><path d="M277 88H323V113Q323 125 300 130Q277 125 277 113Z" fill="#6cbbd0" fillOpacity=".5"/><path d="M277 86H323" stroke="#d9f5fa" strokeWidth="2"/><path d="M276 69H324" stroke="#d9f5fa" strokeWidth="2"/>
        <g className="pm-extraction-layer"><path d="M279 90H321V110Q321 123 300 127Q279 123 279 110Z" fill="#d9aa68" fillOpacity=".65"/></g><path d="M300 137V148" stroke="#a5dce1" strokeWidth="3"/><text x="300" y="25" className="pm-svg-label" textAnchor="middle">SEPARATING FUNNEL</text><text x="300" y="164" className="pm-svg-caption" textAnchor="middle">Two immiscible liquid layers separate by density</text>
      </g> : variant === 13 ? <g>
        <rect x="244" y="22" width="112" height="126" rx="5" fill="#e8f4ed" stroke="#bbd8ca" strokeWidth="2"/><path d="M256 40H344" stroke="#7bc7dd" strokeWidth="2" strokeDasharray="4 5"/><path d="M256 126H344" stroke="#b4d6c7" strokeWidth="2"/>
        <path d="M266 126V40" stroke="#a7cbbc" strokeWidth="1.5" strokeDasharray="3 4"/><g className="pm-chromatography-band"><rect x="273" y="107" width="18" height="9" rx="4" fill="#d77e6b"/><rect x="296" y="82" width="18" height="9" rx="4" fill="#e6c16c"/><rect x="319" y="53" width="18" height="9" rx="4" fill="#6baac6"/></g><path d="M270 126V31" stroke="#c5e8df" strokeWidth="1" strokeDasharray="3 5"/><text x="300" y="17" className="pm-svg-label" textAnchor="middle">SOLVENT FRONT</text><text x="300" y="164" className="pm-svg-caption" textAnchor="middle">Dyes move different distances with the solvent</text>
      </g> : <g>
        <path d="M60 110H180Q195 110 195 95V66Q195 52 210 52H395Q410 52 410 66V110H540" fill="none" stroke="#8fc9d7" strokeWidth="12" strokeOpacity=".16" strokeLinecap="round"/>
        <path d="M60 110H180Q195 110 195 95V66Q195 52 210 52H395Q410 52 410 66V110H540" fill="none" stroke="#6fd9ce" strokeWidth="3" strokeDasharray="8 7" className="pm-vapour-path"/>
        <path d="M215 35H390" stroke="#d6f9f2" strokeWidth="2" strokeOpacity=".3"/><path d="M215 69H390" stroke="#74c7e3" strokeWidth="2" strokeOpacity=".3"/>
        <g className="pm-vapour-dot"><circle cx="110" cy="110" r="5" fill="#e7ac70"/><circle cx="110" cy="110" r="10" fill="none" stroke="#f7d8ad" strokeOpacity=".4"/></g>
        <g className="pm-condensate"><circle cx="455" cy="110" r="5" fill="#73d9e1"/><circle cx="490" cy="110" r="4" fill="#73d9e1"/></g>
        <text x="118" y="145" className="pm-svg-label" textAnchor="middle">VAPOUR</text><text x="480" y="145" className="pm-svg-label" textAnchor="middle">LIQUID</text><text x="300" y="157" className="pm-svg-caption" textAnchor="middle">Heating → vapour flow → cooling → condensation</text>
      </g>)}

      {kind === 'photosynthesis' && <g>
        <path d="M300 128Q190 115 180 45Q290 35 300 128Q325 55 435 48Q430 120 300 128Z" fill="#4ea875" fillOpacity=".35" stroke="#81d4a0" strokeWidth="3"/>
        <path d="M300 128Q260 85 180 45M300 128Q355 78 435 48" stroke="#b3f1bd" strokeWidth="2" fill="none"/>
        <g className="pm-sun-rays"><path d="M300 15V38M270 20L282 40M330 20L318 40" stroke="#ffd87f" strokeWidth="3" strokeLinecap="round"/></g>
        <g className="pm-co2"><circle cx="72" cy="70" r="11" fill="#7abbd3"/><text x="72" y="74" textAnchor="middle" className="pm-molecule-text">CO₂</text></g>
        <g className="pm-oxygen"><circle cx="510" cy="70" r="11" fill="#76d6b4"/><text x="510" y="74" textAnchor="middle" className="pm-molecule-text">O₂</text></g>
        <path d="M88 75Q135 35 180 65M420 65Q470 40 495 70" fill="none" stroke="#b6e6d6" strokeWidth="2" strokeDasharray="4 5"/>
        <text x="300" y="157" className="pm-svg-caption" textAnchor="middle">6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂</text>
      </g>}

      {kind === 'physiology' && (variant === 29 ? <g>
        <path d="M65 86Q130 42 195 86T325 86T455 86T540 86" stroke="#d75f73" strokeWidth="22" strokeOpacity=".16" fill="none" strokeLinecap="round"/><path d="M65 86Q130 42 195 86T325 86T455 86T540 86" stroke="#e37d88" strokeWidth="4" fill="none" strokeLinecap="round"/><path d="M65 86Q130 42 195 86T325 86T455 86T540 86" stroke="#a0e5dc" strokeWidth="2" strokeDasharray="5 7" fill="none" className="pm-vessel-flow"/>
        {Array.from({length:8},(_,i)=><circle key={i} cx={80+i*56} cy={75+(i%3)*10} r="5" fill="#f2a0a3" stroke="#ffe0dc" strokeWidth="1.2" className={`pm-blood-cell pm-blood-${i%5}`}/>)}<path d="M170 45V125M300 45V125M430 45V125" stroke="#75c8b3" strokeOpacity=".25" strokeDasharray="3 5"/><text x="300" y="157" className="pm-svg-caption" textAnchor="middle">Blood cells pass through narrow capillaries</text>
      </g> : variant === 27 ? <g>
        <path d="M230 38V125Q230 145 250 145H350Q370 145 370 125V38" fill="none" stroke="#b6dce2" strokeWidth="8" strokeLinecap="round"/><path d="M230 38H370" stroke="#d7eef0" strokeWidth="8"/><path d="M265 48V70M335 48V70" stroke="#9bc8d3" strokeWidth="5"/><g className="pm-lung"><path d="M300 67V83Q270 64 260 99Q245 141 292 132Q300 120 300 98Q300 120 308 132Q355 141 340 99Q330 64 300 83Z" fill="#e48c97" fillOpacity=".75" stroke="#ffd4d8" strokeWidth="2"/></g><path d="M300 145V155" stroke="#82dcd0" strokeWidth="3"/><text x="300" y="164" className="pm-svg-caption" textAnchor="middle">Diaphragm moves · lung volume changes · gas exchange</text>
      </g> : variant === 28 ? <g>
        <path d="M250 45Q190 42 190 92Q190 145 250 139Q300 136 298 90Q295 48 250 45Z" fill="#d97980" fillOpacity=".65" stroke="#ffc2c7" strokeWidth="3"/><path d="M350 45Q410 42 410 92Q410 145 350 139Q300 136 302 90Q305 48 350 45Z" fill="#d97980" fillOpacity=".65" stroke="#ffc2c7" strokeWidth="3"/>
        <path d="M300 66V115M300 85Q270 120 245 125M300 85Q330 120 355 125" stroke="#8dd8ce" strokeWidth="5" fill="none"/><path d="M245 125Q215 150 255 151M355 125Q385 150 345 151" stroke="#7ebed7" strokeWidth="3" fill="none"/><g className="pm-nephron-filtrate"><circle cx="250" cy="125" r="4" fill="#8ee2d2"/><circle cx="355" cy="125" r="4" fill="#8ee2d2"/></g><text x="300" y="164" className="pm-svg-caption" textAnchor="middle">Blood is filtered · useful substances are reabsorbed</text>
      </g> : variant === 31 ? <g>
        <path d="M60 85Q120 30 180 85T300 85T420 85T540 85" fill="none" stroke="#85d4d2" strokeWidth="5" strokeLinecap="round"/><path d="M60 85Q120 30 180 85T300 85T420 85T540 85" fill="none" stroke="#e3bb7b" strokeWidth="2" strokeDasharray="6 8" className="pm-vessel-flow"/>
        {[0,1,2,3,4].map(i=><g key={i} className={`pm-neuron-node pm-neuron-${i}`}><circle cx={90+i*105} cy={85+(i%2? -20:20)} r="12" fill="#8879c0" stroke="#d5c9ff" strokeWidth="2"/><path d={`M${90+i*105} ${85+(i%2?-20:20)}l-10 -15m10 15l12 14`} stroke="#d5c9ff" strokeWidth="2"/></g>)}<text x="300" y="157" className="pm-svg-caption" textAnchor="middle">Electrical impulses travel along nerve cells</text>
      </g> : <g>
        <path d="M70 88H530" stroke="#d75f73" strokeWidth="17" strokeOpacity=".18" strokeLinecap="round"/><path d="M70 88H530" stroke="#e37d88" strokeWidth="4" strokeLinecap="round"/>
        <path d="M220 88V48H380V128H470" fill="none" stroke="#d75f73" strokeWidth="8" strokeOpacity=".28" strokeLinecap="round"/>
        <path d="M220 88V48H380V128H470" fill="none" stroke="#80d5d1" strokeWidth="2.5" strokeDasharray="5 6" className="pm-vessel-flow"/>
        <g className="pm-heart"><path d="M300 112C260 82 260 55 282 49C294 46 302 54 307 63C319 42 350 48 352 70C355 91 330 108 307 126Z" fill="#dd6e7f" stroke="#ffc0c6" strokeWidth="2"/></g>
        {[0,1,2,3,4].map(i=><circle key={i} cx={95+i*28} cy="88" r="5" fill="#f2a0a3" stroke="#ffe0dc" strokeWidth="1.2" className={`pm-blood-cell pm-blood-${i}`}/>)}
        <text x="300" y="157" className="pm-svg-caption" textAnchor="middle">Rhythmic pumping → continuous blood flow</text>
      </g>)}
    </svg>
  );
}

export default function PracticalMotionPanel({ grade, lessonId, activityId, lang, active, speed }: {
  grade: 10 | 11; lessonId: string; activityId?: string | number; lang: Language; active: boolean; speed: number;
}) {
  const kind = resolveMotionKind(grade, lessonId, activityId);
  const variant = grade === 11 ? Number(activityId ?? -1) : -1;
  const overrides: Record<number, Record<Language, { title: string; description: string; tag: string }>> = {
    9: { en: { title: 'Filtration model', description: 'Insoluble solids remain on the filter paper while liquid passes through.', tag: 'RESIDUE / FILTRATE' }, si: { title: 'පෙරීමේ ආකෘතිය', description: 'අද්‍රාව්‍ය ඝන ද්‍රව්‍ය පෙරහන් කඩදාසිය මත රැඳී ද්‍රවය පහළට ගමන් කරයි.', tag: 'අවශේෂ / පෙරනය' } },
    10: { en: { title: 'Recrystallization model', description: 'A saturated solution cools and dissolved particles form an ordered crystal lattice.', tag: 'CRYSTAL FORMATION' }, si: { title: 'පුනස්ඵටිකීකරණ ආකෘතිය', description: 'සංතෘප්ත ද්‍රාවණය සිසිල් වන විට ද්‍රාවිත අංශු පිළිවෙළකට ස්ඵටික සාදයි.', tag: 'ස්ඵටික සෑදීම' } },
    11: { en: { title: 'Solvent extraction model', description: 'A solute distributes between two immiscible liquid layers before separation.', tag: 'LIQUID / LIQUID EXTRACTION' }, si: { title: 'ද්‍රාවක නිස්සාරණ ආකෘතිය', description: 'ද්‍රාව්‍ය ද්‍රව්‍යය මිශ්‍ර නොවන ද්‍රව ස්ථර දෙක අතර බෙදී පසුව වෙන් වේ.', tag: 'ද්‍රව / ද්‍රව නිස්සාරණය' } },
    13: { en: { title: 'Paper chromatography model', description: 'Different pigments travel different distances as the solvent rises through paper.', tag: 'PIGMENT SEPARATION' }, si: { title: 'කඩදාසි වර්ණලේඛ ආකෘතිය', description: 'ද්‍රාවකය කඩදාසිය තුළ ඉහළට ගමන් කරන විට වර්ණක විවිධ දුර ගමන් කරයි.', tag: 'වර්ණක වෙන් කිරීම' } },
    27: { en: { title: 'Gas-exchange breathing model', description: 'Changes in thoracic volume move air into and out of the lungs.', tag: 'INHALATION / EXHALATION' }, si: { title: 'වායු හුවමාරු ශ්වසන ආකෘතිය', description: 'පපු කුහරයේ පරිමාව වෙනස් වීමෙන් වාතය පෙනහළු තුළට හා පිටතට ගමන් කරයි.', tag: 'ආශ්වාසය / ප්‍රශ්වාසය' } },
    28: { en: { title: 'Kidney filtration model', description: 'Blood enters the kidney; filtration and selective reabsorption help form urine.', tag: 'FILTRATION / REABSORPTION' }, si: { title: 'වකුගඩු පෙරීමේ ආකෘතිය', description: 'රුධිරය වකුගඩුවට ඇතුළු වී පෙරීම හා තෝරාගත් නැවත අවශෝෂණය මඟින් මුත්‍රා සෑදීමට දායක වේ.', tag: 'පෙරීම / නැවත අවශෝෂණය' } },
    31: { en: { title: 'Neural impulse model', description: 'An electrical signal propagates along a neuron and is passed to the next cell.', tag: 'SIGNAL TRANSMISSION' }, si: { title: 'ස්නායු ආවේග ආකෘතිය', description: 'විද්‍යුත් සංඥාවක් නියුරෝනයක් දිගේ ගමන් කර ඊළඟ සෛලයට සම්ප්‍රේෂණය වේ.', tag: 'සංඥා සම්ප්‍රේෂණය' } },
  };
  const text = overrides[variant]?.[lang] ?? copy[lang][kind];
  return (
    <motion.section className="practical-motion-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .24 }} aria-label={text.title}>
      <div className="practical-motion-heading">
        <span className="practical-motion-live"><i />{lang === 'si' ? 'සජීවී ක්‍රියාවලිය' : 'LIVE PROCESS'}</span>
        <span>{text.tag}</span>
      </div>
      <PracticalDepthScene kind={kind} active={active} speed={speed} variant={grade === 11 ? Number(activityId ?? -1) : undefined} lang={lang} />
      <div className="practical-motion-schematic-label">{lang === 'si' ? '2D විද්‍යාත්මක රූප සටහන' : '2D SCIENTIFIC SCHEMATIC'}</div>
      <MotionIllustration kind={kind} active={active} speedFactor={speed} variant={grade === 11 ? Number(activityId ?? -1) : undefined} />
      <div className="practical-motion-copy"><strong>{text.title}</strong><span>{text.description}</span><small>{lang === 'si' ? `වේගය ${speed.toFixed(1)}×` : `${speed.toFixed(1)}× playback`}</small></div>
    </motion.section>
  );
}
