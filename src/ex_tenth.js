// Tenth batch: chest, shoulders and arms that were still missing from the best known list.
import * as THREE from 'three';
import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,hipFrom,legDir,legTo,ballFoot,grip,flatHand,arc,reach,hang,overhead,bySh,dumb,abd,backPad,benchLegs} from './lib.js';
import {rod,box,plate,M} from './gear.js';
import {pushup} from './ex_base.js';
import {bench,db_bench,flyes,db_press,pushdown,lateral} from './ex_push.js';
import {pullup} from './ex_pull.js';
import {incline_curl,hammer_incline} from './ex_seventh.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43,HY=BH+.084,G=.012;
const FLAT=[{o:V(0,BH,-.28),u:Z,n:up,len:1.24,w:.28}];
const SG=(g,a)=>V(g*a[0],a[1],a[2]);
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const leg=(i,s,r)=>{i['knee'+s]=r.flex;i['lg'+s]=r.short;return r};
const side=(t,k,z)=>{t.rotation.y=k*Math.PI/2;t.position.z=z;return V(k*t.pulley.z,t.pulley.y,z)};
const flatBody=b=>body(b,V(0,HY,0),-90,{spine:-3,neck:3,headq:3,scap:14,shrug:-4});
// hand resting on the hip
export const _onHip=(b,s)=>{const g=sg(s);return flatHand(b,s,b.world('root',V(g*.172,1.035,.015)),V(-g*.25,-.62,.74),V(-g,0,-.25),n3(g*1,.1,-.55))};

// ---------- decline bench: the head lower than the hips, legs hooked on two rollers ----------
const DL=-108,DH=V(0,.70,.10),DU=V(0,Math.cos(DL*R),Math.sin(DL*R));
const decl=(b,i)=>{body(b,DH,DL,{spine:-3,neck:3,headq:3,scap:14,shrug:-4});let o;for(const s of SIDES){const g=sg(s),r=legDir(b,s,DU.clone().negate().add(V(g*.05,0,0)).normalize(),n3(0,-1,-.12),-4,{pole:up});leg(i,s,r);if(s=='L')o=r}return o};
const DEC={pads:[{...backPad(DH,DL,.85,-.16),legs:[-.26,.34]}],
  extra(b){const r=decl(b,{}),k=r.knee.clone().setX(0).add(V(0,-.140,-.134)),a=r.ankle.clone().setX(0).add(V(0,.05,.098));const lo=V(0,.03,k.z-.10);return[rod(k.clone().setX(-.24),k.clone().setX(.24),.042,M.pad),rod(a.clone().setX(-.24),a.clone().setX(.24),.045,M.pad),rod(k,lo,.026,M.frame),rod(lo.clone().setY(a.y-.06),a,.020,M.frame),rod(lo,V(0,.03,-.55),.026,M.frame),box(.46,.04,.06,M.frame,0,.02,lo.z)]}};
export const decline_bb={name:'decline-barbell-bench-press',fedb:['Decline_Barbell_Bench_Press'],es:'Press declinado con barra',en:'Decline barbell bench press',tempo:TD,duration:4,primary:['chest'],secondary:['triceps','frontdelt'],gear:['barbell'],...DEC,camera:{az:56,el:11,d:5.4,at:[0,.70,-.08]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};decl(b,i);const low=b.world('spine01',V(0,1.265,.174)),S=jp(b,'upperarm01.L'),hi=V(0,overhead(b,'L',.29,S.z+.03),S.z+.03),bar=mix(hi,low,p);bar.z=lerp(hi.z,low.z,ease(p)*.35+p*.65);
    two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*.29),X,fw,n3(g*.85,-.45,.55)));P.barbell.position.copy(bar);i.barY=bar.y;return{p,...i}}};
