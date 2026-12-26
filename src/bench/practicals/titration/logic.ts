/** Pure rules and chemistry for the HCl / NaOH titration. No rendering here. */
export const NAOH_M = 0.1; // mol dm⁻³, the known solution
export const PIPETTE_ML = 25;
export const DROP_ML = 0.05;
export const EMPTY_READING = 55.4; // liquid level at the stopcock
export const FILLED_READING = -1.6; // a little above the zero mark

export type ItemId = 'hcl' | 'naoh' | 'btb' | 'funnel' | 'pipette' | 'dropper' | 'flask' | 'waste';
export type TargetId = 'burette' | 'flask' | 'hcl' | 'naoh' | 'btb' | 'bench' | 'funnel';
export type Action =
  | 'funnelOn' | 'funnelOff' | 'pourHcl' | 'fillPipette' | 'emptyPipette' | 'addDrop'
  | 'flaskToStand' | 'flaskToBench' | 'none';

export type State = {
  funnelOn: boolean;
  reading: number; // burette reading of the meniscus
  stopcock: 0 | 1 | 2; // closed, drop by drop, running
  pipetteFull: boolean;
  naohMl: number;
  btbDrops: number;
  flaskOnStand: boolean;
  initial: number | null;
  final: number | null;
  acidMl: number; // HCl delivered into the flask
  acidM: number; // the "unknown", never shown before the result
};

export const newState = (acidM = 0.095 + Math.random() * 0.02): State => ({
  funnelOn: false, reading: EMPTY_READING, stopcock: 0, pipetteFull: false, naohMl: 0,
  btbDrops: 0, flaskOnStand: false, initial: null, final: null, acidMl: 0, acidM,
});

export const endPointMl = (s: State) => (NAOH_M * s.naohMl) / s.acidM;
/** mL of acid past (+) or before (−) the end point. */
export const excessMl = (s: State) => (s.naohMl ? s.acidMl - endPointMl(s) : s.acidMl);

export type Tone = 'clear' | 'blue' | 'bluegreen' | 'green' | 'yellowgreen' | 'yellow';

// The colour change is spread over about ±1 mL so students can see it happen.
const stops: Array<[number, number]> = [[-1.4, 0x1c5ed6], [-0.55, 0x147fa8], [-0.15, 0x22a35f], [0.15, 0x3aad4a], [0.5, 0x9db62c], [1.0, 0xe8c52a]];

export function flaskLook(s: State): { tone: Tone; color: number; strength: number } {
  const hasLiquid = s.naohMl > 0 || s.acidMl > 0;
  if (!hasLiquid || !s.btbDrops) return { tone: 'clear', color: 0xcfe9f2, strength: 0 };
  const strength = Math.min(1, 0.55 + s.btbDrops * 0.2);
  // Water, HCl or NaOH alone decides the starting colour.
  const x = s.naohMl ? excessMl(s) : 2;
  let color = stops[0][1];
  if (x >= stops[stops.length - 1][0]) color = stops[stops.length - 1][1];
  else for (let i = 1; i < stops.length; i++) {
    const [x0, c0] = stops[i - 1], [x1, c1] = stops[i];
    if (x >= x0 && x <= x1) {
      const k = (x - x0) / (x1 - x0);
      const mix = (shift: number) => Math.round(((c0 >> shift) & 255) * (1 - k) + ((c1 >> shift) & 255) * k);
      color = (mix(16) << 16) | (mix(8) << 8) | mix(0);
      break;
    }
  }
  const tone: Tone = x < -0.7 ? 'blue' : x < -0.25 ? 'bluegreen' : x <= 0.25 ? 'green' : x <= 0.7 ? 'yellowgreen' : 'yellow';
  return { tone, color, strength };
}

export const toneName: Record<Tone, string> = {
  clear: 'අවර්ණ', blue: 'නිල්', bluegreen: 'නිල්-කොළ', green: 'කොළ', yellowgreen: 'කහ-කොළ', yellow: 'කහ',
};

export type Verdict = { ok: true; action: Action } | { ok: false; message: string };
const ok = (action: Action): Verdict => ({ ok: true, action });
const no = (message: string): Verdict => ({ ok: false, message });
const filled = (s: State) => s.reading < 49;

