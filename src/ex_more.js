// Second batch: variants of the base movements.
import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,hipFrom,legDir,legTo,ballFoot,grip,flatHand,arc,reach,hang,overhead,dumb,abd,backPad,benchLegs} from './lib.js';
import {rod,box,M} from './gear.js';
import {_squat as squat,_flat as flat,_pullBar as pullBar,_both as both} from './ex_legs.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43,HY=BH+.084;
const FLAT=[{o:V(0,BH,-.28),u:Z,n:up,len:1.24,w:.28}];
const supine=(b,t={})=>body(b,V(0,HY,0),-90,{spine:-3,neck:3,headq:3,scap:14,shrug:-4,...t});
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const SG=(g,a)=>V(g*a[0],a[1],a[2]);

// ---------- push ----------
export const close_bench={name:'close-grip-barbell-bench-press',fedb:['Close-Grip_Barbell_Bench_Press'],es:'Press de banca agarre cerrado',en:'Close-grip barbell bench press',tempo:TD,duration:4,primary:['triceps','chest'],secondary:['frontdelt'],gear:['barbell'],pads:FLAT,
  camera:{az:52,el:14,d:4.9,at:[0,.56,-.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};supine(b);benchLegs(b,i);const low=b.world('spine01',V(0,1.255,.172)),S=jp(b,'upperarm01.L'),hi=V(0,overhead(b,'L',.17,S.z+.05),S.z+.05);const bar=mix(hi,low,p);bar.z=lerp(hi.z,low.z,ease(p)*.35+p*.65);
    two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*.17),X,fw,n3(g*.35,-.9,.30)));P.barbell.position.copy(bar);i.barY=bar.y;i.barZ=bar.z;return{p,...i}}};

const IL=-52,IH=V(0,.53,0),INC=[{...backPad(IH,IL,.82,.03),legs:[.25]},{o:V(0,.445,.10),u:Z,n:up,len:.34,w:.28,legs:[-.1]}];
export const incline_bb={name:'incline-barbell-bench-press',fedb:['Barbell_Incline_Bench_Press_-_Medium_Grip'],es:'Press inclinado con barra',en:'Incline barbell bench press',tempo:TD,duration:4,primary:['chest','frontdelt'],secondary:['triceps'],gear:['barbell'],pads:INC,
  camera:{az:50,el:10,d:5.0,at:[0,.84,-.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,IH,IL,{spine:-2,neck:5,headq:5,scap:14,shrug:-4});benchLegs(b,i,{z:.42,x:.20});const low=b.world('spine01',V(0,1.40,.168)),S=jp(b,'upperarm01.L'),hi=V(0,overhead(b,'L',.29,S.z+.07),S.z+.07),bar=mix(hi,low,p);
    two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*.29),X,fw,n3(g*.85,-.40,.55)));P.barbell.position.copy(bar);i.barY=bar.y;i.barZ=bar.z;return{p,...i}}};

const SL=-9,SH=V(0,.545,0);
export const rope_pushdown={name:'rope-triceps-pushdown',fedb:['Triceps_Pushdown_-_Rope_Attachment'],es:'Extensión de tríceps en polea con cuerda',en:'Rope triceps pushdown',tempo:T,duration:4,primary:['triceps'],secondary:[],gear:['rope','tower','cable'],opts:{tower:{z:.92,y:2.02,reach:.50,h:2.15}},
  camera:{az:-112,el:6,d:5.6,at:[0,1.05,.28]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},at={},ax={};stand(b,{lean:9,info:i,y:.95,t:{spine:-2,neck:-3,headq:-2,shrug:-6,scap:2}});const a=lerp(108,8,p)*R;
    two(b,i,(s,g)=>{const f=V(g*lerp(-.05,.30,p),-Math.cos(a),Math.sin(a));ax[s]=V(0,Math.sin(a),Math.cos(a)).normalize();const r=arc(b,s,V(g*.08,-1,.10),f,ax[s],V(-g,0,0),{pole:bk});at[s]=r.at;return r});
    const m=at.L.clone().add(at.R).multiplyScalar(.5).setX(0),pu=P.tower.pulley,ap=m.clone().addScaledVector(pu.clone().sub(m).normalize(),.16);for(const[s,r,kn]of[['L','a','ka'],['R','b','kb']]){const e=at[s].clone().addScaledVector(ax[s],-.075);P.rope[r].set(ap,at[s]);P.rope[r+'2'].set(at[s].clone().addScaledVector(ax[s],.012),e);P.rope[kn].position.copy(e)}P.cable.set(ap,pu);return{p,...i}}};

export const kickback={name:'dumbbell-triceps-kickback',fedb:['Tricep_Dumbbell_Kickback'],es:'Patada de tríceps con mancuernas',en:'Dumbbell triceps kickback',tempo:T,duration:4,primary:['triceps'],secondary:[],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:100,el:8,d:4.7,at:[0,.80,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:62};body(b,hipFrom(b,{shin:9,knee:36}),62,{spine:-3,neck:-9,headq:-9,shrug:-4,scap:10});feet(b,{ax:.135,z:-.03,yaw:8,info:i});const a=lerp(4,84,p)*R;
    two(b,i,(s,g)=>{const f=V(g*.02,-Math.cos(a),-Math.sin(a)),ax=V(0,-Math.sin(a),Math.cos(a)),r=arc(b,s,n3(g*.32,-.10,-1),f,ax,V(-g,0,0),{pole:dn});dumb(P['dumbbell:'+s],r.at,ax);return r});return{p,...i}}};

