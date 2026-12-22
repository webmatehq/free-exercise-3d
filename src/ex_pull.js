import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,hipFrom,legDir,legTo,grip,flatHand,arc,reach,hang,overhead,bySh,dumb,abd,backPad,benchLegs} from './lib.js';
import {rod,box,M} from './gear.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1);
const SG=(g,a)=>V(g*a[0],a[1],a[2]);
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);i['sh'+s]=r.sh.y;if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const BAR=2.25,HB=2.40;
function vertical(b,p,i,{x,palm,pole,lean,top,topz,t}){const A=b.arm.L,l=lerp(...lean,p),o=t(p),r=(A.a+A.b)*.985+A.grip.clone().sub(A.W).dot(A.hd);
  // lowest point: arms straight under the bar
  body(b,V(),lean[0],t(0));const S=reach(b,'L',V(x-.17,1,.02)),lo=BAR-Math.sqrt(r*r-(x-S.x)**2);
  bySh(b,lerp(lo,BAR-top,p),lerp(-.01,topz,p),l,n3(lerp(x-.17,.6,p),lerp(1,-.6,p),.1),o);
  two(b,i,(s,g)=>grip(b,s,V(g*x,BAR,0),X,palm,SG(g,pole)));for(const s of SIDES){const g=sg(s),r=legDir(b,s,n3(g*.02,-1,lerp(.05,.10,p)),n3(-g*.11,-.45,-1),35);i['knee'+s]=r.flex;i['lg'+s]=r.short}}
export const pullup={name:'pull-up',fedb:['Pullups'],es:'Dominadas (agarre prono)',en:'Pull-up',tempo:T,duration:4,primary:['lats'],secondary:['biceps','reardelt','traps'],gear:['pullup_bar'],opts:{pullup_bar:{y:BAR}},camera:{az:148,el:2,d:6.8,at:[0,1.26,0]},
  pose(b,t){const p=rep(t,this.tempo),i={};vertical(b,p,i,{x:.33,palm:fw,pole:[.65,-.8,.05],lean:[-5,-24],top:.055,topz:-.165,t:p=>({spine:lerp(0,-6,p),neck:lerp(2,-2,p),headq:lerp(-6,-4,p),shrug:lerp(8,-6,p),scap:lerp(0,14,p)})});return{p,...i}}};
export const chinup={name:'chin-up',fedb:['Chin-Up'],es:'Dominadas supinas (chin-up)',en:'Chin-up',tempo:T,duration:4,primary:['lats','biceps'],secondary:['brachioradialis','traps'],gear:['pullup_bar'],opts:{pullup_bar:{y:BAR}},camera:{az:40,el:2,d:6.8,at:[0,1.26,0]},
  pose(b,t){const p=rep(t,this.tempo),i={};vertical(b,p,i,{x:.155,palm:bk,pole:[.22,-.8,.55],lean:[-3,-12],top:.10,topz:-.185,t:p=>({spine:lerp(0,-3,p),neck:lerp(2,0,p),headq:lerp(-4,-4,p),shrug:lerp(8,-5,p),scap:lerp(0,10,p)})});return{p,...i}}};

const PH=V(0,.555,0);
export const pulldown={name:'wide-grip-lat-pulldown',fedb:['Wide-Grip_Lat_Pulldown'],es:'Jalón al pecho agarre ancho',en:'Wide-grip lat pulldown',tempo:T,duration:4,primary:['lats'],secondary:['biceps','reardelt','traps'],gear:['lat_bar','tower','cable'],opts:{tower:{z:.86,y:2.10,reach:.62,h:2.23}},
  pads:[{o:V(0,.47,.06),u:Z,n:up,len:.42,w:.34,legs:[0]}],extra(){return[rod(V(-.26,.695,.27),V(.26,.695,.27),.055,M.pad),rod(V(0,.695,.27),V(0,.695,.86),.022,M.frame),box(.07,.80,.06,M.frame,0,.40,.84)]},
  camera:{az:152,el:6,d:5.7,at:[0,1.06,.16]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},lean=-20;body(b,PH,lean,{spine:lerp(0,-4,p),neck:10,headq:8,shrug:lerp(9,-7,p),scap:lerp(0,14,p)});benchLegs(b,i,{z:.40,x:.17});const hi=V(0,overhead(b,'L',.40,.10),.10),lo=b.world('spine01',V(0,1.405,.160)),bar=mix(hi,lo,p);
    two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*.395),X,fw,n3(g*.45,-.9,lerp(-.1,-.25,p))));P.lat_bar.position.copy(bar);P.cable.set(bar,P.tower.pulley);i.barY=bar.y;return{p,...i}}};

