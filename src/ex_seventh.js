// Seventh batch: exercises that workout apps recommend most and were still missing.
import * as THREE from 'three';
import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,legDir,legTo,ballFoot,grip,flatHand,arc,reach,overhead,dumb,abd,backPad,benchLegs} from './lib.js';
import {rod,box,M} from './gear.js';
import {db_press,skull} from './ex_push.js';
import {pulldown as lat} from './ex_pull.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43,HY=BH+.084,G=.012;
const FLAT=[{o:V(0,BH,-.28),u:Z,n:up,len:1.24,w:.28}];
const SG=(g,a)=>V(g*a[0],a[1],a[2]);
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
// rope held in both hands: ax = handle direction per hand, end = side where the knob is
function ropeTo(P,at,ax,end,d){const m=at.L.clone().add(at.R).multiplyScalar(.5).setX(0),pu=P.tower.pulley,ap=m.clone().addScaledVector(pu.clone().sub(m).normalize(),d);
  for(const[s,r,k]of[['L','a','ka'],['R','b','kb']]){const e=at[s].clone().addScaledVector(ax[s],end*.075);P.rope[r].set(ap,at[s]);P.rope[r+'2'].set(at[s].clone().addScaledVector(ax[s],-end*.012),e);P.rope[k].position.copy(e)}P.cable.set(ap,pu)}
// EZ bar: local y = palm side, so the angled grips match the hands
const ez=(o,at,n)=>{o.position.copy(at);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,n,X.clone().cross(n)))};
const EZ=.36;

// ---------- arms ----------
export const ez_curl={name:'ez-bar-curl',fedb:['EZ-Bar_Curl'],es:'Curl de bíceps con barra Z',en:'EZ-bar curl',tempo:T,duration:4,primary:['biceps'],secondary:['brachioradialis'],gear:['ez_bar'],camera:{az:34,el:6,d:4.6,at:[0,.92,.06]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:8}});const a=lerp(14,130,p)*R,n=V(0,Math.sin(a),Math.cos(a));
    const at=two(b,i,(s,g)=>arc(b,s,V(g*.02,-1,.13),V(g*lerp(-.02,-.06,p),-Math.cos(a),Math.sin(a)),X.clone().addScaledVector(n,g*EZ),n.clone().addScaledVector(X,-g*EZ),{pole:bk}));at.x=0;ez(P.ez_bar,at,n);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const ez_skull={name:'ez-bar-skull-crusher',fedb:['EZ-Bar_Skullcrusher'],es:'Rompecráneos con barra Z',en:'EZ-bar skull crusher',tempo:TD,duration:4,primary:['triceps'],secondary:['forearm'],gear:['ez_bar'],pads:FLAT,camera:skull.camera,
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,HY,0),-90,{spine:-3,neck:3,headq:3,scap:2,shrug:2});benchLegs(b,i);const a=lerp(14,118,p)*R,n=V(0,Math.sin(a),Math.cos(a));
    const at=two(b,i,(s,g)=>arc(b,s,V(g*.03,1,lerp(-.10,.10,p)),V(-g*.08,Math.cos(a),-Math.sin(a)),X.clone().addScaledVector(n,g*EZ),n.clone().addScaledVector(X,-g*EZ),{pole:fw}));at.x=0;ez(P.ez_bar,at,n);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

const CL=-38,CH=V(0,.53,0);
export const incline_curl={name:'incline-dumbbell-curl',fedb:['Incline_Dumbbell_Curl'],es:'Curl inclinado con mancuernas',en:'Incline dumbbell curl',tempo:T,duration:4,primary:['biceps'],secondary:['brachioradialis'],gear:['dumbbell:L','dumbbell:R'],
  pads:[{...backPad(CH,CL,.82,.03),legs:[.25]},{o:V(0,.445,.10),u:Z,n:up,len:.34,w:.28,legs:[-.1]}],camera:{az:52,el:8,d:4.8,at:[0,.72,-.06]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,CH,CL,{spine:-2,neck:6,headq:6,scap:10,shrug:-5});benchLegs(b,i,{z:.42,x:.13,yaw:6});const a=lerp(6,132,p)*R;
    two(b,i,(s,g)=>{const f=V(g*(lerp(.16,.0,p)+(this.w??.20)*Math.sin(Math.PI*p)),-Math.cos(a),Math.sin(a)).normalize(),h=sm(this.s0??.5,1,p)*Math.PI/2,palm=V(-g*Math.cos(h),Math.sin(a)*Math.sin(h),Math.cos(a)*Math.sin(h)),ax=f.clone().cross(palm).normalize(),r=arc(b,s,V(g*.24,-1,lerp(-.02,.03,p)),f,ax,palm,{pole:bk});dumb(P['dumbbell:'+s],r.at,ax);return r});return{p,...i}}};

