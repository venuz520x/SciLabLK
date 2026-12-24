import { type CSSProperties, type PointerEvent } from 'react';
import { useReducedMotion } from 'framer-motion';

export type DepthKind = 'labware' | 'reaction' | 'mechanics' | 'vectors' | 'friction' | 'equilibrium' | 'atomic' | 'mole' | 'bonds' | 'biology' | 'fluid' | 'waves' | 'optics' | 'separation' | 'photosynthesis' | 'physiology' | 'gas-exchange' | 'respirometer' | 'organism' | 'breathing' | 'virus' | 'development' | 'plant-response' | 'auxanometer' | 'classification' | 'reproduction' | 'levels';
type Language = 'en' | 'si';

function Molecule({ atomic = false, bond = false }: { atomic?: boolean; bond?: boolean }) {
  return (
    <div className={`depth-molecule${atomic ? ' is-atomic' : ''}${bond ? ' is-bond' : ''}`}>
      <i className="depth-bond bond-a" /><i className="depth-bond bond-b" /><i className="depth-bond bond-c" />
      <i className="depth-atom atom-main" /><i className="depth-atom atom-one" /><i className="depth-atom atom-two" /><i className="depth-atom atom-three" />
      {atomic && <><i className="depth-orbit orbit-x"/><i className="depth-orbit orbit-y"/><i className="depth-orbit orbit-z"/><i className="depth-electron electron-a"/><i className="depth-electron electron-b"/><i className="depth-electron electron-c"/></>}
    </div>
  );
}