export const decline_db={name:'decline-dumbbell-bench-press',fedb:['Decline_Dumbbell_Bench_Press'],es:'Press declinado con mancuernas',en:'Decline dumbbell bench press',tempo:TD,duration:4,primary:['chest'],secondary:['triceps','frontdelt'],gear:['dumbbell:L','dumbbell:R'],...DEC,camera:{az:54,el:12,d:5.1,at:[0,.68,-.06]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};decl(b,i);two(b,i,(s,g)=>{const r=arc(b,s,mix(SG(g,[.06,1,.08]),SG(g,[.80,-.30,.55]),p),SG(g,[lerp(-.06,.04,p),1,0]),X,fw);dumb(P['dumbbell:'+s],r.at,X);return r});return{p,...i}}};
export const decline_fly={name:'decline-dumbbell-fly',fedb:['Decline_Dumbbell_Flyes'],es:'Aperturas declinadas con mancuernas',en:'Decline dumbbell fly',tempo:TD,duration:4,primary:['chest'],secondary:['frontdelt'],gear:['dumbbell:L','dumbbell:R'],...DEC,camera:{az:42,el:13,d:5.2,at:[0,.68,-.08]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};decl(b,i);const a=lerp(8,92,p),e=24;two(b,i,(s,g)=>{const ua=a*R,fa=(a-e)*R,r=arc(b,s,V(g*Math.sin(ua),Math.cos(ua),lerp(.08,.22,p)),V(g*Math.sin(fa),Math.cos(fa),lerp(.06,.14,p)),Z,V(-g*Math.cos(fa),Math.sin(fa),0));dumb(P['dumbbell:'+s],r.at,Z);return r});return{p,...i}}};

// ---------- incline fly, flat bench variants, floor press ----------
const FL=-60,FH=V(0,.53,0);
export const incline_fly={name:'incline-dumbbell-fly',fedb:['Incline_Dumbbell_Flyes'],es:'Aperturas inclinadas con mancuernas',en:'Incline dumbbell fly',tempo:TD,duration:4,primary:['chest','frontdelt'],secondary:[],gear:['dumbbell:L','dumbbell:R'],pads:[{...backPad(FH,FL,.82,.03),legs:[.25]},{o:V(0,.445,.10),u:Z,n:up,len:.34,w:.28,legs:[-.1]}],camera:{az:36,el:11,d:4.9,at:[0,.76,-.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,FH,FL,{spine:-2,neck:5,headq:5,scap:14,shrug:-4});benchLegs(b,i,{z:.42,x:.20});const a=lerp(8,90,p),e=24;two(b,i,(s,g)=>{const ua=a*R,fa=(a-e)*R,r=arc(b,s,V(g*Math.sin(ua),Math.cos(ua),lerp(.05,.10,p)),V(g*Math.sin(fa),Math.cos(fa),lerp(.05,.10,p)),Z,V(-g*Math.cos(fa),Math.sin(fa),0));dumb(P['dumbbell:'+s],r.at,Z);return r});return{p,...i}}};
export const wide_bench={...bench,name:'wide-grip-barbell-bench-press',fedb:['Wide-Grip_Barbell_Bench_Press'],es:'Press de banca agarre ancho',en:'Wide-grip barbell bench press',
  pose(b,t,P){const p=rep(t,this.tempo),i={},x=.385;flatBody(b);benchLegs(b,i);const low=b.world('spine01',V(0,1.325,.170)),S=jp(b,'upperarm01.L'),hi=V(0,overhead(b,'L',x,S.z+.03),S.z+.03),bar=mix(hi,low,p);bar.z=lerp(hi.z,low.z,ease(p)*.35+p*.65);
    two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*x),X,fw,n3(g*.95,-.45,.35)));P.barbell.position.copy(bar);i.barY=bar.y;return{p,...i}}};
export const neutral_bench={...db_bench,name:'neutral-grip-dumbbell-bench-press',fedb:['Dumbbell_Bench_Press_with_Neutral_Grip'],es:'Press de banca con mancuernas agarre neutro',en:'Neutral-grip dumbbell bench press',secondary:['triceps','frontdelt'],
  pose(b,t,P){const p=rep(t,this.tempo),i={};flatBody(b);benchLegs(b,i);const m=SG(1,[.70,.40,.62]);two(b,i,(s,g)=>{const q=SG(g,m.toArray()),u=mix(mix(SG(g,[.06,1,.08]),q,p),mix(q,SG(g,[.52,-.42,.80]),p),p),r=arc(b,s,u,SG(g,[lerp(-.05,.02,p),1,0]),Z,V(-g,0,0),{pole:SG(g,[1,-.3,.5])});dumb(P['dumbbell:'+s],r.at,Z);return r});return{p,...i}}};