export const cable_curl={name:'cable-curl',fedb:['Standing_Biceps_Cable_Curl'],es:'Curl de bíceps en polea',en:'Cable curl',tempo:T,duration:4,primary:['biceps'],secondary:['brachioradialis'],gear:['short_bar','tower','cable'],opts:{tower:{z:1.05,y:.16,reach:.25,h:2.1}},camera:{az:62,el:7,d:5.6,at:[0,.98,.36]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:8}});const a=lerp(20,130,p)*R;const at=two(b,i,(s,g)=>arc(b,s,V(g*.02,-1,.13),V(g*lerp(.03,-.01,p),-Math.cos(a),Math.sin(a)),X,V(0,Math.sin(a),Math.cos(a)),{pole:bk}));at.x=0;P.short_bar.position.copy(at);P.cable.set(at,P.tower.pulley);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const cable_hammer={name:'cable-rope-hammer-curl',fedb:['Cable_Hammer_Curls_-_Rope_Attachment'],es:'Curl martillo en polea con cuerda',en:'Cable rope hammer curl',tempo:T,duration:4,primary:['biceps','brachioradialis'],secondary:[],gear:['rope','tower','cable'],opts:{tower:{z:1.05,y:.16,reach:.25,h:2.1}},camera:{az:62,el:7,d:5.6,at:[0,.98,.36]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},at={},ax={};stand(b,{info:i,t:{shrug:-5,scap:8}});const a=lerp(24,130,p)*R;two(b,i,(s,g)=>{ax[s]=V(0,Math.sin(a),Math.cos(a));const r=arc(b,s,V(g*.02,-1,.10),V(-g*.26,-Math.cos(a),Math.sin(a)),ax[s],V(-g,0,0),{pole:bk});at[s]=r.at;return r});ropeTo(P,at,ax,1,.24);return{p,...i}}};

// ---------- shoulders and chest ----------
export const seated_ohp={name:'seated-barbell-shoulder-press',fedb:['Seated_Barbell_Military_Press'],es:'Press militar sentado con barra',en:'Seated barbell shoulder press',tempo:T,duration:4,primary:['frontdelt','sidedelt'],secondary:['triceps'],gear:['barbell'],pads:db_press.pads,extra:db_press.extra,camera:{az:38,el:6,d:5.4,at:[0,.98,.03]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.545,0),-9,{spine:0,neck:lerp(0,4,p),headq:lerp(-4,4,p),scap:4,shrug:lerp(-1,7,sm(.6,1,p))});benchLegs(b,i,{z:.44,x:.20});const S=jp(b,'upperarm01.L'),low=b.world('spine01',V(0,1.465,.165)),hz=S.z+.05,hy=overhead(b,'L',.29,hz),y=lerp(low.y,hy,p),z=lerp(low.z+.02*Math.sin(Math.PI*clamp(p*1.6)),hz,sm(.45,1,p));
    two(b,i,(s,g)=>grip(b,s,V(g*.29,y,z),X,fw,n3(g*.5,-.75,lerp(.35,-.1,p))));P.barbell.position.set(0,y,z);i.barY=y;i.barZ=z;return{p,...i}}};