export const bb_row={name:'bent-over-barbell-row',fedb:['Bent_Over_Barbell_Row'],es:'Remo con barra inclinado',en:'Bent-over barbell row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt','lowerback'],gear:['barbell'],
  camera:{az:122,el:10,d:4.9,at:[0,.74,.08]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:70};body(b,hipFrom(b,{shin:9,knee:38}),70,{spine:-3,neck:-9,headq:-9,shrug:-4,scap:lerp(-4,15,p)});feet(b,{ax:.135,z:-.03,yaw:8,info:i});const S=jp(b,'upperarm01.L'),lo=hang(b,'L',.255,S.z-.03),hi=b.world('spine04',V(0,1.155,.168)),bar=mix(lo,hi,p);
    two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*.255),X,bk,n3(g*.30,1,-.35)));bar.x=0;P.barbell.position.copy(bar);i.barY=bar.y;i.barZ=bar.z;return{p,...i}}};

export const db_row={name:'one-arm-dumbbell-row',fedb:['One-Arm_Dumbbell_Row'],es:'Remo con mancuerna a una mano',en:'One-arm dumbbell row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt'],gear:['dumbbell'],pads:[{o:V(-.12,.43,.14),u:Z,n:up,len:1.22,w:.28}],
  camera:{az:62,el:15,d:4.6,at:[0,.58,.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.905,0),80,{spine:-2,neck:-7,headq:-8,shrug:-4,scap:lerp(-2,13,p)});
    let r=b.solveLeg('L',V(.25,b.leg.L.A.y,-.12),rot(Y,10),n3(.12,0,1));b.toes('L');i.kneeL=r.flex;i.lgL=r.short;r=legTo(b,'R',V(-.12,.492,-.43),n3(0,-1,1),0,{foot:rot(X,172)});i.kneeR=r.flex;i.lgR=r.short;i.kneeYR=r.knee.y;
    const S=jp(b,'upperarm01.L'),lo=hang(b,'L',.21,S.z),hi=V(.275,S.y-.19,S.z-.205),at=mix(lo,hi,p);r=grip(b,'L',at,Z,V(-1,0,0),n3(.16,1,-.6));dumb(P.dumbbell,at,Z);i.elL=r.flex;i.arL=r.short;i.abdL=abd(b,'L',r);r=flatHand(b,'R',V(-.165,.434,S.z+.05),V(.05,0,1),dn,n3(-.4,0,-1));i.elR=r.flex;i.arR=r.short;return{p,...i}}};