export const floor_press={name:'dumbbell-floor-press',fedb:['Dumbbell_Floor_Press'],es:'Press en el suelo con mancuernas',en:'Dumbbell floor press',tempo:[1.8,.4,1.3,.4],duration:3.9,primary:['triceps','chest'],secondary:['frontdelt'],gear:['mat','dumbbell:L','dumbbell:R'],camera:{az:52,el:14,d:4.8,at:[0,.30,-.08]},
  pose(b,t,P){b.floor=G;const p=rep(t,this.tempo),i={};body(b,V(0,.098,0),-90,{spine:0,neck:4,headq:4,scap:8,shrug:-3});for(const s of SIDES){const g=sg(s);leg(i,s,b.solveLeg(s,V(g*.13,b.leg.L.A.y+G,.50),rot(Y,g*5),n3(g*.05,1,.4)));b.toes(s)}
    two(b,i,(s,g)=>{const S=jp(b,'upperarm01.'+s),k=(G+.052-S.y)/b.arm[s].a,lo=n3(g*.74,0,.62).multiplyScalar(Math.sqrt(1-k*k)).setY(k),r=arc(b,s,mix(SG(g,[.06,1,.08]),lo,p),SG(g,[lerp(-.05,.02,p),1,0]),X,fw,{pole:SG(g,[1,-.2,.5])});i['ey'+s]=r.elbow.y;dumb(P['dumbbell:'+s],r.at,X);return r});return{p,...i}}};

// ---------- pec deck and cable crossovers ----------
const UP=[{...backPad(V(0,.545,0),-6,.72,.02),legs:false},{o:V(0,.455,.10),u:Z,n:up,len:.42,w:.30,legs:[-.28,.13]}];
const R0=(r,m=M.frame)=>rod(V(),V(0,1,0),r,m);
export const pec_deck={name:'pec-deck-fly',fedb:['Butterfly'],es:'Aperturas en máquina (contractora)',en:'Pec deck fly',tempo:T,duration:4,primary:['chest'],secondary:['frontdelt'],pads:UP,
  extra(){this.lv=[0,1].map(()=>({o:R0(.024),d:R0(.022),h:R0(.016,M.rub),a:R0(.03)}));const c=[box(.05,1.8,.08,M.frame,-.15,.9,-.60),box(.05,1.8,.08,M.frame,.15,.9,-.60),box(.36,.06,.10,M.frame,0,1.77,-.60),box(.60,.04,.34,M.frame,0,.02,-.60)];for(let k=0;k<10;k++)c.push(box(.22,.045,.10,M.rub,0,.08+k*.05,-.60,.006));return[...this.lv.flatMap(l=>Object.values(l)),...c,rod(V(0,1.72,-.60),V(0,1.72,-.08),.03,M.frame),rod(V(-.26,1.72,-.08),V(.26,1.72,-.08),.03,M.frame),rod(V(0,.40,-.12),V(0,.95,-.19),.022,M.frame),rod(V(0,.95,-.19),V(0,.95,-.56),.022,M.frame)]},camera:{az:36,el:11,d:5.7,at:[0,.92,.02]},
  pose(b,t){const p=rep(t,this.tempo),i={};body(b,V(0,.545,0),-6,{spine:-2,neck:3,headq:2,scap:lerp(14,-4,p),shrug:-5});benchLegs(b,i,{z:.44,x:.20});
    two(b,i,(s,g)=>{const a=lerp(86,4,p)*R,fa=a-lerp(22,14,p)*R,r=arc(b,s,V(g*Math.sin(a),-.05,Math.cos(a)),V(g*Math.sin(fa),-.02,Math.cos(fa)),up,V(-g*Math.cos(fa),0,Math.sin(fa)),{pole:SG(g,[1,-.4,-.3])}),l=this.lv[g>0?0:1],A=V(g*.23,1.68,-.08),H=r.at,O=V(H.x,1.68,H.z),e=O.clone().sub(A).normalize().multiplyScalar(.05);
      l.a.set(A.clone().add(V(0,-.05,0)),A.clone().add(V(0,.06,0)));l.o.set(A,O.clone().add(e));l.d.set(O.clone().add(e),H.clone().add(e).add(V(0,.09,0)));l.h.set(H.clone().add(V(0,.10,0)),H.clone().add(V(0,-.07,0)));return r});return{p,...i}}};
