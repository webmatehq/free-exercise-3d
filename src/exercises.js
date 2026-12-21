import * as base from './ex_base.js';
import * as legs from './ex_legs.js';
import * as push from './ex_push.js';
import * as pull from './ex_pull.js';
const meta={squat:{fedb:['Barbell_Squat','Barbell_Full_Squat'],es:'Sentadilla con barra',en:'Barbell back squat'},curl:{fedb:['Dumbbell_Bicep_Curl'],es:'Curl de bíceps con mancuernas',en:'Dumbbell biceps curl'},pushup:{fedb:['Pushups'],es:'Flexiones',en:'Push-up'}};
for(const k in meta)Object.assign(base[k],meta[k]);
export const EX={rest:{duration:1,primary:['chest','quads','glutes','biceps'],secondary:['frontdelt','triceps','hamstrings','lats','brachioradialis'],gear:[],camera:{az:0,el:4,d:4.6,at:[0,.9,0]},pose(b){b.reset();return{}}},...base,...legs,...push,...pull};