function SceneModel({ kind, variant = -1 }: { kind: DepthKind; variant?: number }) {
  if (kind === 'labware') return <div className="depth-labware-scene">
    <div className="depth-test-rack"><i/><i/><i/><i/><i/><i/></div>
    <div className="depth-test-tube tube-starch"><i/><b/><span/></div>
    <div className="depth-test-tube tube-protein"><i/><b/><span/></div>
    <div className="depth-test-tube tube-lipid"><i/><b/><span/></div>
    <div className="depth-dropper"><i/></div>
    <div className="depth-model-caption">STARCH TEST · PROTEIN TEST · LIPID TEST</div>
  </div>;

  if (kind === 'gas-exchange') return <div className="depth-gas-exchange-scene">
    <div className="depth-gas-tube inlet-tube"><i/></div><div className="depth-gas-vessel absorber-vessel"><i/><b/><span/></div>
    <div className="depth-gas-chamber"><div className="gas-chamber-seed"><i/><b/><span/></div><div className="gas-chamber-glass"/></div>
    <div className="depth-gas-vessel lime-vessel"><i/><b/><span/></div><div className="depth-gas-tube outlet-tube"><i/></div>
    <div className="depth-gas-particles">{Array.from({length:7},(_,i)=><i key={i} style={{animationDelay:`${-i*.63}s`}}/>)}</div>
    <div className="depth-apparatus-label label-koh">KOH ABSORBER</div><div className="depth-apparatus-label label-sample">RESPIRING SAMPLE</div><div className="depth-apparatus-label label-lime">LIMEWATER</div>
    <div className="depth-model-caption">CO₂-FREE AIR → RESPIRATION → LIMEWATER TURNS MILKY</div>
  </div>;

  if (kind === 'respirometer') return <div className="depth-respirometer-scene">
    <div className="depth-respirometer-flask"><div className="respirometer-neck"/><div className="respirometer-seeds">{Array.from({length:6},(_,i)=><i key={i} style={{animationDelay:`${-i*.4}s`}}/>)}</div><div className="respirometer-koh"/><div className="respirometer-glass-shine"/></div>
    <div className="depth-respirometer-capillary"><i/><b/></div><div className="depth-respirometer-marker"/><div className="depth-respirometer-scale"><i/><i/><i/><i/><i/></div>
    <div className="depth-apparatus-label label-seeds">GERMINATING SEEDS</div><div className="depth-apparatus-label label-koh">KOH</div><div className="depth-apparatus-label label-meniscus">FLUID MARKER</div>
    <div className="depth-model-caption">O₂ UPTAKE · CO₂ ABSORBED · MANOMETER LEVEL SHIFTS</div>
  </div>;

  if (kind === 'organism') return <div className={`depth-organism-scene organism-${variant ?? 40}`}>
    <div className="depth-organism-shadow"/>
    {variant === 46 ? <div className="depth-chlamydomonas"><i/><b/><span/><em/></div>
      : variant === 41 ? <div className="depth-euglena"><i/><b/><span/><em/></div>
      : variant === 42 ? <div className="depth-paramecium"><i/><b/><span/>{Array.from({length:16},(_,i)=><em key={i} style={{transform:`rotate(${i*22.5}deg) translateY(-54px)`}}/>)}</div>
      : variant === 43 ? <div className="depth-fish"><i/><b/><span/><em/></div>
        : variant === 44 ? <div className="depth-bird"><i/><b/><span/><em/></div>
          : variant === 45 ? <div className="depth-plant-response"><i/><b/><span/><em/></div>
            : <div className="depth-amoeba"><i/><b/><span/><em/></div>}
    <div className="depth-model-caption">{variant === 46 ? 'CHLAMYDOMONAS · TWO FLAGELLA' : variant === 41 ? 'EUGLENA · FLAGELLAR PROPULSION' : variant === 42 ? 'PARAMECIUM · CILIA BEAT IN SEQUENCE' : variant === 43 ? 'FISH · TAIL AND FIN MOVEMENT' : variant === 44 ? 'BIRD · WING STROKE' : variant === 45 ? 'PLANT SHOOT · DIRECTIONAL GROWTH' : 'AMOEBA · PSEUDOPODIA EXTEND AND RETRACT'}</div>
  </div>;

  if (kind === 'breathing') return <div className={`depth-breathing-scene breathing-${variant ?? 46}`}>
    {variant === 47 ? <><div className="depth-gill-arch"/><div className="depth-gill-filaments"/ ><div className="depth-gill-water"/></>
      : variant === 48 ? <><div className="depth-frog-body"><i/><b/></div><div className="depth-buccal-floor"/></>
        : variant === 49 ? <><div className="depth-dog-thorax"><i/><b/></div><div className="depth-rib-lines"/></>
          : variant === 50 ? <><div className="depth-insect-body"><i/><b/><span/></div><div className="depth-spiracles"/></>
            : <><div className="depth-human-torso"><i/><b/></div><div className="depth-human-lungs"><i/><b/><span/></div><div className="depth-diaphragm"/></>}
    <div className="depth-model-caption">{variant === 47 ? 'GILL VENTILATION · WATER FLOW' : variant === 48 ? 'BUCCAL PUMPING · FLOOR MOVEMENT' : variant === 49 ? 'THORACIC EXPANSION · AIRFLOW' : variant === 50 ? 'ABDOMINAL PUMPING · SPIRACLES' : 'INHALATION · LUNG EXPANSION · EXHALATION'}</div>
  </div>;

  if (kind === 'classification') return <div className="depth-classification-scene"><div className="depth-specimen specimen-egg"><i/><b/></div><div className="depth-specimen specimen-tissue"><i/><b/><span/></div><div className="depth-specimen specimen-fossil"><i/><b/></div><div className="depth-model-caption">LIVING ORGANISM · TISSUE CONDITION · FOSSIL EVIDENCE</div></div>;

  if (kind === 'reproduction') return <div className={`depth-reproduction-scene reproduction-${variant ?? 0}`}><div className="depth-gamete gamete-one"><i/></div><div className="depth-gamete gamete-two"><i/></div><div className="depth-zygote"><i/><b/></div><div className="depth-vegetative-shoot"><i/><b/><span/></div><div className="depth-model-caption">GAMETE FUSION · CELL DIVISION · NEW ORGANISM</div></div>;

  if (kind === 'levels') return <div className="depth-levels-scene"><div className="depth-level-node level-cell"><i/></div><div className="depth-level-node level-tissue"><i/><b/><span/></div><div className="depth-level-node level-organ"><i/><b/></div><div className="depth-level-node level-system"><i/><b/><span/></div><div className="depth-level-node level-organism"><i/><b/><span/></div><div className="depth-model-caption">CELL → TISSUE → ORGAN → ORGAN SYSTEM → ORGANISM</div></div>;

  if (kind === 'virus') return <div className="depth-virus-scene"><div className="depth-host-cell"><div className="host-nucleus"/><i className="host-organelle org-a"/><i className="host-organelle org-b"/><i className="host-organelle org-c"/></div><div className="depth-virus-particle virus-a"><i/><b/></div><div className="depth-virus-particle virus-b"><i/><b/></div><div className="depth-virus-particle virus-c"><i/><b/></div><div className="depth-virus-rna"/><div className="depth-model-caption">ATTACHMENT · GENOME ENTRY · ASSEMBLY · RELEASE</div></div>;

  if (kind === 'development') return <div className="depth-development-scene"><div className="depth-cell-stage stage-one"><i/></div><div className="depth-cell-stage stage-two"><i/><b/></div><div className="depth-cell-stage stage-four"><i/><b/><span/><em/></div><div className="depth-development-arrows">→　→　→</div><div className="depth-model-caption">CELL GROWTH · DIVISION · DIFFERENTIATION</div></div>;

  if (kind === 'plant-response') return <div className="depth-plant-response-scene"><div className="depth-mimosa-stem"/><div className="depth-mimosa-leaf leaf-a"><i/><b/></div><div className="depth-mimosa-leaf leaf-b"><i/><b/></div><div className="depth-mimosa-leaf leaf-c"><i/><b/></div><div className="depth-touch-ripple"/><div className="depth-growth-light"/><div className="depth-model-caption">TOUCH RESPONSE · LEAF FOLDING · PHOTOTROPISM</div></div>;

  if (kind === 'auxanometer') return <div className="depth-auxanometer-scene"><div className="depth-auxanometer-pot"><i/><b/></div><div className="depth-auxanometer-shoot"><i/><b/><span/></div><div className="depth-auxanometer-string"/><div className="depth-auxanometer-pulley"><i/></div><div className="depth-auxanometer-dial"><i/><b/><span/></div><div className="depth-model-caption">SHOOT LENGTH INCREASE → STRING AND POINTER MOVE</div></div>;

  if (kind === 'atomic' || kind === 'mole' || kind === 'bonds' || kind === 'reaction') {
    return <div className={`depth-chemistry depth-chemistry-${kind}`}>
      <div className="depth-chem-label label-left">{kind === 'atomic' ? 'ELECTRON SHELLS' : kind === 'bonds' ? 'MOLECULAR BOND' : kind === 'mole' ? 'PARTICLE SCALE' : 'REACTION PARTICLES'}</div>
      <Molecule atomic={kind === 'atomic'} bond={kind === 'bonds'} />
      <div className="depth-molecule molecule-small"><i className="depth-bond bond-a"/><i className="depth-bond bond-b"/><i className="depth-atom atom-main"/><i className="depth-atom atom-one"/><i className="depth-atom atom-two"/></div>
      <div className="depth-particle-stream">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${16+i*7.6}%`, animationDelay: `${-i*.48}s` }}/>)}</div>
      <div className="depth-reaction-flash" />
    </div>;
  }

  if (kind === 'biology') return <div className="depth-cell-scene">
    <div className="depth-cell-shadow"/><div className="depth-cell-shell"><div className="depth-cell-inner"/><div className="depth-cell-nucleus"><i/></div>
      <i className="depth-organelle organelle-a"/><i className="depth-organelle organelle-b"/><i className="depth-organelle organelle-c"/><i className="depth-organelle organelle-d"/>
      {Array.from({ length: 14 }, (_, i) => <i key={i} className="depth-ribosome" style={{ left: `${16 + (i % 7) * 23}px`, top: `${18 + Math.floor(i / 7) * 105}px` }}/>)}</div>
    <div className="depth-model-caption">CELL MEMBRANE · CYTOPLASM · NUCLEUS</div>
  </div>;

  if (kind === 'mechanics' || kind === 'friction' || kind === 'vectors' || kind === 'equilibrium') return <div className={`depth-mechanics-scene depth-mechanics-${kind}`}>
    <div className="depth-track-side"/><div className="depth-track-top"><i/><i/><i/><i/><i/><i/></div>
    <div className="depth-trolley"><div className="trolley-top"/><div className="trolley-side"/><div className="trolley-face"><span>m</span></div><i className="trolley-wheel wheel-a"/><i className="trolley-wheel wheel-b"/></div>
    <div className="depth-force-arrow"><i/><b>F</b></div><div className="depth-friction-arrow"><i/><b>f</b></div>
    {kind === 'equilibrium' && <div className="depth-balance-beam"><i/><i/><b/></div>}
    <div className="depth-model-caption">{kind === 'friction' ? 'CONTACT FORCE · SURFACE RESISTANCE' : kind === 'equilibrium' ? 'MOMENTS · BALANCED LOAD' : 'FORCE · MASS · ACCELERATION'}</div>
  </div>;

  if (kind === 'fluid') return <div className="depth-fluid-scene">
    <div className="depth-fluid-vessel"><div className="vessel-rim"/><div className="vessel-liquid">{Array.from({length:6},(_,n)=><i key={n} style={{ bottom: `${8+n*13}px`, left: `${14+n*13}px`, animationDelay: `${-n*.6}s` }}/>)}</div><div className="vessel-glass-highlight"/><div className="vessel-base"/></div>
    <div className="depth-pressure-arrows">{[0,1,2,3].map((n) => <i key={n} style={{ width: `${29+n*14}px`, animationDelay: `${-n*.35}s` }}><b/></i>)}</div>
    <div className="depth-fluid-depth">h <span>↓</span></div><div className="depth-model-caption">HYDROSTATIC PRESSURE INCREASES WITH DEPTH</div>
  </div>;

  if (kind === 'waves') return <div className="depth-wave-scene">
    <div className="depth-wave-plane">
      <div className="depth-wave-ribbon ribbon-back"/><div className="depth-wave-ribbon ribbon-mid"/><div className="depth-wave-ribbon ribbon-front"/>
      {Array.from({ length: 12 }, (_, i) => <i key={i} className="depth-wave-node" style={{ left: `${4 + i * 8}%`, top: `${34 + Math.sin(i * Math.PI / 2.8) * 18}px`, transform: `translateZ(${i * 2}px)`, animationDelay: `${-i*.16}s` }}/>)}</div>
    <div className="depth-wave-axis"/><div className="depth-model-caption">ENERGY PROPAGATES · MEDIUM PARTICLES OSCILLATE</div>
  </div>;

  if (kind === 'optics') {
    const element = variant === 20 || variant === 21 ? 'mirror-concave'
      : variant === 22 ? 'mirror-convex'
        : variant === 23 ? 'glass-block'
          : variant === 26 ? 'lens-concave' : 'lens-convex';
    return <div className={`depth-optics-scene optics-${element}`}>
      <div className="depth-optical-bench"/><div className="depth-light-source"><i/></div>
      <div className={`depth-optical-element ${element}`}><i/></div>
      <div className="depth-light-ray ray-one"/><div className="depth-light-ray ray-two"/><div className="depth-light-ray ray-three"/>
      <div className="depth-focus-point"/><div className="depth-optics-label">{element.includes('mirror') ? 'INCIDENT RAYS · REFLECTION · FOCUS' : element === 'glass-block' ? 'REFRACTION THROUGH GLASS' : 'INCIDENT RAYS · REFRACTION · IMAGE'}</div>
    </div>;
  }

  if (kind === 'separation') {
    const mode = variant === 9 ? 'filtration' : variant === 10 ? 'crystal' : variant === 11 ? 'extraction' : variant === 13 ? 'chromatography' : 'distillation';
    return <div className={`depth-separation-scene depth-separation-${mode}`}>
      {mode === 'filtration' ? <><div className="depth-filter-funnel"><i/><b/><span/></div><div className="depth-beaker"><i/></div><div className="depth-filtrate-drop"/></> : null}
      {mode === 'crystal' ? <><div className="depth-crystal-dish">{Array.from({length:12},(_,i)=><i key={i} style={{ left: `${13+i*13}px`, top: `${9+(i%3)*5}px`, animationDelay: `${-i*.3}s` }}/>)}</div><div className="depth-vapour-cloud"/></> : null}
      {mode === 'extraction' ? <div className="depth-separating-funnel"><i/><b/><span/></div> : null}
      {mode === 'chromatography' ? <div className="depth-chromatography-paper"><i/><b/><span/><em/></div> : null}
      {mode === 'distillation' ? <><div className="depth-distill-flask"><i/><b/><span/></div><div className="depth-condenser"><i/><b/></div><div className="depth-receiver"><i/></div><div className="depth-heater"/></> : null}
      <div className="depth-model-caption">{mode === 'filtration' ? 'RESIDUE RETAINED · FILTRATE PASSES THROUGH' : mode === 'crystal' ? 'ORDERED CRYSTAL GROWTH' : mode === 'extraction' ? 'IMMISCIBLE LIQUID LAYERS' : mode === 'chromatography' ? 'PIGMENTS SEPARATE BY AFFINITY' : 'VAPOUR → CONDENSATION → LIQUID'}</div>
    </div>;
  }

  if (kind === 'photosynthesis') return <div className="depth-plant-scene">
    <div className="depth-sun"><i/><b/><span/></div><div className="depth-plant-stem"/><div className="depth-leaf leaf-left"><i/></div><div className="depth-leaf leaf-right"><i/></div>
    <div className="depth-plant-root"/><div className="depth-gas gas-co2">CO₂</div><div className="depth-gas gas-o2">O₂</div>
    <div className="depth-sugar-particles">{Array.from({length:5},(_,i)=><i key={i} style={{ left: `${45 + i * 7}%`, animationDelay: `${-i*.45}s` }}/>)}</div><div className="depth-model-caption">LIGHT ENERGY · CO₂ + H₂O → GLUCOSE + O₂</div>
  </div>;

  return <div className={`depth-body-scene ${variant === 28 ? 'kidney-scene' : variant === 29 ? 'capillary-scene' : variant === 31 ? 'neuron-scene' : variant === 32 ? 'skin-scene' : variant === 27 ? 'lung-scene' : 'heart-scene'}`}>
    {variant === 32 ? <div className="depth-skin-scene"><div className="depth-skin-layers"><i/><b/><span/></div><div className="depth-sweat-gland"><i/><b/><em/></div><div className="depth-sweat-drop"/></div> : null}
    {variant === 28 ? <><div className="depth-kidney"><i/><b/><span/></div><div className="depth-vessel vessel-red"/><div className="depth-vessel vessel-blue"/><div className="depth-flow-particles"/></> : null}
    {variant === 29 ? <div className="depth-capillary-network"><div className="depth-capillary-arteriole"/><div className="depth-capillary-venule"/><div className="depth-capillary-branch branch-a"/><div className="depth-capillary-branch branch-b"/><div className="depth-capillary-branch branch-c"/><div className="depth-capillary-branch branch-d"/><div className="depth-capillary-cell cell-a"/><div className="depth-capillary-cell cell-b"/><div className="depth-capillary-cell cell-c"/><div className="depth-capillary-label label-arteriole">ARTERIOLE</div><div className="depth-capillary-label label-capillary">CAPILLARY BED</div><div className="depth-capillary-label label-venule">VENULE</div></div> : null}
    {variant === 31 ? <><div className="depth-neuron-soma"><i/></div><div className="depth-neuron-axon"/><div className="depth-neuron-dendrite dendrite-a"/><div className="depth-neuron-dendrite dendrite-b"/><div className="depth-neuron-signal"/></> : null}
    {variant === 27 ? <><div className="depth-lung lung-left"/><div className="depth-lung lung-right"/><div className="depth-trachea"/><div className="depth-diaphragm"/></> : null}
    {variant !== 27 && variant !== 28 && variant !== 29 && variant !== 31 && variant !== 32 ? <><div className="depth-heart"><i/><b/></div><div className="depth-vessel vessel-red"/><div className="depth-vessel vessel-blue"/><div className="depth-flow-particles"/></> : null}
    <div className="depth-model-caption">{variant === 32 ? 'SKIN · SWEAT GLANDS · WATER AND SALT REMOVAL' : variant === 28 ? 'GLOMERULAR FILTRATION · REABSORPTION' : variant === 29 ? 'ARTERIOLE → CAPILLARIES → VENULE · EXCHANGE' : variant === 31 ? 'ELECTRICAL SIGNAL PROPAGATION' : variant === 27 ? 'INHALATION · EXHALATION' : 'RHYTHMIC PUMP · BLOOD CIRCULATION'}</div>
  </div>;
}

export default function PracticalDepthScene({ kind, active, speed, variant, lang, step = 0, stepCount = 1, mode = 'default', secondaryMode = 'default', energyOn = true, touched = false, progress = 0 }: {
  kind: DepthKind; active: boolean; speed: number; variant?: number; lang: Language;
  step?: number; stepCount?: number; mode?: string; secondaryMode?: string; energyOn?: boolean; touched?: boolean; progress?: number;
}) {
  const reducedMotion = useReducedMotion();
  const pause = !active || Boolean(reducedMotion);
  const setTilt = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    const gain = event.pointerType === 'touch' ? 0.4 : 1;
    event.currentTarget.style.setProperty('--depth-tilt-x', `${(-y * 8 * gain).toFixed(2)}deg`);
    event.currentTarget.style.setProperty('--depth-tilt-y', `${(x * 11 * gain).toFixed(2)}deg`);
  };
  const resetTilt = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--depth-tilt-x', '0deg');
    event.currentTarget.style.setProperty('--depth-tilt-y', '0deg');
  };
  const safeSpeed = Number.isFinite(speed) ? Math.min(2.5, Math.max(.4, speed)) : 1;
  const safeStep = Number.isFinite(step) ? Math.max(0, Math.floor(step)) : 0;
  const safeStepCount = Number.isFinite(stepCount) ? Math.max(1, Math.floor(stepCount)) : 1;
  const safeProgress = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const style = {
    '--depth-cycle': `${(5.2 / safeSpeed).toFixed(2)}s`,
    '--depth-fast': `${(2.1 / safeSpeed).toFixed(2)}s`,
    '--depth-orbit': `${(3.64 / safeSpeed).toFixed(2)}s`,
    '--depth-pulse': `${(1.35 / safeSpeed).toFixed(2)}s`,
    '--depth-tilt-x': '0deg', '--depth-tilt-y': '0deg', '--depth-progress': safeProgress,
  } as CSSProperties;
  return <div className={`depth-scene depth-${kind}${pause ? ' is-paused' : ''}${touched ? ' is-touched' : ''}`} style={style}
    data-step={safeStep} data-step-count={safeStepCount} data-progress={safeProgress.toFixed(2)} data-mode={mode} data-secondary-mode={secondaryMode} data-energy={energyOn ? 'on' : 'off'}
    onPointerMove={setTilt} onPointerLeave={resetTilt} role="img" aria-label={lang === 'si' ? 'ත්‍රිමාණ විද්‍යාත්මක සමාකරණය; මවුසය හෝ ඇඟිල්ල ගෙන ගොස් දර්ශනය කරකවන්න' : 'Interactive 3D scientific model; move a pointer or finger to change the viewing angle'}>
    <div className="depth-scene-glow glow-a"/><div className="depth-scene-glow glow-b"/><div className="depth-stars"/>
    <div className="depth-scene-hud"><span><i/> REAL-TIME 3D MODEL</span><span>{lang === 'si' ? 'දර්ශනය කරකවන්න' : 'POINTER TO ORBIT'}</span></div>
    <div className="depth-world"><div className="depth-world-floor"/><div className="depth-world-backlight"/><div className="depth-world-object"><SceneModel kind={kind} variant={variant}/></div></div>
    <div className="depth-scene-footer"><span>SCILAB / {kind.toUpperCase()}</span><span>{safeSpeed.toFixed(1)}×</span></div>
  </div>;
}
