import { useId } from 'react';
import { motion } from 'framer-motion';
import type { Practical } from '../data';

type ArtProps = { className?: string };


/** Hand-built SVG science artwork. Every element is drawn in code; no stock/raster image is used. */
export function HeroArtwork({ className = '' }: ArtProps) {
  return (
    <div className={`hero-art hero-art-native ${className}`} aria-hidden="true">
      <div className="art-halo" />
      <div className="art-orbit orbit-one"><span /><span /><span /></div>
      <div className="art-orbit orbit-two"><span /><span /></div>
      <div className="art-orbit orbit-three"><span /></div>
      <svg className="lab-art-svg" viewBox="0 0 600 500" role="presentation">
        <defs>
          <linearGradient id="heroGlass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f5ffff" stopOpacity=".82"/><stop offset=".34" stopColor="#65d9df" stopOpacity=".18"/><stop offset="1" stopColor="#7b91ef" stopOpacity=".12"/></linearGradient>
          <linearGradient id="heroLiquid" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#46f0c4"/><stop offset=".55" stopColor="#19bada"/><stop offset="1" stopColor="#656bdf"/></linearGradient>
          <linearGradient id="heroMetal" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f1ffff"/><stop offset=".4" stopColor="#9dcbd9"/><stop offset="1" stopColor="#426b91"/></linearGradient>
          <radialGradient id="heroCell"><stop stopColor="#b2ffe3" stopOpacity=".9"/><stop offset=".55" stopColor="#37c9a7" stopOpacity=".58"/><stop offset="1" stopColor="#2477ac" stopOpacity=".3"/></radialGradient>
          <filter id="heroGlow"><feGaussianBlur stdDeviation="6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <filter id="heroSoft"><feGaussianBlur stdDeviation="18"/></filter>
        </defs>
        <ellipse cx="302" cy="438" rx="245" ry="24" fill="#24d8c5" opacity=".15" filter="url(#heroSoft)"/>

        {/* DNA double helix */}
        <g transform="translate(65 55)" opacity=".92">
          <path d="M 0 0 C 105 50 105 105 0 155 C -105 205 -105 260 0 310" fill="none" stroke="#54d9ff" strokeWidth="5" strokeLinecap="round"/>
          <path d="M 0 0 C -105 50 -105 105 0 155 C 105 205 105 260 0 310" fill="none" stroke="#7a86ff" strokeWidth="5" strokeLinecap="round"/>
          {Array.from({ length: 12 }, (_, i) => {
            const t = i / 11;
            const x = Math.sin(t * Math.PI * 3) * 48;
            const y = t * 310;
            return <g key={i}><path d={`M ${x} ${y} L ${-x} ${y}`} stroke="#b7fbff" strokeOpacity=".65" strokeWidth="2.3"/><circle cx={x} cy={y} r="5.2" fill="#58e8dd"/><circle cx={-x} cy={y} r="5.2" fill="#a39aff"/></g>;
          })}
          <motion.g animate={{ rotate: 360 }} transition={{ duration: 26, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '0px 155px' }}>
            <circle cx="0" cy="155" r="72" fill="none" stroke="#8ff7ec" strokeOpacity=".14" strokeDasharray="4 8"/>
          </motion.g>
        </g>

        {/* Laboratory flask */}
        <g transform="translate(150 188)">
          <path d="M 50 0 H 126 M 63 0 V 118 L 8 237 Q -2 264 31 269 H 153 Q 186 264 176 237 L 121 118 V 0" fill="url(#heroGlass)" stroke="#baf9f3" strokeWidth="4"/>
          <path d="M 28 220 Q 92 200 159 220 L 177 250 Q 182 266 153 267 H 31 Q 3 266 9 250Z" fill="url(#heroLiquid)" opacity=".78"/>
          <path d="M 14 225 Q 78 205 169 225" fill="none" stroke="#d8fffb" strokeWidth="3" opacity=".8"/>
          <path d="M 78 20 V 115 M 111 133 L 151 220" stroke="#fff" strokeOpacity=".48" strokeWidth="5" strokeLinecap="round"/>
          {Array.from({ length: 8 }, (_, i) => <motion.circle key={i} cx={38 + (i * 23) % 103} cy={238 - (i % 3) * 10} r={3 + (i % 3)} fill="#e9fffb" animate={{ cy: [238 - (i % 3) * 10, 150 + (i % 4) * 13, 238 - (i % 3) * 10], opacity: [.1, .95, .1] }} transition={{ duration: 3.2 + i * .26, repeat: Infinity, delay: i * .22, ease: 'easeInOut' }}/>)}
        </g>

        {/* Microscope, custom vector construction */}
        <g transform="translate(350 95)">
          <ellipse cx="104" cy="355" rx="120" ry="17" fill="#071b2b" opacity=".68"/>
          <path d="M 33 344 H 188 Q 206 344 206 359 H 14 Q 14 344 33 344Z" fill="url(#heroMetal)" stroke="#c9f7ff" strokeWidth="2"/>
          <path d="M 74 324 Q 74 286 98 264 L 145 224 L 177 248 L 132 299 Q 119 314 120 344 H 74Z" fill="#203d5d" stroke="#b9e8ef" strokeWidth="3"/>
          <path d="M 130 222 L 178 160 Q 191 140 177 122 L 150 88 Q 132 65 153 43 L 181 15 Q 197 0 214 15 L 228 29 Q 242 44 226 59 L 198 84 Q 188 94 202 111 L 229 145 Q 251 177 223 207 L 181 252Z" fill="url(#heroMetal)" stroke="#d6f8ff" strokeWidth="4"/>
          <path d="M 153 35 L 206 78 L 223 57 L 177 15Z" fill="#122c48" stroke="#91d4e8" strokeWidth="2"/>
          <path d="M 187 238 L 237 197 L 263 225 L 212 270Z" fill="#102a45" stroke="#8ad8ee" strokeWidth="3"/>
          <path d="M 224 270 L 267 270 L 267 292 L 224 292Z" fill="#b8e9ef" stroke="#d9fcff" strokeWidth="2"/>
          <path d="M 237 292 H 254 L 249 328 H 232Z" fill="#162e4b" stroke="#8be2ef" strokeWidth="2"/>
          <path d="M 232 328 H 250 L 256 343 H 227Z" fill="#101c35" stroke="#a1ecf4" strokeWidth="2"/>
          <path d="M 38 300 H 138 V 314 H 38Z" fill="#6b9eae" stroke="#c6f4f1" strokeWidth="2"/>
          <path d="M 52 314 H 126 L 116 344 H 62Z" fill="#1a3852" stroke="#83d3df" strokeWidth="2"/>
          <circle cx="88" cy="280" r="17" fill="#0a243e" stroke="#8de0e9" strokeWidth="4"/>
          <circle cx="88" cy="280" r="6" fill="#53e6da" filter="url(#heroGlow)"/>
          <path d="M 124 210 Q 90 187 102 150" stroke="#d4fbff" strokeOpacity=".72" strokeWidth="4" fill="none"/>
          <motion.path d="M 88 347 V 304" stroke="#4fe5d4" strokeWidth="3" filter="url(#heroGlow)" animate={{ opacity: [.35, 1, .35] }} transition={{ duration: 2, repeat: Infinity }}/>
        </g>

        {/* Cell cutaway */}
        <g transform="translate(422 330)">
          <motion.g animate={{ rotate: [0, 5, 0, -4, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ transformOrigin: '0px 0px' }}>
            <circle r="68" fill="url(#heroCell)" stroke="#a7ffde" strokeWidth="3"/>
            <circle r="59" fill="none" stroke="#d7fff3" strokeOpacity=".42" strokeDasharray="4 6"/>
            <ellipse cx="-8" cy="5" rx="26" ry="21" fill="#9a8bec" stroke="#e2d8ff" strokeWidth="2"/>
            <circle cx="-8" cy="5" r="9" fill="#d9d0ff" opacity=".75"/>
            <ellipse cx="32" cy="-27" rx="15" ry="7" fill="#ffca83" stroke="#fff0bb" strokeWidth="2" transform="rotate(26 32 -27)"/>
            <ellipse cx="-39" cy="-27" rx="14" ry="7" fill="#ffca83" stroke="#fff0bb" strokeWidth="2" transform="rotate(-24 -39 -27)"/>
            <ellipse cx="34" cy="28" rx="15" ry="7" fill="#ffca83" stroke="#fff0bb" strokeWidth="2" transform="rotate(-18 34 28)"/>
          </motion.g>
          <motion.circle cx="-48" cy="-45" r="4" fill="#eafff7" animate={{ y: [0, -12, 0], opacity: [.3, 1, .3] }} transition={{ duration: 2.6, repeat: Infinity }}/>
        </g>

        {/* Atom orbital */}
        <g transform="translate(500 112)" opacity=".9">
          {[0, 60, 120].map((angle) => <ellipse key={angle} cx="0" cy="0" rx="66" ry="23" transform={`rotate(${angle})`} fill="none" stroke="#66deff" strokeWidth="1.8" opacity=".8"/>)}
          <circle r="10" fill="#ffcf83" filter="url(#heroGlow)"/>
          <motion.g animate={{ rotate: 360 }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '0px 0px' }}><circle cx="66" cy="0" r="6" fill="#b6fff2"/><circle cx="-66" cy="0" r="4" fill="#80cfff"/></motion.g>
        </g>

        {/* Floating scientific particles */}
        {Array.from({ length: 17 }, (_, i) => <motion.circle key={`p-${i}`} cx={50 + ((i * 71) % 505)} cy={35 + ((i * 47) % 415)} r={1.8 + (i % 3)} fill={i % 2 ? '#78eadd' : '#88cfff'} opacity=".66" animate={{ y: [0, -11 - (i % 4) * 2, 0], opacity: [.22, .86, .22] }} transition={{ duration: 3 + (i % 5) * .6, repeat: Infinity, delay: i * .16, ease: 'easeInOut' }}/>)}
      </svg>
      <div className="art-caption"><span className="live-dot"/> VECTOR LAB / 01 <b>SIMULATION ACTIVE</b></div>
      <div className="art-label label-top">DNA · CELL STRUCTURE</div>
      <div className="art-label label-bottom">OPTICS · CHEMISTRY</div>
    </div>
  );
}

