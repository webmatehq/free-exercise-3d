// Fourth batch.
import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,hipFrom,legDir,legTo,grip,flatHand,arc,reach,hang,overhead,dumb,abd,benchLegs} from './lib.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43,HY=BH+.084;
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const SG=(g,a)=>V(g*a[0],a[1],a[2]);

export const db_upright_row={name:'dumbbell-upright-row',fedb:['Standing_Dumbbell_Upright_Row'],es:'Remo al mentón con mancuernas',en:'Dumbbell upright row',tempo:T,duration:4,primary:['sidedelt','traps'],secondary:['frontdelt','biceps'],gear:['dumbbell:L','dumbbell:R'],camera:{az:36,el:6,d:4.6,at:[0,1.00,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),q=sm(0,1,p),i={};stand(b,{info:i,t:{shrug:lerp(-6,4,p),scap:lerp(6,-2,p)}});
    two(b,i,(s,g)=>{const u=mix(n3(g*.17,-1,.30),n3(g*.95,.16,.16),q).normalize(),f=mix(n3(g*.07,-1,.38),n3(-g*.72,-.48,.28),q).normalize(),r=arc(b,s,u,f,X,mix(bk,n3(0,-.45,-1),q).normalize(),{pole:SG(g,[1,0,-.3])});dumb(P['dumbbell:'+s],r.at,X);return r});return{p,...i}}};

const FLAT=[{o:V(0,BH,-.20),u:Z,n:up,len:1.24,w:.28}];
export const bb_pullover={name:'barbell-pullover',fedb:['Bent-Arm_Barbell_Pullover'],es:'Pullover con barra',en:'Barbell pullover',tempo:TD,duration:4,primary:['lats','chest'],secondary:['triceps'],gear:['bar_small'],pads:FLAT,
  camera:{az:62,el:12,d:4.9,at:[0,.62,-.25]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,HY,.10),-90,{spine:-3,neck:3,headq:3,scap:lerp(10,2,p),shrug:lerp(-4,8,p)});benchLegs(b,i,{z:.50,x:.22});const a=lerp(8,80,p)*R,e=lerp(24,32,p)*R;
    const at=two(b,i,(s,g)=>arc(b,s,V(g*.06,Math.cos(a),-Math.sin(a)),V(-g*.04,Math.cos(a+e),-Math.sin(a+e)),X,V(0,Math.sin(a+e),Math.cos(a+e)),{pole:SG(g,[.5,0,1])}));at.x=0;P.bar_small.position.copy(at);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

const DB=[{o:V(0,BH,-.30),u:X,n:up,len:1.0,w:.30}];
export const bench_dips={name:'bench-dip',fedb:['Bench_Dips'],es:'Fondos en banco',en:'Bench dip',tempo:TD,duration:4,primary:['triceps'],secondary:['chest','frontdelt'],pads:DB,
  camera:{az:62,el:8,d:4.7,at:[0,.55,.10]},
  pose(b,t){const p=rep(t,this.tempo),i={},o={spine:-2,neck:lerp(0,-4,p),headq:lerp(0,-4,p),shrug:lerp(-6,4,p),scap:lerp(4,10,p)},lean=lerp(2,8,p);body(b,V(),lean,o);const S0=reach(b,'L',n3(.02,-1,-.05)),A=b.arm.L,want=V(0,lerp(BH+A.a+A.b-.05,BH+A.a+A.b-.26,p),lerp(-.09,-.02,p));body(b,V(0,want.y-S0.y,want.z-S0.z),lean,o);
    two(b,i,(s,g)=>flatHand(b,s,V(g*.20,BH+.016,-.20),n3(g*.05,0,1),dn,n3(g*.15,.1,-1)));for(const s of SIDES){const g=sg(s),r=legTo(b,s,V(g*.13,.088,.60),n3(g*.05,1,.4),-20);i['knee'+s]=r.flex;i['lg'+s]=r.short}return{p,...i}}};

