import { useEffect, useRef } from 'react';
import { Stage } from '../bench/core/stage';
import { makeCurriculumModel } from './curriculumModels';
import type { DepthKind } from './PracticalDepthScene';

type Props={kind:DepthKind;variant:number;grade:10|11;activity:string;mode?:string;specimen:number;progress:number;increment:number;turn:number;working:boolean;onReady:(v:boolean)=>void};

/** Reuses the lesson's own 3D apparatus while the learner operates the bench. */
export default function CurriculumLab3D(props:Props) {
  const host=useRef<HTMLDivElement>(null),latest=useRef(props);
  latest.current=props;
  useEffect(()=>{
    if(!host.current)return;
    let stage:Stage|undefined;
    try {
      stage=new Stage(host.current,'low');
      stage.setFraming({halfWidth:2.9,minY:-.3,maxY:3.2});
      const model=makeCurriculumModel(props.kind,props.variant,props.grade===11,props.grade===10?props.activity:undefined,props.mode,undefined,props.specimen);
      stage.scene.add(model.root);
      let time=0,actionTime=0;
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      stage.onFrame=(dt)=>{
        const p=latest.current;
        if(!reduced)time+=dt;
        actionTime=p.working?Math.min(.75,actionTime+dt):0;
        const t=reduced?0:actionTime/.75;
        const progress=Math.min(1,p.progress+p.increment*(t*t*(3-2*t)));
        model.update(time,progress*4,5,{touched:progress>0,energyOn:progress>0,mode:p.mode});
        if(['biology','physiology','breathing','organism','classification','levels','development','reproduction'].includes(p.kind))model.root.rotation.y=p.turn;
      };
      stage.start();latest.current.onReady(true);
    }catch{
      stage?.dispose();latest.current.onReady(false);
    }
    return ()=>{stage?.dispose();};
  },[props.kind,props.variant,props.grade,props.activity,props.mode,props.specimen]);
  return <div ref={host} className="micro-3d" aria-hidden="true"/>;
}
