export type Language = 'si' | 'en';
export type Text = { si: string; en: string };
export const tr=(si:string,en:string):Text=>({si,en});
export type Dial = { label: Text; min:number; max:number; step:number; unit:string; initial:number };
export type Profile = { kind:'motion'|'force'|'vectors'|'friction'|'moment'|'pressure'|'hydraulic'|'buoyancy'|'mole'|'wave'|'lens'|'mirror'|'refraction'|'sound'; diverging?:boolean; contactArea?:boolean; a:Dial; b:Dial; measure:(a:number,b:number)=>{label:Text;value:number;unit:string}[] };
const dial=(si:string,en:string,min:number,max:number,step:number,unit:string,initial:number):Dial=>({label:tr(si,en),min,max,step,unit,initial});
const result=(si:string,en:string,value:number,unit:string)=>({label:tr(si,en),value,unit});
export function profileFor(grade:10|11, lesson:string, activity:number):Profile|null {
  if(grade===10) {
    const n=Number(lesson.match(/g10-(\d+)/)?.[1]);
    if(n===2) return {kind:'motion',a:dial('ප්‍රවේගය','Speed',1,8,1,'m/s',3),b:dial('කාලය','Time',1,10,1,'s',4),measure:(a,b)=>[result('විස්ථාපනය','Displacement',a*b,'m')]};
    if(n===4 && activity===2) return {kind:'force',a:dial('සම්ප්‍රයුක්ත බලය','Net force',1,20,1,'N',6),b:dial('ස්කන්ධය','Mass',1,10,1,'kg',3),measure:(a,b)=>[result('ත්වරණය','Acceleration',a/b,'m/s²')]};
    if(n===5 && activity===3) return {kind:'friction',contactArea:true,a:dial('ස්පර්ශ වර්ගඵලය','Contact area',10,50,5,'cm²',25),b:dial('අභිලම්බ බලය','Normal force',2,20,1,'N',10),measure:(_,b)=>[result('ඝර්ෂණ බලය (μ = 0.4)','Friction force (μ = 0.4)',.4*b,'N')]};
    if(n===5) return {kind:'friction',a:dial('ඝර්ෂණ සංගුණකය','Friction coefficient',.1,.9,.1,'',.4),b:dial('අභිලම්බ බලය','Normal force',2,20,1,'N',10),measure:(a,b)=>[result('ඝර්ෂණ බලය','Friction force',a*b,'N')]};
    if(n===7) return {kind:'mole',a:dial('ස්කන්ධය','Mass',1,36,1,'g',18),b:dial('මවුලික ස්කන්ධය','Molar mass',12,44,1,'g/mol',18),measure:(a,b)=>[result('ද්‍රව්‍ය ප්‍රමාණය','Amount',a/b,'mol')]};
    if((n===9 && activity===1)||(n===12 && activity===1)) return {kind:'vectors',a:dial('පළමු බලය','First force',1,15,1,'N',8),b:dial('දෙවන බලය','Second force',1,15,1,'N',5),measure:(a,b)=>[result('සම්ප්‍රයුක්ත බලය (පළමු දිශාවට +)','Resultant (first direction +)',a+b,'N')]};
    if(n===11) return {kind:'moment',a:dial('බලය','Force',1,20,1,'N',8),b:dial('ආධාර ලක්ෂ්‍යයේ සිට දුර','Perpendicular distance',.1,1,.1,'m',.5),measure:(a,b)=>[result('බල ඝූර්ණය','Moment',a*b,'N·m')]};
    if(n===15 && activity===3) return {kind:'hydraulic',a:dial('කුඩා පිස්ටනයේ බලය','Input force',1,20,1,'N',5),b:dial('වර්ගඵල අනුපාතය A₂/A₁','Area ratio A₂/A₁',1,8,1,'',4),measure:(a,b)=>[result('පිටවන බලය','Output force',a*b,'N')]};
    if(n===15 && activity===4) return {kind:'buoyancy',a:dial('විස්ථාපිත ජල පරිමාව','Displaced water volume',.1,1,.1,'L',.5),b:dial('වාතයේ බර','Weight in air',10,30,1,'N',15),measure:(a,b)=>[result('උඩුකුරු තෙරපුම','Buoyant force',9.81*a,'N'),result('දෘශ්‍ය බර','Apparent weight',b-9.81*a,'N')]};
    if(n===15) return {kind:'pressure',a:dial('ගැඹුර','Depth',.1,2,.1,'m',1),b:dial('ද්‍රව ඝනත්වය','Liquid density',800,1200,50,'kg/m³',1000),measure:(a,b)=>[result('ද්‍රවස්ථිති පීඩනය','Gauge pressure',a*b*9.81,'Pa')]};
  }
  if(grade===11) {
    if(activity>=16&&activity<=18) return {kind:'wave',a:dial('සංඛ්‍යාතය','Frequency',1,8,1,'Hz',2),b:dial('තරංග ආයාමය','Wavelength',.25,2,.25,'m',1),measure:(a,b)=>[result('තරංග වේගය','Wave speed',a*b,'m/s')]};
    if(activity===19) return {kind:'sound',a:dial('සංඛ්‍යාතය','Frequency',100,800,50,'Hz',300),b:dial('විස්තාරය','Amplitude',1,5,1,'a.u.',2),measure:(a,b)=>[result('සංඛ්‍යාතය','Frequency',a,'Hz'),result('විස්තාරය (ආකෘතිය)','Model amplitude',b,'a.u.')]};
    if(activity===23) return {kind:'refraction',a:dial('පතන කෝණය','Angle of incidence',0,70,5,'°',40),b:dial('වර්තනාංකය','Refractive index',1.2,1.8,.1,'',1.5),measure:(a,b)=>[result('වර්තන කෝණය','Refraction angle',Math.asin(Math.sin(a*Math.PI/180)/b)*180/Math.PI,'°')]};
    if(activity>=20&&activity<=26) {
      const diverge=activity===22||activity===26;
      return {kind:activity<=22?'mirror':'lens',diverging:diverge,a:dial('නාභි දුරේ විශාලත්වය','Focal length magnitude',5,20,1,'cm',10),b:dial('වස්තු දුර','Object distance',5,40,1,'cm',25),measure:(a,b)=>{
        const f=diverge?-a:a;
        if(Math.abs(b-f)<.001) return [];
        const v=1/(1/f-1/b);
        return [result('ප්‍රතිබිම්බ දුර','Image distance',v,'cm'),result('විශාලනය','Magnification',-v/b,'')];
      }};
    }
  }
  return null;
}
