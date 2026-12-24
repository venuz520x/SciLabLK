import { useReducedMotion } from 'framer-motion';
import PracticalDepthScene, { type DepthKind } from './PracticalDepthScene';

type MotionKind = 'labware' | 'reaction' | 'mechanics' | 'vectors' | 'friction' | 'equilibrium' | 'atomic' | 'mole' | 'bonds' | 'biology' | 'fluid' | 'waves' | 'optics' | 'separation' | 'photosynthesis' | 'physiology';
type Language = 'en' | 'si';

const copy: Record<Language, Record<MotionKind, { title: string; description: string; tag: string }>> = {
  en: {
    labware: { title: 'Reagent and test-tube model', description: 'Three-dimensional glassware, reagent layers and visible colour changes.', tag: 'QUALITATIVE TESTS' },
    reaction: { title: 'Particle collision model', description: 'Three-dimensional particles move, collide and rearrange to form products.', tag: 'REACTION PATH' },
    mechanics: { title: 'Force and motion model', description: 'A solid trolley moves along a measured track under an applied force.', tag: 'MOTION TRACK' },
    vectors: { title: 'Resultant-force model', description: 'Spatial force vectors combine; equilibrium occurs when their sum is zero.', tag: 'VECTOR MODEL' },
    friction: { title: 'Friction model', description: 'A block moves across a textured surface while the opposing contact force is shown.', tag: 'CONTACT FORCES' },
    equilibrium: { title: 'Moments and equilibrium model', description: 'A three-dimensional lever balances clockwise and anticlockwise moments.', tag: 'BALANCED MOMENTS' },
    atomic: { title: 'Atomic structure model', description: 'Electrons orbit a compact nucleus on intersecting spatial shells.', tag: 'ELECTRON SHELLS' },
    mole: { title: 'Mole and particle-count model', description: 'A measured sample is represented by a large three-dimensional particle population.', tag: 'AVOGADRO SCALE' },
    bonds: { title: 'Chemical bonding model', description: 'Raised molecular models show electron transfer and shared covalent bonds.', tag: 'IONIC / COVALENT' },
    biology: { title: 'Cellular activity model', description: 'A layered cell cutaway reveals the membrane, nucleus and organelles in depth.', tag: 'MICROSCOPIC VIEW' },
    fluid: { title: 'Fluid pressure model', description: 'A transparent vessel shows depth-dependent pressure in three dimensions.', tag: 'DEPTH / PRESSURE' },
    waves: { title: 'Wave propagation model', description: 'A raised wave surface travels through the medium while particles oscillate.', tag: 'WAVE MOTION' },
    optics: { title: 'Light-ray model', description: 'A three-dimensional optical element redirects light and forms an image.', tag: 'RAY PATH' },
    separation: { title: 'Separation process model', description: 'Three-dimensional apparatus shows the material moving through each separation stage.', tag: 'SEPARATION PROCESS' },
    photosynthesis: { title: 'Photosynthesis exchange model', description: 'A spatial plant model shows light, carbon dioxide and oxygen exchange.', tag: 'MATTER / ENERGY FLOW' },
    physiology: { title: 'Circulation model', description: 'A three-dimensional organ and branching vessels show the movement of blood.', tag: 'BLOOD FLOW' },
  },
  si: {
    labware: { title: 'ප්‍රතිකාරක හා පරීක්ෂණ නළ ආකෘතිය', description: 'ත්‍රිමාණ වීදුරු උපකරණ, ප්‍රතිකාරක ස්ථර සහ දෘශ්‍ය වර්ණ වෙනස්වීම්.', tag: 'ගුණාත්මක පරීක්ෂණ' },
    reaction: { title: 'අංශු ගැටීමේ ආකෘතිය', description: 'ත්‍රිමාණ අංශු චලනය වී ගැටී නැවත සකස් වී ඵල සාදයි.', tag: 'ප්‍රතික්‍රියා මාර්ගය' },
    mechanics: { title: 'බල හා චලිත ආකෘතිය', description: 'යෙදූ බලයට අනුව ඝන ට්‍රොලියක් මනින ලද මාර්ගය ඔස්සේ චලනය වේ.', tag: 'චලිත මාර්ගය' },
    vectors: { title: 'සම්ප්‍රයුක්ත බල ආකෘතිය', description: 'අවකාශීය බල දෛශික එකතු කිරීමෙන් සම්ප්‍රයුක්තය ලැබේ; එකතුව ශූන්‍ය වූ විට සමතුලිතතාව පවතී.', tag: 'දෛශික ආකෘතිය' },
    friction: { title: 'ඝර්ෂණ ආකෘතිය', description: 'රළු පෘෂ්ඨයක් මත ගමන් කරන වස්තුවට විරුද්ධව ස්පර්ශ බලය ක්‍රියා කරයි.', tag: 'ස්පර්ශ බල' },
    equilibrium: { title: 'ඝූර්ණ හා සමතුලිතතා ආකෘතිය', description: 'ත්‍රිමාණ ලීවරයක දක්ෂිණාවර්ත හා වාමාවර්ත ඝූර්ණ සමාන වේ.', tag: 'සමතුලිත ඝූර්ණ' },
    atomic: { title: 'පරමාණුක ව්‍යුහ ආකෘතිය', description: 'ඉලෙක්ට්‍රෝන මධ්‍ය න්‍යෂ්ටිය වටා අවකාශීය කවචවල ගමන් කරයි.', tag: 'ඉලෙක්ට්‍රෝන කවච' },
    mole: { title: 'මවුල හා අංශු ගණන ආකෘතිය', description: 'මැනූ ද්‍රව්‍ය ප්‍රමාණයක් ත්‍රිමාණ අංශු සමූහයක් ලෙස නිරූපණය වේ.', tag: 'ඇවගාඩ්‍රෝ පරිමාණය' },
    bonds: { title: 'රසායනික බන්ධන ආකෘතිය', description: 'ඉලෙක්ට්‍රෝන හුවමාරුව හා බෙදාගැනීම ත්‍රිමාණ අණු ආකෘති මඟින් පෙන්වයි.', tag: 'අයනික / සහසංයුජ' },
    biology: { title: 'සෛලීය ක්‍රියාකාරිත්ව ආකෘතිය', description: 'සෛල පටලය, න්‍යෂ්ටිය සහ ඉන්ද්‍රිකා ගැඹුර සහිතව පෙන්වයි.', tag: 'අන්වීක්ෂීය දර්ශනය' },
    fluid: { title: 'ද්‍රව පීඩන ආකෘතිය', description: 'විනිවිද පෙනෙන ත්‍රිමාණ භාජනයක ගැඹුර අනුව පීඩනය වෙනස් වන ආකාරය පෙන්වයි.', tag: 'ගැඹුර / පීඩනය' },
    waves: { title: 'තරංග ප්‍රචාරණ ආකෘතිය', description: 'මාධ්‍යයේ උස් වූ තරංග පෘෂ්ඨය ඉදිරියට යන අතර අංශු කම්පනය වේ.', tag: 'තරංග චලිතය' },
    optics: { title: 'ආලෝක කිරණ ආකෘතිය', description: 'ත්‍රිමාණ ප්‍රකාශ වස්තුවකදී ආලෝකයේ දිශාව වෙනස් වී ප්‍රතිබිම්බයක් සෑදේ.', tag: 'කිරණ මාර්ගය' },
    separation: { title: 'වෙන් කිරීමේ ක්‍රියාවලි ආකෘතිය', description: 'ත්‍රිමාණ උපකරණ තුළින් ද්‍රව්‍ය ගමන් කරන එක් එක් වෙන් කිරීමේ අදියර පෙන්වයි.', tag: 'වෙන් කිරීමේ ක්‍රියාවලිය' },
    photosynthesis: { title: 'ප්‍රභාසංශ්ලේෂණ හුවමාරු ආකෘතිය', description: 'ශාකයේ ත්‍රිමාණ ආකෘතියෙන් ආලෝකය, කාබන් ඩයොක්සයිඩ් හා ඔක්සිජන් හුවමාරුව පෙන්වයි.', tag: 'ද්‍රව්‍ය / ශක්ති ප්‍රවාහය' },
    physiology: { title: 'රුධිර සංසරණ ආකෘතිය', description: 'ත්‍රිමාණ අවයව හා ශාඛාගත රුධිර නාල තුළ රුධිරය ගමන් කරන ආකාරය පෙන්වයි.', tag: 'රුධිර ප්‍රවාහය' },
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
  if ([6, 13, 14].includes(lesson)) return 'biology';
  if (lesson === 15) return 'fluid';
  if (lesson === 17 || lesson === 16) return 'reaction';
  return 'reaction';
}

function resolveDepthKind(grade: 10 | 11, lessonId: string, motionKind: MotionKind): DepthKind {
  if (grade === 11) return motionKind;
  const lesson = Number(lessonId.match(/g10-(\d+)/)?.[1] ?? 1);
  if (lesson === 13) return 'organism';
  if (lesson === 14) return 'plant-response';
  return motionKind;
}

function resolveSceneVariant(grade: 10 | 11, lessonId: string, activityId?: string | number): number | undefined {
  if (grade === 11) return Number(activityId ?? -1);
  const lesson = Number(lessonId.match(/g10-(\d+)/)?.[1] ?? 1);
  if (lesson === 13) return 40;
  if (lesson === 14) return 45;
  return undefined;
}

export default function PracticalMotionPanel({ grade, lessonId, activityId, lang, active, speed, step = 0, stepCount = 1, stepText = '' }: {
  grade: 10 | 11; lessonId: string; activityId?: string | number; lang: Language; active: boolean; speed: number;
  step?: number; stepCount?: number; stepText?: string;
}) {
  const motionKind = resolveMotionKind(grade, lessonId, activityId);
  const depthKind = resolveDepthKind(grade, lessonId, motionKind);
  const variant = resolveSceneVariant(grade, lessonId, activityId);
  const reducedMotion = useReducedMotion();
  const text = copy[lang][motionKind];
  const safeSpeed = Number.isFinite(speed) ? Math.min(2.5, Math.max(.4, speed)) : 1;

  return (
    <section className="practical-motion-panel practical-3d-panel" aria-label={text.title}>
      <div className="practical-motion-heading">
        <span className={`practical-motion-live${!active || reducedMotion ? ' is-paused' : ''}`}><i />{lang === 'si' ? 'සජීවී ත්‍රිමාණ සමාකරණය' : 'LIVE 3D SIMULATION'}</span>
        <span>{text.tag}</span>
      </div>
      <PracticalDepthScene kind={depthKind} active={active} speed={safeSpeed} variant={variant} lang={lang} step={step} stepCount={stepCount} />
      <div className="practical-motion-copy">
        <div className="practical-motion-copy-main"><strong>{text.title}</strong><span>{text.description}</span></div>
        <div className="practical-motion-step"><b>{String(step + 1).padStart(2, '0')} / {String(Math.max(1, stepCount)).padStart(2, '0')}</b><span>{stepText}</span></div>
        <small>{lang === 'si' ? `වේගය ${safeSpeed.toFixed(1)}×` : `${safeSpeed.toFixed(1)}× playback`}</small>
      </div>
    </section>
  );
}