export const alt_front_raise={name:'alternating-dumbbell-front-raise',fedb:['Front_Dumbbell_Raise'],es:'Elevación frontal alterna con mancuernas',en:'Alternating dumbbell front raise',duration:6.4,primary:['frontdelt'],secondary:['sidedelt'],gear:['dumbbell:L','dumbbell:R'],camera:{az:44,el:5,d:4.6,at:[0,.92,.15]},
  pose(b,t,P){const k={L:t<3.2?rep(t,[1.2,.25,1.5,.25]):0,R:t>=3.2?rep(t-3.2,[1.2,.25,1.5,.25]):0},i={};stand(b,{info:i,t:{shrug:-5,scap:2}});
    two(b,i,(s,g)=>{const p=k[s],a=lerp(16,94,p)*R,fa=a+9*R,r=arc(b,s,V(g*lerp(.08,0,p),-Math.cos(a),Math.sin(a)),V(0,-Math.cos(fa),Math.sin(fa)),X,V(0,-Math.sin(fa),-Math.cos(fa)),{pole:bk});dumb(P['dumbbell:'+s],r.at,X);return r});return{p:Math.max(k.L,k.R),...i}}};

export const seated_rear={name:'seated-rear-delt-raise',fedb:['Seated_Bent-Over_Rear_Delt_Raise'],es:'Pájaros sentado con mancuernas',en:'Seated bent-over rear delt raise',tempo:T,duration:4,primary:['reardelt'],secondary:['traps'],gear:['dumbbell:L','dumbbell:R'],pads:[{o:V(0,.455,-.22),u:Z,n:up,len:.62,w:.30,legs:[-.34,.34]}],camera:{az:40,el:12,d:4.6,at:[0,.56,.14]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.545,-.02),this.lean??60,{spine:-1,neck:-8,headq:-8,shrug:-4,scap:lerp(-6,16,p)});for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.075,b.leg.L.A.y,.36),rot(Y,g*3),n3(0,1,.6));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const a=lerp(14,86,p),e=18;two(b,i,(s,g)=>{const ua=(a+e*.4)*R,fa=(a-e*.6)*R,r=arc(b,s,V(g*Math.sin(ua),-Math.cos(ua),lerp(-.06,.10,p)),V(g*Math.sin(fa),-Math.cos(fa),lerp(-.06,.14,p)),Z,V(-g*Math.cos(fa),-Math.sin(fa),0),{pole:SG(g,[1,0,-.5])});dumb(P['dumbbell:'+s],r.at,Z);return r});return{p,...i}}};

const IL=-52,IH=V(0,.53,0);
export const hammer_incline={name:'incline-hammer-grip-dumbbell-press',fedb:['Hammer_Grip_Incline_DB_Bench_Press'],es:'Press inclinado con agarre neutro',en:'Incline hammer-grip dumbbell press',tempo:TD,duration:4,primary:['chest','frontdelt'],secondary:['triceps'],gear:['dumbbell:L','dumbbell:R'],pads:[{...backPad(IH,IL,.82,.03),legs:[.25]},{o:V(0,.445,.10),u:Z,n:up,len:.34,w:.28,legs:[-.1]}],camera:{az:48,el:10,d:4.8,at:[0,.80,-.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,IH,IL,{spine:-2,neck:5,headq:5,scap:14,shrug:-4});benchLegs(b,i,{z:.42,x:.20});two(b,i,(s,g)=>{const r=arc(b,s,mix(mix(SG(g,[.06,1,.06]),SG(g,[.80,.45,.28]),p),mix(SG(g,[.80,.45,.28]),SG(g,[.52,-.72,.30]),p),p),SG(g,[lerp(-.05,.02,p),1,0]),Z,V(-g,0,0),{pole:SG(g,[1,-.5,.2])});dumb(P['dumbbell:'+s],r.at,Z);return r});return{p,...i}}};

export const chest_dips={name:'chest-dip',fedb:['Dips_-_Chest_Version'],es:'Fondos en paralelas (pecho)',en:'Chest dip',tempo:TD,duration:4,primary:['chest'],secondary:['triceps','frontdelt'],gear:['dip_bars'],opts:{dip_bars:{y:1.12,x:.30}},camera:{az:52,el:6,d:5.0,at:[0,1.02,.0]},
  pose(b,t){const p=rep(t,this.tempo),i={},lean=lerp(14,34,p),o={spine:1,neck:lerp(-3,-9,p),headq:lerp(-2,-8,p),shrug:lerp(-6,0,p),scap:lerp(0,10,p)};body(b,V(),lean,o);const S0=reach(b,'L',V(.1,-1,lerp(0,-1.1,p))),want=V(0,lerp(1.12+.605,1.12+.36,p),lerp(.05,.20,p));body(b,V(0,want.y-S0.y,want.z-S0.z),lean,o);
    two(b,i,(s,g)=>grip(b,s,V(g*.30,1.12,0),Z,V(-g,0,0),n3(g*.62,.1,-1)));for(const s of SIDES){const g=sg(s),r=legDir(b,s,n3(g*.02,-1,lerp(.02,-.10,p)),n3(-g*.10,-.28,-1),30);i['knee'+s]=r.flex;i['lg'+s]=r.short}return{p,...i}}};

