import { useMemo, useState, type CSSProperties, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, Gauge, Pause, Play, RotateCcw, Sparkles, ZoomIn, Move3D } from 'lucide-react';
import type { Practical } from '../data';
import Science3DScene, { type SceneKind } from './Science3DScene';

type Props = { item: Practical | null; lang: 'en' | 'si' };
type PartLabel = { si: string; en: string };
type SceneInfo = {
  title: string; titleSi: string; subtitle: string; subtitleSi: string;
  parameter: string; parameterSi: string; unit: string;
  min: number; max: number; initial: number; step?: number;
  readout: (value: number) => string; parts: PartLabel[];
};

const sceneInfo: Record<SceneKind, SceneInfo> = {
  'living-chemistry': {
    title: 'Chemical basis of life', titleSi: 'ජීවයේ රසායනික පදනම',
    subtitle: 'Explore the main organic molecules found in living matter.', subtitleSi: 'ජීවී දේහවල ඇති ප්‍රධාන කාබනික අණු ත්‍රිමාණව ගවේෂණය කරන්න.',
    parameter: 'Molecular complexity', parameterSi: 'අණුක සංකීර්ණතාව', unit: 'level', min: 1, max: 4, initial: 2,
    readout: (v) => `Level ${Math.round(v)}`,
    parts: [{si:'කාබෝහයිඩ්‍රේට',en:'Carbohydrates'},{si:'ප්‍රෝටීන',en:'Proteins'},{si:'ලිපිඩ',en:'Lipids'}],
  },
  linear: {
    title: 'Linear motion', titleSi: 'සරල රේඛීය චලිතය',
    subtitle: 'Watch position change along a measured track.', subtitleSi: 'මිනුම් කළ මාර්ගයක වස්තුවක පිහිටීම වෙනස් වන අයුරු බලන්න.',
    parameter: 'Speed', parameterSi: 'වේගය', unit: 'm/s', min: 0.5, max: 3.5, initial: 1.8, step: 0.1,
    readout: (v) => `${v.toFixed(1)} m/s`,
    parts: [{si:'දුර',en:'Distance'},{si:'කාලය',en:'Time'},{si:'වේගය',en:'Speed'}],
  },
  atom: {
    title: 'Structure of matter', titleSi: 'පදාර්ථයේ ව්‍යුහය',
    subtitle: 'Inspect a simplified atomic model with a nucleus and electron shells.', subtitleSi: 'න්‍යෂ්ටිය සහ ඉලෙක්ට්‍රෝන කවච සහිත සරල පරමාණු ආකෘතියක් නිරීක්ෂණය කරන්න.',
    parameter: 'Electron shells', parameterSi: 'ඉලෙක්ට්‍රෝන කවච', unit: '', min: 1, max: 4, initial: 2,
    readout: (v) => `${Math.round(v)} shells`,
    parts: [{si:'ප්‍රෝටෝන',en:'Protons'},{si:'නියුට්‍රෝන',en:'Neutrons'},{si:'ඉලෙක්ට්‍රෝන',en:'Electrons'}],
  },
  newton: {
    title: 'Newton’s laws of motion', titleSi: 'චලිතය පිළිබඳ නිව්ටන් නියම',
    subtitle: 'Change the applied force and observe the trolley response.', subtitleSi: 'යෙදූ බලය වෙනස් කර ට්‍රොලියේ චලිතය නිරීක්ෂණය කරන්න.',
    parameter: 'Applied force', parameterSi: 'යෙදූ බලය', unit: 'N', min: 10, max: 100, initial: 50,
    readout: (v) => `${Math.round(v)} N`,
    parts: [{si:'යෙදූ බලය',en:'Applied force'},{si:'ස්කන්ධය',en:'Mass'},{si:'ත්වරණය',en:'Acceleration'}],
  },
  friction: {
    title: 'Friction', titleSi: 'ඝර්ෂණය',
    subtitle: 'See how rough contact opposes the motion of a block.', subtitleSi: 'රළු පෘෂ්ඨ ස්පර්ශය වස්තුවක චලිතයට විරුද්ධ වන ආකාරය බලන්න.',
    parameter: 'Surface roughness', parameterSi: 'පෘෂ්ඨයේ රළු බව', unit: 'level', min: 1, max: 10, initial: 5,
    readout: (v) => `Level ${Math.round(v)}`,
    parts: [{si:'ඝර්ෂණ බලය',en:'Frictional force'},{si:'අභිලම්බ ප්‍රතික්‍රියාව',en:'Normal reaction'},{si:'ස්පර්ශ පෘෂ්ඨය',en:'Contact surface'}],
  },
  cell: {
    title: 'Plant and animal cells', titleSi: 'ශාක හා සත්ත්ව සෛල',
    subtitle: 'Compare a plant cell and an animal cell in three dimensions.', subtitleSi: 'ශාක සෛලයක් සහ සත්ත්ව සෛලයක් ත්‍රිමාණව සසඳා බලන්න.',
    parameter: 'Magnification', parameterSi: 'විශාලනය', unit: '×', min: 1, max: 8, initial: 4,
    readout: (v) => `${v.toFixed(1)}×`,
    parts: [{si:'සෛල බිත්තිය',en:'Cell wall'},{si:'න්‍යෂ්ටිය',en:'Nucleus'},{si:'රික්තකය',en:'Vacuole'},{si:'හරිතලව',en:'Chloroplast'}],
  },
  mole: {
    title: 'Mole concept and quantities', titleSi: 'මවුල සංකල්පය හා ප්‍රමාණනය',
    subtitle: 'Visualise the amount of substance as a collection of particles.', subtitleSi: 'ද්‍රව්‍ය ප්‍රමාණය අංශු සමූහයක් ලෙස දෘශ්‍යමාන කර බලන්න.',
    parameter: 'Amount of substance', parameterSi: 'ද්‍රව්‍ය ප්‍රමාණය', unit: 'mol', min: 1, max: 4, initial: 2,
    readout: (v) => `${v.toFixed(1)} mol`,
    parts: [{si:'අංශු',en:'Particles'},{si:'මවුලය',en:'Mole'},{si:'ඇවගාඩ්‍රෝ නියතය',en:'Avogadro constant'}],
  },
  life: {
    title: 'Characteristics of living things', titleSi: 'ජීවීන්ගේ ලාක්ෂණික',
    subtitle: 'Explore the structure and growth of a living plant.', subtitleSi: 'ජීවී ශාකයක ව්‍යුහය හා වර්ධනය නිරීක්ෂණය කරන්න.',
    parameter: 'Growth stage', parameterSi: 'වර්ධන අවස්ථාව', unit: '', min: 1, max: 8, initial: 5,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'පෝෂණය',en:'Nutrition'},{si:'වර්ධනය',en:'Growth'},{si:'ප්‍රජනනය',en:'Reproduction'}],
  },
  resultant: {
    title: 'Resultant force', titleSi: 'සම්ප්‍රයුක්ත බලය',
    subtitle: 'Compare two force directions and their resultant.', subtitleSi: 'බල දෙකක දිශා සහ ඒවායේ සම්ප්‍රයුක්තය සසඳන්න.',
    parameter: 'Force angle', parameterSi: 'බල අතර කෝණය', unit: '°', min: 10, max: 100, initial: 50,
    readout: (v) => `${Math.round(v)}°`,
    parts: [{si:'බලය 1',en:'Force 1'},{si:'බලය 2',en:'Force 2'},{si:'සම්ප්‍රයුක්තය',en:'Resultant'}],
  },
  bond: {
    title: 'Chemical bonds', titleSi: 'රසායනික බන්ධන',
    subtitle: 'Inspect atoms joined by shared electron pairs.', subtitleSi: 'හවුල් ඉලෙක්ට්‍රෝන යුගල මඟින් බැඳුණු පරමාණු නිරීක්ෂණය කරන්න.',
    parameter: 'Bond strength', parameterSi: 'බන්ධන ශක්තිය', unit: 'level', min: 1, max: 4, initial: 2,
    readout: (v) => `Level ${Math.round(v)}`,
    parts: [{si:'පරමාණු',en:'Atoms'},{si:'හවුල් ඉලෙක්ට්‍රෝන',en:'Shared electrons'},{si:'සහසංයුජ බන්ධනය',en:'Covalent bond'}],
  },
  moment: {
    title: 'Moment of a force', titleSi: 'බලයක භ්‍රමණ ආචරණය',
    subtitle: 'Change the applied force and observe the turning effect.', subtitleSi: 'යෙදූ බලය වෙනස් කර භ්‍රමණ ආචරණය නිරීක්ෂණය කරන්න.',
    parameter: 'Applied force', parameterSi: 'යෙදූ බලය', unit: 'N', min: 10, max: 100, initial: 55,
    readout: (v) => `${Math.round(v)} N`,
    parts: [{si:'අක්ෂය / හැරවුම් ලක්ෂ්‍යය',en:'Pivot'},{si:'බලය',en:'Force'},{si:'බල බාහුව',en:'Moment arm'}],
  },
  equilibrium: {
    title: 'Equilibrium of forces', titleSi: 'බල සමතුලිතතාව',
    subtitle: 'Observe how balanced loads keep a beam level.', subtitleSi: 'සමතුලිත භාර හේතුවෙන් දණ්ඩක් සමතුලිතව පවතින අයුරු බලන්න.',
    parameter: 'Load', parameterSi: 'භාරය', unit: 'N', min: 10, max: 100, initial: 50,
    readout: (v) => `${Math.round(v)} N`,
    parts: [{si:'භාරය',en:'Load'},{si:'ආධාරකය',en:'Support'},{si:'සමතුලිතතාව',en:'Equilibrium'}],
  },
  continuity: {
    title: 'Continuity of life', titleSi: 'ජීවයේ අඛණ්ඩතාව',
    subtitle: 'Follow a simplified cell-division model.', subtitleSi: 'සෛල විභාජනයේ සරල ආකෘතියක් පියවරෙන් පියවර බලන්න.',
    parameter: 'Division stage', parameterSi: 'විභාජන අවස්ථාව', unit: '', min: 1, max: 4, initial: 2,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'වර්ණදේහ',en:'Chromosomes'},{si:'න්‍යෂ්ටිය',en:'Nucleus'},{si:'දියණිය සෛල',en:'Daughter cells'}],
  },
  pressure: {
    title: 'Liquid pressure', titleSi: 'ද්‍රවස්ථිති පීඩනය',
    subtitle: 'Compare pressure at different depths in a liquid.', subtitleSi: 'ද්‍රවයක විවිධ ගැඹුරුවලදී පීඩනය වෙනස් වන අයුරු බලන්න.',
    parameter: 'Depth', parameterSi: 'ගැඹුර', unit: 'cm', min: 10, max: 100, initial: 60,
    readout: (v) => `${Math.round(v)} cm`,
    parts: [{si:'ද්‍රව තීරුව',en:'Liquid column'},{si:'ගැඹුර',en:'Depth'},{si:'පීඩනය',en:'Pressure'}],
  },
  matter: {
    title: 'Changes in matter', titleSi: 'පදාර්ථයේ වෙනස් වීම්',
    subtitle: 'Compare particle arrangement in solids, liquids and gases.', subtitleSi: 'ඝන, ද්‍රව හා වායු අවස්ථාවල අංශු සැකැස්ම සසඳන්න.',
    parameter: 'Temperature', parameterSi: 'උෂ්ණත්වය', unit: '°C', min: 0, max: 100, initial: 40,
    readout: (v) => `${Math.round(v)} °C`,
    parts: [{si:'ඝන',en:'Solid'},{si:'ද්‍රව',en:'Liquid'},{si:'වායු',en:'Gas'}],
  },
  reaction: {
    title: 'Rate of reaction', titleSi: 'ප්‍රතික්‍රියා ශීඝ්‍රතාව',
    subtitle: 'Change temperature and observe particle movement and collisions.', subtitleSi: 'උෂ්ණත්වය වෙනස් කර අංශු චලනය හා ගැටීම් නිරීක්ෂණය කරන්න.',
    parameter: 'Temperature', parameterSi: 'උෂ්ණත්වය', unit: '°C', min: 20, max: 80, initial: 40,
    readout: (v) => `${Math.round(v)} °C`,
    parts: [{si:'ප්‍රතික්‍රියාකාරක',en:'Reactants'},{si:'ගැටීම්',en:'Collisions'},{si:'ඵල',en:'Products'}],
  },
  tissue: {
    title: 'Living tissues', titleSi: 'ජීවී පටක',
    subtitle: 'Explore plant tissue cells and vascular structures in 3D.', subtitleSi: 'ශාක පටක සෛල සහ සනාල ව්‍යුහ ත්‍රිමාණව ගවේෂණය කරන්න.',
    parameter: 'Magnification', parameterSi: 'විශාලනය', unit: '×', min: 1, max: 8, initial: 4,
    readout: (v) => `${v.toFixed(1)}×`,
    parts: [{si:'අග්‍රස්ථ විභාජක',en:'Apical meristem'},{si:'අන්තරස්ථ විභාජක',en:'Intercalary meristem'},{si:'පාර්ශ්වික විභාජක',en:'Lateral meristem'}],
  },
  photosynthesis: {
    title: 'Photosynthesis', titleSi: 'ප්‍රභාසංශ්ලේෂණය',
    subtitle: 'Trace light, water and carbon dioxide as a leaf produces food and oxygen.', subtitleSi: 'පත්‍රයක් ආහාර හා ඔක්සිජන් නිපදවන විට ආලෝකය, ජලය සහ කාබන් ඩයොක්සයිඩ් ගමන් කරන අයුරු බලන්න.',
    parameter: 'Light intensity', parameterSi: 'ආලෝක තීව්‍රතාව', unit: '%', min: 10, max: 100, initial: 72,
    readout: (v) => `${Math.round(v)}%`,
    parts: [{si:'ආලෝක ශක්තිය',en:'Light energy'},{si:'කාබන් ඩයොක්සයිඩ්',en:'Carbon dioxide'},{si:'ඔක්සිජන්',en:'Oxygen'}],
  },
  separation: {
    title: 'Separation of mixtures', titleSi: 'මිශ්‍රණ වෙන් කිරීම',
    subtitle: 'Follow heating, vapour movement, condensation and collection.', subtitleSi: 'රත් කිරීම, වාෂ්ප ගමන් කිරීම, ඝනීභවනය සහ එකතු කිරීම අනුගමනය කරන්න.',
    parameter: 'Heating power', parameterSi: 'තාපන බලය', unit: '%', min: 20, max: 100, initial: 68,
    readout: (v) => `${Math.round(v)}%`,
    parts: [{si:'රත් කරන බඳුන',en:'Distillation flask'},{si:'සිසිලකය',en:'Condenser'},{si:'ආසවනය',en:'Distillate'}],
  },
  waves: {
    title: 'Waves', titleSi: 'තරංග',
    subtitle: 'Change frequency and watch the wave travel through a medium.', subtitleSi: 'සංඛ්‍යාතය වෙනස් කර මාධ්‍යයක් තුළ තරංගය ගමන් කරන අයුරු බලන්න.',
    parameter: 'Frequency', parameterSi: 'සංඛ්‍යාතය', unit: 'Hz', min: 0.5, max: 3.5, initial: 1.8, step: 0.1,
    readout: (v) => `${v.toFixed(1)} Hz`,
    parts: [{si:'විස්තාරය',en:'Amplitude'},{si:'තරංග ආයාමය',en:'Wavelength'},{si:'සංඛ්‍යාතය',en:'Frequency'}],
  },
  optics: {
    title: 'Geometrical optics', titleSi: 'ජ්‍යාමිතික ප්‍රකාශ විද්‍යාව',
    subtitle: 'Rotate the view and inspect the incident and reflected ray paths.', subtitleSi: 'දෘෂ්ටිය හරවා ආපාතන හා පරාවර්තන ආලෝක කිරණ පරීක්ෂා කරන්න.',
    parameter: 'Incident angle', parameterSi: 'ආපාතන කෝණය', unit: '°', min: 15, max: 65, initial: 38,
    readout: (v) => `${Math.round(v)}°`,
    parts: [{si:'ආපාතන කිරණය',en:'Incident ray'},{si:'අභිලම්බය',en:'Normal'},{si:'පරාවර්තන කිරණය',en:'Reflected ray'}],
  },
  excretion: {
    title: 'Excretion in humans', titleSi: 'මිනිසාගේ බහිස්‍රාවය',
    subtitle: 'Explore how the kidneys, lungs and skin remove metabolic wastes.', subtitleSi: 'වකුගඩු, පෙනහළු සහ සම මඟින් පරිවෘත්තීය අපද්‍රව්‍ය ඉවත් කරන ආකාරය ගවේෂණය කරන්න.',
    parameter: 'Process stage', parameterSi: 'ක්‍රියාවලි අවස්ථාව', unit: '', min: 1, max: 3, initial: 2,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'වකුගඩු',en:'Kidneys'},{si:'පෙනහළු',en:'Lungs'},{si:'සම',en:'Skin'}],
  },
  reproduction: {
    title: 'Reproduction', titleSi: 'ප්‍රජනනය',
    subtitle: 'Follow gamete fusion, zygote formation and early development.', subtitleSi: 'ජන්මාණු එක්වීම, යුක්තාණුව සෑදීම සහ මුල් වර්ධන අවස්ථා අනුගමනය කරන්න.',
    parameter: 'Development stage', parameterSi: 'වර්ධන අවස්ථාව', unit: '', min: 1, max: 5, initial: 2,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'පිරිමි ජන්මාණුව',en:'Male gamete'},{si:'ගැහැණු ජන්මාණුව',en:'Female gamete'},{si:'යුක්තාණුව',en:'Zygote'},{si:'කළලය',en:'Embryo'}],
  },
  virus: {
    title: 'Virus structure and replication', titleSi: 'වෛරස ව්‍යුහය හා ප්‍රතිනිර්මාණය',
    subtitle: 'Inspect the viral genetic material, protein coat and host-cell replication stages.', subtitleSi: 'වෛරසයේ ජාන ද්‍රව්‍යය, ප්‍රෝටීන ආවරණය සහ ධාරක සෛලය තුළ ප්‍රතිනිර්මාණ අවස්ථා නිරීක්ෂණය කරන්න.',
    parameter: 'Replication stage', parameterSi: 'ප්‍රතිනිර්මාණ අවස්ථාව', unit: '', min: 1, max: 5, initial: 2,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'න්‍යෂ්ටික අම්ලය',en:'Nucleic acid'},{si:'ප්‍රෝටීන ආවරණය',en:'Protein coat'},{si:'ධාරක සෛලය',en:'Host cell'}],
  },
  'food-tests': {
    title: 'Food tests', titleSi: 'ආහාර හඳුනාගැනීමේ පරීක්ෂණ',
    subtitle: 'Compare the indicator tests used to identify starch, reducing sugars and proteins.', subtitleSi: 'පිෂ්ඨය, ඔක්සිකරණය කළ හැකි සීනි සහ ප්‍රෝටීන හඳුනාගැනීමට භාවිත කරන දර්ශක පරීක්ෂණ සසඳන්න.',
    parameter: 'Test stage', parameterSi: 'පරීක්ෂණ අවස්ථාව', unit: '', min: 1, max: 3, initial: 1,
    readout: (v) => `Test ${Math.round(v)}`,
    parts: [{si:'අයඩීන් ද්‍රාවණය',en:'Iodine solution'},{si:'බෙනඩික්ට් ද්‍රාවණය',en:'Benedict’s solution'},{si:'බියුරට් පරීක්ෂණය',en:'Biuret test'}],
  },
  sodium: {
    title: 'Reaction of sodium with water', titleSi: 'සෝඩියම් ජලය සමඟ ප්‍රතික්‍රියාව',
    subtitle: 'Observe the controlled model of sodium reacting with water and releasing hydrogen.', subtitleSi: 'සෝඩියම් ජලය සමඟ ප්‍රතික්‍රියා කර හයිඩ්‍රජන් නිදහස් කරන ආකාරය ආකෘතියෙන් නිරීක්ෂණය කරන්න.',
    parameter: 'Reaction progress', parameterSi: 'ප්‍රතික්‍රියා ප්‍රගතිය', unit: '%', min: 0, max: 100, initial: 35,
    readout: (v) => `${Math.round(v)}%`,
    parts: [{si:'සෝඩියම්',en:'Sodium'},{si:'ජලය',en:'Water'},{si:'හයිඩ්‍රජන්',en:'Hydrogen'}],
  },
  fungus: {
    title: 'Fungal structure', titleSi: 'දිලීර ව්‍යුහය',
    subtitle: 'Explore the hyphae, mycelium and spore-bearing structures of a fungus.', subtitleSi: 'දිලීරයක හයිෆා, මයිසීලියම සහ බීජාණු දරන ව්‍යුහ ගවේෂණය කරන්න.',
    parameter: 'Growth stage', parameterSi: 'වර්ධන අවස්ථාව', unit: '', min: 1, max: 5, initial: 3,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'හයිෆා',en:'Hyphae'},{si:'මයිසීලියම',en:'Mycelium'},{si:'බීජාණු',en:'Spores'}],
  },
  'plant-propagation': {
    title: 'Vegetative propagation', titleSi: 'ශාකමය ප්‍රචාරණය',
    subtitle: 'See how new plants can develop from stems, roots or leaves.', subtitleSi: 'කඳ, මුල් හෝ පත්‍ර මඟින් නව ශාක ඇති වන ආකාරය බලන්න.',
    parameter: 'Propagation stage', parameterSi: 'ප්‍රචාරණ අවස්ථාව', unit: '', min: 1, max: 5, initial: 3,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'කඳ',en:'Stem'},{si:'මුල',en:'Root'},{si:'පත්‍රය',en:'Leaf'},{si:'නව පැළය',en:'New plant'}],
  },
  flower: {
    title: 'Structure of a flower', titleSi: 'මලක ව්‍යුහය',
    subtitle: 'Inspect the main flower parts involved in reproduction.', subtitleSi: 'ප්‍රජනනයට සම්බන්ධ මලක ප්‍රධාන කොටස් නිරීක්ෂණය කරන්න.',
    parameter: 'Magnification', parameterSi: 'විශාලනය', unit: '×', min: 1, max: 6, initial: 3,
    readout: (v) => `${v.toFixed(1)}×`,
    parts: [{si:'මණි පත්‍ර',en:'Sepals'},{si:'පුෂ්ප පත්‍ර',en:'Petals'},{si:'කේසර',en:'Stamens'},{si:'ගර්භක',en:'Pistil'}],
  },
  germination: {
    title: 'Seed germination', titleSi: 'බීජ ප්‍රරෝහණය',
    subtitle: 'Follow the emergence of the radicle and plumule as a seed germinates.', subtitleSi: 'බීජයක් ප්‍රරෝහණය වන විට මූලිකාව සහ අංකුරිකාව මතුවන අයුරු අනුගමනය කරන්න.',
    parameter: 'Germination stage', parameterSi: 'ප්‍රරෝහණ අවස්ථාව', unit: '', min: 1, max: 6, initial: 2,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'බීජාවරණය',en:'Seed coat'},{si:'මූලිකාව',en:'Radicle'},{si:'අංකුරිකාව',en:'Plumule'},{si:'බීජ පත්‍ර',en:'Cotyledons'}],
  },
  buoyancy: {
    title: 'Buoyancy and Archimedes’ principle', titleSi: 'උත්ප්ලාවකතාව හා ආකිමිඩීස් නියමය',
    subtitle: 'Observe the upthrust on an immersed object and the displaced liquid.', subtitleSi: 'ද්‍රවයක ගිල්වූ වස්තුවක් මත ඇති උඩුකුරු තෙරපුම සහ විස්ථාපිත ද්‍රවය නිරීක්ෂණය කරන්න.',
    parameter: 'Immersion depth', parameterSi: 'ගිල්වූ ගැඹුර', unit: 'cm', min: 1, max: 10, initial: 5,
    readout: (v) => `${Math.round(v)} cm`,
    parts: [{si:'වස්තුව',en:'Object'},{si:'විස්ථාපිත ද්‍රවය',en:'Displaced liquid'},{si:'උඩුකුරු තෙරපුම',en:'Upthrust'}],
  },
  conductivity: {
    title: 'Electrical conductivity', titleSi: 'විද්‍යුත් සන්නායකතාව',
    subtitle: 'Explore how a conducting material completes a simple electric circuit.', subtitleSi: 'සන්නායක ද්‍රව්‍යයක් සරල විද්‍යුත් පරිපථයක් සම්පූර්ණ කරන ආකාරය ගවේෂණය කරන්න.',
    parameter: 'Applied voltage', parameterSi: 'යෙදූ විභව අන්තරය', unit: 'V', min: 1, max: 12, initial: 6,
    readout: (v) => `${Math.round(v)} V`,
    parts: [{si:'බැටරිය',en:'Battery'},{si:'සන්නායකය',en:'Conductor'},{si:'විදුලි බුබුළ',en:'Bulb'}],
  },
  'plant-response': {
    title: 'Plant responses to stimuli', titleSi: 'උද්දීප්‍ය සඳහා ශාක ප්‍රතිචාර',
    subtitle: 'Observe how a plant responds when it receives a stimulus.', subtitleSi: 'උද්දීප්‍යයක් ලැබුණු විට ශාකයක් ප්‍රතිචාර දක්වන ආකාරය නිරීක්ෂණය කරන්න.',
    parameter: 'Response stage', parameterSi: 'ප්‍රතිචාර අවස්ථාව', unit: '', min: 1, max: 4, initial: 2,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'උද්දීප්‍යය',en:'Stimulus'},{si:'සංවේදී කොටස',en:'Sensitive part'},{si:'ප්‍රතිචාරය',en:'Response'}],
  },
  phototropism: {
    title: 'Phototropism', titleSi: 'ප්‍රභානුනමනය',
    subtitle: 'See how a growing shoot bends towards a light source.', subtitleSi: 'වැඩෙන අංකුරයක් ආලෝක ප්‍රභවය දෙසට නැමෙන ආකාරය බලන්න.',
    parameter: 'Light direction', parameterSi: 'ආලෝක දිශාව', unit: '°', min: -60, max: 60, initial: 25,
    readout: (v) => `${Math.round(v)}°`,
    parts: [{si:'ආලෝක ප්‍රභවය',en:'Light source'},{si:'වර්ධනය වන අංකුරය',en:'Growing shoot'},{si:'ඔක්සින්',en:'Auxin'}],
  },
  'plant-growth': {
    title: 'Plant growth', titleSi: 'ශාක වර්ධනය',
    subtitle: 'Explore changes in roots, stems and leaves during plant growth.', subtitleSi: 'ශාක වර්ධනයේදී මුල්, කඳ සහ පත්‍රවල සිදුවන වෙනස්කම් ගවේෂණය කරන්න.',
    parameter: 'Growth stage', parameterSi: 'වර්ධන අවස්ථාව', unit: '', min: 1, max: 8, initial: 4,
    readout: (v) => `Stage ${Math.round(v)}`,
    parts: [{si:'මුල් පද්ධතිය',en:'Root system'},{si:'කඳ',en:'Stem'},{si:'පත්‍ර',en:'Leaves'}],
  },
  human: {
    title: 'Human body processes', titleSi: 'මානව දේහ ක්‍රියාවලි',
    subtitle: 'Explore a simplified 3D view of organs and blood circulation.', subtitleSi: 'අවයව සහ රුධිර සංසරණය දැක්වෙන සරල ත්‍රිමාණ ආකෘතියක් ගවේෂණය කරන්න.',
    parameter: 'Heart rate', parameterSi: 'හෘද ස්පන්දන වේගය', unit: 'bpm', min: 50, max: 140, initial: 76,
    readout: (v) => `${Math.round(v)} bpm`,
    parts: [{si:'හෘදය',en:'Heart'},{si:'පෙනහළු',en:'Lungs'},{si:'රුධිර වාහිනී',en:'Blood vessels'},{si:'වකුගඩු',en:'Kidneys'}],
  },
};