/** May `item` be used on `target` now? */
export function judge(s: State, item: ItemId, target: TargetId): Verdict {
  if (target === 'bench') {
    if (item === 'funnel' && s.funnelOn) return ok('funnelOff');
    if (item === 'flask' && s.flaskOnStand) {
      return s.stopcock ? no('ප්‍රථමයෙන් නළය (stopcock) වසන්න.') : ok('flaskToBench');
    }
    return ok('none');
  }
  if (target === 'funnel') target = 'burette';
  // Lifting the funnel off is right wherever it is put down.
  if (item === 'funnel' && s.funnelOn && target !== 'burette') return ok('funnelOff');
  if (s.final !== null) return no('පරීක්ෂණය අවසන්. නැවත කිරීමට ඉහළ ඇති "නැවත අරඹන්න" ඔබන්න.');
  switch (item) {
    case 'funnel':
      if (target !== 'burette') return no('පුනීලය භාවිත කරන්නේ බියුරෙට්ටුව පිරවීමටයි.');
      if (s.funnelOn) return ok('none');
      if (s.initial !== null) return no('ආරම්භක පාඨාංකය සටහන් කළ පසු බියුරෙට්ටුව නැවත නොපුරවන්න. එවිට පරිමාව වැරදෙයි.');
      return ok('funnelOn');
    case 'hcl':
      if (target === 'flask') return no('HCl කෙළින්ම ප්ලාස්කුවට වත් නොකරන්න. එහි පරිමාව මැනිය හැක්කේ බියුරෙට්ටුවෙන් පමණයි.');
      if (target !== 'burette') return no('HCl වත් කළ යුත්තේ බියුරෙට්ටුවට පමණයි. ද්‍රාවණ බෝතල් මිශ්‍ර නොකරන්න.');
      if (!s.funnelOn) return no('ප්‍රථමයෙන් බියුරෙට්ටුව මත පුනීලය තබන්න. නැතිනම් අම්ලය පිටතට හැලේ.');
      if (s.initial !== null) return no('අනුමාපනය අතරතුර බියුරෙට්ටුවට අම්ලය එකතු නොකරන්න.');
      if (s.stopcock) return no('වත් කිරීමට පෙර නළය (stopcock) වසන්න.');
      if (s.reading <= FILLED_READING + 0.1) return no('බියුරෙට්ටුව දැනටමත් පිරී ඇත.');
      return ok('pourHcl');
    case 'naoh':
      if (target === 'burette') return no('මෙම පරීක්ෂණයේ බියුරෙට්ටුවට දමන්නේ HCl ය. NaOH ප්ලාස්කුවට දමන්න.');
      return no('NaOH පරිමාව නිවැරදිව මැනීමට පිපෙට්ටුව භාවිත කරන්න.');
    case 'btb':
      return no('දර්ශකය වත් නොකරන්න. ඩ්‍රොපරයෙන් බිංදු 2–3ක් පමණක් එක් කරන්න.');
    case 'pipette':
      if (target === 'naoh') return s.pipetteFull ? no('පිපෙට්ටුව දැනටමත් 25.00 mL ලකුණ දක්වා පිරී ඇත.')
        : s.naohMl ? no('ප්ලාස්කුවේ දැනටමත් NaOH 25.00 mL ඇත. එක් වරක් පමණක් මනින්න.') : ok('fillPipette');
      if (target === 'flask') return s.pipetteFull ? ok('emptyPipette') : no('පිපෙට්ටුව හිස්ය. ප්‍රථමයෙන් NaOH බෝතලයෙන් පුරවන්න.');
      if (target === 'hcl') return no('මෙම පිපෙට්ටුව NaOH සඳහාය. HCl දමන්නේ බියුරෙට්ටුවටයි.');
      return no('පිපෙට්ටුව NaOH බෝතලයට හෝ ප්ලාස්කුවට ගෙන යන්න.');
    case 'dropper':
      if (target !== 'flask') return no('දර්ශකය එක් කළ යුත්තේ ප්ලාස්කුවටයි.');
      if (!s.naohMl) return no('ප්‍රථමයෙන් පිපෙට්ටුවෙන් NaOH 25.00 mL ප්ලාස්කුවට දමන්න.');
      if (s.flaskOnStand && s.btbDrops) return no('දර්ශකය එක් කළ යුත්තේ ප්ලාස්කුව බියුරෙට්ටුව යට තැබීමට පෙරයි.');
      if (s.btbDrops >= 3) return no('බිංදු 3ක් ප්‍රමාණවත්. වැඩිපුර දර්ශකය පාඨාංකයට බලපායි.');
      return ok('addDrop');
    case 'flask':
      if (target !== 'burette') return no('ප්ලාස්කුව තැබිය යුත්තේ බියුරෙට්ටුව යට සුදු පිඟන් ගඩොල මතයි.');
      if (s.flaskOnStand) return ok('none');
      if (s.stopcock) return no('ප්‍රථමයෙන් නළය (stopcock) වසන්න.');
      if (!s.naohMl || !s.btbDrops) return no('ප්‍රථමයෙන් මේසය මතදී ප්ලාස්කුවට NaOH සහ BTB එක් කරන්න.');
      return ok('flaskToStand');
    case 'waste':
      return no('අපද්‍රව්‍ය බීකරය බියුරෙට්ටුව යට තබා ඇත. ප්ලාස්කුව තැබූ විට එය ඉවත් වේ.');
  }
}

