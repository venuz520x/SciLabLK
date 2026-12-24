import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, ArrowDownRight, ArrowRight, Atom, Beaker, Check,
  CircleHelp, FlaskConical, Github, Layers3, Leaf,
  Menu, Microscope, Moon, RotateCcw, Search, ShieldCheck, Sparkles,
  Sun, Waves, X, Zap,
} from 'lucide-react';
import { practicals, type Practical } from './data';
import SimulationLab from './components/SimulationLab';

type Page = 'home' | 'practicals' | 'progress' | 'about' | 'lab10' | 'lab11';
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

function HeroArtwork() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="art-halo" />
      <div className="art-orbit orbit-one"><span /><span /><span /></div>
      <div className="art-orbit orbit-two"><span /><span /></div>
      <div className="art-orbit orbit-three"><span /></div>
      <div className="art-particle particle-a" /><div className="art-particle particle-b" /><div className="art-particle particle-c" />
      <svg className="lab-art-svg" viewBox="0 0 560 500" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="glass" x1=".1" y1="0" x2=".9" y2="1"><stop stopColor="#E8FFFC" stopOpacity=".92"/><stop offset=".38" stopColor="#76D9D0" stopOpacity=".25"/><stop offset="1" stopColor="#49AEBF" stopOpacity=".08"/></linearGradient>
          <linearGradient id="liquid" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#4FF5C7"/><stop offset="1" stopColor="#3C9FFF"/></linearGradient>
          <linearGradient id="glassStroke" x1=".1" y1="0" x2=".9" y2="1"><stop stopColor="#D5FFF9"/><stop offset=".55" stopColor="#59DBD0"/><stop offset="1" stopColor="#5D9CEB"/></linearGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <filter id="soft"><feGaussianBlur stdDeviation="18"/></filter>
        </defs>
        <ellipse cx="284" cy="430" rx="175" ry="27" fill="#27D6C2" opacity=".18" filter="url(#soft)"/>
        <g className="art-molecule" transform="translate(384 105)">
          <path d="M0 0L-55 42L-4 89L54 39L0 0Z" stroke="#74F0DC" strokeOpacity=".55" strokeWidth="2" strokeDasharray="5 7"/>
          <circle cx="0" cy="0" r="15" fill="#B9FFF4"/><circle cx="-55" cy="42" r="11" fill="#55DCE1"/><circle cx="-4" cy="89" r="13" fill="#70BFFF"/><circle cx="54" cy="39" r="10" fill="#C0A7FF"/>
          <circle cx="0" cy="0" r="27" stroke="#A6FFF1" strokeOpacity=".35"/>
        </g>
        <g className="art-flask" transform="translate(146 92)">
          <path d="M66 8H118M80 8V132L28 242C20 259 32 278 53 278H172C193 278 205 259 197 242L145 132V8" fill="url(#glass)" stroke="url(#glassStroke)" strokeWidth="4"/>
          <path d="M58 212C87 198 137 228 170 207L197 244C204 260 193 275 174 275H53C35 275 24 260 31 244L45 216C49 215 53 214 58 212Z" fill="url(#liquid)" opacity=".72"/>
          <path d="M40 230C74 211 124 242 183 219" stroke="#B8FFF0" strokeWidth="3" strokeLinecap="round" opacity=".8"/>
          <path d="M96 32V129" stroke="white" strokeOpacity=".44" strokeWidth="5" strokeLinecap="round"/>
          <path d="M128 147L173 235" stroke="white" strokeOpacity=".2" strokeWidth="3" strokeLinecap="round"/>
          <g className="art-bubbles" fill="#D7FFF7"><circle cx="83" cy="208" r="5"/><circle cx="121" cy="190" r="4"/><circle cx="105" cy="230" r="3"/><circle cx="143" cy="219" r="6"/></g>
          <path d="M29 278H196" stroke="#76F1DC" strokeWidth="4" strokeLinecap="round" opacity=".5"/>
        </g>
        <g className="art-testtube" transform="translate(360 218) rotate(15)">
          <path d="M26 4H94M35 4V156C35 184 83 184 83 156V4" fill="url(#glass)" stroke="url(#glassStroke)" strokeWidth="3.5"/>
          <path d="M36 120H82V157C82 181 36 181 36 157V120Z" fill="url(#liquid)" opacity=".75"/>
          <path d="M48 18V91" stroke="white" strokeWidth="4" opacity=".48" strokeLinecap="round"/>
          <circle cx="58" cy="139" r="4" fill="#E0FFF8"/><circle cx="70" cy="151" r="3" fill="#E0FFF8"/>
        </g>
        <g className="art-flame" transform="translate(82 287)">
          <path d="M32 72C-2 45 23 22 40 0C43 24 66 29 61 51C77 36 77 22 76 16C111 55 85 99 51 102C17 105 -4 87 4 63C9 47 19 41 24 35C22 51 25 61 32 72Z" fill="#FFB66B" opacity=".88"/>
          <path d="M42 82C24 68 44 52 52 39C53 55 68 58 63 75C61 91 46 96 42 82Z" fill="#FFF2BA"/>
        </g>
        <g opacity=".9" filter="url(#glow)"><circle cx="287" cy="365" r="4" fill="#B5FFF2"/><circle cx="324" cy="327" r="3" fill="#75DEFF"/><circle cx="226" cy="310" r="3" fill="#A5FFF3"/><circle cx="442" cy="292" r="3" fill="#D4BBFF"/></g>
      </svg>
      <div className="art-caption"><span className="live-dot" /> VISUAL LAB / 01 <b>SIMULATION ACTIVE</b></div>
      <div className="art-label label-top"><Atom size={15}/> MOLECULAR STRUCTURE</div>
      <div className="art-label label-bottom"><Waves size={15}/> FLUID DYNAMICS</div>
    </div>
  );
}

