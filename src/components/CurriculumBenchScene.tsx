import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Box, ClipboardList, Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Stage } from '../bench/core/stage';
import { makeCurriculumModel } from './curriculumModels';
import { getGrade10Scene } from './grade10SceneEngine';
import type { DepthKind } from './PracticalDepthScene';

type Props = {
  kind: DepthKind; variant?: number; activityId?: string; lang: 'en' | 'si';
  active: boolean; speed: number; step: number; stepCount: number; stepText?: string;
  optionIndex?: number; progress?: number; energyOn?: boolean; touched?: boolean; mode?: string; secondaryMode?: string; studentMode?: boolean;
};

export default function CurriculumBenchScene(props: Props) {
  const { kind, variant = -1, activityId, lang, step, stepCount, stepText } = props;
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const reduced = useReducedMotion();
  const [view, setView] = useState<'bench' | 'board'>('bench');
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const rotation = useRef({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const si = lang === 'si';

  useEffect(() => {
    if (view !== 'bench' || !host.current) return;
    let current: Stage | null = null;
    try {
      current = new Stage(host.current, 'low');
      stage.current = current;
      current.setFraming({ halfWidth: 2.65, minY: -.25, maxY: 3.25 });
      const model = makeCurriculumModel(kind, variant, !activityId, activityId, props.mode, props.energyOn, props.optionIndex ?? 0);
      current.scene.add(model.root);
      let clock = 0;
      current.onFrame = (dt) => {
        const p = latest.current;
        if (p.active && !reduced) clock += dt * p.speed;
        model.update(clock, p.progress !== undefined ? p.progress * Math.max(1, p.stepCount - 1) : p.step, p.stepCount, { touched: p.touched, energyOn: p.energyOn, mode: p.mode });
        model.root.rotation.x = rotation.current.x;
        model.root.rotation.y = rotation.current.y;
      };
      current.setZoom(zoom);
      current.start();
    } catch (error) {
      console.warn('3D view unavailable', error);
      current?.dispose();
      stage.current = null;
      setFailed(true);
      setView('board');
    }
    return () => { current?.dispose(); stage.current = null; };
  }, [kind, variant, view, reduced, activityId, props.mode, props.energyOn, props.optionIndex]);

  const changeZoom = (z: number) => {
    const next = Math.max(.75, Math.min(1.7, z));
    setZoom(next); stage.current?.setZoom(next);
  };
  const reset = () => {
    rotation.current = { x: 0, y: 0 }; changeZoom(1);
  };
  const svg = activityId?.startsWith('g10-act-') ? getGrade10Scene(activityId, step) : '';
  return <section className="curriculum-scene">
    <div className="curriculum-scene-bar">
      <span><i/> {si ? 'අන්තර්ක්‍රියාකාරී ආකෘතිය' : 'Interactive model'}</span>
      {!props.studentMode && <div className="curriculum-view-switch">
        <button className={view === 'bench' ? 'selected' : ''} onClick={() => setView('bench')}><Box size={15}/> {si ? 'බංකුව' : 'Bench'}</button>
        <button className={view === 'board' ? 'selected' : ''} onClick={() => setView('board')}><ClipboardList size={15}/> {si ? 'පුවරුව' : 'Board'}</button>
      </div>}
    </div>
    {view === 'bench' ? <div className="curriculum-canvas-wrap"
      onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => {
        const d = drag.current; if (!d || d.id !== e.pointerId) return;
        rotation.current.y = Math.max(-1.1, Math.min(1.1, rotation.current.y + (e.clientX - d.x) * .008));
        rotation.current.x = Math.max(-.35, Math.min(.35, rotation.current.x + (e.clientY - d.y) * .004));
        d.x = e.clientX; d.y = e.clientY;
      }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <div ref={host} className="curriculum-canvas"/>
      <span className="curriculum-drag-hint"><Maximize2 size={13}/> {si ? 'ඇද කරකවන්න' : 'Drag to rotate'}</span>
    </div> : <div className="curriculum-board">
      {failed && <p>{si ? '3D දර්ශනය ලබාගත නොහැක.' : '3D is unavailable on this device.'}</p>}
      {svg ? <img alt={si ? 'පියවරේ විද්‍යාත්මක රූපය' : 'Scientific diagram for this step'} src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)}/>
        : <div className="curriculum-board-step"><small>{si ? 'පියවර' : 'Step'} {step + 1} / {stepCount}</small><p>{stepText}</p></div>}
    </div>}
    <div className="curriculum-scene-foot">
      <span>{props.studentMode ? (si ? 'නිරීක්ෂණ දර්ශනය' : 'Observation view') : <>{si ? 'පියවර' : 'Step'} {step + 1} / {stepCount}</>}</span>
      {view === 'bench' && <div>
        <button aria-label="Zoom out" onClick={() => changeZoom(zoom - .15)}><ZoomOut size={16}/></button>
        <button aria-label="Zoom in" onClick={() => changeZoom(zoom + .15)}><ZoomIn size={16}/></button>
        <button aria-label={si ? 'දර්ශනය නැවත සකසන්න' : 'Reset view'} onClick={reset}><RotateCcw size={16}/></button>
      </div>}
    </div>
  </section>;
}