export function judgeStopcock(s: State, next: 0 | 1 | 2): Verdict {
  if (next === 0) return ok('none');
  if (s.final !== null) return no('පරීක්ෂණය අවසන්. නැවත කිරීමට "නැවත අරඹන්න" ඔබන්න.');
  if (s.funnelOn) return no('නළය විවෘත කිරීමට පෙර පුනීලය ඉවත් කරන්න. එහි ඇති බිංදු පාඨාංකය වෙනස් කරයි.');
  if (!filled(s)) return no('බියුරෙට්ටුවේ අම්ලය නැත. ප්‍රථමයෙන් HCl පුරවන්න.');
  if (s.initial !== null && !s.flaskOnStand) return no('ප්ලාස්කුව බියුරෙට්ටුව යට තබන්න. අපතේ යන අම්ලය ගණනය වැරදි කරයි.');
  if (s.initial === null && s.flaskOnStand) return no('ප්‍රථමයෙන් ආරම්භක පාඨාංකය සටහන් කරන්න.');
  if (s.initial !== null && !s.naohMl) return no('ප්ලාස්කුවේ NaOH නැත. පිපෙට්ටුවෙන් 25.00 mL දමන්න.');
  if (s.initial !== null && !s.btbDrops) return no('දර්ශකය නැතිව වර්ණ වෙනස නොපෙනේ. BTB එක් කරන්න.');
  return ok('none');
}

/** Burette readings are taken to the nearest 0.05 mL. */
export const roundReading = (v: number) => Math.round(v / 0.05) * 0.05;

export function judgeInitial(s: State): Verdict {
  if (s.initial !== null) return no('ආරම්භක පාඨාංකය දැනටමත් සටහන් කර ඇත.');
  if (s.funnelOn) return no('පාඨාංකය ගැනීමට පෙර පුනීලය ඉවත් කරන්න.');
  if (s.stopcock) return no('නළය වසා, මට්ටම නිශ්චල වූ පසු පාඨාංකය ගන්න.');
  if (!filled(s)) return no('ප්‍රථමයෙන් බියුරෙට්ටුව පුරවන්න.');
  if (s.reading < 0) return no('මට්ටම තවම 0 ලකුණට ඉහළින්. අපද්‍රව්‍ය බීකරයට ටිකක් බැස යා දෙන්න.');
  if (s.reading > 15) return no('අනුමාපනයට අම්ලය ප්‍රමාණවත් නොවේ. නැවත අරඹා බියුරෙට්ටුව පුරවන්න.');
  return ok('none');
}

export function judgeFinal(s: State): Verdict {
  if (s.initial === null) return no('ප්‍රථමයෙන් ආරම්භක පාඨාංකය සටහන් කරන්න.');
  if (!s.naohMl || !s.btbDrops) return no('ප්ලාස්කුවට NaOH සහ BTB එක් කර නැත.');
  if (s.stopcock) return no('ප්‍රථමයෙන් නළය වසන්න.');
  if (excessMl(s) < -0.25) return no('ද්‍රාවණය තවම අන්ත ලක්ෂ්‍යයට පැමිණ නැත. කොළ පැහැය ලැබෙන තුරු අම්ලය බිංදු වශයෙන් එක් කරන්න.');
  return ok('none');
}