function App() {
  const [page, setPage] = useState<Page>(() => {
    const hash = window.location.hash.replace('#', '') as Page;
    return ['home', 'practicals', 'progress', 'about', 'lab10', 'lab11'].includes(hash) ? hash : 'home';
  });
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(STORE.language) === 'si' ? 'si' : 'en'));
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem(STORE.theme) === 'light' ? 'light' : 'dark'));
  const [started, setStarted] = useState<string[]>(loadStarted);
  const [query, setQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'all' | '10' | '11'>('all');
  const [subjectFilter, setSubjectFilter] = useState<Subject>('All');
  const [activePractical, setActivePractical] = useState<Practical | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState('');
  const frameRef = useRef<HTMLIFrameElement>(null);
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
    document.title = page === 'lab10' ? 'Grade 10 Lab — SciLab LK' : page === 'lab11' ? 'Grade 11 Lab — SciLab LK' : page === 'practicals' ? 'Practicals — SciLab LK' : page === 'progress' ? 'Progress — SciLab LK' : page === 'about' ? 'About — SciLab LK' : 'SciLab LK — Virtual Science Laboratory';
  }, [page]);
  useEffect(() => {
    const onHash = () => {
      const next = window.location.hash.replace('#', '') as Page;
      if (['home', 'practicals', 'progress', 'about', 'lab10', 'lab11'].includes(next)) setPage(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((next: Page) => {
    setPage(next); setMobileMenu(false);
    if (window.location.hash !== `#${next}`) window.history.pushState(null, '', `#${next}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const markStarted = useCallback((id: string) => {
    setStarted((prev) => prev.includes(id) ? prev : [...prev, id]);
  }, []);

  const openPractical = useCallback((item: Practical) => {
    setActivePractical(item);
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
        .g10-sim-stage svg,.g10-sim-illustration svg{filter:drop-shadow(0 8px 18px rgba(30,139,141,.12))}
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
        @media(prefers-reduced-motion:no-preference){.g10-sim-stage:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.18) 49%,transparent 62%);transform:translateX(-120%);animation:scilabLabSheen 8s ease-in-out infinite}@keyframes scilabLabSheen{0%,70%,100%{transform:translateX(-120%)}82%{transform:translateX(120%)}}}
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
  }, [markStarted, theme]);

  useEffect(() => {
    if (page !== 'lab10' && page !== 'lab11') return;
    let attempts = 0;
    let timer = 0;
    const focusPractical = () => {
      const doc = frameRef.current?.contentDocument;
      if (!doc?.body?.children.length) {
        if (attempts++ < 40) timer = window.setTimeout(focusPractical, 120);
        return;
      }
      if (!activePractical) return;
      if (activePractical.grade === 10 && activePractical.target) {
        const target = doc.getElementById(activePractical.target) as HTMLDetailsElement | null;
        if (target) { target.open = true; target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      } else if (activePractical.grade === 11 && typeof activePractical.startIndex === 'number') {
        const nav = doc.getElementById('nav');
        const button = nav?.querySelectorAll('button')[activePractical.startIndex] as HTMLButtonElement | undefined;
        button?.click();
      }
    };
    timer = window.setTimeout(focusPractical, 180);
    return () => window.clearTimeout(timer);
  }, [page, activePractical]);

  const onLabFrameLoad = () => frameReady();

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
    { id: 'progress', label: t.navProgress, icon: Activity },
    { id: 'about', label: t.navAbout, icon: CircleHelp },
  ];
  const navPage: Page = page === 'lab10' || page === 'lab11' ? 'practicals' : page;

  return (
    <div className={cn('app-shell min-h-screen', theme === 'light' && 'light-mode')}>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="site-header">
        <div className="header-inner mx-auto flex items-center justify-between">
          <button className="brand" onClick={() => navigate('home')} aria-label="SciLab LK home">
            <span className="brand-mark"><Atom size={21}/><i /></span>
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
      </header>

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

              <section className="section-block grade-section">
                <div className="section-heading"><div><div className="section-kicker">LEARNING SPACES / 01—02</div><h2>{t.learningSpaces}</h2><p>{t.learningCopy}</p></div><button className="text-link" onClick={() => openCollection()}>{t.viewAll}<ArrowRight size={16}/></button></div>
                <div className="grade-grid grid">
                  <GradeCard grade={10} title={t.grade10} description={t.grade10Copy} count={grade10.length} activities={grade10.reduce((sum, item) => sum + item.count, 0)} completed={grade10.filter((item) => started.includes(item.id)).length} onClick={() => openCollection('10')} />
                  <GradeCard grade={11} title={t.grade11} description={t.grade11Copy} count={grade11.length} activities={grade11.reduce((sum, item) => sum + item.count, 0)} completed={grade11.filter((item) => started.includes(item.id)).length} onClick={() => openCollection('11')} />
                </div>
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

          {(page === 'lab10' || page === 'lab11') && (
            <motion.div key={page} className="page-stack lab-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
              <div className="lab-toolbar"><button className="back-link" onClick={() => navigate('practicals')}><ArrowRight size={16}/>{t.backLibrary}</button><div><span className="live-dot"/> {page === 'lab10' ? 'GRADE 10' : 'GRADE 11'} / VIRTUAL LAB</div><span className="lab-current-name">{activePractical?.title ?? t.labNote}</span></div>
              <div className="lab-note"><Sparkles size={15}/>{t.labNote}</div>
              {activePractical && <SimulationLab key={activePractical.id} item={activePractical} lang={lang} />}
              <div className="legacy-lab-heading"><span className="section-kicker">ORIGINAL PRACTICAL WORKBENCH</span><h2>{lang === 'si' ? 'සම්පූර්ණ ප්‍රායෝගික මාර්ගෝපදේශය' : 'Full practical guide & experiment stages'}</h2><p>{lang === 'si' ? 'මුල් සිංහල උපදෙස්, සියලු ක්‍රියාකාරකම් සහ විශේෂිත සමාකරණ මෙහි අඛණ්ඩව පවතී.' : 'The original Sinhala instructions, all experiment activities and their dedicated simulations remain available below.'}</p></div>
              <div className="lab-frame-wrap">
                <iframe
                  key={page}
                  ref={frameRef}
                  title={page === 'lab10' ? 'Grade 10 interactive practical laboratory' : 'Grade 11 interactive practical laboratory'}
                  src={`${import.meta.env.BASE_URL}labs/${page === 'lab10' ? 'grade10' : 'grade11'}.html`}
                  onLoad={onLabFrameLoad}
                  className="lab-frame"
                />
              </div>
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
              <footer className="site-footer"><span>© 2026 SCILAB LK</span><span>YOUR JOURNEY, YOUR PACE <i>✳</i></span></footer>
            </motion.div>
          )}

          {page === 'about' && (
            <motion.div key="about" className="page-stack inner-page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .3 }}>
              <PageHeading kicker="ABOUT SCILAB LK" title={t.aboutTitle} description={t.aboutCopy} />
              <div className="about-grid"><div className="about-feature"><div className="about-feature-icon"><Microscope size={28}/></div><span className="section-kicker">OUR PURPOSE</span><h2>{t.mission}</h2><p>{t.missionCopy}</p><div className="about-decoration"><Atom size={150}/></div></div><div className="about-safety"><div className="about-feature-icon safety"><ShieldCheck size={25}/></div><span className="section-kicker">SAFE LEARNING</span><h2>{t.safety}</h2><p>{t.safetyCopy}</p><div className="about-safety-rule"><Check size={16}/> Simulations are for learning, not a replacement for supervised experiments.</div></div></div>
              <section className="developer-section" aria-labelledby="developer-heading">
                <div className="developer-section-heading">
                  <span className="section-kicker">THE DEVELOPER</span>
                  <p>{lang === 'si' ? 'SciLab LK සංවර්ධනය කළේ' : 'Designed and developed by'}</p>
                </div>
                <motion.div className="developer-card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .55, ease: 'easeOut' }}>
                  <div className="developer-photo-wrap">
                    <img className="developer-photo" src={`${import.meta.env.BASE_URL}team/yasiru-r-wijewardhana.webp`} alt="Yasiru R. Wijewardhana" loading="lazy" />
                    <span className="developer-photo-status" aria-label="Developer profile" />
                  </div>
                  <div className="developer-info">
                    <span className="developer-role"><span /> DEVELOPER</span>
                    <h2 id="developer-heading">Yasiru R. Wijewardhana</h2>
                    <p>{lang === 'si' ? 'SciLab LK වෙබ් අඩවියේ සංවර්ධක' : 'Developer of SciLab LK'}</p>
                  </div>
                  <a className="developer-github" href="https://github.com/venus520x" target="_blank" rel="noopener noreferrer" aria-label="Visit Yasiru R. Wijewardhana on GitHub">
                    <Github size={19}/>
                    <span><small>GITHUB</small><strong>@venus520x</strong></span>
                    <ArrowDownRight className="developer-github-arrow" size={17}/>
                  </a>
                  <div className="developer-card-glow" aria-hidden="true" />
                </motion.div>
              </section>
              <footer className="site-footer"><span>© 2026 SCILAB LK</span><span>SCIENCE / EXPLORED <i>✳</i></span></footer>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}><Check size={16}/>{toast}</motion.div>}</AnimatePresence>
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