export function GradeArtwork({ grade }: { grade: 10 | 11 }) {
  const isTen = grade === 10;
  return (
    <svg className={`grade-art-svg grade-art-${grade}`} viewBox="0 0 220 180" aria-hidden="true">
      <defs>
        <linearGradient id={`grade-${grade}-glass`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#eaffff" stopOpacity=".86"/><stop offset="1" stopColor={isTen ? '#24d7ac' : '#5d9fff'} stopOpacity=".13"/></linearGradient>
        <radialGradient id={`grade-${grade}-glow`}><stop stopColor={isTen ? '#52f3bb' : '#73caff'} stopOpacity=".48"/><stop offset="1" stopColor="#102638" stopOpacity="0"/></radialGradient>
      </defs>
      <circle cx="114" cy="88" r="74" fill={`url(#grade-${grade}-glow)`}/>
      <motion.ellipse cx="110" cy="89" rx="83" ry="35" fill="none" stroke={isTen ? '#54edbb' : '#65baff'} strokeOpacity=".42" strokeWidth="1.5" transform="rotate(-28 110 89)" animate={{ rotate: isTen ? 332 : -332 }} transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}/>
      {isTen ? (
        <g>
          <path d="M 109 136 C 109 104 112 83 108 50" stroke="#61c88d" strokeWidth="7" strokeLinecap="round"/>
          {[0,1,2,3].map((n) => <motion.path key={n} d={`M 108 ${98 - n * 12} q ${n % 2 ? 46 : -46} -36 ${n % 2 ? 68 : -68} -11 q ${n % 2 ? -6 : 6} 35 ${n % 2 ? -68 : 68} 11Z`} fill={n % 2 ? '#4fcf8e' : '#79e6a7'} stroke="#b9ffd2" strokeWidth="1.5" animate={{ scale: [1, 1.04, 1] }} transition={{ duration: 3.5 + n * .4, repeat: Infinity, delay: n * .35 }} style={{ transformOrigin: `108px ${98 - n * 12}px` }}/>)}
          <circle cx="108" cy="46" r="13" fill="#aeffe2" stroke="#e1fff2" strokeWidth="2"/>
          <motion.circle cx="78" cy="48" r="4" fill="#afffeb" animate={{ y: [0, -10, 0], opacity: [.2, 1, .2] }} transition={{ duration: 2.4, repeat: Infinity }}/>
          <motion.circle cx="141" cy="65" r="3" fill="#d6ffbe" animate={{ y: [0, -13, 0], opacity: [.2, 1, .2] }} transition={{ duration: 2.9, repeat: Infinity, delay: .6 }}/>
        </g>
      ) : (
        <g>
          <path d="M 105 28 H 135 L 144 52 L 128 66 H 112 L 96 52Z" fill="#1e3858" stroke="#a8eaff" strokeWidth="3"/>
          <path d="M 112 65 L 85 101 L 97 113 L 128 81 L 148 109 L 164 97 L 141 57Z" fill={`url(#grade-${grade}-glass)`} stroke="#a8eaff" strokeWidth="3"/>
          <path d="M 94 112 H 160 V 124 H 94Z" fill="#88c8e8" stroke="#d4f7ff" strokeWidth="2"/>
          <path d="M 115 124 V 145 H 141 V 124" fill="#213e5a" stroke="#91e3f5" strokeWidth="2"/>
          <path d="M 79 148 H 178 Q 187 148 187 157 H 68 Q 68 148 79 148Z" fill="#76b8d4" stroke="#d2faff" strokeWidth="2"/>
          <motion.path d="M 20 89 Q 110 0 201 89" fill="none" stroke="#7bd6ff" strokeWidth="1.5" strokeDasharray="4 7" animate={{ strokeDashoffset: [0, -44] }} transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}/>
          <motion.circle cx="48" cy="89" r="5" fill="#c5f7ff" animate={{ cx: [48, 170, 48], cy: [89, 89, 89] }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}/>
        </g>
      )}
      <circle cx="110" cy="89" r="4" fill="#f1ffff" opacity=".75"/>
    </svg>
  );
}