export type Hint = { text: string; item?: ItemId; target?: TargetId; control?: 'stopcock' | 'initial' | 'final' };

export function nextHint(s: State): Hint {
  if (s.final !== null) return { text: 'ඉතා හොඳයි! පහත ගණනය බලා විද්‍යාගාර වාර්තාව විවෘත කරන්න.' };
  if (s.initial === null) {
    if (!filled(s) && !s.funnelOn) return { text: 'පුනීලය බියුරෙට්ටුව මතට ඇදගෙන යන්න.', item: 'funnel', target: 'burette' };
    if (s.funnelOn && s.reading > 0) return { text: 'HCl බෝතලය පුනීලයට ඇදගෙන ගොස් බියුරෙට්ටුව පුරවන්න.', item: 'hcl', target: 'burette' };
    if (s.funnelOn) return { text: 'පුනීලය බියුරෙට්ටුවෙන් ඉවත් කර මේසය මතට ගෙන යන්න.', item: 'funnel', target: 'bench' };
    if (s.reading < 0) return { text: s.stopcock ? 'මට්ටම 0 ලකුණට පහළින් ආ විට නළය වසන්න.' : 'නළය විවෘත කර තුඩ පුරවා, මට්ටම 0 ලකුණ දක්වා පහළට ගන්න.', control: 'stopcock' };
    if (s.stopcock) return { text: 'දැන් නළය වසන්න.', control: 'stopcock' };
    return { text: '"ආරම්භක පාඨාංකය සටහන් කරන්න" ඔබන්න.', control: 'initial' };
  }
  if (!s.naohMl) {
    return s.pipetteFull
      ? { text: 'පිපෙට්ටුව ප්ලාස්කුවට ගෙන ගොස් NaOH දමන්න.', item: 'pipette', target: 'flask' }
      : { text: 'පිපෙට්ටුව NaOH බෝතලයට ගෙන ගොස් 25.00 mL ගන්න.', item: 'pipette', target: 'naoh' };
  }
  if (s.btbDrops < 2) return { text: `ඩ්‍රොපරයෙන් BTB බිංදු 2–3ක් ප්ලාස්කුවට දමන්න (${s.btbDrops}/2).`, item: 'dropper', target: 'flask' };
  if (!s.flaskOnStand) return { text: 'ප්ලාස්කුව බියුරෙට්ටුව යටට ඇදගෙන යන්න.', item: 'flask', target: 'burette' };
  const x = excessMl(s);
  if (x >= -0.25) {
    return s.stopcock ? { text: 'වර්ණය වෙනස් විය! වහාම නළය වසන්න.', control: 'stopcock' }
      : { text: x > 0.7 ? 'ද්‍රාවණය කහ විය: අන්ත ලක්ෂ්‍යය ඉක්මවා ඇත. පාඨාංකය සටහන් කරන්න, නැතිනම් නැවත අරඹන්න.' : 'අන්ත ලක්ෂ්‍යයයි! "අවසාන පාඨාංකය සටහන් කරන්න" ඔබන්න.', control: 'final' };
  }
  if (x > -4) return { text: 'කහ පැහැ ලප මතු වේ. දැන් "බිංදු" හෝ "එක් බිංදුවක්" භාවිත කරන්න.', control: 'stopcock' };
  return { text: s.stopcock ? 'අම්ලය එක් වන විට වර්ණය නිරීක්ෂණය කරන්න.' : 'නළය විවෘත කර අනුමාපනය අරඹන්න.', control: 'stopcock' };
}

export function result(s: State) {
  if (s.initial === null || s.final === null) return null;
  const v1 = s.final - s.initial;
  const v2 = s.naohMl;
  const m1 = (NAOH_M * v2) / v1;
  return { v1, v2, m1, m2: NAOH_M, errorPct: ((m1 - s.acidM) / s.acidM) * 100 };
}