// ---------- pull ----------
export const db_row_two={name:'bent-over-dumbbell-row',fedb:['Bent_Over_Two-Dumbbell_Row'],es:'Remo inclinado con mancuernas',en:'Bent-over dumbbell row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt','lowerback'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:122,el:10,d:4.7,at:[0,.74,.08]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:68};body(b,hipFrom(b,{shin:9,knee:38}),68,{spine:-3,neck:-9,headq:-9,shrug:-4,scap:lerp(-4,15,p)});feet(b,{ax:.135,z:-.03,yaw:8,info:i});
    two(b,i,(s,g)=>{const S=jp(b,'upperarm01.'+s),lo=hang(b,s,g*.275,S.z-.02),hi=b.world('spine04',V(g*.24,1.10,.10)),at=mix(lo,hi,p),r=grip(b,s,at,Z,V(-g,0,0),n3(g*.25,1,-.5));dumb(P['dumbbell:'+s],at,Z);return r});return{p,...i}}};

const RL=48,RH=V(0,.80,0);
export const incline_row={name:'incline-dumbbell-row',fedb:['Dumbbell_Incline_Row'],es:'Remo con mancuernas en banco inclinado',en:'Incline dumbbell row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt'],gear:['dumbbell:L','dumbbell:R'],
  pads(){const q=rot(X,RL),u=Y.clone().applyQuaternion(q),f=Z.clone().applyQuaternion(q);return[{o:RH.clone().addScaledVector(u,.17).addScaledVector(f,.152),u,n:f.clone().negate(),len:.66,w:.27,legs:[-.15,.36]}]},
  camera:{az:122,el:12,d:4.9,at:[0,.80,.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,RH,RL,{spine:-2,neck:-5,headq:-6,shrug:-4,scap:lerp(-6,16,p)});for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.20,b.leg.L.A.y,-.30),rot(Y,g*8),n3(g*.15,0,1));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}
    two(b,i,(s,g)=>{const S=jp(b,'upperarm01.'+s),lo=hang(b,s,g*.22,S.z+.02),hi=b.world('spine03',V(g*.225,1.18,.13)),at=mix(lo,hi,p),r=grip(b,s,at,Z,V(-g,0,0),n3(g*.25,1,-.5));dumb(P['dumbbell:'+s],at,Z);return r});return{p,...i}}};

const PH=V(0,.555,0),PULL={gear:['lat_bar','tower','cable'],opts:{tower:{z:.86,y:2.10,reach:.62,h:2.23}},
  pads:[{o:V(0,.47,.06),u:Z,n:up,len:.42,w:.34,legs:[0]}],extra(){return[rod(V(-.26,.695,.27),V(.26,.695,.27),.055,M.pad),rod(V(0,.695,.27),V(0,.695,.86),.022,M.frame),box(.07,.80,.06,M.frame,0,.40,.84)]}};
function pulldown(b,p,P,i,{x,palm,pole,handle,to}){body(b,PH,-20,{spine:lerp(0,-4,p),neck:10,headq:8,shrug:lerp(9,-7,p),scap:lerp(0,14,p)});benchLegs(b,i,{z:.40,x:.17});const hi=V(0,overhead(b,'L',x+.02,.10)-.03,.10),lo=b.world('spine01',to),bar=mix(hi,lo,p);
  two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*x),handle,palm(g),SG(g,pole)));P[this_handle(P)].position.copy(bar);P.cable.set(bar,P.tower.pulley);i.barY=bar.y}
const this_handle=P=>P.lat_bar?'lat_bar':'v_handle';
export const underhand_pulldown={name:'underhand-lat-pulldown',fedb:['Underhand_Cable_Pulldowns'],es:'Jalón al pecho agarre supino',en:'Underhand lat pulldown',tempo:T,duration:4,primary:['lats','biceps'],secondary:['brachioradialis','traps'],...PULL,
  camera:{az:30,el:6,d:5.7,at:[0,1.06,.16]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};pulldown(b,p,P,i,{x:.165,palm:()=>bk,pole:[.25,-.9,.35],handle:X,to:V(0,1.395,.175)});return{p,...i}}};
export const bb_shrug={name:'barbell-shrug',fedb:['Barbell_Shrug'],es:'Encogimientos con barra',en:'Barbell shrug',tempo:[1.0,.5,1.3,.4],duration:3.2,primary:['traps'],secondary:['forearm'],gear:['barbell'],camera:{az:40,el:8,d:4.8,at:[0,.94,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:lerp(-9,21,p),scap:4}});const at=pullBar(b,P,{x:.25,info:i,gap:.03,fz:.15});P.barbell.position.copy(at).setX(0);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