// push-up with the hands on a bench
const IP={hy:BH,z:-1.10};
export const incline_pushup={name:'incline-push-up',fedb:['Incline_Push-Up'],es:'Flexiones con manos en banco',en:'Incline push-up',tempo:[1.7,.2,1.2,.5],duration:3.6,primary:['chest'],secondary:['triceps','frontdelt'],pads:[{o:V(0,BH,.20),u:X,n:up,len:1.1,w:.30}],camera:{az:58,el:8,d:5.0,at:[0,.55,-.28]},
  pose(b,t){b.floor=.001;const p=rep(t,this.tempo),i={},L=b.leg.L,ball=V(0,.028,IP.z);
    const put=(ang,pt)=>{const lean=90-ang,q=rot(X,lean),br=V(L.A.x,.028,L.A.z+.125),ank=ball.clone().add(L.A.clone().sub(br).applyQuaternion(rot(X,pt))).setX(0);body(b,ank.add(V(0,(L.a+L.b)*.9975,0).applyQuaternion(q)),lean,{spine:1,neck:0,headq:-4,scap:lerp(-10,10,p),shrug:0})};
    const ang=lerp(this.top??39,this.bot??23,p),pt=lerp(48,60,p);i.ang=ang;put(ang,pt);
    for(const s of SIDES){const g=sg(s),r=ballFoot(b,s,ball.clone().setX(g*.09),pt,n3(0,-.6,1));i['knee'+s]=r.flex;i['lg'+s]=r.short}
    two(b,i,(s,g)=>{const r=b.solveArm(s,V(g*.27,BH+.004,this.hz??.12),b.handQ(s,n3(-g*.03,0,1),dn),n3(g*.75,-.2,-.75),{flat:true});i.shY=r.sh.y;i.shZ=r.sh.z;return r});return{p,...i}}};

// ---------- back ----------
const PULL={opts:lat.opts,pads:lat.pads,extra:lat.extra};
const seat=(b,p,i)=>{body(b,V(0,.555,0),-20,{spine:lerp(0,-4,p),neck:10,headq:8,shrug:lerp(9,-7,p),scap:lerp(0,14,p)});benchLegs(b,i,{z:.40,x:.17})};
export const v_pulldown={name:'v-bar-lat-pulldown',fedb:['V-Bar_Pulldown'],es:'Jalón al pecho con agarre en V',en:'V-bar lat pulldown',tempo:T,duration:4,primary:['lats'],secondary:['biceps','reardelt','traps'],gear:['v_handle','tower','cable'],...PULL,camera:{az:40,el:6,d:5.7,at:[0,1.06,.16]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};seat(b,p,i);const hi=V(0,overhead(b,'L',.05,.14)-.03,.14),lo=b.world('spine01',V(0,1.36,.215)),at=mix(hi,lo,p);two(b,i,(s,g)=>grip(b,s,at.clone().setX(g*.05),Z,V(-g,0,0),n3(g*.55,-.8,.15)));P.v_handle.position.copy(at);P.v_handle.quaternion.copy(rot(X,-90));P.cable.set(at.clone().add(V(0,.11,0)),P.tower.pulley);i.barY=at.y;return{p,...i}}};

export const close_pulldown={name:'close-grip-lat-pulldown',fedb:['Close-Grip_Front_Lat_Pulldown'],es:'Jalón al pecho agarre cerrado',en:'Close-grip lat pulldown',tempo:T,duration:4,primary:['lats'],secondary:['biceps','reardelt','traps'],gear:['lat_bar','tower','cable'],...PULL,camera:{az:152,el:6,d:5.7,at:[0,1.06,.16]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};seat(b,p,i);const hi=V(0,overhead(b,'L',.16,.12)-.01,.12),lo=b.world('spine01',V(0,1.40,.170)),at=mix(hi,lo,p);two(b,i,(s,g)=>grip(b,s,at.clone().setX(g*.14),X,fw,n3(g*.55,-.9,lerp(.1,.0,p))));P.lat_bar.position.copy(at);P.cable.set(at,P.tower.pulley);i.barY=at.y;return{p,...i}}};