// one foot a step ahead, trunk tilted a little
const stagger=(b,i)=>{b.floor=.001;leg(i,'L',b.solveLeg('L',V(.115,b.leg.L.A.y,.20),rot(Y,4),n3(.06,.03,1)));b.toes('L');leg(i,'R',ballFoot(b,'R',V(-.115,.028,-.17),24,n3(-.05,-.1,1),-6))};
const tHi={z:1.45,y:1.98,reach:.22,h:2.15},tLo={z:1.45,y:.20,reach:.22,h:2.0},XG=['handle:L','handle:R','tower:L','tower:R','cable:L','cable:R'];
export const crossover={name:'cable-crossover',fedb:['Cable_Crossover'],es:'Cruce de poleas altas',en:'Cable crossover',tempo:T,duration:4,primary:['chest'],secondary:['frontdelt'],gear:XG,opts:{'tower:L':tHi,'tower:R':tHi},camera:{az:26,el:7,d:7.2,at:[0,1.04,.06]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.925,0),15,{spine:-1,neck:-3,headq:-3,scap:lerp(12,-8,p),shrug:-5});stagger(b,i);
    two(b,i,(s,g)=>{const q=sm(0,1,p),u=mix(SG(g,[1,-.06,.02]),SG(g,[.12,-.80,.72]),p),f=mix(SG(g,[.92,.10,.42]),SG(g,[-.14,-.70,.86]),p).normalize(),palm=mix(SG(g,[-.25,-.5,1]),SG(g,[-1,-.1,.1]),q),pm=palm.addScaledVector(f,-palm.dot(f)).normalize(),ax=f.clone().cross(pm).normalize(),r=arc(b,s,u,f,ax,pm,{pole:SG(g,[1,.2,-.6])});dumb(P['handle:'+s],r.at,ax);P['cable:'+s].set(r.at,side(P['tower:'+s],g,-.05));return r});return{p,...i}}};
export const low_crossover={name:'low-cable-crossover',fedb:['Low_Cable_Crossover'],es:'Cruce de poleas bajas',en:'Low cable crossover',tempo:T,duration:4,primary:['chest'],secondary:['frontdelt'],gear:XG,opts:{'tower:L':tLo,'tower:R':tLo},camera:{az:26,el:7,d:7.2,at:[0,.98,.06]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.925,0),5,{spine:-2,neck:0,headq:0,scap:lerp(12,-6,p),shrug:-4});stagger(b,i);
    two(b,i,(s,g)=>{const q=sm(0,1,p),u=mix(SG(g,[.62,-.80,-.06]),SG(g,[.06,-.22,1]),p),f=mix(SG(g,[.55,-.80,.22]),SG(g,[-.20,.16,1]),p).normalize(),palm=mix(SG(g,[-.3,.1,1]),SG(g,[-.35,1,0]),q),pm=palm.addScaledVector(f,-palm.dot(f)).normalize(),ax=f.clone().cross(pm).normalize(),r=arc(b,s,u,f,ax,pm,{pole:SG(g,[.8,-.6,-.3])});dumb(P['handle:'+s],r.at,ax);P['cable:'+s].set(r.at,side(P['tower:'+s],g,-.12));return r});return{p,...i}}};

