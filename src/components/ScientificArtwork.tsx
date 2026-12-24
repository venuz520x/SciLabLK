import type { CSSProperties } from 'react';
import type { Practical } from '../data';

type ArtProps = { className?: string };

/** Lightweight, hand-built CSS 3D science artwork. No 2D SVG animation is used. */
export function HeroArtwork({ className = '' }: ArtProps) {
  return (
    <div className={`hero-art hero-art-native ${className}`} aria-hidden="true">
      <div className="art-halo" />
      <div className="art-3d-lab">
        <div className="art-dna-helix">
          {Array.from({ length: 13 }, (_, i) => <i key={i} style={{ top: `${i * 7.5}%`, transform: `rotateY(${i * 42}deg) translateZ(26px)`, animationDelay: `${-i * .38}s` } as CSSProperties} />)}
          <b /><em />
        </div>
        <div className="art-hero-flask"><i className="flask-neck"/><i className="flask-liquid"/>{Array.from({length:7},(_,i)=><b key={i} style={{left:`${10+i*13}px`,bottom:`${26+(i%3)*20}px`,animationDelay:`${-i*.34}s`} as CSSProperties}/>)}</div>
        <div className="art-hero-microscope"><i className="scope-foot"/><i className="scope-arm"/><i className="scope-tube"/><i className="scope-lens"/><i className="scope-stage"/><i className="scope-light"/></div>
        <div className="art-hero-cell"><i className="cell-nucleus"/><b/><em/><span/></div>
        <div className="art-hero-atom"><i/><b/><em/><span/></div>
        {Array.from({length:12},(_,i)=><i className="art-hero-particle" key={i} style={{left:`${8+i*7.1}%`,top:`${12+(i%5)*16}%`,transform:`translateZ(${5+i*5}px)`,animationDuration:`${2.6+i*.23}s`,animationDelay:`${-i*.31}s`} as CSSProperties}/>) }
      </div>
      <div className="art-orbit orbit-one"><span /><span /><span /></div>
      <div className="art-orbit orbit-two"><span /><span /></div>
      <div className="art-orbit orbit-three"><span /></div>
      <div className="art-caption"><span className="live-dot"/> 3D SCIENCE LAB <b>SIMULATION ACTIVE</b></div>
      <div className="art-label label-top">DNA · CELL STRUCTURE</div>
      <div className="art-label label-bottom">OPTICS · CHEMISTRY</div>
    </div>
  );
}

export function GradeArtwork({ grade }: { grade: 10 | 11 }) {
  const isTen = grade === 10;
  return (
    <div className={`grade-art-3d grade-art-${grade}`} aria-hidden="true">
      <div className="grade-art-platform"/>
      {isTen ? <div className="grade-art-plant"><i/><b/><em/><span/></div> : <div className="grade-art-atom"><i/><b/><em/><span/></div>}
      <div className="grade-art-orbit orbit-a"/><div className="grade-art-orbit orbit-b"/>
      <i className="grade-art-particle particle-a"/><i className="grade-art-particle particle-b"/><i className="grade-art-particle particle-c"/>
    </div>
  );
}

export function PracticalArtwork({ item, className = '' }: { item: Practical; className?: string }) {
  const model = item.subject.toLowerCase();
  return (
    <div className={`practical-art practical-art-3d ${className} art-${model}`} aria-hidden="true">
      <div className="practical-art-platform"/>
      <div className="practical-art-object object-primary"><i/><b/><em/></div>
      <div className="practical-art-object object-secondary"><i/><b/></div>
      <div className="practical-art-orbit orbit-one"/><div className="practical-art-orbit orbit-two"/>
      {Array.from({length:5},(_,i)=><i className="practical-art-particle" key={i} style={{left:`${22+i*12}%`,top:`${23+(i%3)*17}%`,transform:`translateZ(${10+i*6}px)`,animationDelay:`${-i*.37}s`} as CSSProperties}/>) }
      <div className="practical-art-ground-glow"/>
    </div>
  );
}
