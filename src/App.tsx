import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import {
  Activity, ArrowDownRight, ArrowRight, Atom, Beaker, Check,
  CircleHelp, FlaskConical, Layers3, Leaf,
  Menu, Microscope, Moon, RotateCcw, Search, ShieldCheck, Sparkles,
  Sun, Waves, X, Zap,
} from 'lucide-react';
import { practicals, type Practical } from './data';
import Science3DScene, { type SceneKind } from './components/Science3DScene';
import SciLabMark from './components/SciLabMark';
const TitrationBench = lazy(() => import('./bench/practicals/titration/TitrationBench'));
const StudentPracticalWorkbench = lazy(() => import('./components/StudentPracticalWorkbench'));
import './components/curriculum.css';

type Page = 'home' | 'practicals' | 'progress' | 'about' | 'lab10' | 'lab11' | 'titration';
type Lang = 'en' | 'si';
type Subject = 'All' | 'Biology' | 'Chemistry' | 'Physics';

const STORE = {
  started: 'scilab-react-progress-v2',
  theme: 'scilab-react-theme-v2',
  language: 'scilab-react-language-v2',
};

const copy = {
  en: {
    navHome: 'Overview', navLibrary: 'Practicals', navProgress: 'My progress', navAbout: 'About',
    heroEyebrow: 'THE VIRTUAL SCIENCE LABORATORY', heroTitleA: 'Science becomes', heroTitleB: 'something you can see.',
    heroBody: 'Explore the science behind every experiment through immersive visual simulations, guided practicals and beautifully clear explanations.',
    explore10: 'Explore Grade 10', explore11: 'Enter Grade 11 lab',
    modules: 'learning modules', activities: 'guided activities', grades: 'school grades',
    labReady: 'LAB READY', liveModels: 'Interactive models',
    learningSpaces: 'Choose your learning space', learningCopy: 'Two grades. One connected laboratory. Find a practical and explore it at your own pace.',
    grade10: 'Grade 10 Science', grade11: 'Grade 11 Science',
    grade10Copy: 'Explore 17 lesson groups with practical activities, experiment records and step-by-step visual simulations.',
    grade11Copy: 'Work through 6 practical modules and observe living structures, physical behaviour and laboratory methods.',
    openCollection: 'Open collection', viewAll: 'View all practicals',
    libraryTitle: 'The practical library', libraryCopy: 'Search the Sinhala-medium collection, filter by grade or subject, and open a guided virtual lab.',
    search: 'Search lessons or topics…', allGrades: 'All grades', allSubjects: 'All subjects',
    noResults: 'No matching practicals', noResultsCopy: 'Try another search term or change the filters.',
    openLab: 'Open lab', explored: 'Explored',
    progressTitle: 'Your learning record', progressCopy: 'Your practical activity is stored on this device. Continue where you left off.',
    started: 'Started modules', total: 'Total modules', remaining: 'Not yet explored', coverage: 'Learning coverage',
    reset: 'Reset progress', resetConfirm: 'Reset all saved SciLab progress on this device?', resetDone: 'Your local progress has been reset.',
    aboutTitle: 'Make practical science easier to explore.', aboutCopy: 'SciLab LK is a digital learning space for Sri Lankan Grade 10 and Grade 11 students, bringing school science practicals to life through guided steps and interactive visual simulations.',
    mission: 'Our aim', missionCopy: 'Help students revisit practical steps, observe what happens and build understanding before or after the school laboratory.',
    safety: 'Science safety comes first', safetyCopy: 'Simulations are learning aids. Experiments involving chemicals, flames, sharp tools, glassware or electricity must only be carried out under a teacher’s supervision.',
    labNote: 'The virtual lab preserves the original Sinhala practical instructions and interactive stages.', backLibrary: 'Back to practicals',
    subject: 'Subject', grade: 'Grade', all: 'All',
  },
  si: {
    navHome: 'ප්‍රධාන පිටුව', navLibrary: 'ප්‍රායෝගික', navProgress: 'මගේ ප්‍රගතිය', navAbout: 'අප ගැන',
    heroEyebrow: 'අන්තර්ක්‍රියාකාරී විද්‍යාගාරය', heroTitleA: 'විද්‍යාව දැන්', heroTitleB: 'දැකලා ඉගෙනගන්න.',
    heroBody: 'සජීවී දෘශ්‍ය සමාකරණ, මඟපෙන්වන ප්‍රායෝගික සහ පැහැදිලි විස්තර සමඟ සෑම පරීක්ෂණයකම විද්‍යාව ගවේෂණය කරන්න.',
    explore10: '10 ශ්‍රේණියට පිවිසෙන්න', explore11: '11 ශ්‍රේණියේ විද්‍යාගාරය',
    modules: 'අධ්‍යයන මොඩියුල', activities: 'මඟපෙන්වන ක්‍රියාකාරකම්', grades: 'ශ්‍රේණි',
    labReady: 'විද්‍යාගාරය සූදානම්', liveModels: 'අන්තර්ක්‍රියාකාරී ආකෘති',
    learningSpaces: 'ඔබේ අධ්‍යයන අවකාශය තෝරන්න', learningCopy: 'ශ්‍රේණි දෙකක්. එකම විද්‍යාගාරයක්. ප්‍රායෝගිකයක් තෝරාගෙන ඔබේ වේගයෙන් ගවේෂණය කරන්න.',
    grade10: '10 ශ්‍රේණිය විද්‍යාව', grade11: '11 ශ්‍රේණිය විද්‍යාව',
    grade10Copy: 'පාඩම් 17ක්, ප්‍රායෝගික ක්‍රියාකාරකම් සහ පියවරෙන් පියවර දෘශ්‍ය සමාකරණ ගවේෂණය කරන්න.',
    grade11Copy: 'ප්‍රායෝගික මොඩියුල 6ක් ඔස්සේ ජීව ව්‍යුහ, භෞතික හැසිරීම් සහ පරීක්ෂණ ක්‍රම අධ්‍යයනය කරන්න.',
    openCollection: 'පාඩම් එකතුව විවෘත කරන්න', viewAll: 'සියලු ප්‍රායෝගික බලන්න',
    libraryTitle: 'ප්‍රායෝගික පාඩම් එකතුව', libraryCopy: 'සිංහල මාධ්‍ය පාඩම් සොයන්න, ශ්‍රේණිය හෝ විෂය අනුව පෙරහන් කර විද්‍යාගාරයට පිවිසෙන්න.',
    search: 'පාඩම් හෝ මාතෘකා සොයන්න…', allGrades: 'සියලු ශ්‍රේණි', allSubjects: 'සියලු විෂයයන්',
    noResults: 'ගැළපෙන පාඩම් හමු නොවීය', noResultsCopy: 'වෙනත් වචනයක් සොයන්න හෝ පෙරහන් වෙනස් කරන්න.',
    openLab: 'විද්‍යාගාරය', explored: 'ගවේෂණය කර ඇත',
    progressTitle: 'ඔබගේ අධ්‍යයන වාර්තාව', progressCopy: 'ඔබගේ ප්‍රායෝගික ක්‍රියාකාරකම් මෙම උපාංගයේ සුරැකේ.',
    started: 'ආරම්භ කළ මොඩියුල', total: 'මුළු මොඩියුල', remaining: 'තවම ගවේෂණය කර නැත', coverage: 'අධ්‍යයන ප්‍රගතිය',
    reset: 'ප්‍රගතිය මකන්න', resetConfirm: 'මෙම උපාංගයේ සුරැකි සියලු ප්‍රගති දත්ත මකන්නද?', resetDone: 'ඔබගේ ප්‍රගති දත්ත මකා ඇත.',
    aboutTitle: 'විද්‍යා ප්‍රායෝගික ඉගෙනීම තවත් පහසු කරමු.', aboutCopy: 'SciLab LK යනු ශ්‍රී ලාංකික 10 සහ 11 ශ්‍රේණි සිසුන් සඳහා මඟපෙන්වන පියවර සහ අන්තර්ක්‍රියාකාරී සමාකරණ සමඟ විද්‍යා ප්‍රායෝගික ජීවමාන කරන ඩිජිටල් ඉගෙනුම් අවකාශයකි.',
    mission: 'අපගේ අරමුණ', missionCopy: 'පාසල් විද්‍යාගාරයට පෙර හෝ පසු ප්‍රායෝගික පියවර නැවත අධ්‍යයනය කිරීමට සහ නිරීක්ෂණ හරහා අවබෝධය ගොඩනැගීමට සහාය වීම.',
    safety: 'විද්‍යා ආරක්ෂාව පළමුව', safetyCopy: 'මෙම සමාකරණ ඉගෙනුම් ආධාරක පමණි. රසායන ද්‍රව්‍ය, ගිනිදැල්, තියුණු උපකරණ, වීදුරු භාණ්ඩ හෝ විදුලිය සම්බන්ධ පරීක්ෂණ ගුරුවරයෙකුගේ අධීක්ෂණයෙන් පමණක් සිදු කළ යුතුය.',
    labNote: 'මුල් සිංහල ප්‍රායෝගික උපදෙස් සහ අන්තර්ක්‍රියාකාරී අදියර මෙම විද්‍යාගාරය තුළ පවත්වා ඇත.',
    backLibrary: 'ප්‍රායෝගික වෙත ආපසු', subject: 'විෂය', grade: 'ශ්‍රේණිය', all: 'සියල්ල',
  },
} satisfies Record<Lang, Record<string, string>>;