// ---------- glutes ----------
const bridge=(b,p)=>{const lean=lerp(-90,-117,p),piv=V(0,.094,-.50),rest=V(0,1.455,-.004),h=b.leg.L.H.clone().setX(0).sub(rest).applyAxisAngle(X,lean*R).add(piv);h.y=Math.max(h.y,.097);body(b,h,lean,{upper:lerp(0,9,p),neck:lerp(2,14,p),headq:lerp(2,5,p),scap:0});return h};
export const bb_bridge={name:'barbell-glute-bridge',fedb:['Barbell_Glute_Bridge'],es:'Puente de glúteos con barra',en:'Barbell glute bridge',tempo:[1.1,.6,1.5,.4],duration:3.6,primary:['glutes'],secondary:['hamstrings'],gear:['mat','barbell'],camera:{az:58,el:12,d:5.0,at:[0,.30,.0]},
  pose(b,t,P){b.floor=G;const p=rep(t,this.tempo),i={},h=bridge(b,p);for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.13,b.leg.L.A.y+G,.40),rot(Y,g*5),n3(g*.05,1,.4));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}i.hipY=h.y;
    const bar=b.world('root',V(0,1.03,this.bz??.150));i.barY=bar.y;two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*.33),X,n3(0,-.6,.5),n3(g*.9,-.1,-.3)));P.barbell.position.copy(bar);return{p,...i}}};

export const sl_bridge={name:'single-leg-glute-bridge',fedb:['Single_Leg_Glute_Bridge'],es:'Puente de glúteos a una pierna',en:'Single-leg glute bridge',tempo:[1.1,.6,1.5,.4],duration:3.6,primary:['glutes'],secondary:['hamstrings'],gear:['mat'],camera:{az:62,el:11,d:4.9,at:[0,.34,.08]},
  pose(b,t){b.floor=G;const p=rep(t,this.tempo),i={},h=bridge(b,p);let r=b.solveLeg('R',V(-.09,b.leg.L.A.y+G,.40),rot(Y,-4),n3(-.03,1,.4));b.toes('R');i.kneeR=r.flex;i.lgR=r.short;const d=r.knee.clone().sub(r.hip).setX(0).normalize(),q=d.clone().applyAxisAngle(X,.04);
    r=legDir(b,'L',d,q,12,{pole:up});i.kneeL=r.flex;i.lgL=r.short;i.hipY=h.y;two(b,i,(s,g)=>flatHand(b,s,V(g*.28,.018,.095),V(g*.06,0,1),dn,n3(g,.3,0)));return{p,...i}}};

// ---------- abs ----------
export const dead_bug={name:'dead-bug',fedb:['Dead_Bug'],es:'Dead bug',en:'Dead bug',duration:6.4,primary:['abs'],secondary:['hipflexors','obliques'],gear:['mat'],camera:{az:62,el:13,d:5.4,at:[0,.36,-.02]},
  pose(b,t){b.floor=G;const E=[1.3,.25,1.3,.35],k={L:t<3.2?rep(t,E):0,R:t>=3.2?rep(t-3.2,E):0},i={};body(b,V(0,.098,0),-90,{spine:2,neck:4,headq:4,scap:4});
    for(const s of SIDES){const g=sg(s),p=k[s=='L'?'R':'L'],a=lerp(90,8,p)*R,c=lerp(2,5,p)*R,r=legDir(b,s,V(g*.02,Math.sin(a),Math.cos(a)),V(0,Math.sin(c),Math.cos(c)),lerp(5,18,p),{pole:up});i['knee'+s]=r.flex;i['lg'+s]=r.short}
    two(b,i,(s,g)=>{const a=lerp(2,78,k[s])*R,d=V(g*.03,Math.cos(a),-Math.sin(a)).normalize(),S=reach(b,s,d);return flatHand(b,s,S.clone().addScaledVector(d,.625),d,V(-g,0,0),n3(g*.6,.2,.6))});return{p:Math.max(k.L,k.R),...i}}};