// ---------- push-ups ----------
export const wide_pushup={...pushup,name:'wide-push-up',fedb:['Push-Up_Wide'],es:'Flexiones con agarre ancho',en:'Wide push-up',secondary:['triceps','frontdelt'],handX:.42,poleX:1.5,top:16.2,bot:5.5,camera:{az:36,el:10,d:4.75,at:[0,.27,-.02],fov:26}};
export const decline_pushup={name:'feet-elevated-push-up',fedb:['Push-Ups_With_Feet_Elevated'],es:'Flexiones con pies elevados',en:'Feet-elevated push-up',tempo:[1.7,.2,1.2,.5],duration:3.6,primary:['chest','frontdelt'],secondary:['triceps'],pads:[{o:V(0,BH,-.93),u:X,n:up,len:1.0,w:.30}],camera:{az:56,el:9,d:5.2,at:[0,.36,-.10]},
  pose(b,t){b.floor=.001;const p=rep(t,this.tempo),i={},L=b.leg.L,ball=V(0,BH+.035,-.86);
    const put=a=>{const q=rot(X,90-a),ank=ball.clone().add(V(0,Math.cos((a*.35+8)*R)*.118,-Math.sin(8*R)*.118));body(b,ank.clone().add(V(0,(L.a+L.b)*.9975,0).applyQuaternion(q)),90-a,{spine:1,neck:0,headq:-6,scap:lerp(-10,10,p),shrug:0});return ank};
    const a=lerp(this.top??-.6,this.bot??-11.5,p),ank=put(a);i.ang=a;for(const s of SIDES){const g=sg(s);leg(i,s,b.solveLeg(s,V(g*.09,ank.y,ank.z),rot(X,90),n3(0,-1,.2)));b.toes(s,rot(X,-80))}
    two(b,i,(s,g)=>{const r=b.solveArm(s,V(g*.29,.005,this.hz??.45),b.handQ(s,n3(-g*.03,0,1),dn),n3(g*.75,.15,-.75),{flat:true});i.shY=r.sh.y;i.shZ=r.sh.z;return r});return{p,...i}}};

// ---------- shoulders ----------
export const seated_lateral={...lateral,name:'seated-dumbbell-lateral-raise',fedb:['Seated_Side_Lateral_Raise'],es:'Elevaciones laterales sentado',en:'Seated dumbbell lateral raise',pads:[{o:V(0,.455,-.12),u:Z,n:up,len:.62,w:.28,legs:[-.34,.34]}],camera:{az:26,el:8,d:4.6,at:[0,.76,.08]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.545,0),2,{spine:-2,neck:1,shrug:-5,scap:6});benchLegs(b,i,{z:.42,x:.15,yaw:8});const a=lerp(15,87,p)*R;two(b,i,(s,g)=>{const u=V(g*Math.sin(a),-Math.cos(a),lerp(-.02,.22,p)),f=V(g*Math.sin(a-.02),-Math.cos(a-.02),lerp(.10,.42,p)),ax=mix(Z,SG(g,[-.36,0,1]),p).normalize(),r=arc(b,s,u,f,ax,V(-g*Math.cos(a),-Math.sin(a),0),{pole:bk});dumb(P['dumbbell:'+s],r.at,ax);return r});return{p,...i}}};
export const cable_front={name:'cable-front-raise',fedb:['Front_Cable_Raise'],es:'Elevación frontal en polea',en:'Cable front raise',tempo:T,duration:4,primary:['frontdelt'],secondary:['sidedelt'],gear:['handle','tower','cable'],opts:{tower:{x:.33,z:1.15,y:.16,reach:.22,h:2.0}},camera:{az:52,el:7,d:6.0,at:[.05,.96,-.14]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},a=lerp(14,97,p),fa=(a+8)*R;stand(b,{lean:3,info:i,t:{shrug:-5,scap:2}});P.tower.rotation.y=Math.PI;P.tower.position.x=.66;const r=arc(b,'L',V(lerp(.16,.04,p),-Math.cos(a*R),Math.sin(a*R)),V(lerp(.10,.02,p),-Math.cos(fa),Math.sin(fa)),X,V(0,-Math.sin(fa),-Math.cos(fa)),{pole:bk});i.elL=r.flex;i.arL=r.short;dumb(P.handle,r.at,X);P.cable.set(r.at,V(.33,P.tower.pulley.y,-P.tower.pulley.z));const l=_onHip(b,'R');i.elR=l.flex;i.arR=l.short;return{p,...i}}};
export const plate_raise={name:'front-plate-raise',fedb:['Front_Plate_Raise'],es:'Elevación frontal con disco',en:'Front plate raise',tempo:T,duration:4,primary:['frontdelt'],secondary:['sidedelt','chest'],camera:{az:46,el:6,d:4.6,at:[0,.98,.18]},
  extra(){const g=this.pl=new THREE.Group();g.add(plate(.17,.036,0),rod(V(-.008,0,0),V(.008,0,0),.05,M.rub));return[g]},
  pose(b,t){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:-4}});const a=lerp(30,98,p),fa=(a+6)*R,k=(fa/R-lerp(38,4,p))*R,ax=V(0,Math.sin(k),Math.cos(k));const at=two(b,i,(s,g)=>{const S=jp(b,'upperarm01.'+s),dx=(.165-Math.abs(S.x))/.55;return arc(b,s,V(g*(dx+.05),-Math.cos(a*R),Math.sin(a*R)),V(g*(dx-.05),-Math.cos(fa),Math.sin(fa)),ax,V(-g,0,0),{pole:SG(g,[.6,-.4,-1])})});i.hx=i.elL;at.x=0;this.pl.position.copy(at);const n=ax.clone().cross(X).normalize();this.pl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(n,ax,n.clone().cross(ax)));return{p,...i}}};