const subjectTone: Record<Practical['subject'], string> = {
  Biology: 'biology', Chemistry: 'chemistry', Physics: 'physics',
};

function loadStarted(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORE.started) || '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

function cn(...parts: Array<string | false | null | undefined>) { return parts.filter(Boolean).join(' '); }

type EmbeddedScene = { id: string; host: HTMLElement; kind: SceneKind; value: number; label: string };
type SceneRecord = EmbeddedScene & { total: number; grade11Dynamic?: boolean };

function grade10Kind(lesson: number, activity: number): SceneKind {
  // Match each practical to its own 3D apparatus/model.
  if (lesson === 1) return 'food-tests';
  if (lesson === 3) return activity === 1 ? 'sodium' : 'atom';
  if (lesson === 10) return activity === 3 ? 'conductivity' : 'bond';
  if (lesson === 13) return activity === 2 ? 'fungus' : 'life';
  if (lesson === 14) {
    if (activity <= 3) return 'plant-propagation';
    return activity === 4 ? 'flower' : 'germination';
  }
  if (lesson === 15) return activity === 4 ? 'buoyancy' : 'pressure';
  if (lesson === 16) return activity === 1 ? 'matter' : 'reaction';
  const kinds: Record<number, SceneKind> = {
    2: 'linear', 4: 'newton', 5: 'friction', 6: 'cell', 7: 'mole',
    9: 'resultant', 11: 'moment', 12: 'equilibrium', 17: 'reaction',
  };
  return kinds[lesson] || 'life';
}

function grade11Kind(group: number): SceneKind {
  // Grade 11's practical viewer stores the six lesson groups as 0–5.
  switch (group) {
    case 0: return 'tissue';
    case 1: return 'photosynthesis';
    case 2: return 'separation';
    case 3: return 'waves';
    case 4: return 'optics';
    default: return 'human';
  }
}

function sceneProgressValue(kind: SceneKind, step: number, total: number): number {
  const progress = total > 1 ? Math.max(0, Math.min(1, step / (total - 1))) : 0;
  if (['reproduction', 'virus', 'food-tests', 'sodium', 'fungus', 'plant-propagation', 'flower', 'germination', 'buoyancy', 'conductivity', 'plant-response', 'phototropism', 'plant-growth'].includes(kind)) return progress * 4;
  if (kind === 'cell' || kind === 'tissue') return 1 + progress * 2.2;
  if (kind === 'atom') return 1 + progress * 4;
  if (kind === 'mole') return 0.3 + progress * 0.4;
  if (kind === 'life') return 2 + progress * 2;
  if (kind === 'resultant' || kind === 'optics') return 15 + progress * 65;
  if (kind === 'bond') return 1 + progress * 4;
  if (kind === 'moment' || kind === 'equilibrium' || kind === 'pressure') return 15 + progress * 70;
  if (kind === 'waves') return 0.7 + progress * 2;
  if (kind === 'continuity') return 0.5 + progress * 2;
  if (kind === 'linear' || kind === 'newton' || kind === 'friction') return 1 + progress * 4;
  return 20 + progress * 60;
}

function HeroArtwork() {
  return (
    <div className="hero-art hero-art-3d" aria-label="Interactive 3D science model">
      <div className="art-halo" />
      <div className="art-orbit orbit-one"><span /><span /><span /></div>
      <div className="art-orbit orbit-two"><span /><span /></div>
      <div className="art-orbit orbit-three"><span /></div>
      <div className="art-particle particle-a" /><div className="art-particle particle-b" /><div className="art-particle particle-c" />
      <Science3DScene kind="living-chemistry" value={2} running speed={0.58} className="hero-3d-scene" />
      <div className="art-caption"><span className="live-dot" /> INTERACTIVE 3D LAB <b>MODEL ACTIVE</b></div>
      <div className="art-label label-top"><Atom size={15}/> MOLECULAR STRUCTURE</div>
      <div className="art-label label-bottom"><Waves size={15}/> DRAG TO ROTATE</div>
    </div>
  );
}