export const cable_row={name:'seated-cable-row',fedb:['Seated_Cable_Rows'],es:'Remo sentado en polea',en:'Seated cable row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt'],gear:['v_handle','tower','cable'],opts:{tower:{z:1.46,y:.66,reach:.22,h:1.7}},
  pads:[{o:V(0,.40,.0),u:Z,n:up,len:.80,w:.30,legs:[-.36,.36]}],extra(){const c=[rod(V(0,.06,.30),V(0,.06,1.40),.03,M.frame)];for(const k of[-1,1]){const q=box(.15,.32,.03,M.frame,k*.155,.40,.925);q.rotation.x=-.2;c.push(q,rod(V(0,.06,1.0),V(k*.155,.30,.97),.018,M.frame))}return c},
  camera:{az:60,el:9,d:5.8,at:[0,.74,.50]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},lean=lerp(6,-5,p);body(b,V(0,.485,0),lean,{spine:lerp(1,-3,p),neck:0,headq:-1,shrug:-4,scap:lerp(-10,15,p)});for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.155,.385,.825),rot(X,-78),n3(g*.12,1,0));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const S=reach(b,'L',n3(-.2,-.2,1)),A=b.arm.L,L=((A.a+A.b)*.98+A.grip.clone().sub(A.W).dot(A.hd)),d=n3((.05-S.x)/L,-.20,1),lo=S.clone().addScaledVector(d,L),hi=b.world('spine04',V(0,1.155,.185)),at=mix(lo,hi,p);two(b,i,(s,g)=>grip(b,s,at.clone().setX(g*.05),up,V(-g,0,0),n3(g*.30,-.75,-.5)));at.x=0;P.v_handle.position.copy(at);P.cable.set(at.clone().add(V(0,0,.11)),P.tower.pulley);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const face_pull={name:'face-pull',fedb:['Face_Pull'],es:'Face pull en polea',en:'Face pull',tempo:T,duration:4,primary:['reardelt','traps'],secondary:['sidedelt'],gear:['rope','tower','cable'],opts:{tower:{z:1.36,y:1.86,reach:.26,h:2.1}},
  camera:{az:116,el:7,d:5.6,at:[0,1.08,.44]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,lean:-3,t:{spine:-2,neck:3,headq:1,shrug:lerp(-2,-4,p),scap:lerp(-12,16,p)}});const at={},q=sm(0,1,p);let ax={};
    two(b,i,(s,g)=>{const u=mix(SG(g,[-.10,.10,1]),SG(g,[1,-.13,-.20]),p),f=mix(SG(g,[-.22,.06,1]),SG(g,[-.62,.14,.62]),p);ax[s]=mix(SG(g,[-1,.25,.1]),SG(g,[-.85,.05,.50]),q).normalize();const r=arc(b,s,u,f,ax[s],mix(SG(g,[0,-1,0]),SG(g,[0,-1,.15]),q),{pole:SG(g,[1,-.3,0])});at[s]=r.at;return r});
    const m=at.L.clone().add(at.R).multiplyScalar(.5).setX(0),pu=P.tower.pulley,dd=pu.clone().sub(m).normalize(),ap=m.clone().addScaledVector(dd,lerp(.26,.22,p)),k=s=>at[s].clone().sub(ap).normalize();for(const[s,r,kn]of[['L','a','ka'],['R','b','kb']]){const e=at[s].clone().addScaledVector(ax[s],-.075);P.rope[r].set(ap,at[s]);P.rope[r+'2'].set(at[s].clone().addScaledVector(ax[s],.012),e);P.rope[kn].position.copy(e)}P.cable.set(ap,pu);return{p,...i}}};

const RL=48,RH=V(0,.80,0);
export const reverse_fly={name:'incline-reverse-fly',fedb:['Reverse_Flyes'],es:'Pájaros en banco inclinado',en:'Incline reverse fly',tempo:T,duration:4,primary:['reardelt'],secondary:['traps'],gear:['dumbbell:L','dumbbell:R'],
  pads(){const q=rot(X,RL),u=Y.clone().applyQuaternion(q),f=Z.clone().applyQuaternion(q);return[{o:RH.clone().addScaledVector(u,.17).addScaledVector(f,.152),u,n:f.clone().negate(),len:.66,w:.27,legs:[-.15,.36]}]},
  camera:{az:142,el:13,d:4.9,at:[0,.80,.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,RH,RL,{spine:-2,neck:-5,headq:-6,shrug:-4,scap:lerp(-6,17,p)});for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.20,b.leg.L.A.y,-.30),rot(Y,g*8),n3(g*.15,0,1));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const a=lerp(4,88,p),e=16;two(b,i,(s,g)=>{const ua=(a+e*.4)*R,fa=(a-e*.6)*R,r=arc(b,s,V(g*Math.sin(ua),-Math.cos(ua),lerp(.02,.12,p)),V(g*Math.sin(fa),-Math.cos(fa),lerp(.05,.16,p)),Z,V(-g*Math.cos(fa),-Math.sin(fa),0),{pole:SG(g,[1,0,-.5])});dumb(P['dumbbell:'+s],r.at,Z);return r});return{p,...i}}};

export const shrug={name:'dumbbell-shrug',fedb:['Dumbbell_Shrug'],es:'Encogimientos con mancuernas',en:'Dumbbell shrug',tempo:[1.0,.5,1.3,.4],duration:3.2,primary:['traps'],secondary:[],gear:['dumbbell:L','dumbbell:R'],camera:{az:148,el:8,d:4.4,at:[0,.94,0]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:lerp(-9,21,p),scap:6}});two(b,i,(s,g)=>{const S=jp(b,'upperarm01.'+s),at=hang(b,s,g*.265,S.z+.01);const r=grip(b,s,at,Z,V(-g,0,0),bk);dumb(P['dumbbell:'+s],at,Z);return r});return{p,...i}}};