export const pull_apart={name:'band-pull-apart',fedb:['Band_Pull_Apart'],es:'Aperturas con banda elástica',en:'Band pull-apart',tempo:[1.2,.45,1.6,.4],duration:3.65,primary:['reardelt','traps'],secondary:[],extra(){this.bd=[0,1,2].map(()=>R0(1,M.cable));return this.bd},camera:{az:32,el:12,d:4.9,at:[0,1.06,.14]},
  pose(b,t){const p=rep(t,this.tempo),i={},H={};stand(b,{info:i,t:{spine:-2,neck:1,shrug:-5,scap:lerp(-10,16,p)}});two(b,i,(s,g)=>{const a=lerp(-3,80,p)*R,f=V(g*Math.sin(a-.05),lerp(-.02,-.06,p),Math.cos(a-.05)),r=arc(b,s,V(g*Math.sin(a),-.06,Math.cos(a)),f,V(g*Math.cos(a),0,-Math.sin(a)),dn,{pole:SG(g,[.6,-1,-.2])});H[s]=r.at;return r});
    // the band goes round the chest when it reaches it
    const c=b.world('spine01',V(0,1.36,.158)),w=.115,z=Math.max(H.L.z,c.z),l=V(w,lerp(H.L.y,c.y,sm(0,.05,z-H.L.z)*0),z).setY(H.L.y),r=l.clone().setX(-w),th=lerp(.011,.0065,p);[[H.L,l],[l,r],[r,H.R]].forEach(([q,e],k)=>{this.bd[k].set(q,e);this.bd[k].scale.x=this.bd[k].scale.z=th});i.hz=H.L.z;i.cz=c.z;return{p,...i}}};

// ---------- back ----------
const BAR=2.25;
export const vbar_pullup={name:'v-bar-pull-up',fedb:['V-Bar_Pullup'],es:'Dominadas con agarre en V',en:'V-bar pull-up',tempo:T,duration:4,primary:['lats'],secondary:['biceps','traps','reardelt'],gear:['pullup_bar','v_handle'],opts:{pullup_bar:{y:BAR}},camera:{az:58,el:2,d:6.8,at:[0,1.26,0]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},A=b.arm.L,hy=BAR-.125,o=p=>({spine:lerp(0,-7,p),neck:lerp(2,-2,p),headq:lerp(-6,-10,p),shrug:lerp(8,-6,p),scap:lerp(-2,13,p)}),ln=[-4,-30],rr=(A.a+A.b)*.985+A.grip.clone().sub(A.W).dot(A.hd);P.v_handle.position.set(0,hy,0);P.v_handle.quaternion.copy(rot(X,-90));
    body(b,V(),ln[0],o(0));const S=reach(b,'L',V(-.12,1,.02)),lo=hy-Math.sqrt(rr*rr-(.05-S.x)**2);bySh(b,lerp(lo,hy-.13,p),lerp(-.01,this.tz??-.24,p),lerp(...ln,p),n3(lerp(-.12,.35,p),lerp(1,-.5,p),.3),o(p));
    two(b,i,(s,g)=>grip(b,s,V(g*.05,hy,0),Z,V(-g,0,0),n3(g*.45,-.9,lerp(.3,.1,p))));for(const s of SIDES){const g=sg(s);leg(i,s,legDir(b,s,n3(g*.02,-1,lerp(.05,.12,p)),n3(-g*.11,-.45,-1),35))}return{p,...i}}};