function App() {
  const [page, setPage] = useState<Page>(() => {
    const hash = window.location.hash.replace('#', '') as Page;
    return ['home', 'practicals', 'progress', 'about', 'lab10', 'lab11', 'titration'].includes(hash) ? hash : 'home';
  });
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(STORE.language) === 'en' ? 'en' : 'si'));
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem(STORE.theme) === 'light' ? 'light' : 'dark'));
  const [started, setStarted] = useState<string[]>(loadStarted);
  const [query, setQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'all' | '10' | '11'>('all');
  const [subjectFilter, setSubjectFilter] = useState<Subject>('All');
  const [activePractical, setActivePractical] = useState<Practical | null>(() =>
    practicals.find((item) => item.id === started[0] &&
      ((page === 'lab10' && item.grade === 10) || (page === 'lab11' && item.grade === 11))) ?? (page === 'lab10' || page === 'lab11' ? practicals.find(item => item.grade === (page === 'lab10' ? 10 : 11)) ?? null : null)
  );
  const [legacyOpen, setLegacyOpen] = useState(false);
  const [teacherReady, setTeacherReady] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState('');
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameEpoch, setFrameEpoch] = useState(0);
  const [embeddedScenes, setEmbeddedScenes] = useState<EmbeddedScene[]>([]);
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('light-mode', theme === 'light');
    document.documentElement.classList.toggle('dark-mode', theme === 'dark');
    localStorage.setItem(STORE.theme, theme);
  }, [theme]);
  useEffect(() => { localStorage.setItem(STORE.language, lang); document.documentElement.lang = lang === 'si' ? 'si' : 'en'; }, [lang]);
  useEffect(() => { localStorage.setItem(STORE.started, JSON.stringify(started)); }, [started]);
  useEffect(() => {
    const doc = frameRef.current?.contentDocument;
    if (doc) doc.documentElement.dataset.theme = theme;
  }, [theme, page]);
  useEffect(() => {
    document.title = page === 'titration' ? 'Titration Bench — SciLab LK' : page === 'lab10' ? 'Grade 10 Lab — SciLab LK' : page === 'lab11' ? 'Grade 11 Lab — SciLab LK' : page === 'practicals' ? 'Practicals — SciLab LK' : page === 'progress' ? 'Progress — SciLab LK' : page === 'about' ? 'About — SciLab LK' : 'SciLab LK — Virtual Science Laboratory';
  }, [page]);
  useEffect(() => {
    const onHash = () => {
      const next = window.location.hash.replace('#', '') as Page;
      if (['home', 'practicals', 'progress', 'about', 'lab10', 'lab11', 'titration'].includes(next)) setPage(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((next: Page) => {
    setPage(next); setMobileMenu(false);
    if (window.location.hash !== `#${next}`) window.history.pushState(null, '', `#${next}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (page !== 'lab10' && page !== 'lab11') return;
    const grade = page === 'lab10' ? 10 : 11;
    if (activePractical?.grade !== grade) {
      setActivePractical(practicals.find(item => item.grade === grade) ?? null);
      setLegacyOpen(false);
    }
  }, [page, activePractical]);

  const markStarted = useCallback((id: string) => {
    setStarted((prev) => prev[0] === id ? prev : [id, ...prev.filter((entry) => entry !== id)]);
  }, []);

  const openPractical = useCallback((item: Practical) => {
    setActivePractical(item);
    setLegacyOpen(false);
    setTeacherReady(false);
    markStarted(item.id);
    navigate(item.grade === 10 ? 'lab10' : 'lab11');
  }, [markStarted, navigate]);

  const filtered = useMemo(() => practicals.filter((item) => {
    const matchGrade = gradeFilter === 'all' || String(item.grade) === gradeFilter;
    const matchSubject = subjectFilter === 'All' || item.subject === subjectFilter;
    const q = query.trim().toLocaleLowerCase();
    const matchQuery = !q || `${item.title} ${item.english} ${item.subject} grade ${item.grade}`.toLocaleLowerCase().includes(q);
    return matchGrade && matchSubject && matchQuery;
  }), [gradeFilter, subjectFilter, query]);

  const openCollection = (grade: 'all' | '10' | '11' = 'all') => {
    setGradeFilter(grade); setSubjectFilter('All'); setQuery(''); navigate('practicals');
  };

  const frameReady = useCallback(() => {
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!doc?.body) return;

    // Keep the legacy Sinhala lab material and its embedded simulation engine intact,
    // while applying this edition's visual finish inside the same-origin frame.
    doc.documentElement.dataset.theme = theme;
    if (!doc.getElementById('scilab-react-polish')) {
      const style = doc.createElement('style');
      style.id = 'scilab-react-polish';
      style.textContent = `
        :root{--scilab-react-teal:#42dfc4;--scilab-react-blue:#66c8ff;--scilab-react-shadow:0 18px 54px rgba(5,28,36,.14)}
        body{background:radial-gradient(ellipse at 85% 0%,rgba(59,220,198,.10),transparent 34%),var(--bg,#eef4f2)!important}
        #site-layout{max-width:1740px!important;gap:22px!important;padding:22px!important}
        #site-menu{border:1px solid rgba(93,170,171,.22)!important;border-radius:24px!important;box-shadow:var(--scilab-react-shadow)!important;backdrop-filter:blur(18px)!important}
        #site-content{min-width:0!important}
        #grade10-practical-complete>h2{font-size:clamp(1.3rem,2.4vw,2rem)!important;letter-spacing:-.035em!important}
        .g10-lab-chapter{border:1px solid rgba(93,170,171,.22)!important;border-radius:22px!important;overflow:hidden!important;box-shadow:0 12px 36px rgba(10,45,53,.07)!important;transition:transform .28s ease,box-shadow .28s ease!important}
        .g10-lab-chapter:hover{transform:translateY(-2px)!important;box-shadow:0 20px 44px rgba(10,45,53,.12)!important}
        .g10-lab-activity{border-radius:18px!important;border:1px solid rgba(80,150,156,.20)!important;box-shadow:0 14px 34px rgba(8,35,44,.07)!important}
        .g10-sim{border:1px solid rgba(68,185,177,.25)!important;border-radius:22px!important;overflow:hidden!important;box-shadow:0 18px 48px rgba(7,39,47,.10)!important}
        .g10-sim-stage,.g10-sim-illustration{position:relative!important;background:radial-gradient(ellipse at 50% 45%,rgba(56,223,194,.18),transparent 62%),linear-gradient(145deg,rgba(10,44,53,.045),rgba(63,163,193,.08))!important;border-radius:18px!important;overflow:hidden!important}
        .g10-sim-illustration{min-height:230px!important;aspect-ratio:600/310!important;overflow:hidden!important;background:#09232d!important}
        .scilab-3d-host{position:relative!important;display:block!important;width:100%!important;height:100%!important;min-height:inherit!important;overflow:hidden!important;border-radius:inherit!important;background:#09232d!important}
        .scilab-3d-host .science-3d-viewport{position:relative!important;width:100%!important;height:100%!important;min-height:inherit!important;overflow:hidden!important;isolation:isolate!important;border-radius:inherit!important;background:radial-gradient(ellipse at 50% 32%,#18495a 0%,#0c2d39 58%,#071c26 100%)!important}
        .scilab-3d-host .science-3d-canvas{display:block!important;width:100%!important;height:100%!important;min-height:inherit!important;touch-action:none!important;cursor:grab!important;outline:none!important}
        .scilab-3d-host .science-3d-hint{position:absolute!important;right:12px!important;bottom:10px!important;z-index:2!important;padding:5px 9px!important;border:1px solid rgba(190,235,241,.2)!important;border-radius:20px!important;background:rgba(4,19,27,.62)!important;color:#c6e5e8!important;font:600 10px/1.3 system-ui,sans-serif!important;letter-spacing:.04em!important;pointer-events:none!important}
        .scilab-3d-host .science-3d-error{position:absolute!important;inset:12px!important;display:grid!important;place-items:center!important;padding:14px!important;border-radius:12px!important;background:#1a2c34!important;color:#ffd7c8!important;font:600 13px/1.6 system-ui,sans-serif!important;text-align:center!important}
        .scilab-3d-stage{position:relative!important;display:block!important;width:100%!important;height:clamp(240px,38vw,330px)!important;min-height:240px!important;margin:10px 0!important;overflow:hidden!important;border:1px solid rgba(75,155,160,.22)!important;border-radius:17px!important;background:#09232d!important;isolation:isolate!important}
        .scilab-3d-stage>.scilab-3d-host{position:absolute!important;inset:0!important;height:100%!important;min-height:0!important}
        .scilab-3d-original-hidden{position:absolute!important;left:-10000px!important;top:0!important;width:1px!important;height:1px!important;max-width:1px!important;max-height:1px!important;overflow:hidden!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;clip-path:inset(50%)!important}
        #s.scilab-3d-host{height:clamp(280px,42vw,430px)!important;min-height:280px!important;margin:14px 0!important;border:1px solid rgba(75,155,160,.22)!important;border-radius:20px!important;background:#09232d!important;overflow:hidden!important}
        #s.scilab-3d-host .science-3d-viewport{height:100%!important;min-height:280px!important}
        .g10-sim-illustration.g10-animated-visual{min-height:230px!important}
        @media(max-width:650px){.g10-sim-illustration{min-height:205px!important}.scilab-3d-stage{height:260px!important;min-height:240px!important}#s.scilab-3d-host{height:300px!important;min-height:280px!important}}
        .g10-sim-controls button,.g10-lab-print,.g10-tool-button{transition:transform .2s ease,box-shadow .2s ease,filter .2s ease!important}
        .g10-sim-controls button:hover,.g10-lab-print:hover,.g10-tool-button:hover{transform:translateY(-2px)!important;filter:brightness(1.06)!important;box-shadow:0 8px 24px rgba(29,166,153,.18)!important}
        #app{max-width:1680px!important;margin:0 auto!important;padding:clamp(12px,2vw,28px)!important}
        .app{gap:22px!important;align-items:stretch!important}
        .app>aside{border-radius:24px!important;box-shadow:var(--scilab-react-shadow)!important}
        .app>div>section{border:1px solid rgba(93,170,171,.18)!important;border-radius:26px!important;box-shadow:var(--scilab-react-shadow)!important;overflow:hidden!important}
        #s{border-radius:22px!important;background:radial-gradient(ellipse at 50% 55%,rgba(58,217,191,.12),transparent 68%),linear-gradient(145deg,rgba(10,40,50,.045),rgba(82,167,212,.08))!important;filter:drop-shadow(0 12px 20px rgba(24,127,143,.12))}
        #panel{border-radius:20px!important}
        #nav button,#pick button,#next,#re{transition:transform .2s ease,box-shadow .2s ease!important}
        #nav button:hover,#pick button:hover,#next:hover,#re:hover{transform:translateY(-2px)!important}
        @media(max-width:800px){#site-layout{grid-template-columns:1fr!important;padding:10px!important}.app{grid-template-columns:1fr!important}.app>aside{max-height:240px!important;overflow:auto!important}}
        /* Vibrant AP-LAB inspired palette for the original embedded practicals. */
        :root{--scilab-pink:#ff79c8;--scilab-purple:#b58cff;--scilab-cyan:#62cfff;--scilab-gold:#ffd78a;--scilab-ink:#fbf8ff;--scilab-muted:#c0bee2;--scilab-panel:#191b50;--scilab-line:rgba(192,166,255,.24);--scilab-shadow:0 18px 48px rgba(5,5,35,.28)}
        :root[data-theme=dark]{color-scheme:dark;--bg:#0b0c2d;--card:#191b50;--ink:#fbf8ff;--mut:#c0bee2;--a:#62cfff;--p:#ff79c8}
        :root[data-theme=light]{color-scheme:light;--bg:#f3f0ff;--card:#fff;--ink:#211b48;--mut:#625b88;--a:#7950cb;--p:#d4479a}
        html,body{background:radial-gradient(ellipse at 88% 0%,rgba(255,105,198,.15),transparent 34%),radial-gradient(ellipse at 8% 48%,rgba(108,119,255,.14),transparent 36%),var(--bg)!important;color:var(--ink)!important}
        #site-layout,#app{max-width:1740px!important}
        #site-menu,.app>aside,#g-app>aside{border:1px solid var(--scilab-line)!important;border-radius:22px!important;background:linear-gradient(155deg,rgba(52,39,121,.96),rgba(20,27,83,.96))!important;color:#f8f5ff!important;box-shadow:var(--scilab-shadow)!important}
        #site-menu h2,.app>aside h2,#g-app>aside h2{color:#ffd0ec!important}
        #site-menu .g10-side-link{color:#e2ddff!important;border-radius:11px!important}
        #site-menu .g10-side-link:hover{background:rgba(255,255,255,.09)!important;border-color:rgba(255,255,255,.14)!important;color:#fff!important}
        #site-menu .g10-side-link.active{background:linear-gradient(105deg,rgba(255,105,194,.32),rgba(151,111,255,.32),rgba(82,194,255,.23))!important;border-color:rgba(214,186,255,.38)!important;color:#fff!important}
        #site-menu .g10-side-number{background:rgba(255,255,255,.12)!important;color:#ffe0f2!important}
        #nav button,#pick button,aside #nav button{border-color:rgba(190,165,255,.22)!important;border-radius:10px!important;color:var(--ink)!important;background:rgba(144,124,218,.10)!important}
        #nav button[aria-pressed=true],#pick button[aria-pressed=true],aside #nav button[aria-pressed=true]{background:linear-gradient(105deg,#ff70bd,#a878ff 55%,#4fbfe9)!important;color:#fff!important;border-color:transparent!important;box-shadow:0 7px 20px rgba(157,102,255,.24)!important}
        #site-content>section,#grade10-practical-complete,.app>div>section,#g-app #g-card{border:1px solid var(--scilab-line)!important;border-radius:23px!important;background:linear-gradient(145deg,rgba(37,34,104,.90),rgba(17,28,79,.94))!important;color:#f9f6ff!important;box-shadow:var(--scilab-shadow)!important}
        .g10-lab-chapter,.g10-lab-activity,#revision-center,.workbook,.coverage-card{border:1px solid var(--scilab-line)!important;border-radius:18px!important;background:linear-gradient(145deg,rgba(42,37,110,.86),rgba(20,31,85,.90))!important;color:#f8f5ff!important;box-shadow:0 12px 32px rgba(4,5,32,.20)!important}
        .g10-lab-chapter summary,.g10-lab-activity h4,.g10-lab-activity h5,.g10-lab-record h5,.workbook h2,.workbook h3{color:#fff!important}
        .g10-lab-chapter:hover,.g10-lab-activity:hover{border-color:rgba(255,130,207,.42)!important;box-shadow:0 18px 40px rgba(107,71,193,.22)!important}
        .g10-lab-toolbar input,.g10-lab-record textarea,.workbook textarea,.workbook select,#revision-center select{border:1px solid var(--scilab-line)!important;border-radius:12px!important;background:rgba(10,13,48,.60)!important;color:#fff!important}
        .g10-lab-toolbar input::placeholder,.g10-lab-record textarea::placeholder,.workbook textarea::placeholder{color:#aaa6d2!important}
        .g10-sim,.scilab-3d-stage,#s.scilab-3d-host{border:1px solid rgba(166,137,255,.34)!important;border-radius:20px!important;background:radial-gradient(ellipse at 25% 0%,rgba(255,111,199,.13),transparent 40%),linear-gradient(145deg,#151641,#0c153e)!important;box-shadow:0 14px 38px rgba(3,5,33,.25)!important}
        .g10-sim-stage,.g10-sim-illustration,#s{background:radial-gradient(ellipse at 50% 35%,rgba(123,123,255,.24),transparent 62%),linear-gradient(145deg,#20215b,#101b4c)!important;border-radius:16px!important}
        .scilab-3d-host .science-3d-viewport{background:radial-gradient(ellipse at 45% 30%,#383276 0%,#192052 58%,#0b1339 100%)!important}
        .scilab-3d-host .science-3d-hint{border-color:rgba(209,184,255,.28)!important;background:rgba(11,13,48,.75)!important;color:#eee5ff!important}
        .g10-sim-controls button,.g10-tool-button,.g10-lab-print,#next,#re,.workbook-actions button,#revision-center button{border:1px solid rgba(194,164,255,.28)!important;border-radius:11px!important;background:rgba(141,119,215,.18)!important;color:#fbf8ff!important}
        .g10-sim-controls button[data-next],.g10-tool-button#g10-open-all,.g10-lab-print,#next,.workbook-actions button:first-child,#revision-center .rc-primary{background:linear-gradient(105deg,#ff70bd,#a878ff 55%,#4fbfe9)!important;color:#fff!important;border:0!important}
        .g10-sim-progress i,.g10-lab-chapter .g10-lab-progress i,#bar i,.workbook .rc-progress>i{background:linear-gradient(90deg,#ff70bd,#aa7cff,#58cdf6)!important}
        .g10-lab-observe,.g10-lab-record,.g10-prac-safety,.workbook-safety{border-color:rgba(255,160,212,.20)!important;background:rgba(255,255,255,.06)!important;color:#dedaf8!important}
        #say,#focus,.workbook-grid article,.rc-stat,.rc-feedback{background:rgba(255,255,255,.07)!important;border-color:var(--scilab-line)!important;color:#f5f0ff!important}
        #say{box-shadow:inset 3px 0 0 var(--scilab-pink)!important}
        :root[data-theme=light] body,:root[data-theme=light] #site-content>section,:root[data-theme=light] #grade10-practical-complete,:root[data-theme=light] .app>div>section{color:#211b48!important}
        :root[data-theme=light] #site-menu,:root[data-theme=light] .app>aside,:root[data-theme=light] #g-app>aside{background:linear-gradient(155deg,#6444aa,#273d95)!important}
        :root[data-theme=light] .g10-lab-chapter,:root[data-theme=light] .g10-lab-activity,:root[data-theme=light] #revision-center,:root[data-theme=light] .workbook{background:linear-gradient(145deg,#fff,#f1edff)!important;color:#211b48!important}
        :root[data-theme=light] .g10-lab-chapter summary,:root[data-theme=light] .g10-lab-activity h4,:root[data-theme=light] .g10-lab-activity h5,:root[data-theme=light] .g10-lab-record h5,:root[data-theme=light] .workbook h2,:root[data-theme=light] .workbook h3{color:#2a2058!important}
        :root[data-theme=light] .g10-lab-toolbar input,:root[data-theme=light] .g10-lab-record textarea,:root[data-theme=light] .workbook textarea,:root[data-theme=light] .workbook select{background:#fff!important;color:#211b48!important}
        :root[data-theme=light] #say,:root[data-theme=light] #focus,:root[data-theme=light] .workbook-grid article{background:#f7f4ff!important;color:#30285e!important}
        @media(max-width:800px){#site-layout{grid-template-columns:1fr!important;padding:10px!important}.app{grid-template-columns:1fr!important}.app>aside{max-height:240px!important;overflow:auto!important}}
      `;
      doc.head?.appendChild(style);
    }
    if (!doc.documentElement.dataset.scilabReactTracking) {
      doc.documentElement.dataset.scilabReactTracking = '1';
      if (doc.getElementById('grade10-practical-complete')) {
        doc.addEventListener('click', (event) => {
          const target = event.target;
          const element = target as HTMLElement | null;
          if (!element?.closest) return;
          const menuButton = element.closest('#g-nav button') as HTMLButtonElement | null;
          const moduleId = menuButton?.dataset.moduleId;
          if (moduleId) {
            markStarted(moduleId);
            return;
          }
          const chapter = element.closest('.g10-lab-chapter');
          const match = chapter?.id.match(/g10-lab-(\d+)/);
          if (match) markStarted(`g10-${match[1]}`);
        }, true);
      } else {
        doc.addEventListener('click', (event) => {
          const target = event.target;
          const element = target as HTMLElement | null;
          if (!element?.closest) return;
          const button = element.closest('#nav button');
          if (!button) return;
          const nav = doc.getElementById('nav');
          const index = nav ? Array.from(nav.querySelectorAll('button')).indexOf(button as HTMLButtonElement) : -1;
          const ranges: Array<[number, number, string]> = [[0,2,'g11-1'],[3,8,'g11-2'],[9,15,'g11-3'],[16,19,'g11-4'],[20,26,'g11-5'],[27,31,'g11-6']];
          const found = ranges.find(([a,b]) => index >= a && index <= b);
          if (found) markStarted(found[2]);
        }, true);
      }
    }
    setFrameEpoch((value) => value + 1);
  }, [markStarted, theme]);

  useEffect(() => {
    if ((page !== 'lab10' && page !== 'lab11') || !activePractical || !legacyOpen) return;
    let attempts = 0;
    let timer = 0;
    let cancelled = false;
    const focusPractical = () => {
      if (cancelled) return;
      const doc = frameRef.current?.contentDocument;
      if (!doc?.body?.children.length) {
        if (attempts++ < 60) timer = window.setTimeout(focusPractical, 100);
        return;
      }
      if (activePractical.grade === 10) {
        // Grade 10 builds its left-side practical menu after iframe load. Select
        // the matching module only after that menu exists, rather than opening
        // a raw <details> before the menu builder resets to its default item.
        const nav = doc.getElementById('g-nav');
        const button = nav?.querySelector(`button[data-module-id="${activePractical.id}"]`) as HTMLButtonElement | null;
        if (button) {
          button.click();
          return;
        }
      } else if (activePractical.grade === 11 && typeof activePractical.startIndex === 'number') {
        const nav = doc.getElementById('nav');
        const button = nav?.querySelectorAll('button')[activePractical.startIndex] as HTMLButtonElement | undefined;
        if (button) {
          button.click();
          return;
        }
      }
      if (attempts++ < 60) timer = window.setTimeout(focusPractical, 100);
    };
    timer = window.setTimeout(focusPractical, 100);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [page, activePractical, legacyOpen]);

  const onLabFrameLoad = () => frameReady();

  useEffect(() => {
    if ((page !== 'lab10' && page !== 'lab11') || !legacyOpen) {
      setEmbeddedScenes([]);
      return;
    }
    const doc = frameRef.current?.contentDocument;
    const frameWindow = doc?.defaultView;
    if (!doc?.body || !frameWindow) return;

    const registry = new Map<HTMLElement, SceneRecord>();
    const visible = new Map<HTMLElement, SceneRecord>();
    let disposed = false;
    const publish = () => { if (!disposed) setEmbeddedScenes(Array.from(visible.values())); };

    const refresh = (target: HTMLElement) => {
      const current = registry.get(target);
      if (!current) return;
      let kind = current.kind;
      if (current.grade11Dynamic) kind = grade11Kind(Number(target.dataset.sceneGroup || 0));
      if (target.dataset.sceneKind) kind = target.dataset.sceneKind as SceneKind;
      const step = Number(target.dataset.sceneStep || 0);
      const total = Math.max(1, Number(target.dataset.sceneTotal || current.total || 5));
      const next: SceneRecord = { ...current, kind, total, value: sceneProgressValue(kind, step, total) };
      registry.set(target, next);
      if (visible.has(target)) {
        visible.set(target, next);
        publish();
      }
    };

    const observer = new frameWindow.IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const target = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          const record = registry.get(target);
          if (record) visible.set(target, record);
        } else visible.delete(target);
      });
      publish();
    }, { root: null, rootMargin: '140px 0px', threshold: 0.04 });

    const registerSimple = (id: string, target: HTMLElement, kind: SceneKind, label: string, grade11Dynamic = false) => {
      target.classList.add('scilab-3d-host');
      target.replaceChildren();
      if (!target.dataset.sceneStep) target.dataset.sceneStep = '0';
      if (!target.dataset.sceneTotal) target.dataset.sceneTotal = '5';
      const record: SceneRecord = {
        id, host: target, kind, value: sceneProgressValue(kind, Number(target.dataset.sceneStep || 0), Number(target.dataset.sceneTotal || 5)), label,
        total: Number(target.dataset.sceneTotal || 5), grade11Dynamic,
      };
      registry.set(target, record);
      observer.observe(target);
    };

    const registerPreservingSource = (id: string, target: HTMLElement, kind: SceneKind, label: string) => {
      if (target.closest('.scilab-3d-stage')) return;
      const parent = target.parentElement;
      if (!parent) return;
      const stage = doc.createElement('div');
      stage.className = 'scilab-3d-stage';
      stage.dataset.sceneStep = kind === 'phototropism' ? '2' : '0';
      stage.dataset.sceneTotal = '5';
      stage.dataset.sceneSource = id;
      const host = doc.createElement('div');
      host.className = 'scilab-3d-host';
      stage.appendChild(host);
      parent.insertBefore(stage, target);
      stage.appendChild(target);
      target.classList.add('scilab-3d-original-hidden');
      const record: SceneRecord = {
        id, host, kind, value: sceneProgressValue(kind, Number(stage.dataset.sceneStep || 0), 5), label, total: 5,
      };
      registry.set(stage, record);
      observer.observe(stage);
    };

    if (page === 'lab10') {
      doc.querySelectorAll<HTMLElement>('.g10-sim').forEach((sim, simIndex) => {
        const visual = sim.querySelector<HTMLElement>('[data-visual]');
        const activity = sim.closest<HTMLElement>('.g10-lab-activity');
        const match = activity?.id.match(/g10-act-(\d+)-(\d+)/);
        if (!visual || !match) return;
        const lesson = Number(match[1]);
        const activityIndex = Number(match[2]);
        const kind = grade10Kind(lesson, activityIndex);
        const title = activity?.querySelector('h3')?.textContent?.trim() || sim.querySelector('.g10-sim-head b')?.textContent?.trim() || `Grade 10 lesson ${lesson} practical`;
        registerSimple(`${activity?.id || sim.id || 'g10-practical'}-${simIndex}`, visual, kind, title);
      });

      const customStages: Array<[string, SceneKind, string]> = [
        ['b08-micro-svg', 'cell', 'ඒකසෛලික ජීවීන්ගේ සෛල ව්‍යුහය'],
        ['b08-photo-scene', 'photosynthesis', 'ප්‍රභාසංශ්ලේෂණ ක්‍රියාවලිය'],
        ['b08-co2-svg', 'human', 'ශ්වසනයේදී කාබන් ඩයොක්සයිඩ් පිටවීම'],
        ['b08-o2-svg', 'germination', 'ප්‍රරෝහණය වන බීජ ඔක්සිජන් අවශෝෂණය'],
        ['b08-mimosa', 'plant-response', 'නිදිකුම්බා ශාකයේ ස්පර්ශ ප්‍රතිචාරය'],
        ['b08-light-plant', 'phototropism', 'ආලෝකයට ශාක අග්‍රයේ ප්‍රතිචාරය'],
        ['b08-aux-svg', 'plant-growth', 'Auxanometer මඟින් ශාක වර්ධනය'],
        ['b08x-levels', 'tissue', 'සෛලයේ සිට ජීවියා දක්වා සංවිධාන මට්ටම්'],
        ['b08x-move-svg', 'life', 'ජීවීන්ගේ චලනය'],
        ['b08x-breathe-svg', 'human', 'සතුන්ගේ ශ්වසන චලනය'],
        ['b08x-virus-svg', 'virus', 'ධාරක සෛලය තුළ වෛරස ප්‍රතිනිර්මාණය'],
        ['b08x-dev-stage', 'tissue', 'වර්ධනය හා විකසනය'],
        ['b08-repro-stage', 'reproduction', 'ලිංගික ප්‍රජනනය සහ යුක්තාණුව සෑදීම'],
      ];
      customStages.forEach(([id, kind, label]) => {
        const target = doc.getElementById(id);
        if (target) registerPreservingSource(id, target, kind, label);
      });
      const excretionDiagram = doc.querySelector<HTMLElement>('#b08-excretion .b08-excretion-layout > svg');
      if (excretionDiagram) registerPreservingSource('b08-excretion-organs', excretionDiagram, 'excretion', 'බහිස්‍රාවයට දායක වන මිනිස් අවයව');

      const updateCustomStage = (event: Event) => {
        const origin = event.target as HTMLElement | null;
        if (!origin?.closest) return;
        const card = origin.closest('.b08-sim') || origin.closest('details.b08-card');
        const stage = card?.querySelector<HTMLElement>('.scilab-3d-stage');
        if (!stage) return;
        if (event.type === 'input' || event.type === 'change') {
          const control = origin as HTMLInputElement;
          if (control.type === 'checkbox') {
            stage.dataset.sceneStep = control.checked ? '4' : '0';
            return;
          }
          const min = Number(control.min || 0);
          const max = Number(control.max || 100);
          const value = Number(control.value);
          const fraction = max > min ? (value - min) / (max - min) : 0;
          stage.dataset.sceneStep = String(Math.max(0, Math.min(4, Math.round(fraction * 4))));
        } else {
          const button = origin.closest('button');
          const reproductiveMode = button?.getAttribute('data-b08-repro');
          if (reproductiveMode === 'sexual' || reproductiveMode === 'asexual') {
            stage.dataset.sceneKind = reproductiveMode === 'sexual' ? 'reproduction' : 'plant-propagation';
            stage.dataset.sceneStep = '0';
            return;
          }
          const lightDirection = button?.getAttribute('data-b08-light');
          if (lightDirection === 'left' || lightDirection === 'right') {
            stage.dataset.sceneStep = lightDirection === 'left' ? '0' : '4';
            return;
          }
          const excretionPart = button?.getAttribute('data-b08-excretion');
          if (excretionPart) {
            stage.dataset.sceneStep = excretionPart === 'lungs' ? '0' : excretionPart === 'kidneys' ? '2' : '4';
            return;
          }
          const buttonText = button?.textContent?.toLocaleLowerCase() || '';
          const isReset = /reset|නැවත|මුල සිට|සාමාන්‍ය තත්ත්වයට/.test(buttonText);
          const isTouch = button?.id === 'b08-touch';
          const isTouchReset = button?.id === 'b08-touch-reset';
          const current = Number(stage.dataset.sceneStep || 0);
          stage.dataset.sceneStep = String(isTouch ? 4 : isTouchReset ? 0 : isReset ? 0 : (current + 1) % 5);
        }
      };
      doc.addEventListener('click', updateCustomStage, true);
      doc.addEventListener('input', updateCustomStage, true);
      doc.addEventListener('change', updateCustomStage, true);
      (doc as Document & { __scilabSceneEvents?: Array<[string, EventListener]> }).__scilabSceneEvents = [
        ['click', updateCustomStage as EventListener], ['input', updateCustomStage as EventListener], ['change', updateCustomStage as EventListener],
      ];
    } else {
      const stage = doc.getElementById('s');
      if (stage) {
        const group = Number(stage.dataset.sceneGroup || 0);
        registerSimple('grade11-active-practical', stage, grade11Kind(group), 'Grade 11 practical 3D model', true);
      }
    }

    const mutationObserver = new frameWindow.MutationObserver((mutations) => {
      const changed = new Set<HTMLElement>();
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.target.nodeType === 1) {
          changed.add(mutation.target as HTMLElement);
        }
      });
      changed.forEach(refresh);
    });
    mutationObserver.observe(doc.body, {
      subtree: true, attributes: true,
      attributeFilter: ['data-scene-step', 'data-scene-total', 'data-scene-group', 'data-scene-kind'],
    });

    return () => {
      disposed = true;
      observer.disconnect();
      mutationObserver.disconnect();
      const events = (doc as Document & { __scilabSceneEvents?: Array<[string, EventListener]> }).__scilabSceneEvents || [];
      events.forEach(([type, listener]) => doc.removeEventListener(type, listener, true));
      delete (doc as Document & { __scilabSceneEvents?: Array<[string, EventListener]> }).__scilabSceneEvents;
      setEmbeddedScenes([]);
    };
  }, [page, frameEpoch]);

  const progressFor = (items: Practical[]) => {
    const done = items.filter((item) => started.includes(item.id)).length;
    return { done, total: items.length, percent: items.length ? Math.round(done / items.length * 100) : 0 };
  };
  const overall = progressFor(practicals);
  const grade10 = practicals.filter((item) => item.grade === 10);
  const grade11 = practicals.filter((item) => item.grade === 11);
  const subjects: Practical['subject'][] = ['Biology', 'Chemistry', 'Physics'];

  const resetProgress = () => {
    if (window.confirm(t.resetConfirm)) {
      setStarted([]); setToast(t.resetDone); window.setTimeout(() => setToast(''), 2800);
    }
  };

  const navItems: Array<{ id: Page; label: string; icon: typeof Activity }> = [
    { id: 'home', label: t.navHome, icon: Layers3 },
    { id: 'practicals', label: t.navLibrary, icon: FlaskConical },
    { id: 'titration', label: lang === 'si' ? 'විද්‍යාගාරය' : 'Lab bench', icon: Beaker },
    { id: 'progress', label: t.navProgress, icon: Activity },
    { id: 'about', label: t.navAbout, icon: CircleHelp },
  ];
  const navPage: Page = page === 'lab10' || page === 'lab11' ? 'practicals' : page;

  return (
    <div className={cn('app-shell min-h-screen', theme === 'light' && 'light-mode')}>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      {page !== 'titration' && <header className="site-header">
        <div className="header-inner mx-auto flex items-center justify-between">
          <button className="brand" onClick={() => navigate('home')} aria-label="SciLab LK home">
            <span className="brand-mark"><SciLabMark/><i /></span>
            <span className="brand-type"><strong>SciLab <em>LK</em></strong><small>INTERACTIVE SCIENCE LAB</small></span>
          </button>
          <nav className={cn('desktop-nav', mobileMenu && 'mobile-open')} aria-label="Main navigation">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => navigate(id)} className={cn('nav-link', navPage === id && 'active')}>
                <Icon size={15}/>{label}
              </button>
            ))}
          </nav>
          <div className="header-actions">
            <button className="icon-button language-button" onClick={() => setLang((v) => v === 'en' ? 'si' : 'en')} aria-label="Change language">
              <span>{lang === 'en' ? 'සිං' : 'EN'}</span>
            </button>
            <button className="icon-button" onClick={() => setTheme((v) => v === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}
            </button>
            <button className="icon-button mobile-menu-button" onClick={() => setMobileMenu((v) => !v)} aria-label="Toggle menu">
              {mobileMenu ? <X size={19}/> : <Menu size={19}/>}
            </button>
          </div>
        </div>
      </header>}

      <main className="main-content mx-auto w-full">
        <AnimatePresence mode="wait">
          {page === 'home' && (
            <motion.div key="home" className="page-stack flex flex-col" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .32 }}>
              <section className="hero-section">
                <div className="hero-copy-block">
                  <div className="eyebrow"><span className="eyebrow-line"/>{t.heroEyebrow}</div>
                  <h1>{t.heroTitleA}<br/><span>{t.heroTitleB}</span></h1>
                  <p className="hero-description">{t.heroBody}</p>
                  <div className="hero-actions-row">
                    <button className="primary-button" onClick={() => openCollection('10')}>{t.explore10}<ArrowRight size={17}/></button>
                    <button className="secondary-button" onClick={() => openCollection('11')}>{t.explore11}<ArrowDownRight size={17}/></button>
                  </div>
                  <div className="hero-proof"><span><ShieldCheck size={15}/> Teacher-guided learning</span><span><Zap size={15}/> Interactive experiments</span></div>
                </div>
                <HeroArtwork />
                <div className="hero-index"><span>01</span><i/> SCIENCE / VISUALIZED</div>
              </section>

              <section className="metric-strip">
                <div className="metric-item"><strong>{practicals.length.toString().padStart(2, '0')}</strong><span>{t.modules}</span></div>
                <div className="metric-item"><strong>{practicals.reduce((sum, item) => sum + item.count, 0).toString().padStart(2, '0')}</strong><span>{t.activities}</span></div>
                <div className="metric-item"><strong>02</strong><span>{t.grades}</span></div>
                <div className="metric-status"><span className="status-pulse"/><div><b>{t.labReady}</b><small>{t.liveModels}</small></div></div>
              </section>

              <section className="bench-feature-link">
                <div><div className="section-kicker">INTERACTIVE LAB BENCH · 01</div>
                  <h2>{lang === 'si' ? 'අම්ල–භෂ්ම අනුමාපනය' : 'Acid–base titration'}</h2>
                  <p>{lang === 'si' ? 'ත්‍රිමාණ විද්‍යාගාරයේ උපකරණ භාවිත කර ප්‍රතිඵල සටහන් කරන්න.' : 'Use the 3D glassware, observe the indicator and record your results.'}</p></div>
                <button className="primary-button" onClick={() => navigate('titration')}>{lang === 'si' ? 'විද්‍යාගාරයට පිවිසෙන්න' : 'Enter lab bench'} <ArrowRight size={17}/></button>
              </section>

              <section className="section-block grade-section">
                <div className="section-heading"><div><div className="section-kicker">LEARNING SPACES / 01—02</div><h2>{t.learningSpaces}</h2><p>{t.learningCopy}</p></div><button className="text-link" onClick={() => openCollection()}>{t.viewAll}<ArrowRight size={16}/></button></div>
                <div className="grade-grid grid">
                  <GradeCard grade={10} title={t.grade10} description={t.grade10Copy} count={grade10.length} activities={grade10.reduce((sum, item) => sum + item.count, 0)} completed={grade10.filter((item) => started.includes(item.id)).length} onClick={() => openCollection('10')} />
                  <GradeCard grade={11} title={t.grade11} description={t.grade11Copy} count={grade11.length} activities={grade11.reduce((sum, item) => sum + item.count, 0)} completed={grade11.filter((item) => started.includes(item.id)).length} onClick={() => openCollection('11')} />
                </div>
              </section>

              <section className="section-block">
                <div className="section-heading"><div><div className="section-kicker">EXPLORE BY SUBJECT</div><h2>{lang === 'si' ? 'විෂය අනුව ගවේෂණය' : 'Explore the sciences'}</h2><p>{lang === 'si' ? 'විෂයක් තෝරා ප්‍රායෝගික පාඩම් බලන්න.' : 'Choose a subject to find its guided practicals.'}</p></div></div>
                <div className="home-explore-grid">{subjects.map((subject) => {
                  const Icon = subject === 'Biology' ? Leaf : subject === 'Chemistry' ? Beaker : Waves;
                  const label = lang === 'si' ? { Biology: 'ජීව විද්‍යාව', Chemistry: 'රසායන විද්‍යාව', Physics: 'භෞතික විද්‍යාව' }[subject] : subject;
                  return <button key={subject} className="subject-shortcut" onClick={() => {
                    setGradeFilter('all'); setQuery(''); setSubjectFilter(subject); navigate('practicals');
                  }}><span><Icon size={21}/>{label}</span><ArrowRight size={17}/></button>;
                })}</div>
              </section>
              <section className="section-block">
                <div className="section-heading"><div><div className="section-kicker">FEATURED PRACTICALS</div><h2>{lang === 'si' ? 'ප්‍රායෝගික පාඩම්' : 'Start exploring'}</h2></div><button className="text-link" onClick={() => openCollection()}>{t.viewAll}<ArrowRight size={16}/></button></div>
                <div className="practical-grid grid">{[practicals[0], practicals[5], practicals[18]].map((item, index) =>
                  <PracticalCard key={item.id} item={item} started={started.includes(item.id)} index={index} onOpen={openPractical} lang={lang} />
                )}</div>
              </section>
              <section className="safety-banner"><div className="safety-icon"><ShieldCheck size={21}/></div><div><b>{t.safety}</b><p>{t.safetyCopy}</p></div><div className="safety-orbit"><Atom size={56}/></div></section>
              <footer className="site-footer"><span>© 2026 SCILAB LK</span><span>BUILT TO MAKE SCIENCE VISIBLE <i>✳</i></span></footer>
            </motion.div>
          )}

          {page === 'practicals' && (
            <motion.div key="practicals" className="page-stack inner-page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .3 }}>
              <PageHeading kicker="THE PRACTICAL LIBRARY" title={t.libraryTitle} description={t.libraryCopy} />
              <section className="library-panel">
                <div className="library-toolbar flex items-center justify-between">
                  <label className="search-box"><Search size={18}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search}/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15}/></button>}</label>
                  <div className="filter-group">
                    <label><span>{t.grade}</span><select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value as 'all' | '10' | '11')}><option value="all">{t.allGrades}</option><option value="10">Grade 10</option><option value="11">Grade 11</option></select></label>
                    <label><span>{t.subject}</span><select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value as Subject)}><option value="All">{t.allSubjects}</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select></label>
                  </div>
                </div>
                <div className="library-results"><span>{filtered.length} <i>/</i> {practicals.length} MODULES</span><span>GRADE 10 + 11 · SINHALA MEDIUM</span></div>
                {filtered.length ? <div className="practical-grid grid">{filtered.map((item, index) => <PracticalCard key={item.id} item={item} started={started.includes(item.id)} index={index} onOpen={openPractical} lang={lang} />)}</div> : <div className="empty-state"><Search size={28}/><b>{t.noResults}</b><span>{t.noResultsCopy}</span></div>}
              </section>
              <footer className="site-footer"><span>© 2026 SCILAB LK</span><span>23 LEARNING MODULES <i>✳</i></span></footer>
            </motion.div>
          )}

          {page === 'titration' && <motion.div key="titration" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <Suspense fallback={<p>විද්‍යාගාරය පූරණය වෙමින් පවතී…</p>}><TitrationBench onExit={() => navigate('home')} /></Suspense>
          </motion.div>}

          {(page === 'lab10' || page === 'lab11') && (
            <motion.div key={page} className="page-stack lab-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
              <div className="lab-toolbar"><button className="back-link" onClick={() => navigate('practicals')}><ArrowRight size={16}/>{t.backLibrary}</button><div><span className="live-dot"/> {page === 'lab10' ? 'GRADE 10' : 'GRADE 11'} / VIRTUAL LAB</div><span className="lab-current-name">{activePractical?.title ?? t.labNote}</span></div>
              {activePractical && activePractical.grade === (page === 'lab10' ? 10 : 11) && !legacyOpen && <Suspense fallback={<p>Loading laboratory…</p>}><StudentPracticalWorkbench key={activePractical.id} item={activePractical} lang={lang} onRecorded={() => setTeacherReady(true)}/></Suspense>}
              {(teacherReady || legacyOpen) && <button className="curriculum-guide-toggle" onClick={() => setLegacyOpen(v => !v)}>{legacyOpen ? (lang === 'si' ? '3D බංකුව වෙත යන්න' : 'Return to 3D bench') : (lang === 'si' ? 'මුල් ප්‍රායෝගික මාර්ගෝපදේශය' : 'Open original practical guide')}</button>}
              {legacyOpen && <>
              <div className="lab-note"><Sparkles size={15}/>{t.labNote}</div>
              <div className="legacy-lab-heading"><span className="section-kicker">ORIGINAL PRACTICAL WORKBENCH</span><h2>{lang === 'si' ? 'සම්පූර්ණ ප්‍රායෝගික මාර්ගෝපදේශය' : 'Full practical guide & experiment stages'}</h2><p>{lang === 'si' ? 'මුල් සිංහල උපදෙස්, සියලු ක්‍රියාකාරකම් සහ විශේෂිත සමාකරණ මෙහි අඛණ්ඩව පවතී.' : 'The original Sinhala instructions, all experiment activities and their dedicated simulations remain available below.'}</p></div>
              <div className="lab-frame-wrap">
                <iframe
                  key={page}
                  ref={frameRef}
                  title={page === 'lab10' ? 'Grade 10 interactive practical laboratory' : 'Grade 11 interactive practical laboratory'}
                  src={page === 'lab10' ? '/labs/grade10.html' : '/labs/grade11.html'}
                  onLoad={onLabFrameLoad}
                  className="lab-frame"
                />
              </div>
              </>}
            </motion.div>
          )}

          {page === 'progress' && (
            <motion.div key="progress" className="page-stack inner-page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .3 }}>
              <PageHeading kicker="YOUR LEARNING RECORD" title={t.progressTitle} description={t.progressCopy} />
              <section className="progress-overview">
                <div className="progress-big"><div className="progress-ring" style={{ '--progress': `${overall.percent * 3.6}deg` } as CSSProperties}><div><strong>{overall.percent}%</strong><small>COMPLETE</small></div></div><div><span className="section-kicker">TOTAL COVERAGE</span><h2>{overall.done} <i>/</i> {overall.total}</h2><p>Practical modules explored</p></div></div>
                <div className="progress-stats"><div><strong>{overall.done.toString().padStart(2, '0')}</strong><span>{t.started}</span></div><div><strong>{overall.total.toString().padStart(2, '0')}</strong><span>{t.total}</span></div><div><strong>{(overall.total - overall.done).toString().padStart(2, '0')}</strong><span>{t.remaining}</span></div></div>
              </section>
              <section className="coverage-section"><div className="section-heading compact"><div><div className="section-kicker">MODULE COVERAGE</div><h2>{t.coverage}</h2></div><button className="reset-button" onClick={resetProgress}><RotateCcw size={15}/>{t.reset}</button></div>
                <div className="coverage-grid">{[{ label: 'Grade 10', items: grade10, color: 'teal' }, { label: 'Grade 11', items: grade11, color: 'blue' }, ...subjects.map((subject) => ({ label: subject, items: practicals.filter((item) => item.subject === subject), color: subjectTone[subject].replace('biology', 'green').replace('chemistry', 'amber').replace('physics', 'blue') }))].map(({ label, items, color }) => {
                  const value = progressFor(items);
                  return <div className="coverage-card" key={label}><div className="coverage-head"><span>{label}</span><b>{value.done}/{value.total}</b></div><div className="coverage-track"><i className={color} style={{ width: `${value.percent}%` }}/></div><small>{value.percent}% explored</small></div>;
                })}</div>
              </section>
              {started.length > 0 && <section className="section-block">
                <div className="section-heading"><div><div className="section-kicker">CONTINUE LEARNING</div><h2>{lang === 'si' ? 'මෑතකදී විවෘත කළ පාඩම්' : 'Recently opened'}</h2></div></div>
                <div className="practical-grid grid">{started.slice(0, 3).flatMap((id, index) => {
                  const item = practicals.find((entry) => entry.id === id);
                  return item ? [<PracticalCard key={id} item={item} started index={index} onOpen={openPractical} lang={lang} />] : [];
                })}</div>
              </section>}
              <footer className="site-footer"><span>© 2026 SCILAB LK</span><span>YOUR JOURNEY, YOUR PACE <i>✳</i></span></footer>
            </motion.div>
          )}

          {page === 'about' && (
            <motion.div key="about" className="page-stack inner-page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .3 }}>
              <PageHeading kicker="ABOUT SCILAB LK" title={t.aboutTitle} description={t.aboutCopy} />
              <div className="about-grid"><div className="about-feature"><div className="about-feature-icon"><Microscope size={28}/></div><span className="section-kicker">OUR PURPOSE</span><h2>{t.mission}</h2><p>{t.missionCopy}</p><div className="about-decoration"><Atom size={150}/></div></div><div className="about-safety"><div className="about-feature-icon safety"><ShieldCheck size={25}/></div><span className="section-kicker">SAFE LEARNING</span><h2>{t.safety}</h2><p>{t.safetyCopy}</p><div className="about-safety-rule"><Check size={16}/> Simulations are for learning, not a replacement for supervised experiments.</div></div></div>
              <footer className="site-footer"><span>© 2026 SCILAB LK</span><span>SCIENCE / EXPLORED <i>✳</i></span></footer>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}><Check size={16}/>{toast}</motion.div>}</AnimatePresence>
      {embeddedScenes.map((scene) => createPortal(
        <Science3DScene
          kind={scene.kind}
          value={scene.value}
          running
          speed={0.58}
          className="scilab-practical-scene"
          hint="භ්‍රමණය කිරීමට ඇදගෙන යන්න · විශාලනයට scroll කරන්න"
          ariaLabel={scene.label}
        />,
        scene.host,
        scene.id,
      ))}
    </div>
  );
}

function PageHeading({ kicker, title, description }: { kicker: string; title: string; description: string }) {
  return <div className="page-heading"><div className="section-kicker">{kicker}</div><h1>{title}</h1><p>{description}</p></div>;
}

function GradeCard({ grade, title, description, count, activities, completed, onClick }: { grade: 10 | 11; title: string; description: string; count: number; activities: number; completed: number; onClick: () => void }) {
  const isTen = grade === 10;
  return (
    <motion.button whileHover={{ y: -5 }} whileTap={{ scale: .99 }} className={cn('grade-card', isTen ? 'grade-ten' : 'grade-eleven')} onClick={onClick}>
      <div className="grade-card-top"><span>LEARNING SPACE / 0{isTen ? '1' : '2'}</span><span className="grade-card-arrow"><ArrowDownRight size={19}/></span></div>
      <div className="grade-card-art">{isTen ? <><Beaker size={70}/><span className="grade-art-orbit"/><i/><b/></> : <><Atom size={75}/><span className="grade-art-orbit"/><i/><b/></>}</div>
      <div className="grade-card-copy"><div className="grade-tag">GRADE {grade} <span>·</span> SCIENCE</div><h3>{title}</h3><p>{description}</p><div className="grade-card-footer"><span><b>{count}</b> modules <i>·</i> <b>{activities}</b> activities</span><span>{completed}/{count} explored</span></div><div className="grade-mini-track"><i style={{ width: `${count ? completed / count * 100 : 0}%` }}/></div></div>
    </motion.button>
  );
}

function PracticalCard({ item, started, index, onOpen, lang }: { item: Practical; started: boolean; index: number; onOpen: (item: Practical) => void; lang: Lang }) {
  const tone = subjectTone[item.subject];
  const Icon = item.subject === 'Biology' ? Leaf : item.subject === 'Chemistry' ? Beaker : Waves;
  return (
    <motion.article className={cn('practical-card', tone)} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, delay: Math.min(index * .018, .22) }}>
      <div className="practical-card-top"><span className="grade-pill">GRADE {item.grade}</span><span className={cn('subject-pill', tone)}><Icon size={12}/>{item.subject}</span></div>
      <div className="practical-card-symbol"><Icon size={25}/><span className="symbol-ring"/></div>
      <h3 lang="si">{item.title}</h3><p className="practical-english">{item.english}</p>
      <div className="practical-card-foot"><span>{lang === 'si' ? `ක්‍රියාකාරකම් ${item.count}` : `${item.count} guided activities`}</span>{started && <span className="explored-indicator"><Check size={12}/>{lang === 'si' ? copy.si.explored : copy.en.explored}</span>}</div>
      <button className="practical-open" onClick={() => onOpen(item)}>{lang === 'si' ? copy.si.openLab : copy.en.openLab}<ArrowRight size={15}/></button>
    </motion.article>
  );
}

export default App;