export const bb_curl={name:'barbell-curl',fedb:['Barbell_Curl'],es:'Curl de bíceps con barra',en:'Barbell curl',tempo:T,duration:4,primary:['biceps'],secondary:['brachioradialis'],gear:['bar_small'],camera:{az:34,el:6,d:4.6,at:[0,.92,.06]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:8}});const a=lerp(14,132,p)*R;const at=two(b,i,(s,g)=>arc(b,s,V(g*.02,-1,lerp(.13,.14,p)),V(g*lerp(.07,.0,p),-Math.cos(a),Math.sin(a)),X,V(0,Math.sin(a),Math.cos(a)),{pole:bk}));at.x=0;P.bar_small.position.copy(at);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const hammer={name:'hammer-curl',fedb:['Hammer_Curls'],es:'Curl martillo',en:'Hammer curl',tempo:T,duration:4,primary:['biceps','brachioradialis'],secondary:[],gear:['dumbbell:L','dumbbell:R'],camera:{az:42,el:6,d:4.35,at:[0,.90,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:8}});const a=lerp(8,133,p)*R;two(b,i,(s,g)=>{const ax=V(0,Math.sin(a),Math.cos(a)),r=arc(b,s,V(g*.02,-1,lerp(.0,.06,p)),V(g*lerp(.30,.01,p),-Math.cos(a),Math.sin(a)),ax,V(-g,0,0),{pole:bk});dumb(P['dumbbell:'+s],r.at,ax);return r});return{p,...i}}};

export const plank={name:'plank',fedb:['Plank'],es:'Plancha',en:'Plank',still:true,duration:3,primary:['abs','obliques'],secondary:[],gear:['mat'],camera:{az:60,el:5,d:5.1,at:[0,.27,.0]},
  pose(b,t){b.floor=.012;const p=.5-.5*Math.cos(t/3*2*Math.PI),i={},L=b.leg.L,G=.012,ball=V(0,G+.035,-.86);const put=a=>{const q=rot(X,90-a),ank=ball.clone().add(V(0,Math.cos(a*.35*R)*.118,-Math.sin((a*.35+8)*R)*.118)),hip=ank.clone().add(V(0,(L.a+L.b)*.9975,0).applyQuaternion(q));body(b,hip,90-a,{spine:lerp(1.5,.5,p),neck:0,headq:-4,scap:lerp(-7,-4,p),shrug:0});return ank};
    let lo=0,hi=22;for(let k=0;k<16;k++){const m=(lo+hi)/2;put(m);reach(b,'L',dn).y<G+.040+b.arm.L.a?lo=m:hi=m}const ank=put((lo+hi)/2);i.ang=(lo+hi)/2;
    for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.09,ank.y,ank.z),rot(X,84),n3(0,-1,.2));b.toes(s,rot(X,-80));i['knee'+s]=r.flex;i['lg'+s]=r.short}
    two(b,i,(s,g)=>{const S=reach(b,s,dn),A=b.arm[s];return flatHand(b,s,V(S.x-g*.03,G+.016,S.z+A.b+.075),V(-g*.08,0,1),dn,n3(g*.05,-1,-.05))});return{p,...i}}};

export const crunch={name:'crunch',fedb:['Crunches'],es:'Crunch abdominal',en:'Crunch',tempo:[1.1,.4,1.5,.4],duration:3.4,primary:['abs'],secondary:['obliques'],gear:['mat'],camera:{az:66,el:13,d:4.9,at:[0,.26,.0]},
  pose(b,t){b.floor=.012;const p=rep(t,this.tempo),i={};body(b,V(0,.098,0),-90,{spine:lerp(0,9,p),upper:lerp(0,27,p),neck:lerp(5,12,p),headq:lerp(5,8,p),scap:6});for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.13,b.leg.L.A.y+.012,.53),rot(Y,g*5),n3(g*.05,1,.4));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const q=b.q[b.ix.head],U=up.clone().applyQuaternion(q),F=fw.clone().applyQuaternion(q);two(b,i,(s,g)=>flatHand(b,s,b.world('head',V(g*.092,1.665,-.015)),U.clone().multiplyScalar(.75).addScaledVector(F,-.45).addScaledVector(X,-g*.12),V(-g,0,0),n3(g,-.1,.1).addScaledVector(U,-.1)));i.shoulder=b.world('spine01',V(0,1.40,-.08)).y;return{p,...i}}};

