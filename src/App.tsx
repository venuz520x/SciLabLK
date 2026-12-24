import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, ArrowDownRight, ArrowRight, Atom, Beaker, Check,
  CircleHelp, FlaskConical, Layers3, Leaf,
  Menu, Microscope, Moon, RotateCcw, Search, ShieldCheck, Sparkles,
  Sun, Waves, X, Zap,
} from 'lucide-react';
import { practicals, type Practical } from './data';
import ReactPracticalWorkbench from './components/ReactPracticalWorkbench';
import { HeroArtwork, GradeArtwork, PracticalArtwork } from './components/ScientificArtwork';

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
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('light-mode', theme === 'light');
    document.documentElement.classList.toggle('dark-mode', theme === 'dark');
    localStorage.setItem(STORE.theme, theme);
  }, [theme]);
  useEffect(() => { localStorage.setItem(STORE.language, lang); document.documentElement.lang = lang === 'si' ? 'si' : 'en'; }, [lang]);
  useEffect(() => { localStorage.setItem(STORE.started, JSON.stringify(started)); }, [started]);
  useEffect(() => {
    document.title = page === 'lab10' ? 'Grade 10 Lab — SciLab LK' : page === 'lab11' ? 'Grade 11 Lab — SciLab LK' : page === 'practicals' ? 'Practicals — SciLab LK' : page === 'progress' ? 'Progress — SciLab LK' : page === 'about' ? 'About — SciLab LK' : 'SciLab LK — Virtual Science Laboratory';
  }, [page]);
  useEffect(() => {
    if (activePractical) return;
    if (page === 'lab10') setActivePractical(practicals.find((item) => item.grade === 10) ?? null);
    if (page === 'lab11') setActivePractical(practicals.find((item) => item.grade === 11) ?? null);
  }, [page, activePractical]);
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
              {activePractical && <ReactPracticalWorkbench key={activePractical.id} item={activePractical} lang={lang} />}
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
      <div className={cn('grade-card-art', isTen ? 'grade-art-ten' : 'grade-art-eleven')}>
        <GradeArtwork grade={grade}/>
        <span className="grade-art-orbit"/><i/><b/>
      </div>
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
      <div className={cn('practical-card-art', `art-${tone}`)}>
        <PracticalArtwork item={item}/>
        <span className="practical-art-glow" />
      </div>
      <div className="practical-card-symbol"><Icon size={25}/><span className="symbol-ring"/></div>
      <h3 lang="si">{item.title}</h3><p className="practical-english">{item.english}</p>
      <div className="practical-card-foot"><span>{lang === 'si' ? `ක්‍රියාකාරකම් ${item.count}` : `${item.count} guided activities`}</span>{started && <span className="explored-indicator"><Check size={12}/>{lang === 'si' ? copy.si.explored : copy.en.explored}</span>}</div>
      <button className="practical-open" onClick={() => onOpen(item)}>{lang === 'si' ? copy.si.openLab : copy.en.openLab}<ArrowRight size={15}/></button>
    </motion.article>
  );
}

export default App;