export const rev_row={name:'reverse-grip-barbell-row',fedb:['Reverse_Grip_Bent-Over_Rows'],es:'Remo con barra agarre supino',en:'Reverse-grip barbell row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt','lowerback'],gear:['barbell'],camera:{az:58,el:10,d:4.9,at:[0,.74,.08]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,hipFrom(b,{shin:9,knee:38}),66,{spine:-3,neck:-9,headq:-9,shrug:-4,scap:lerp(-4,15,p)});feet(b,{ax:.135,z:-.03,yaw:8,info:i});const S=jp(b,'upperarm01.L'),lo=hang(b,'L',.225,S.z-.03,.965),hi=b.world('spine04',V(0,1.13,.168)),bar=mix(lo,hi,p);
    two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*.225),X,fw,n3(g*.10,1,-.6)));bar.x=0;P.barbell.position.copy(bar);i.barY=bar.y;i.barZ=bar.z;return{p,...i}}};

// ---------- arms ----------
export const rev_pushdown={...pushdown,name:'reverse-grip-triceps-pushdown',fedb:['Reverse_Grip_Triceps_Pushdown'],es:'Extensión de tríceps en polea agarre supino',en:'Reverse-grip triceps pushdown',secondary:['forearm'],
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{lean:9,info:i,y:.95,t:{spine:-2,neck:-3,headq:-2,shrug:-6,scap:2}});const a=lerp(106,17,p)*R,at=two(b,i,(s,g)=>arc(b,s,V(g*.08,-1,.10),V(-g*.08,-Math.cos(a),Math.sin(a)),X,V(0,Math.sin(a),Math.cos(a)),{pole:bk}));at.x=0;P.short_bar.position.copy(at);P.cable.set(at,P.tower.pulley);i.barY=at.y;return{p,...i}}};
// curl with the palm turning from the thigh (h=0) to the shoulder (h=1); h=-1 is palms down
const turn=(b,s,g,a,h,{u=[.02,-1,.03],x=.1}={})=>{const w=h*Math.PI/2,f=n3(g*x,-Math.cos(a),Math.sin(a)),palm=V(-g*Math.cos(w),Math.sin(a)*Math.sin(w),Math.cos(a)*Math.sin(w)),ax=f.clone().cross(palm).normalize(),r=arc(b,s,SG(g,u),f,ax,palm,{pole:bk});r.ax=ax;return r};
const DB=['dumbbell:L','dumbbell:R'],ALT=[1.15,.25,1.45,.35];
const alt=t=>({L:t<3.2?rep(t,ALT):0,R:t>=3.2?rep(t-3.2,ALT):0});
export const alt_curl={name:'alternating-dumbbell-curl',fedb:['Dumbbell_Alternate_Bicep_Curl'],es:'Curl alterno con mancuernas',en:'Alternating dumbbell curl',duration:6.4,primary:['biceps'],secondary:['brachioradialis'],gear:DB,camera:{az:32,el:6,d:4.35,at:[0,.92,.05]},
  pose(b,t,P){const k=alt(t),i={};stand(b,{info:i,t:{shrug:-5,scap:8}});two(b,i,(s,g)=>{const p=k[s],r=turn(b,s,g,lerp(8,134,p)*R,sm(.2,.65,p),{u:[.03,-1,lerp(0,.05,p)],x:lerp(.28,.01,p)});dumb(P['dumbbell:'+s],r.at,r.ax);return r});return{p:Math.max(k.L,k.R),...i}}};