// ---------- legs ----------
export const sumo={name:'sumo-deadlift',fedb:['Sumo_Deadlift'],es:'Peso muerto sumo',en:'Sumo deadlift',tempo:[1.5,.35,1.75,.4],duration:4,primary:['glutes','quads','hamstrings'],secondary:['adductors','lowerback','traps','forearm'],gear:['barbell'],
  camera:{az:40,el:8,d:5.0,at:[0,.78,.05]},
  pose(b,t,P){const q=rep(t,this.tempo),k=1-(1-q)**1.8,shin=lerp(10,3,k),knee=lerp(78,24,k);const set=lean=>{body(b,hipFrom(b,{shin,knee}),lean,{spine:-3,neck:lerp(-6,1,q),headq:lerp(-8,0,q),scap:lerp(0,10,q),shrug:-5});const i={lean};flat(b,-.03,.27,30,i);return i};
    if(this.l0==null){let lo=5,hi=70;for(let n=0;n<18;n++){const m=(lo+hi)/2;set(m);const at=pullBar(b,P,{x:.165,info:{},fz:.10});at.y>.226?lo=m:hi=m}this.l0=(lo+hi)/2}
    const i=set(lerp(this.l0,0,q**1.2));const at=pullBar(b,P,{x:.165,info:i,fz:lerp(.10,.11,q)});P.barbell.position.set(0,Math.max(at.y,.2255),at.z);i.barY=at.y;i.barZ=at.z;return{p:q,...i}}};

const BAR_BACK=V(0,1.482,-.070);
function backBar(b,i,bar,lean){const tq=rot(X,lean),F=Z.clone().applyQuaternion(tq),U=Y.clone().applyQuaternion(tq);for(const s of SIDES){const g=sg(s),dir=U.clone().multiplyScalar(.93).addScaledVector(F,-.25).addScaledVector(X,g*.12).normalize(),palm=F.clone().addScaledVector(dir,-F.dot(dir)).normalize();
  const a=b.solveArm(s,bar.clone().add(V(g*.40,0,0)),b.handQ(s,dir,palm),U.clone().negate().addScaledVector(F,-.55).addScaledVector(X,g*.25).normalize(),{curl:.95});i['el'+s]=a.flex;i['ar'+s]=a.short}}
export const good_morning={name:'good-morning',fedb:['Good_Morning'],es:'Buenos días con barra',en:'Good morning',tempo:TD,duration:4,primary:['hamstrings','glutes'],secondary:['lowerback'],gear:['barbell'],
  camera:{az:118,el:8,d:4.9,at:[0,.94,-.02]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:lerp(0,68,p)};body(b,hipFrom(b,{shin:lerp(2,3,p),knee:lerp(6,20,p),az:lerp(-.03,-.10,p)}),i.lean,{spine:-3,neck:lerp(0,-6,p),headq:lerp(0,-8,p),shrug:5,scap:14});flat(b,-.03,.15,10,i);
    const bar=b.world('spine01',BAR_BACK);backBar(b,i,bar,i.lean);P.barbell.position.copy(bar);i.barZ=bar.z;return{p,...i}}};

export const rear_lunge={name:'dumbbell-reverse-lunge',fedb:['Dumbbell_Rear_Lunge'],es:'Zancada hacia atrás con mancuernas',en:'Dumbbell reverse lunge',duration:4.4,primary:['quads','glutes'],secondary:['hamstrings','adductors'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:62,el:7,d:4.7,at:[0,.84,-.25]},
  pose(b,t,P){b.floor=.001;const st=ease(clamp(t/.95))*(1-ease(clamp((t-3.0)/1.0))),d=ease(clamp((t-.65)/1.15))*(1-ease(clamp((t-2.1)/1.15)));const A=b.leg.L.A.y,step=.82,hz=lerp(0,-.36,st),bz=.105-step*st,top=Math.min(.957,A+Math.sqrt((b.leg.L.a+b.leg.L.b)**2*.985-(hz-bz+.105)**2)),hy=lerp(top,.515,d);
    const i={};body(b,V(0,hy,hz),lerp(0,6,d),{spine:-2,neck:1,headq:lerp(0,-3,d)});const lift=Math.sin(Math.PI*clamp(st))*(1-d)*.08;
    const r1=b.solveLeg('L',V(.105,A,0),rot(Y,4),n3(.06,.03,1));b.toes('L');const pitch=lerp(0,58,Math.max(sm(0,.6,st)*.7,d));const r2=ballFoot(b,'R',V(-.105,.028+lift,bz),pitch,n3(-.05,-.45,1));i.kneeL=r1.flex;i.kneeR=r2.flex;i.lgL=r1.short;i.lgR=r2.short;i.kneeYR=r2.knee.y;i.hipY=hy;
    both(b,0,(s,g)=>{const x=g*.285,S=jp(b,'upperarm01.'+s);let r=grip(b,s,hang(b,s,x,S.z),Z,V(-g,0,0),bk);const at=hang(b,s,x,S.z+.01);r=grip(b,s,at,Z,V(-g,0,0),bk);dumb(P['dumbbell:'+s],at,Z);return r},i);return{p:d,...i}}};

// ---------- core ----------