function sceneFor(item: Practical | null): SceneKind {
  if (!item) return 'atom';
  const map: Record<string, SceneKind> = {
    'g10-1': 'living-chemistry', 'g10-2': 'linear', 'g10-3': 'atom', 'g10-4': 'newton',
    'g10-5': 'friction', 'g10-6': 'cell', 'g10-7': 'mole', 'g10-8': 'life',
    'g10-9': 'resultant', 'g10-10': 'bond', 'g10-11': 'moment', 'g10-12': 'equilibrium',
    'g10-13': 'life', 'g10-14': 'continuity', 'g10-15': 'pressure', 'g10-16': 'matter',
    'g10-17': 'reaction',
    'g11-1': 'tissue', 'g11-2': 'photosynthesis', 'g11-3': 'separation',
    'g11-4': 'waves', 'g11-5': 'optics', 'g11-6': 'human',
  };
  return map[item.id] || (item.subject === 'Biology' ? 'life' : item.subject === 'Chemistry' ? 'reaction' : 'linear');
}

export default function SimulationLab({ item, lang }: Props) {
  const kind = useMemo(() => sceneFor(item), [item]);
  const info = sceneInfo[kind];
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [value, setValue] = useState(info.initial);
  const [resetKey, setResetKey] = useState(0);

  const localTitle = lang === 'si' ? 'සජීවී ත්‍රිමාණ සමාකරණය' : 'LIVE 3D SCIENCE MODEL';
  const localDescription = lang === 'si'
    ? 'පෙළපොතේ සංකල්පය අනුව සරල කළ ත්‍රිමාණ ආකෘතියකි. මිනුම් පරිමාණයට නොවේ.'
    : 'A simplified 3D model aligned to the textbook concept; dimensions are not to scale.';
  const controlText = lang === 'si' ? 'සමාකරණ පාලක' : 'MODEL CONTROLS';

  const reset = () => {
    setValue(info.initial);
    setSpeed(1);
    setRunning(true);
    setResetKey((key) => key + 1);
  };

  return (
    <section className="native-sim-panel science-3d-panel" aria-label={lang === 'si' ? 'ත්‍රිමාණ විද්‍යා සමාකරණය' : 'Three-dimensional science simulation'}>
      <div className="native-sim-heading">
        <div>
          <div className="native-sim-kicker"><span className="native-sim-live" />{localTitle}<span className="native-sim-react-tag">WEBGL · 3D</span></div>
          <h2>{lang === 'si' ? info.titleSi : info.title}</h2>
          <p>{lang === 'si' ? info.subtitleSi : info.subtitle}</p>
        </div>
        <div className="native-sim-status"><Sparkles size={15}/><span>{running ? (lang === 'si' ? 'සජීවීව' : 'ANIMATING') : (lang === 'si' ? 'නවතා ඇත' : 'PAUSED')}</span></div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={`${kind}-${resetKey}`} className="native-sim-stage science-3d-stage" initial={{ opacity: 0, y: 8, scale: .99 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .38 }}>
          <div className="native-sim-corner native-sim-corner-a">SCILAB / 3D MODEL ENGINE</div>
          <div className="native-sim-corner native-sim-corner-b">{item ? `GRADE ${item.grade} · ${item.subject.toUpperCase()}` : 'SCIENCE MODEL'}</div>
          <Science3DScene kind={kind} value={value} running={running} speed={speed} hint={lang === 'si' ? 'ඇද කරකවන්න · scroll කර විශාල කරන්න' : 'DRAG TO ROTATE · SCROLL TO ZOOM'} ariaLabel={lang === 'si' ? 'ත්‍රිමාණ විද්‍යා ආකෘතිය. ඇද කරකවා scroll මඟින් විශාල කරන්න.' : 'Interactive three-dimensional science model. Drag to rotate and scroll to zoom.'} />
          <div className="native-sim-stage-footer"><span><Move3D size={13}/> {lang === 'si' ? 'මවුසය ඇද කරකවන්න · scroll කර විශාල කරන්න' : 'Drag to rotate · scroll to zoom'}</span><span>{info.readout(value)}</span></div>
        </motion.div>
      </AnimatePresence>

      <div className="science-3d-parts" aria-label={lang === 'si' ? 'ආකෘතියේ කොටස්' : 'Model parts'}>
        {info.parts.map((part) => <span key={`${part.en}-${part.si}`}><i />{lang === 'si' ? part.si : part.en}<small>{lang === 'si' ? part.en : part.si}</small></span>)}
      </div>

      <div className="native-sim-controls-wrap">
        <div className="native-sim-control-actions">
          <div className="native-sim-play-group">
            <button className="native-sim-play" onClick={() => setRunning((current) => !current)} aria-label={running ? 'Pause simulation' : 'Play simulation'}>
              {running ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}
              {running ? (lang === 'si' ? 'නවත්වන්න' : 'Pause') : (lang === 'si' ? 'ආරම්භ කරන්න' : 'Play')}
            </button>
            <button className="native-sim-reset" onClick={reset} aria-label="Reset simulation"><RotateCcw size={15}/><span>{lang === 'si' ? 'නැවත සකසන්න' : 'Reset'}</span></button>
          </div>
          <label className="native-sim-speed"><Gauge size={14}/><span>{lang === 'si' ? 'වේගය' : 'Speed'}</span><select value={speed} onChange={(event: ChangeEvent<HTMLSelectElement>) => setSpeed(Number(event.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>
        </div>
        <div className="native-sim-slider-row">
          <label htmlFor="native-sim-value"><span><ZoomIn size={14}/>{lang === 'si' ? info.parameterSi : info.parameter}</span><strong>{info.readout(value)}</strong></label>
          <input id="native-sim-value" type="range" min={info.min} max={info.max} step={info.step || 1} value={value} onChange={(event: ChangeEvent<HTMLInputElement>) => setValue(Number(event.target.value))} style={{ '--sim-slider-progress': `${(value - info.min) / (info.max - info.min) * 100}%` } as CSSProperties & { '--sim-slider-progress': string }}/>
          <div className="native-sim-scale"><span>{info.min} {info.unit}</span><span>{info.max} {info.unit}</span></div>
        </div>
        <div className="native-sim-footnote"><Activity size={13}/><span>{localDescription}</span><span className="native-sim-control-kicker">{controlText}</span></div>
      </div>
    </section>
  );
}