export const cross_hammer={name:'cross-body-hammer-curl',fedb:['Cross_Body_Hammer_Curl'],es:'Curl martillo cruzado',en:'Cross-body hammer curl',duration:6.4,primary:['biceps','brachioradialis'],secondary:[],gear:DB,camera:{az:20,el:6,d:4.35,at:[0,.94,.05]},
  pose(b,t,P){const k=alt(t),i={};stand(b,{info:i,t:{shrug:-5,scap:6}});two(b,i,(s,g)=>{const p=k[s],a=lerp(8,134,p)*R,f=n3(g*lerp(.28,-.60,sm(0,1,p)),-Math.cos(a),Math.sin(a)+.10*p),pm=V(-g*.8,0,-lerp(0,.9,p)),palm=pm.addScaledVector(f,-pm.dot(f)).normalize(),ax=palm.clone().cross(f).normalize(),r=arc(b,s,SG(g,[.05,-1,lerp(0,.22,p)]),f,ax,palm,{pole:bk});dumb(P['dumbbell:'+s],r.at,ax);return r});return{p:Math.max(k.L,k.R),...i}}};
export const seated_curl_db={name:'seated-dumbbell-curl',fedb:['Seated_Dumbbell_Curl'],es:'Curl con mancuernas sentado',en:'Seated dumbbell curl',tempo:T,duration:4,primary:['biceps'],secondary:['brachioradialis'],gear:DB,pads:seated_lateral.pads,camera:{az:38,el:8,d:4.4,at:[0,.74,.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.545,0),1,{spine:-2,neck:1,shrug:-5,scap:8});benchLegs(b,i,{z:.42,x:.10,yaw:4});two(b,i,(s,g)=>{const r=turn(b,s,g,lerp(5,134,p)*R,sm(.38,.85,p),{u:[.20,-1,lerp(-.06,.03,p)],x:lerp(.20,.02,p)+.20*Math.sin(Math.PI*p)});dumb(P['dumbbell:'+s],r.at,r.ax);return r});return{p,...i}}};
export const incline_hammer={...incline_curl,name:'incline-hammer-curl',fedb:['Incline_Hammer_Curls'],es:'Curl martillo inclinado',en:'Incline hammer curl',primary:['biceps','brachioradialis'],secondary:[],
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.53,0),-38,{spine:-2,neck:6,headq:6,scap:10,shrug:-5});benchLegs(b,i,{z:.42,x:.13,yaw:6});two(b,i,(s,g)=>{const r=turn(b,s,g,lerp(6,132,p)*R,0,{u:[.24,-1,lerp(-.02,.03,p)],x:lerp(.16,.04,p)+.12*Math.sin(Math.PI*p)});dumb(P['dumbbell:'+s],r.at,r.ax);return r});return{p,...i}}};
export const zottman={name:'zottman-curl',fedb:['Zottman_Curl'],es:'Curl Zottman',en:'Zottman curl',duration:5.2,primary:['biceps','brachioradialis'],secondary:['forearm'],gear:DB,camera:{az:32,el:6,d:4.35,at:[0,.92,.05]},
  pose(b,t,P){const i={},p=t<1.4?ease(t/1.4):t<2.2?1:t<4.3?1-ease((t-2.2)/2.1):0,h=t<1.4?ease(clamp((t-.2)/1.2)):t<2.2?lerp(1,-1,ease((t-1.4)/.8)):t<3.1?-1:lerp(-1,0,ease(clamp((t-3.1)/1.1)));stand(b,{info:i,t:{shrug:-5,scap:8}});
    two(b,i,(s,g)=>{const r=turn(b,s,g,lerp(12,130,p)*R,h,{u:[.06,-1,lerp(.03,.06,p)],x:lerp(.24,.03,p)+.10*Math.sin(Math.PI*p)});dumb(P['dumbbell:'+s],r.at,r.ax);return r});i.turn=h;return{p,...i}}};
export const drag_curl={name:'drag-curl',fedb:['Drag_Curl'],es:'Curl arrastrado con barra',en:'Drag curl',tempo:T,duration:4,primary:['biceps'],secondary:['brachioradialis'],gear:['bar_small'],camera:{az:58,el:6,d:4.6,at:[0,.94,.02]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:lerp(6,14,p)}});const S=jp(b,'upperarm01.L'),lo=hang(b,'L',.23,.165,.985),y=lerp(lo.y,1.20,p),z=lerp(.165,this.zt??.178,sm(0,.6,p));two(b,i,(s,g)=>grip(b,s,V(g*.23,y,z),X,V(0,.5,1),n3(g*.22,-.15,-1)));P.bar_small.position.set(0,y,z);i.barY=y;return{p,...i}}};