function ArtworkScene({ item, prefix }: { item: Practical; prefix: string }) {
  const id = item.id;
  if (id === 'g11-4' || id === 'g10-2' || id === 'g10-4' || id === 'g10-9' || id === 'g10-11' || id === 'g10-12') {
    return <g>
      <path d="M 14 75 H 286" stroke="#70909c" strokeOpacity=".5" strokeWidth="2"/>
      <motion.g animate={{ x: [0, 25, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}><rect x="62" y="28" width="76" height="38" rx="8" fill="#477c91" stroke="#b8edff" strokeWidth="2"/><circle cx="78" cy="72" r="9" fill="#182d43" stroke="#9acbdc" strokeWidth="3"/><circle cx="122" cy="72" r="9" fill="#182d43" stroke="#9acbdc" strokeWidth="3"/><path d="M 138 45 H 226" stroke="#f2c77c" strokeWidth="3"/><path d="M 211 36 L 226 45 L 211 54" fill="none" stroke="#f2c77c" strokeWidth="3"/></motion.g>
      {Array.from({length:5},(_,i)=><motion.circle key={i} cx={24+i*58} cy="18" r="3.5" fill="#65e4d4" animate={{ cy:[14,5,14] }} transition={{ duration: 2.4+i*.3, repeat: Infinity, delay: i*.2 }}/>)}
    </g>;
  }
  if (id === 'g11-5') return <g>
    <path d="M 18 70 H 285" stroke="#6e8598" strokeWidth="2" strokeDasharray="4 6"/>
    <path d="M 153 12 Q 112 70 153 128 Q 194 70 153 12Z" fill="#88d6ff" fillOpacity=".16" stroke="#a8edff" strokeWidth="3"/>
    <path d="M 20 29 L 153 70 L 275 28" stroke="#ffd57f" strokeWidth="3" fill="none"/>
    <motion.path d="M 153 70 L 276 110" stroke="#6ae4ff" strokeWidth="3" strokeDasharray="8 5" animate={{ strokeDashoffset:[0,-39] }} transition={{ duration:2.8, repeat:Infinity, ease:'linear' }}/>
    <circle cx="153" cy="70" r="5" fill="#fff2c6"/>
  </g>;
  if (id === 'g11-3' || id === 'g10-1' || id === 'g10-16' || id === 'g10-17') return <g>
    <path d="M 65 8 H 105 V 26 L 124 72 Q 130 88 112 91 H 58 Q 40 88 46 72 L 65 26Z" fill="#75d8ea" fillOpacity=".17" stroke="#b3f7ff" strokeWidth="2.5"/>
    <path d="M 51 65 Q 82 58 118 65 L 125 79 Q 127 88 112 88 H 58 Q 44 88 47 79Z" fill="#3ce2b5" fillOpacity=".72"/>
    {Array.from({length:7},(_,i)=><motion.circle key={i} cx={58+(i*13)%48} cy="76" r={2.5+(i%2)} fill="#eaffff" animate={{ cy:[76,35,76], opacity:[.1,1,.1] }} transition={{ duration:2.3+i*.17, repeat:Infinity, delay:i*.16 }}/>)}
    <path d="M 154 20 H 210 V 83 H 243" stroke="#9ceaff" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <path d="M 225 75 L 243 83 L 225 91" stroke="#9ceaff" strokeWidth="3" fill="none"/>
    <rect x="244" y="68" width="28" height="26" rx="5" fill="#5a91b7" fillOpacity=".3" stroke="#b5efff" strokeWidth="2"/>
  </g>;
  if (id === 'g10-15') return <g>
    <path d="M 70 10 H 220 V 105 H 70Z" fill="#65c7ec" fillOpacity=".16" stroke="#b7f2ff" strokeWidth="3"/>
    <path d="M 73 20 H 217 V 102 H 73Z" fill="#269bd6" fillOpacity=".34"/>
    {[38,65,91].map((y,i)=><g key={y}><circle cx="220" cy={y} r="5" fill="#d9fbff" stroke="#5acfff" strokeWidth="2"/><motion.path d={`M 225 ${y} Q 250 ${y+5} 282 ${y+20+i*9}`} stroke="#7cddff" strokeWidth="3" strokeLinecap="round" fill="none" strokeDasharray="7 5" animate={{ strokeDashoffset:[0,-36] }} transition={{ duration:2.4+i*.4, repeat:Infinity, ease:'linear' }}/></g>)}
    <path d="M 74 30 H 216" stroke="#c5f7ff" strokeWidth="2" opacity=".65"/>
  </g>;
  if (id === 'g11-2') return <g>
    <circle cx="46" cy="26" r="15" fill="#ffe29a" filter={`url(#${prefix}-glow)`}/>
    {[0,1,2,3].map(i=><path key={i} d={`M ${60+i*4} ${22+i*8} L ${132+i*10} ${62+i*5}`} stroke="#ffd889" strokeWidth="2" opacity=".65"/>)}
    <path d="M 165 101 V 25 M 165 72 Q 127 32 101 51 Q 111 85 165 72 M 165 55 Q 194 17 226 38 Q 215 69 165 55" stroke="#77d89b" strokeWidth="5" strokeLinecap="round" fill="#53c783" fillOpacity=".52"/>
    {Array.from({length:6},(_,i)=><motion.circle key={i} cx={210+i*8} cy="90" r="3.5" fill="#b8faff" animate={{cy:[90,18,90],opacity:[0,1,0]}} transition={{duration:3.1+i*.2,repeat:Infinity,delay:i*.24}}/>)}
  </g>;
  if (id === 'g11-6') return <g>
    <path d="M 145 96 C 105 72 80 50 89 29 C 98 8 124 15 145 37 C 166 15 192 8 201 29 C 210 50 185 72 145 96Z" fill="#df6685" stroke="#ffc0ca" strokeWidth="3"/>
    <path d="M 145 38 C 133 18 132 8 137 1 M 158 38 C 175 16 181 10 181 2" stroke="#e56c91" strokeWidth="9" strokeLinecap="round"/>
    <motion.path d="M 10 58 H 55 L 68 38 L 84 77 L 99 58 H 140 L 151 47 L 163 58 H 290" fill="none" stroke="#7ce4ff" strokeWidth="2.5" strokeDasharray="9 7" animate={{strokeDashoffset:[0,-64]}} transition={{duration:3,repeat:Infinity,ease:'linear'}}/>
    <motion.circle cx="145" cy="54" r="49" fill="none" stroke="#ff9aac" strokeOpacity=".45" strokeWidth="2" animate={{scale:[.9,1.12,.9],opacity:[.2,.7,.2]}} transition={{duration:1.1,repeat:Infinity}}/>
  </g>;
  if (id === 'g10-14') return <g>
    <path d="M 146 99 V 18" stroke="#70d79c" strokeWidth="6" strokeLinecap="round"/>
    <path d="M 146 65 Q 105 26 77 48 Q 85 81 146 65Z M 146 48 Q 181 13 214 32 Q 202 63 146 48Z" fill="#58ca8b" stroke="#baffd2" strokeWidth="2"/>
    <path d="M 146 99 Q 127 89 118 76 M 146 99 Q 160 86 170 74 M 146 99 V 108" stroke="#d6b77d" strokeWidth="3" fill="none" strokeLinecap="round"/>
    {Array.from({length:5},(_,i)=><motion.circle key={i} cx={90+i*28} cy="104" r="2.8" fill="#8fdcff" animate={{y:[0,-15,0],opacity:[.2,1,.2]}} transition={{duration:2.5+i*.2,repeat:Infinity,delay:i*.22}}/>)}
  </g>;
  if (id === 'g10-6' || id === 'g10-8' || id === 'g10-13' || id === 'g11-1') return <g>
    <motion.ellipse cx="145" cy="67" rx="82" ry="48" fill="#43d4a9" fillOpacity=".14" stroke="#a7f6d6" strokeWidth="3" animate={{ rx:[82,85,82] }} transition={{ duration:5, repeat:Infinity }}/>
    <ellipse cx="145" cy="67" rx="22" ry="18" fill="#927de0" stroke="#e4d9ff" strokeWidth="2"/>
    {[[92,45],[194,44],[105,89],[188,88],[145,31],[163,101]].map(([x,y],i)=><motion.ellipse key={i} cx={x} cy={y} rx="12" ry="6" fill="#ffc97a" stroke="#ffe8bd" strokeWidth="1.5" transform={`rotate(${i*27} ${x} ${y})`} animate={{ rotate:[i*27,i*27+8,i*27] }} transition={{ duration:4+i*.4, repeat:Infinity }}/>)}
    <motion.circle cx="61" cy="25" r="4" fill="#c2fff1" animate={{ y:[0,-12,0], opacity:[.2,1,.2] }} transition={{ duration:2.4, repeat:Infinity}}/>
    <motion.circle cx="226" cy="100" r="3" fill="#d3caff" animate={{ y:[0,-10,0], opacity:[.2,1,.2] }} transition={{ duration:2.9, repeat:Infinity, delay:.7}}/>
  </g>;
  if (id === 'g10-3' || id === 'g10-7' || id === 'g10-10') return <g>
    {[0,1,2].map((i)=><ellipse key={i} cx="150" cy="65" rx={52+i*22} ry={19+i*7} fill="none" stroke={i===1?'#8baaff':'#7de8e0'} strokeOpacity=".65" strokeWidth="2" transform={`rotate(${i*60} 150 65)`}/>)}
    <circle cx="150" cy="65" r="18" fill="#ffb66f" stroke="#fff0c7" strokeWidth="2" filter={`url(#${prefix}-glow)`}/>
    {[0,1,2,3].map(i=><motion.circle key={i} cx={150+60*Math.cos(i*Math.PI/2)} cy={65+23*Math.sin(i*Math.PI/2)} r="5" fill="#a8edff" animate={{ cx:[150+60*Math.cos(i*Math.PI/2),150-60*Math.cos(i*Math.PI/2),150+60*Math.cos(i*Math.PI/2)] }} transition={{ duration:5+i, repeat:Infinity, ease:'linear'}}/>)}
  </g>;
  if (id === 'g10-5') return <g><rect x="52" y="36" width="180" height="35" rx="8" fill="#77b4c8" fillOpacity=".2" stroke="#b2eaff" strokeWidth="2"/><path d="M 38 78 H 255" stroke="#aac4d3" strokeWidth="3"/>{Array.from({length:6},(_,i)=><motion.path key={i} d={`M ${66+i*25} 30 l 8 -14`} stroke="#ffc97d" strokeWidth="2.5" animate={{ opacity:[.2,1,.2], y:[0,-4,0] }} transition={{ duration:1.7+i*.12, repeat:Infinity, delay:i*.12}}/>)}<motion.g animate={{ x:[0,30,0] }} transition={{ duration:4, repeat:Infinity}}><rect x="90" y="14" width="76" height="38" rx="6" fill="#487d9a" stroke="#bdf5ff" strokeWidth="2"/></motion.g></g>;
  return <g>
    <path d="M 38 86 H 276" stroke="#a8c8d5" strokeWidth="3"/>
    <path d="M 90 24 L 125 24 L 125 58 L 90 58Z" fill="#74d6e7" fillOpacity=".2" stroke="#b5f7ff" strokeWidth="2.5"/>
    <path d="M 180 28 C 180 10 206 10 206 28 C 206 46 180 46 180 64 C 180 82 206 82 206 96" fill="none" stroke="#a8dfff" strokeWidth="3"/>
    <motion.path d="M 180 28 C 180 10 206 10 206 28 C 206 46 180 46 180 64 C 180 82 206 82 206 96" fill="none" stroke="#e6ffff" strokeWidth="1.5" strokeDasharray="4 6" animate={{ strokeDashoffset:[0,-44] }} transition={{ duration:3, repeat:Infinity, ease:'linear'}}/>
  </g>;
}

export function PracticalArtwork({ item }: { item: Practical }) {
  const prefix = useId().replace(/:/g, '');
  const accent = item.subject === 'Biology' ? '#55e4a7' : item.subject === 'Chemistry' ? '#e9b66f' : '#69caff';
  return (
    <div className={`practical-art-native art-${item.subject.toLowerCase()}`} aria-hidden="true">
      <svg viewBox="0 0 300 112" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`${prefix}-backdrop`}><stop stopColor={accent} stopOpacity=".22"/><stop offset="1" stopColor="#061a27" stopOpacity="0"/></radialGradient>
          <filter id={`${prefix}-glow`}><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <rect width="300" height="112" rx="12" fill="#061a27"/>
        <rect width="300" height="112" rx="12" fill={`url(#${prefix}-backdrop)`}/>
        <path d="M 0 92 H 300" stroke={accent} strokeOpacity=".18"/>
        <motion.path d="M -15 83 Q 60 68 125 83 T 315 83" fill="none" stroke={accent} strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="7 10" animate={{ strokeDashoffset:[0,-68] }} transition={{ duration:8, repeat:Infinity, ease:'linear'}}/>
        <ArtworkScene item={item} prefix={prefix}/>
      </svg>
    </div>
  );
}
