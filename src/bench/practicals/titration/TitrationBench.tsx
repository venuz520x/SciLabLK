import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ClipboardList, FileText, Printer, RotateCcw, Table2, Volume2, VolumeX, X, ZoomIn, ZoomOut } from 'lucide-react';
import '@fontsource/noto-sans-sinhala/sinhala-400.css';
import '@fontsource/noto-sans-sinhala/sinhala-700.css';
import '@fontsource/noto-sans-sinhala/sinhala-800.css';
import BenchLogo from '../../BenchLogo';
import '../../bench.css';
import BuretteView from './BuretteView';
import { EMPTY_READING, flaskLook, newState, nextHint, result, roundReading, toneName, type State } from './logic';
import { TitrationScene, type Snapshot } from './scene';

const two = (v: number) => v.toFixed(2);
const swatch = (s: State) => (s.btbDrops ? `#${flaskLook(s).color.toString(16).padStart(6, '0')}` : 'transparent');

function Results({ s }: { s: State }) {
  const r = result(s);
  const rows: Array<[string, string]> = [
    ['ආරම්භක පාඨාංකය', s.initial === null ? '—' : `${two(s.initial)} mL`],
    ['අවසාන පාඨාංකය', s.final === null ? '—' : `${two(s.final)} mL`],
    ['භාවිත වූ HCl (V₁)', r ? `${two(r.v1)} mL` : '—'],
    ['NaOH පරිමාව (V₂)', s.naohMl ? `${two(s.naohMl)} mL` : '—'],
    ['BTB බිංදු', s.btbDrops ? String(s.btbDrops) : '—'],
  ];
  return (
    <table className="bx-table">
      <tbody>
        {rows.map(([k, v]) => <tr key={k} className={v === '—' ? '' : 'filled'}><th>{k}</th><td>{v}</td></tr>)}
        <tr><th>ද්‍රාවණයේ වර්ණය</th><td><i className="bx-swatch" style={{ background: swatch(s) }} />{s.btbDrops ? toneName[flaskLook(s).tone] : '—'}</td></tr>
      </tbody>
    </table>
  );
}

function Calculation({ s }: { s: State }) {
  const r = result(s);
  if (!r) return null;
  const frac = (a: string, b: string) => <span className="bx-frac"><span>{a}</span><span>{b}</span></span>;
  const over = r.errorPct < -1.2;
  return (
    <div className="bx-calc">
      <p className="bx-eq">HCl + NaOH → NaCl + H₂O &nbsp;(n₁ = 1, n₂ = 1)</p>
      <p className="bx-formula">{frac('M₁V₁', 'n₁')} = {frac('M₂V₂', 'n₂')}</p>
      <p className="bx-formula">{frac(`M₁ × ${two(r.v1)}`, '1')} = {frac(`${r.m2.toFixed(3)} × ${two(r.v2)}`, '1')}</p>
      <p className="bx-answer">HCl සාන්ද්‍රණය M₁ = <b>{r.m1.toFixed(4)} mol dm⁻³</b></p>
      <p className={over ? 'bx-note warn' : 'bx-note'}>
        {over ? 'අන්ත ලක්ෂ්‍යය ඉක්මවා අම්ලය එක් වී ඇත. එබැවින් ගණනය කළ සාන්ද්‍රණය සැබෑ අගයට වඩා අඩුය. නැවත උත්සාහ කරන්න.' : `සැබෑ අගය ${s.acidM.toFixed(4)} mol dm⁻³. දෝෂය ${Math.abs(r.errorPct).toFixed(1)}%.`}
      </p>
    </div>
  );
}

const steps: Array<[string, (s: State) => boolean]> = [
  ['පුනීලයක් ආධාරයෙන් බියුරෙට්ටුවට HCl පුරවන්න.', (s) => s.reading < 49],
  ['පුනීලය ඉවත් කර, තුඩ පුරවා ආරම්භක පාඨාංකය සටහන් කරන්න.', (s) => s.initial !== null],
  ['පිපෙට්ටුවෙන් NaOH 25.00 mL ප්ලාස්කුවට දමන්න.', (s) => s.naohMl > 0],
  ['BTB දර්ශකයෙන් බිංදු 2–3ක් එක් කරන්න.', (s) => s.btbDrops >= 2],
  ['ප්ලාස්කුව සුදු පිඟන් ගඩොල මත බියුරෙට්ටුව යට තබන්න.', (s) => s.flaskOnStand],
  ['ප්ලාස්කුව සොලවමින් කොළ පැහැය ලැබෙන තුරු අම්ලය එක් කරන්න.', (s) => s.acidMl > 0 && ['green', 'yellowgreen', 'yellow'].includes(flaskLook(s).tone)],
  ['අවසාන පාඨාංකය සටහන් කර සාන්ද්‍රණය ගණනය කරන්න.', (s) => s.final !== null],
];