export const reverse_crunch={name:'reverse-crunch',fedb:['Reverse_Crunch'],es:'Crunch inverso',en:'Reverse crunch',tempo:[1.2,.3,1.6,.4],duration:3.5,primary:['abs'],secondary:['hipflexors','obliques'],gear:['mat'],camera:{az:66,el:12,d:4.9,at:[0,.34,.0]},
  pose(b,t){b.floor=G;const p=rep(t,this.tempo),i={},th=lerp(0,this.roll??36,p),o={spine:th,neck:4,headq:4,scap:4},ref=V(0,1.40,-.08);body(b,V(0,.098,0),-90,{...o,spine:0});const w=b.world('spine01',ref);body(b,V(),-90-th,o);const h=w.sub(b.world('spine01',ref));body(b,h,-90-th,o);i.hipY=h.y;
    const a=lerp(90,136,p)*R,c=lerp(4,34,p)*R;for(const s of SIDES){const g=sg(s),r=legDir(b,s,V(g*.02,Math.sin(a),Math.cos(a)),V(-g*.02,Math.sin(c),Math.cos(c)),14,{pole:up});i['knee'+s]=r.flex;i['lg'+s]=r.short}
    two(b,i,(s,g)=>flatHand(b,s,V(g*.27,.018,.085),V(g*.06,0,1),dn,n3(g,.3,0)));return{p,...i}}};

export const cable_crunch={name:'kneeling-cable-crunch',fedb:['Cable_Crunch'],es:'Crunch en polea de rodillas',en:'Kneeling cable crunch',tempo:[1.3,.35,1.8,.4],duration:3.85,primary:['abs'],secondary:['obliques'],gear:['mat','rope','tower','cable'],opts:{tower:{z:1.42,y:1.95,reach:.75,h:2.1}},camera:{az:66,el:7,d:6.3,at:[0,.96,.38]},
  pose(b,t,P){b.floor=G;const p=rep(t,this.tempo),i={},at={},ax={},Lg=b.leg.L;body(b,V(0,.062+Lg.a*.995,-.04),lerp(12,26,p),{spine:lerp(2,44,p),upper:lerp(4,20,p),neck:lerp(2,8,p),headq:lerp(4,10,p),scap:-4,shrug:0});
    for(const s of SIDES){const g=sg(s),H=jp(b,'upperleg01.'+s),K=V(g*.12,.062,H.z+.03),r=legDir(b,s,K.sub(H).normalize(),n3(0,.02,-1),60,{pole:fw});i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const q=b.q[b.ix.head],U=up.clone().applyQuaternion(q),F=fw.clone().applyQuaternion(q);two(b,i,(s,g)=>{ax[s]=U.clone().addScaledVector(F,.25).normalize();at[s]=b.world('head',V(g*.125,1.63,.10));return grip(b,s,at[s],ax[s],V(-g,0,0),F.clone().multiplyScalar(.6).addScaledVector(U,-1).addScaledVector(X,g*.35).normalize())});ropeTo(P,at,ax,-1,.34);return{p,...i}}};

export const pallof={name:'pallof-press',fedb:['Pallof_Press'],es:'Press Pallof en polea',en:'Pallof press',tempo:[1.3,.8,1.3,.4],duration:3.8,primary:['obliques','abs'],secondary:['chest','frontdelt','triceps'],gear:['handle','tower','cable'],opts:{tower:{z:1.25,y:1.24,reach:.22,h:2.1}},camera:{az:38,el:8,d:5.8,at:[-.34,.98,.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,y:.945,ax:.17,t:{spine:-1,neck:2,shrug:-5,scap:lerp(8,-8,p)}});const c=b.world('spine01',V(0,1.27,.20)),at=V(0,c.y,lerp(c.z,c.z+(this.ext??.445),p));
    two(b,i,(s,g)=>grip(b,s,at.clone().add(V(0,g*.042,0)),up,V(-g,0,0),n3(g*.8,-.7,-.2)));dumb(P.handle,at,up);P.tower.rotation.y=-Math.PI/2;P.tower.position.z=.30;P.cable.set(at,V(-P.tower.pulley.z,P.tower.pulley.y,.30));return{p,...i}}};