export const leg_raise={name:'lying-leg-raise',fedb:['Flat_Bench_Lying_Leg_Raise'],es:'Elevación de piernas tumbado en banco',en:'Lying leg raise',tempo:T,duration:4,primary:['abs'],secondary:['hipflexors'],pads:[{o:V(0,.43,-.40),u:Z,n:up,len:1.10,w:.28}],camera:{az:62,el:12,d:4.9,at:[0,.66,.08]},
  pose(b,t){const p=rep(t,this.tempo),i={};body(b,V(0,.514,0),lerp(-90,-93,p),{spine:lerp(-2,2,p),neck:4,headq:3,scap:8,shrug:-2});const a=lerp(2,90,p)*R;for(const s of SIDES){const g=sg(s),r=legDir(b,s,V(g*-.02,Math.sin(a+.06),Math.cos(a+.06)),V(g*-.02,Math.sin(a-.05),Math.cos(a-.05)),lerp(22,8,p),{pole:V(0,Math.cos(a),-Math.sin(a)).lerp(up,.0)});i['knee'+s]=r.flex;i['lg'+s]=r.short}
    two(b,i,(s,g)=>grip(b,s,V(g*.15,.395,-.12),Z,V(-g,0,0),n3(g,.15,-.3)));return{p,...i}}};

export const twist={name:'russian-twist',fedb:['Russian_Twist'],es:'Giro ruso',en:'Russian twist',duration:3.6,primary:['obliques','abs'],secondary:['hipflexors'],gear:['mat'],camera:{az:32,el:13,d:4.3,at:[0,.34,.04]},
  pose(b,t){b.floor=.012;const w=t/3.6*2*Math.PI,s0=Math.sin(w),tw=(s0*1.12-Math.sin(3*w)*-.12)*42,p=Math.abs(s0),i={tw};body(b,V(0,.108,-.12),-42,{spine:10,twist:tw,neck:4,headq:4,scap:-4,shrug:-2});for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.10,b.leg.L.A.y+.012,.44),rot(Y,g*4),n3(g*.05,1,.3));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const D=dirs(b),m=b.world('spine01',V(0,1.415,0)),ex=rot(D.up,tw*.08),F=D.fw.clone().applyQuaternion(ex),Rt=D.rt.clone().applyQuaternion(ex),C=m.addScaledVector(F,.655).addScaledVector(D.up,-.05);two(b,i,(s,g)=>flatHand(b,s,C.clone().addScaledVector(Rt,g*.011),F,Rt.clone().multiplyScalar(-g),D.up.clone().negate().addScaledVector(Rt,g*.5)));return{p,...i}}};

export const hang_raise={name:'hanging-leg-raise',fedb:['Hanging_Leg_Raise'],es:'Elevación de piernas colgado',en:'Hanging leg raise',tempo:T,duration:4,primary:['abs'],secondary:['hipflexors','obliques'],gear:['pullup_bar'],opts:{pullup_bar:{y:HB}},camera:{az:58,el:2,d:6.7,at:[0,1.28,.10]},
  pose(b,t){const p=rep(t,this.tempo),i={},A=b.arm.L,x=.24,r=(A.a+A.b)*.996+A.grip.clone().sub(A.W).dot(A.hd),o={spine:lerp(0,22,p),neck:lerp(2,4,p),headq:lerp(-2,3,p),shrug:4,scap:2};body(b,V(),lerp(0,-24,p),o);const S=reach(b,'L',V(.07,1,.02)),z=lerp(0,-.07,p);bySh(b,HB-Math.sqrt(r*r-(x-S.x)**2-z*z),z,lerp(0,-24,p),n3(.07,1,.05),o);two(b,i,(s,g)=>grip(b,s,V(g*x,HB,0),X,fw,n3(g*.6,-.3,-.5)));
    const a=lerp(2,90,p)*R;for(const s of SIDES){const g=sg(s),r=legDir(b,s,V(-g*.03,-Math.cos(a+.05),Math.sin(a+.05)),V(-g*.03,-Math.cos(a-.06),Math.sin(a-.06)),lerp(35,22,p),{pole:V(0,Math.sin(a),Math.cos(a))});i['knee'+s]=r.flex;i['lg'+s]=r.short}return{p,...i}}};