export default function TitrationBench({ onExit }: { onExit: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<TitrationScene | null>(null);
  const [s, setS] = useState<Snapshot>(() => ({ ...newState(), busy: false }));
  const [view, setView] = useState<'bench' | 'board'>('bench');
  const [sound, setSound] = useState(true);
  const [report, setReport] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [warning, setWarning] = useState('');
  const [failed, setFailed] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    let dead = false;
    const warn = (message: string) => {
      setWarning(message);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setWarning(''), 5200);
    };
    // Bottle labels are painted on canvas, so the Sinhala font must be ready first.
    const fonts = Promise.all(['400', '700', '800'].map((w) => document.fonts.load(`${w} 24px "Noto Sans Sinhala"`, 'ක')));
    fonts.catch(() => undefined).then(() => {
      if (dead || !host.current) return;
      try {
        scene.current = new TitrationScene(host.current, { change: setS, warn });
        setS({ ...scene.current.state, busy: false });
        if (import.meta.env.DEV) (window as unknown as { __bench?: TitrationScene }).__bench = scene.current;
      } catch (error) {
        console.error(error);
        setFailed(true);
      }
    });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dead = true;
      window.clearTimeout(timer.current);
      scene.current?.dispose();
      scene.current = null;
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => { if (scene.current) scene.current.audio.enabled = sound; if (!sound) scene.current?.audio.pour(false); }, [sound]);

  const reset = useCallback(() => { setWarning(''); setReport(false); scene.current?.reset(); }, []);
  const hint = nextHint(s);
  const r = result(s);
  const level = s.reading >= EMPTY_READING - 0.01 ? 'හිස්' : s.reading < 0 ? '0 ට ඉහළින්' : `${two(roundReading(s.reading))} mL`;

  return (
    <div className="bx" lang="si">
      <header className="bx-bar bx-top">
        <button className="bx-btn icon" onClick={onExit} aria-label="ආපසු"><ArrowLeft size={18} /></button>
        <BenchLogo />
        <div className="bx-title"><strong>SciLab LK</strong><span>අම්ල–භෂ්ම අනුමාපනය</span></div>
        <button className="bx-btn" aria-label="විද්‍යාගාර වාර්තාව" onClick={() => setReport(true)}><FileText size={16} /><span>විද්‍යාගාර වාර්තාව</span></button>
        <button className="bx-btn" aria-label="නැවත අරඹන්න" onClick={reset}><RotateCcw size={16} /><span>නැවත අරඹන්න</span></button>
      </header>

      <div className="bx-hint" aria-live="polite"><b>ඊළඟ පියවර</b><p>{s.busy ? '…' : hint.text}</p></div>

      <main className="bx-stage">
        <div ref={host} className="bx-canvas" role="application" aria-label="අතථ්‍ය විද්‍යාගාර මේසය" />
        {failed && <p className="bx-fail">මෙම උපාංගයේ 3D දර්ශනය (WebGL) ක්‍රියා නොකරයි. වෙනත් බ්‍රවුසරයක් උත්සාහ කරන්න.</p>}
        <aside className="bx-panel bx-reading">
          <small>බියුරෙට්ටු පාඨාංකය</small>
          <output>{level}</output>
          <BuretteView reading={s.reading} />
        </aside>
        <aside className={`bx-panel bx-results ${showTable || s.final !== null ? 'open' : ''}`}>
          <h2><ClipboardList size={15} />ප්‍රතිඵල වගුව</h2>
          <Results s={s} />
          <Calculation s={s} />
        </aside>
        {warning && <div className="bx-warn" role="alert"><p>{warning}</p><button onClick={() => setWarning('')} aria-label="වසන්න"><X size={15} /></button></div>}
        {view === 'board' && (
          <section className="bx-board">
            <h2>අම්ල–භෂ්ම අනුමාපනය</h2>
            <p><b>අරමුණ:</b> 0.100 mol dm⁻³ NaOH ද්‍රාවණයක් භාවිතයෙන් HCl ද්‍රාවණයක සාන්ද්‍රණය සෙවීම.</p>
            <ol>{steps.map(([text, done]) => <li key={text} className={done(s) ? 'done' : ''}><i>{done(s) && <Check size={13} />}</i>{text}</li>)}</ol>
            <div className="bx-scale"><span style={{ background: '#1c5ed6' }}>නිල් · භාෂ්මික</span><span style={{ background: '#2fa857' }}>කොළ · උදාසීන</span><span style={{ background: '#d8b41f' }}>කහ · ආම්ලික</span></div>
            <p className="bx-formula-line">HCl + NaOH → NaCl + H₂O &nbsp;·&nbsp; M₁V₁/n₁ = M₂V₂/n₂</p>
            <Results s={s} />
            <Calculation s={s} />
          </section>
        )}
      </main>

      <div className="bx-dock">
        <div className={`bx-seg ${hint.control === 'stopcock' ? 'hinted' : ''}`} role="group" aria-label="බියුරෙට්ටු නළය">
          {(['වසන්න', 'බිංදු', 'ධාරාව'] as const).map((label, i) => (
            <button key={label} aria-pressed={s.stopcock === i} disabled={s.busy} onClick={() => scene.current?.setStopcock(i as 0 | 1 | 2)}>{label}</button>
          ))}
        </div>
        <button className="bx-btn" disabled={s.busy} onClick={() => scene.current?.oneDrop()}>එක් බිංදුවක්</button>
        <button className="bx-btn" disabled={!s.flaskOnStand} onClick={() => scene.current?.swirlFlask()}>සොලවන්න</button>
        {s.initial === null
          ? <button className={`bx-btn primary ${hint.control === 'initial' ? 'hinted' : ''}`} disabled={s.busy} onClick={() => scene.current?.recordInitial()}>ආරම්භක පාඨාංකය සටහන් කරන්න</button>
          : s.final === null
            ? <button className={`bx-btn primary ${hint.control === 'final' ? 'hinted' : ''}`} disabled={s.busy} onClick={() => scene.current?.recordFinal()}>අවසාන පාඨාංකය සටහන් කරන්න</button>
            : <button className="bx-btn primary hinted" onClick={() => setReport(true)}>වාර්තාව බලන්න</button>}
      </div>

      <footer className="bx-bar bx-bottom">
        <button className="bx-btn icon" onClick={() => setSound((v) => !v)} aria-label="ශබ්දය" aria-pressed={sound}>{sound ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
        <button className="bx-btn icon zoom" onClick={() => scene.current?.zoomBy(0.87)} aria-label="කුඩා කරන්න"><ZoomOut size={17} /></button>
        <button className="bx-btn icon zoom" onClick={() => scene.current?.zoomReset()} aria-label="මුල් විශාලනය">1×</button>
        <button className="bx-btn icon zoom" onClick={() => scene.current?.zoomBy(1.15)} aria-label="විශාල කරන්න"><ZoomIn size={17} /></button>
        <button className="bx-btn bx-table-toggle" aria-label="ප්‍රතිඵල වගුව" onClick={() => setShowTable((v) => !v)} aria-pressed={showTable}><Table2 size={16} /><span>වගුව</span></button>
        <div className="bx-seg bx-views">
          <button aria-pressed={view === 'bench'} onClick={() => setView('bench')}>මේසය</button>
          <button aria-pressed={view === 'board'} onClick={() => setView('board')}>පුවරුව</button>
        </div>
      </footer>

      {report && (
        <div className="bx-modal" onClick={() => setReport(false)}>
          <article className="bx-report" onClick={(e) => e.stopPropagation()}>
            <header><h2>විද්‍යාගාර වාර්තාව</h2><button onClick={() => window.print()} aria-label="මුද්‍රණය"><Printer size={17} /></button><button onClick={() => setReport(false)} aria-label="වසන්න"><X size={17} /></button></header>
            <h3>පරීක්ෂණය</h3><p>ප්‍රබල අම්ලයක් (HCl) හා ප්‍රබල භෂ්මයක් (NaOH) අතර අනුමාපනය.</p>
            <h3>උපකරණ හා ද්‍රව්‍ය</h3><p>බියුරෙට්ටුව, ආධාරකය, 25 mL පිපෙට්ටුව, 250 mL අනුමාපන ප්ලාස්කුව, පුනීලය, ඩ්‍රොපරය, සුදු පිඟන් ගඩොල, HCl, 0.100 mol dm⁻³ NaOH, බ්‍රොමොතයිමොල් බ්ලූ (BTB).</p>
            <h3>පාඨාංක</h3><Results s={s} />
            <h3>ගණනය</h3>{r ? <Calculation s={s} /> : <p>අවසාන පාඨාංකය සටහන් කළ පසු ගණනය මෙහි දිස්වේ.</p>}
            <h3>නිගමනය</h3><p>{r ? `HCl ද්‍රාවණයේ සාන්ද්‍රණය ${r.m1.toFixed(3)} mol dm⁻³ වේ.` : '—'}</p>
            <h3>ආරක්ෂාව</h3><p>සැබෑ විද්‍යාගාරයේදී ආරක්ෂිත උපැස් යුවළ පළඳින්න. පිපෙට්ටුව කිසිවිටෙක මුවින් නොඅදින්න.</p>
          </article>
        </div>
      )}
    </div>
  );
}