export const air_bike={name:'bicycle-crunch',fedb:['Air_Bike'],es:'Crunch bicicleta',en:'Bicycle crunch',duration:3.2,primary:['abs','obliques'],secondary:['hipflexors'],gear:['mat'],camera:{az:62,el:14,d:4.9,at:[0,.26,.0]},
  pose(b,t){b.floor=.012;const w=t/this.duration*2*Math.PI,c=Math.sin(w),i={};body(b,V(0,.098,0),-90,{spine:6,upper:22,twist:-c*30,neck:10,headq:8,scap:6});
    for(const s of SIDES){const g=sg(s),k=sm(0,1,.5+.5*(s=='L'?c:-c)),th=mix(n3(g*.03,.42,1),n3(g*.06,.85,-.42),k).normalize(),sh=mix(n3(g*.02,.30,1),n3(g*.02,.05,1),k).normalize(),r=legDir(b,s,th,sh,15,{pole:up});i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const q=b.q[b.ix.head],U=up.clone().applyQuaternion(q),F=fw.clone().applyQuaternion(q),RX=X.clone().applyQuaternion(q);two(b,i,(s,g)=>flatHand(b,s,b.world('head',V(g*.092,1.665,-.015)),U.clone().multiplyScalar(.75).addScaledVector(F,-.45).addScaledVector(RX,-g*.12),RX.clone().multiplyScalar(-g),RX.clone().multiplyScalar(g).addScaledVector(U,-.2).addScaledVector(F,.1).normalize()));return{p:Math.abs(c),...i}}};

export const sl_deadlift={name:'single-leg-dumbbell-deadlift',fedb:['Kettlebell_One-Legged_Deadlift'],es:'Peso muerto a una pierna con mancuerna',en:'Single-leg dumbbell deadlift',tempo:TD,duration:4,primary:['hamstrings','glutes'],secondary:['lowerback','adductors'],gear:['dumbbell'],
  camera:{az:112,el:8,d:4.8,at:[0,.84,-.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:lerp(1,74,p)};const h=hipFrom(b,{shin:lerp(2,6,p),knee:lerp(6,22,p),az:.0});h.x=-.06;body(b,h,i.lean,{spine:-2,neck:lerp(1,-8,p),headq:lerp(0,-8,p),scap:8,shrug:-5});
    let r=b.solveLeg('L',V(.05,b.leg.L.A.y,.02),rot(Y,6),n3(.05,0,1));b.toes('L');i.kneeL=r.flex;i.lgL=r.short;const D=dirs(b),d=D.up.clone().negate().addScaledVector(D.fw,lerp(-.72,-.36,sm(0,.5,p))).addScaledVector(X,-.04).normalize();r=legDir(b,'R',d,d.clone().addScaledVector(D.fw,.04).normalize(),lerp(15,25,p),{pole:D.fw});i.kneeR=r.flex;i.lgR=r.short;
    const S=jp(b,'upperarm01.R'),at=hang(b,'R',-.04,S.z+.19),g=grip(b,'R',at,X,bk,n3(-.3,0,-1));dumb(P.dumbbell,at,X);i.elR=g.flex;i.arR=g.short;const S2=jp(b,'upperarm01.L'),a2=hang(b,'L',.20,S2.z),g2=flatHand(b,'L',a2,dn,V(-1,0,0),bk);i.elL=g2.flex;return{p,...i}}};

export const conc_curl={name:'concentration-curl',fedb:['Concentration_Curls'],es:'Curl concentrado',en:'Concentration curl',tempo:T,duration:4,primary:['biceps'],secondary:['brachioradialis'],gear:['dumbbell'],pads:[{o:V(0,BH,-.10),u:X,n:up,len:1.0,w:.30}],
  camera:{az:30,el:10,d:4.4,at:[0,.70,.20]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.525,-.08),this.lean??38,{spine:6,neck:-6,headq:-8,scap:4,shrug:-3});for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.32,b.leg.L.A.y,.42),rot(Y,g*22),n3(g*.45,.2,1));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const a=lerp(28,128,p)*R,u=n3(this.ux??-.20,-1,this.uz??.12),side=n3(-1,0,-.15),f=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(n3(0,0,1).addScaledVector(u,-n3(0,0,1).dot(u)).normalize(),Math.sin(a)).normalize(),ax=f.clone().cross(n3(-1,0,0)).normalize();
    const r=arc(b,'L',u,f,V(1,0,0).addScaledVector(f,-f.x).normalize(),u.clone().negate().addScaledVector(f,-u.clone().negate().dot(f)).normalize(),{pole:bk});dumb(P.dumbbell,r.at,V(1,0,0).addScaledVector(f,-f.x).normalize());i.elL=r.flex;i.arL=r.short;
    const r2=flatHand(b,'R',jp(b,'lowerleg01.R').add(V(.02,.06,.03)),n3(-.2,-.3,1),dn,n3(-.6,0,-1));i.elR=r2.flex;i.arR=r2.short;return{p,...i}}};

export const standing_db_press={name:'standing-dumbbell-shoulder-press',fedb:['Standing_Dumbbell_Press'],es:'Press de hombros de pie con mancuernas',en:'Standing dumbbell shoulder press',tempo:T,duration:4,primary:['frontdelt','sidedelt'],secondary:['triceps','traps'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:38,el:6,d:4.9,at:[0,1.10,.03]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{spine:-2,neck:3,headq:3,scap:8,shrug:lerp(-3,6,p)}});two(b,i,(s,g)=>{const r=arc(b,s,mix(SG(g,[.80,-.62,.28]),SG(g,[.20,1,.12]),p),SG(g,[lerp(.02,-.17,p),1,0]),X,fw);dumb(P['dumbbell:'+s],r.at,X);return r});return{p,...i}}};
