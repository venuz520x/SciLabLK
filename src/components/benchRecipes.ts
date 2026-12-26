export type Tool = 'scissors'|'tweezers'|'dropper'|'iodine'|'biuret'|'sudan'|'slide'|'cover'|'microscope'|'focus'|'bottle'|'stir'|'funnel'|'filter'|'heater'|'collector'|'balance'|'weight'|'ruler'|'spring'|'push'|'lamp'|'lens'|'mirror'|'screen'|'dial'|'syringe'|'valve'|'magnet'|'card'|'rotate'|'probe'|'clock'|'play'|'shield'|'paper'|'tube'|'water'|'plant'|'observe';
export type Target = 'source'|'prep'|'drop'|'slide'|'cover'|'scope'|'focus'|'vessel'|'reagent'|'mix'|'filter'|'collector'|'heat'|'scale'|'track'|'load'|'surface'|'pivot'|'left'|'right'|'light'|'lens'|'screen'|'wave'|'model'|'plant'|'chamber'|'valve'|'tube'|'sample';
export type Action = { tool:Tool; target:Target };
const parse=(s:string):Action[]=>s.split(' ').filter(Boolean).map(v=>{const [tool,target]=v.split('@');return {tool:tool as Tool,target:target as Target};});
const leaf='scissors@source tweezers@prep dropper@drop tweezers@slide cover@cover slide@scope focus@focus focus@scope';
const section='scissors@source tweezers@prep dropper@drop tweezers@slide cover@cover slide@scope focus@focus focus@scope';
const prepared='slide@scope focus@focus focus@scope';
const food=(reagent:string)=>reagent+'@reagent stir@mix observe@sample';
const motion='ruler@track push@load clock@track ruler@scale';
const forces='weight@load spring@scale push@track spring@scale';
const friction='weight@load spring@scale push@surface spring@scale';
const optics='lamp@light lens@lens screen@screen dial@lens screen@screen ruler@scale';
const mirror='lamp@light mirror@lens screen@screen dial@lens ruler@scale';
const waves='dial@wave play@model dial@wave observe@screen';
const anatomy='rotate@model lens@sample rotate@model observe@screen';
const g10:Record<number,string[]>={
  1:[food('iodine'),food('biuret'),food('sudan'),'probe@sample dropper@reagent observe@sample'],
  2:[motion,'ruler@track push@load clock@track ruler@scale observe@screen'],
  3:['shield@chamber play@model observe@screen','rotate@model card@sample observe@screen'],
  4:['card@surface push@load observe@sample',forces,'push@load play@model observe@track'],
  5:[friction,friction,'dial@surface spring@scale push@surface spring@scale',friction],
  6:[prepared,leaf,'rotate@model lens@sample observe@screen'],
  7:['balance@scale weight@sample dial@model observe@screen','dial@sample dial@model observe@screen'],
  9:[forces,'weight@left weight@right spring@scale observe@screen','spring@left spring@right dial@pivot observe@scale'],
  10:['rotate@model card@sample observe@screen','rotate@model probe@sample observe@screen','dropper@vessel probe@scale observe@screen'],
  11:['push@load ruler@scale spring@scale dial@pivot','weight@left weight@right ruler@scale dial@pivot'],
  12:['weight@left weight@right spring@scale dial@pivot','spring@left spring@right spring@load dial@pivot','weight@left weight@right weight@load dial@pivot'],
  13:['card@sample rotate@model observe@screen','slide@scope focus@focus observe@sample','rotate@model lens@sample observe@screen'],
  14:['plant@source rotate@model observe@sample','plant@source tweezers@prep water@vessel clock@model','plant@source tweezers@prep cover@cover clock@model','tweezers@source lens@sample rotate@model','plant@source water@vessel dial@chamber clock@model'],
  15:['water@vessel dial@sample observe@scale','water@vessel ruler@scale dial@valve observe@screen','syringe@left syringe@right push@load observe@scale','weight@scale weight@vessel observe@scale'],
  16:['card@sample stir@mix observe@sample','shield@chamber play@model observe@screen','shield@chamber play@model observe@screen'],
  17:['dial@sample bottle@vessel clock@scale observe@screen','dial@heat bottle@vessel clock@scale observe@screen','bottle@reagent dial@sample clock@scale observe@screen','shield@chamber dropper@reagent clock@scale observe@screen']
};
const g11:Record<number,string>={
  0:leaf,1:prepared,2:section,3:prepared,
  4:'slide@source iodine@reagent observe@sample',
  5:'card@source lamp@light clock@model iodine@reagent observe@sample',
  6:'dial@chamber lamp@light clock@model iodine@reagent observe@sample',
  7:'slide@source lamp@light clock@model iodine@reagent observe@sample',
  8:'plant@source water@vessel lamp@light collector@collector observe@sample',
  9:'filter@filter funnel@filter bottle@vessel collector@collector',
  10:'stir@vessel heater@heat collector@collector clock@model',
  11:'bottle@vessel bottle@reagent stir@mix valve@valve collector@collector',
  12:'heater@heat lamp@light water@tube collector@collector',
  13:'dropper@sample paper@filter water@vessel clock@model observe@screen',
  14:'heater@heat water@tube collector@collector observe@screen',
  15:'heater@heat dial@tube water@tube collector@collector',
  16:waves,17:waves,18:waves,19:waves,
  20:mirror,21:mirror,22:mirror,23:'lamp@light lens@sample dial@lens screen@screen ruler@scale',
  24:optics,25:optics,26:optics,
  27:anatomy,28:anatomy,29:anatomy,30:anatomy,31:anatomy,
  32:waves,33:prepared
};
const living:Record<string,string>={
  classify:'card@sample rotate@model observe@screen',
  micro:prepared,food:'lamp@light dial@plant rotate@model observe@screen',
  co2:'shield@chamber valve@tube play@model observe@sample',
  o2:'plant@source shield@chamber clock@model observe@scale',
  stimulus:'probe@plant clock@model lamp@light observe@sample',
  excretion:anatomy,reproduction:anatomy,auxanometer:'ruler@plant dial@pivot clock@model ruler@scale',
  levels:'rotate@model lens@sample rotate@model observe@screen',
  movement:anatomy,breathing:anatomy,virus:anatomy,development:anatomy
};
// A sample can be weighed without placing a physical sample on a scale.
export function actionsFor(grade:10|11,lesson:string,id:string,specimen=0):Action[] {
  if(grade===11&&id==='0'&&specimen>0)return parse(section);
  const n=Number(id.split('-').pop());
  const raw=grade===11?g11[n]:living[id]??g10[Number(lesson.split('-')[1])]?.[n-1];
  return parse(raw??anatomy);
}
