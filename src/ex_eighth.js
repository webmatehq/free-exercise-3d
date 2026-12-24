// Eighth batch: Smith machine, walking lunges, kettlebells, landmine, hex bar, cables and bodyweight.
import * as THREE from 'three';
import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,hipFrom,legDir,legTo,ballFoot,grip,flatHand,arc,reach,hang,overhead,dumb,abd,backPad,benchLegs} from './lib.js';
import {rod,box,M} from './gear.js';
import {_squat as squat,_flat as flat} from './ex_legs.js';
import {bench as bbBench,db_press} from './ex_push.js';
import {pullup} from './ex_pull.js';
import {hammer_incline} from './ex_seventh.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43,HY=BH+.084,G=.012;
const FLAT=[{o:V(0,BH,-.28),u:Z,n:up,len:1.24,w:.28}];
const SG=(g,a)=>V(g*a[0],a[1],a[2]);
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const leg=(i,s,r)=>{i['knee'+s]=r.flex;i['lg'+s]=r.short;return r};
// bar on the upper back: hands and elbows
const REST=V(0,1.482,-.072);
function backArms(b,bar,lean,i,x=.40){const q=rot(X,lean),F=Z.clone().applyQuaternion(q),U=Y.clone().applyQuaternion(q);for(const s of SIDES){const g=sg(s),d=U.clone().multiplyScalar(.93).addScaledVector(F,-.25).addScaledVector(X,g*.12).normalize(),pm=F.clone().addScaledVector(d,-F.dot(d)).normalize();
  const r=b.solveArm(s,bar.clone().setX(g*x),b.handQ(s,d,pm),U.clone().negate().addScaledVector(F,-.55).addScaledVector(X,g*.25).normalize(),{curl:.95});i['el'+s]=r.flex;i['ar'+s]=r.short}}
const BT=p=>({spine:-3,neck:lerp(0,-10,p),headq:lerp(0,-10,p),shrug:5,scap:14});
// tower turned so that its cable comes from the side k (+1 left of the body, -1 right); returns the pulley
const side=(t,k,z)=>{t.rotation.y=k*Math.PI/2;t.position.z=z;return V(k*t.pulley.z,t.pulley.y,z)};

// ---------- Smith machine (the bar only moves up and down) ----------
export const smith_squat={name:'smith-machine-squat',fedb:['Smith_Machine_Squat'],es:'Sentadilla en multipower',en:'Smith machine squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','lowerback'],gear:['smith_bar','smith'],opts:{smith:{z:-.12}},camera:{az:52,el:7,d:6.0,at:[0,1.02,0]},
  pose(b,t,P){const p=rep(t,this.tempo),i=squat(b,{shin:lerp(0,20,p),knee:lerp(6,110,p),ax:.18,yaw:12,load:REST,mid:-.12,t:BT(p)});const bar=b.world('spine01',REST);bar.z=-.12;backArms(b,bar,i.lean,i);P.smith_bar.position.copy(bar);i.barY=bar.y;return{p,...i}}};

export const smith_split={name:'smith-machine-bulgarian-split-squat',fedb:['Smith_Single-Leg_Split_Squat'],es:'Sentadilla búlgara en multipower',en:'Smith machine Bulgarian split squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','adductors'],gear:['smith_bar','smith'],opts:{smith:{z:-.05}},pads:[{o:V(0,.42,-.73),u:X,n:up,len:.95,w:.30,clampTo:-9}],camera:{az:58,el:8,d:6.0,at:[0,1.0,-.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},lean=lerp(5,13,p),h=V(0,lerp(.922,.545,p),0),o=BT(p*.5);body(b,h,lean,o);h.z=-.05-b.world('spine01',REST).z;body(b,h,lean,o);i.hz=h.z;
    let r=b.solveLeg('L',V(.10,b.leg.L.A.y,.26),rot(Y,4),n3(.06,.02,1));b.toes('L');leg(i,'L',r);r=legTo(b,'R',V(-.11,.512,-.67),n3(-.03,-1,.5),0,{foot:rot(X,lerp(158,168,p))});leg(i,'R',r);i.kneeYR=r.knee.y;
    const bar=b.world('spine01',REST);backArms(b,bar,lean,i);P.smith_bar.position.copy(bar);i.barZ=bar.z;return{p,...i}}};

export const smith_bench={name:'smith-machine-bench-press',fedb:['Smith_Machine_Bench_Press'],es:'Press de banca en multipower',en:'Smith machine bench press',tempo:TD,duration:4,primary:['chest'],secondary:['triceps','frontdelt'],gear:['smith_bar','smith'],opts:{smith:{z:-.375}},pads:FLAT,camera:{az:48,el:12,d:6.2,at:[0,.92,-.20]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},bz=-.375;body(b,V(0,HY,0),-90,{spine:-3,neck:3,headq:3,scap:14,shrug:-4});benchLegs(b,i);const low=b.world('spine01',V(0,1.32,.158)),y=lerp(overhead(b,'L',.30,bz),low.y,p);i.lowZ=low.z;
    two(b,i,(s,g)=>grip(b,s,V(g*.30,y,bz),X,fw,n3(g*.85,-.45,.62)));P.smith_bar.position.set(0,y,bz);i.barY=y;return{p,...i}}};

const IH=V(0,.53,0);
export const smith_incline={name:'smith-machine-incline-bench-press',fedb:['Smith_Machine_Incline_Bench_Press'],es:'Press inclinado en multipower',en:'Smith machine incline bench press',tempo:TD,duration:4,primary:['chest','frontdelt'],secondary:['triceps'],gear:['smith_bar','smith'],opts:{smith:{z:-.225}},pads:hammer_incline.pads,camera:{az:48,el:9,d:6.2,at:[0,1.0,-.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},bz=-.225;body(b,IH,-52,{spine:-2,neck:5,headq:5,scap:14,shrug:-4});benchLegs(b,i,{z:.42,x:.20});const low=b.world('spine01',V(0,1.395,.150)),y=lerp(overhead(b,'L',.29,bz),low.y+(bz-low.z)*-.78+.008,p);i.lowZ=low.z;
    two(b,i,(s,g)=>grip(b,s,V(g*.29,y,bz),X,fw,n3(g*.85,-.5,.3)));P.smith_bar.position.set(0,y,bz);i.barY=y;return{p,...i}}};

export const smith_ohp={name:'smith-machine-shoulder-press',fedb:['Smith_Machine_Overhead_Shoulder_Press'],es:'Press militar en multipower',en:'Smith machine shoulder press',tempo:T,duration:4,primary:['frontdelt','sidedelt'],secondary:['triceps'],gear:['smith_bar','smith'],opts:{smith:{z:.115}},pads:db_press.pads,extra:db_press.extra,camera:{az:42,el:6,d:6.2,at:[0,1.06,.02]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},bz=.115;body(b,V(0,.545,0),-9,{spine:0,neck:2,headq:-2,scap:4,shrug:lerp(-1,7,sm(.6,1,p))});benchLegs(b,i,{z:.44,x:.20});const low=b.world('spine01',V(0,1.475,.19)),y=lerp(low.y,overhead(b,'L',.29,bz),p);i.lowZ=low.z;
    two(b,i,(s,g)=>grip(b,s,V(g*.29,y,bz),X,fw,n3(g*.6,-.75,lerp(.25,-.1,p))));P.smith_bar.position.set(0,y,bz);i.barY=y;return{p,...i}}};

export const smith_row={name:'smith-machine-bent-over-row',fedb:['Smith_Machine_Bent_Over_Row'],es:'Remo inclinado en multipower',en:'Smith machine bent-over row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt','lowerback'],gear:['smith_bar','smith'],opts:{smith:{z:.16}},camera:{az:48,el:9,d:6.0,at:[0,.98,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},bz=.16;body(b,hipFrom(b,{shin:9,knee:38}),68,{spine:-3,neck:-9,headq:-9,shrug:-4,scap:lerp(-4,15,p)});feet(b,{ax:.135,z:-.03,yaw:8,info:i});const lo=hang(b,'L',.255,bz),hi=b.world('spine04',V(0,1.17,.150)),y=lerp(lo.y,hi.y,p);i.hiZ=hi.z;
    two(b,i,(s,g)=>grip(b,s,V(g*.255,y,bz),X,bk,n3(g*.30,1,-.35)));P.smith_bar.position.set(0,y,bz);i.barY=y;return{p,...i}}};

// ---------- squats and lunges ----------
export const box_squat={name:'barbell-box-squat',fedb:['Box_Squat'],es:'Sentadilla al cajón con barra',en:'Barbell box squat',tempo:[1.9,.6,1.4,.4],duration:4.3,primary:['quads','glutes'],secondary:['hamstrings','lowerback','adductors'],gear:['barbell'],pads:[{o:V(0,.43,-.47),u:X,n:up,len:.52,w:.36,th:.03,legs:false}],extra(){return[box(.50,.40,.34,M.frame,0,.20,-.47)]},camera:{az:58,el:8,d:5.0,at:[0,.84,-.08]},
  pose(b,t,P){const p=rep(t,this.tempo),i=squat(b,{shin:lerp(2,21,p),knee:lerp(8,106,p),ax:.21,yaw:18,load:REST,mid:lerp(-.03,.045,p),t:BT(p)});const bar=b.world('spine01',REST);i.hip=jp(b,'upperleg01.L').y;i.hz=jp(b,'upperleg01.L').z;backArms(b,bar,i.lean,i);P.barbell.position.copy(bar);return{p,...i}}};

// walking lunge seen by a camera that walks along: everything is shifted back by the hip travel
const WS=.80,WT=2.9;
function walk(b,t,i,o,arms){const L=t<WT,k=L?t:t-WT,f=L?'L':'R',r=L?'R':'L',gf=sg(f),gr=sg(r),A=b.leg.L.A.y,len=b.leg.L.a+b.leg.L.b;b.floor=.001;
  const st=ease(clamp(k/.95)),d=ease(clamp((k-.60)/1.0))*(1-ease(clamp((k-1.62)/.95))),go=ease(clamp((k-1.80)/1.10));
  const hz=lerp(lerp(0,.385,st),WS,go),off=V(0,0,-hz+.10),liftF=Math.sin(Math.PI*st)*.10,liftR=Math.sin(Math.PI*go);
  const reachY=(z)=>A+Math.sqrt(Math.max(.01,(len*len)*.988-(z-hz)**2));const hy=lerp(Math.min(.955,reachY(WS*st)),.515,d);
  body(b,V(0,hy,hz).add(off),lerp(0,5,d),{spine:-2,neck:1,headq:lerp(0,-3,d),...o});
  let q=b.solveLeg(f,V(gf*.105,A+liftF,WS*st).add(off),rot(X,-liftF*90),n3(gf*.06,.03,1));b.toes(f);leg(i,f,q);
  const pt=58*(st*.5+ease(clamp((k-.60)/1.0))*.5)*(1-go);
  q=ballFoot(b,r,V(gr*.105,.028+liftR*.13,lerp(.125,WS+.125,go)).add(off),pt,n3(gr*.05,lerp(-.45,0,sm(.1,.7,go)),1));leg(i,r,q);
  i.hipY=hy;return Math.max(d,0)}
export const bw_walk_lunge={name:'bodyweight-walking-lunge',fedb:['Bodyweight_Walking_Lunge'],es:'Zancadas caminando',en:'Bodyweight walking lunge',duration:2*WT,primary:['quads','glutes'],secondary:['hamstrings','calves','adductors'],camera:{az:62,el:7,d:4.9,at:[0,.84,.12]},
  pose(b,t){const i={},p=walk(b,t,i,{});two(b,i,(s,g)=>{const D=dirs(b),w=b.world('root',V(g*.172,1.035,.015));return flatHand(b,s,w,V(-g*.25,-.62,.74),V(-g,0,-.25),n3(g*1,.1,-.55))});return{p,...i}}};
export const bb_walk_lunge={name:'barbell-walking-lunge',fedb:['Barbell_Walking_Lunge'],es:'Zancadas caminando con barra',en:'Barbell walking lunge',duration:2*WT,primary:['quads','glutes'],secondary:['hamstrings','calves','adductors'],gear:['barbell'],camera:{az:52,el:7,d:5.4,at:[0,.88,.10]},
  pose(b,t,P){const i={},p=walk(b,t,i,{shrug:5,scap:14});const bar=b.world('spine01',REST);backArms(b,bar,5*p,i);P.barbell.position.copy(bar);return{p,...i}}};

export const split_jump={name:'split-squat-jump',fedb:['Split_Squats'],es:'Zancada con salto alterno',en:'Split squat jump',duration:3.6,primary:['quads','glutes'],secondary:['hamstrings','calves'],camera:{az:66,el:6,d:5.2,at:[0,.90,0]},
  pose(b,t){b.floor=.001;const H=1.8,L=t<H,u=(L?t:t-H)/H,i={},A=b.leg.L.A.y,len=b.leg.L.a+b.leg.L.b,t0=.34,t1=.66,air=clamp((u-t0)/(t1-t0)),low=.60,hi=.835,J=.15;
    // hips: drive up, fly, land and sink again
    const D=hi-low,m=4*J/(t1-t0)*t0,ground=x=>low+(3*D-m)*x*x+(m-2*D)*x*x*x,y=u<t0?ground(u/t0):u>t1?ground((1-u)/(1-t1)):hi+4*J*air*(1-air);
    const sw=ease(clamp((u-t0)/(t1-t0))),foot=4*(J-.02)*air*(1-air);body(b,V(0,y,0),lerp(4,9,clamp((hi-y)/(hi-low))),{spine:-2,neck:0,headq:-3});
    for(const s of SIDES){const g=sg(s),front=(s=='L')==L,a=front?1-sw:sw,z=lerp(-.36,.42,a),toe=sm(t0-.16,t0,u)*(1-sm(t1,t1+.10,u)),pitch=lerp(lerp(50,58,toe),lerp(0,26,toe),a);leg(i,s,ballFoot(b,s,V(g*.10,.028+foot+.05*Math.sin(Math.PI*sw)*(a>.02&&a<.98?1:0),z),pitch,n3(g*.05,lerp(-.4,0,a),1)))}
    const w=L?lerp(1,-1,sw):lerp(-1,1,sw);two(b,i,(s,g)=>{const k=-g*w,a=k*32*R;return arc(b,s,V(g*.16,-Math.cos(a),Math.sin(a)-.08),V(-g*.10,-Math.cos(a+1.45),Math.sin(a+1.45)),V(0,1,0),V(-g,0,0),{pole:bk})});i.hipY=y;return{p:clamp((y-low)/(hi+J-low)),...i}}};

// ---------- deadlifts ----------
export const trap_deadlift={name:'trap-bar-deadlift',fedb:['Trap_Bar_Deadlift'],es:'Peso muerto con barra hexagonal',en:'Trap bar deadlift',tempo:[1.5,.35,1.75,.4],duration:4,primary:['quads','glutes','hamstrings'],secondary:['lowerback','traps','forearm'],gear:['trap_bar'],camera:{az:50,el:9,d:5.0,at:[0,.80,.02]},
  pose(b,t,P){const q=rep(t,this.tempo),k=1-(1-q)**1.6,hz=.03;const set=(l,k)=>{body(b,hipFrom(b,{shin:lerp(28,2,k),knee:lerp(106,4,k)}),l,{spine:-3,neck:lerp(-8,1,q),headq:lerp(-8,0,q),scap:lerp(0,10,q),shrug:-5});return hang(b,'L',.30,hz).y};
    if(this.l0==null){let lo=15,hi=80;for(let n=0;n<18;n++){const m=(lo+hi)/2;set(m,0)>.226?lo=m:hi=m}this.l0=(lo+hi)/2}
    const i={lean:lerp(this.l0,1,q**1.15)},y=Math.max(set(i.lean,k),.2255);flat(b,-.03,.125,8,i);two(b,i,(s,g)=>grip(b,s,V(g*.30,y,hz),Z,V(-g,0,0),n3(g*.4,0,-1)));P.trap_bar.position.set(0,y,hz);i.barY=y;return{p:q,...i}}};

const tw={x:0,z:1.05,y:.20,reach:.24,h:1.5};
export const cable_deadlift={name:'cable-deadlift',fedb:['Cable_Deadlifts'],es:'Peso muerto en polea',en:'Cable deadlift',tempo:[1.5,.35,1.75,.4],duration:4,primary:['quads','glutes','hamstrings'],secondary:['lowerback','forearm'],gear:['handle:L','handle:R','tower:L','tower:R','cable:L','cable:R'],opts:{'tower:L':tw,'tower:R':tw},camera:{az:40,el:9,d:6.2,at:[0,.80,0]},
  pose(b,t,P){const q=rep(t,this.tempo),k=1-(1-q)**1.5,hz=.05,i={lean:lerp(38,1,q)};body(b,hipFrom(b,{shin:lerp(27,2,k),knee:lerp(100,4,k)}),i.lean,{spine:-3,neck:lerp(-8,1,q),headq:lerp(-8,0,q),scap:lerp(0,10,q),shrug:-5});flat(b,-.03,.135,10,i);const y=hang(b,'L',.30,hz).y;
    two(b,i,(s,g)=>{const at=V(g*.30,y,hz),r=grip(b,s,at,Z,V(-g,0,0),n3(g*.4,0,-1));dumb(P['handle:'+s],at,Z);P['cable:'+s].set(at,side(P['tower:'+s],g,hz));return r});i.barY=y;return{p:q,...i}}};

// ---------- kettlebells ----------
const bell=(o,at,ax,down)=>{o.position.copy(at);const y=down.clone().negate().normalize(),x=ax.clone().addScaledVector(y,-ax.dot(y)).normalize();o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y)))};
export const kb_swing={name:'one-arm-kettlebell-swing',fedb:['One-Arm_Kettlebell_Swings'],es:'Swing con kettlebell a una mano',en:'One-arm kettlebell swing',duration:2.6,primary:['glutes','hamstrings'],secondary:['lowerback','frontdelt'],gear:['kettlebell'],camera:{az:62,el:7,d:5.2,at:[0,.84,.12]},
  pose(b,t,P){const c=x=>.5-.5*Math.cos(x*2*Math.PI),u=t/this.duration,p=c(u),h=c(u+.035),i={},lean=lerp(64,-2,h);body(b,hipFrom(b,{shin:lerp(10,2,h),knee:lerp(46,11,h)}),lean,{spine:-3,neck:lerp(-10,1,h),headq:lerp(-10,0,h),scap:-6,shrug:-5});flat(b,-.03,.235,14,i);i.lean=lean;
    const a=lerp(-34,86,p)*R,S=reach(b,'L',V(-.3,-Math.cos(a),Math.sin(a))),r0=(b.arm.L.a+b.arm.L.b)*.985+b.arm.L.grip.clone().sub(b.arm.L.W).dot(b.arm.L.hd),x=lerp(.0,.06,p)-S.x,rr=Math.sqrt(r0*r0-x*x),at=V(S.x+x,S.y-rr*Math.cos(a),S.z+rr*Math.sin(a)),d=at.clone().sub(S).normalize();
    let r=grip(b,'L',at,X,V(0,-Math.sin(a),-Math.cos(a)),n3(1,-.3,-.4));i.elL=r.flex;i.arL=r.short;bell(P.kettlebell,at,X,d);i.bellY=at.y;
    const f=lerp(-52,48,p)*R;r=arc(b,'R',V(-.42,-Math.cos(f),Math.sin(f)),V(-.30,-Math.cos(f+.25),Math.sin(f+.25)),Z,V(1,0,0),{pole:bk});i.elR=r.flex;i.arR=r.short;return{p,...i}}};

export const kb_press={name:'two-arm-kettlebell-press',fedb:['Two-Arm_Kettlebell_Military_Press'],es:'Press militar con dos kettlebells',en:'Two-arm kettlebell press',tempo:[1.6,.25,1.9,.45],duration:4.2,primary:['frontdelt','sidedelt'],secondary:['triceps'],gear:['kettlebell:L','kettlebell:R'],camera:{az:34,el:5,d:5.8,at:[0,1.14,.03]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{spine:-3,neck:1,shrug:lerp(-2,7,sm(.5,1,p)),scap:4}});two(b,i,(s,g)=>{const h=lerp(25,90,sm(0,.7,p))*R,palm=V(-g*Math.cos(h),0,Math.sin(h)),u=mix(mix(SG(g,[.42,-1,.22]),SG(g,[1,-.05,.25]),sm(0,.6,p)),SG(g,[.14,1,.04]),sm(.35,1,p)),f=SG(g,[lerp(.02,-.10,p),1,lerp(.10,0,p)]),ax=f.clone().normalize().cross(palm).normalize(),r=arc(b,s,u,f,ax,palm,{pole:SG(g,[1,-.4,0])});bell(P['kettlebell:'+s],r.at,ax,palm.clone().negate().addScaledVector(f.clone().normalize(),-.34));return r});return{p,...i}}};

// ---------- cables ----------
const UP=(z=.02)=>[{...backPad(V(0,.545,0),-9,.72,.02),legs:false},{o:V(0,.455,.10),u:Z,n:up,len:.42,w:.30,legs:[-.28,.28]}];
const tc={z:1.25,y:1.12,reach:.16,h:2.1};
export const cable_press={name:'seated-cable-chest-press',fedb:['Cable_Chest_Press'],es:'Press de pecho en polea sentado',en:'Seated cable chest press',tempo:T,duration:4,primary:['chest'],secondary:['triceps','frontdelt'],gear:['handle:L','handle:R','tower:L','tower:R','cable:L','cable:R'],opts:{'tower:L':tc,'tower:R':tc},pads:UP(),extra:db_press.extra,camera:{az:32,el:9,d:6.6,at:[0,.98,-.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.545,0),-9,{spine:-2,neck:5,headq:4,scap:lerp(14,6,p),shrug:-5});benchLegs(b,i,{z:.44,x:.20});const c=b.world('spine01',V(0,1.33,0));
    two(b,i,(s,g)=>{const u=mix(SG(g,[.90,-.28,.05]),SG(g,[-.06,-.10,1]),p),f=mix(SG(g,[-.12,.05,1]),SG(g,[-.20,.02,1]),p),r=arc(b,s,u,f,X,dn,{pole:SG(g,[1,-.5,0])});dumb(P['handle:'+s],r.at,X);P['cable:'+s].set(r.at,side(P['tower:'+s],g,-.48));return r});return{p,...i}}};

const to={z:1.25,y:.22,reach:.16,h:2.1};
export const cable_ohp={name:'seated-cable-shoulder-press',fedb:['Seated_Cable_Shoulder_Press'],es:'Press de hombros en polea sentado',en:'Seated cable shoulder press',tempo:T,duration:4,primary:['frontdelt','sidedelt'],secondary:['triceps'],gear:['handle:L','handle:R','tower:L','tower:R','cable:L','cable:R'],opts:{'tower:L':to,'tower:R':to},pads:UP(),extra:db_press.extra,camera:{az:32,el:7,d:6.8,at:[0,1.0,0]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,.545,0),-9,{spine:0,neck:4,headq:4,scap:8,shrug:lerp(-3,6,p)});benchLegs(b,i,{z:.44,x:.20});
    two(b,i,(s,g)=>{const r=arc(b,s,mix(SG(g,[.80,-.45,.28]),SG(g,[.20,1,.12]),p),SG(g,[lerp(.02,-.17,p),1,0]),X,fw);dumb(P['handle:'+s],r.at,X);P['cable:'+s].set(r.at,side(P['tower:'+s],g,.02));return r});return{p,...i}}};

const tr={z:1.45,y:1.98,reach:.22,h:2.15};
export const cable_rear={name:'cable-rear-delt-fly',fedb:['Cable_Rear_Delt_Fly'],es:'Pájaros en polea cruzada',en:'Cable rear delt fly',tempo:T,duration:4,primary:['reardelt'],secondary:['traps'],gear:['handle:L','handle:R','tower:L','tower:R','cable:L','cable:R'],opts:{'tower:L':tr,'tower:R':tr},camera:{az:154,el:8,d:7.3,at:[0,1.06,.18]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{spine:-1,neck:1,shrug:-5,scap:lerp(-10,16,p)}});two(b,i,(s,g)=>{const a=lerp(-19,86,p)*R,dy=lerp(g*.05+.04,-.03,p),u=V(g*Math.sin(a),dy,Math.cos(a)),fa=a-lerp(15,13,p)*R,f=V(g*Math.sin(fa),dy,Math.cos(fa)),r=arc(b,s,u,f,up,V(-g*Math.cos(fa),0,Math.sin(fa)),{pole:SG(g,[1,-.4,-.3])});dumb(P['handle:'+s],r.at,up);
      P['cable:'+s].set(r.at,side(P['tower:'+(g>0?'R':'L')],-g,.52));return r});return{p,...i}}};

export const wood_chop={name:'standing-cable-wood-chop',fedb:['Standing_Cable_Wood_Chop'],es:'Leñador en polea',en:'Standing cable wood chop',tempo:[1.3,.3,1.7,.4],duration:3.7,primary:['obliques','abs'],secondary:['frontdelt'],gear:['handle','tower','cable'],opts:{tower:{z:1.35,y:1.98,reach:.22,h:2.15}},camera:{az:24,el:7,d:6.2,at:[-.30,1.02,.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},tw=lerp(-32,34,p);body(b,V(0,lerp(.945,.885,p),lerp(0,-.05,p)),lerp(2,15,p),{spine:lerp(-2,6,p),twist:tw,neck:lerp(0,-3,p),headq:lerp(0,-3,p),shrug:lerp(4,-5,p),scap:-8});feet(b,{ax:.21,z:.004,yaw:12,info:i});
    const D=dirs(b),m=jp(b,'upperarm01.L').add(jp(b,'upperarm01.R')).multiplyScalar(.5),e=lerp(38,-46,p)*R,dir=D.fw.clone().multiplyScalar(Math.cos(e)).addScaledVector(D.up,Math.sin(e)),ax=D.fw.clone().multiplyScalar(-Math.sin(e)).addScaledVector(D.up,Math.cos(e)),hold=(s,g,at)=>grip(b,s,at.clone().addScaledVector(ax,g*.042),ax,D.rt.clone().multiplyScalar(-g),D.rt.clone().multiplyScalar(g).addScaledVector(D.up,-.8).normalize());let l=.40,q=.70;for(let k=0;k<14;k++){const c=(l+q)/2,e=m.clone().addScaledVector(dir,c),a=hold('L',1,e),z=hold('R',-1,e);Math.max(a.short,z.short)>0||Math.min(a.flex,z.flex)<14?q=c:l=c}const at=m.clone().addScaledVector(dir,l);i.len=l;two(b,i,(s,g)=>hold(s,g,at));dumb(P.handle,at,ax);P.cable.set(at.clone().addScaledVector(dir,.03),side(P.tower,-1,.24));i.tw=tw;return{p,...i}}};

// ---------- rows, pull-up, ab wheel ----------
const IB=.80;
export const inverted_row={name:'inverted-row',fedb:['Inverted_Row'],es:'Remo invertido',en:'Inverted row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt'],gear:['pullup_bar'],opts:{pullup_bar:{y:IB,w:.62}},camera:{az:62,el:9,d:5.2,at:[0,.55,.34]},
  pose(b,t){b.floor=.001;const p=rep(t,this.tempo),i={},L=b.leg.L,len=(L.a+L.b)*.9975,o={spine:-1,neck:2,headq:2,shrug:lerp(4,-6,p),scap:lerp(-6,16,p)},rt=(b.arm.L.a+b.arm.L.b)*.97+b.arm.L.grip.clone().sub(b.arm.L.W).dot(b.arm.L.hd);
    // rigid line turning about the heels
    const put=(a,hz)=>{const lean=-(90-a),u=Y.clone().applyQuaternion(rot(X,lean)),ank=V(0,.075,hz);body(b,ank.clone().addScaledVector(u,len),lean,o);return ank};
    if(this.hz==null){let lo=20,hi=55;for(let k=0;k<20;k++){const m=(lo+hi)/2;put(m,0);b.world('spine01',V(0,1.375,.150)).y<IB?lo=m:hi=m}this.top=(lo+hi)/2;this.hz=-b.world('spine01',V(0,1.375,.150)).z;lo=2;hi=this.top;for(let k=0;k<20;k++){const m=(lo+hi)/2;put(m,this.hz);const S=reach(b,'L',V(.1,1,0));Math.hypot(S.x-.30,S.y-IB,S.z)>rt?lo=m:hi=m}this.bot=(lo+hi)/2}
    const a=lerp(this.bot,this.top,p),ank=put(a,this.hz);i.ang=a;for(const s of SIDES){const g=sg(s);leg(i,s,b.solveLeg(s,V(g*.10,ank.y,ank.z),rot(X,-(62-a*.4)),n3(0,1,.3)));b.toes(s)}
    two(b,i,(s,g)=>grip(b,s,V(g*.30,IB,0),X,V(0,.3,1),n3(g*.75,-.9,.35)));i.shY=jp(b,'upperarm01.L').y;return{p,...i}}};

export const band_pullup={...pullup,name:'band-assisted-pull-up',fedb:['Band_Assisted_Pull-Up'],es:'Dominadas asistidas con banda',en:'Band-assisted pull-up',secondary:['biceps','reardelt','traps'],camera:{az:36,el:2,d:6.8,at:[0,1.26,0]},
  extra(){this.band=Array.from({length:13},()=>rod(V(),V(0,1,0),.010,M.cable));return this.band},
  pose(b,t){const i=pullup.pose.call(pullup,b,t),p=i.p;const th=lerp(13,17,p)*R,r=legDir(b,'L',n3(-.12,-Math.cos(th),Math.sin(th)),n3(-.02,-1,-.02),0);leg(i,'L',r);
    // loop: over the bar, down in front of the body and under the arch of one foot.
    // each strand is pulled tight over the front of the head, trunk and leg (hull in the side view)
    const K=r.knee.clone(),H0=jp(b,'upperleg01.L'),w=r.ankle.clone().add(V(0,-b.leg.L.A.y-.010,.062)),front=[b.world('head',V(0,1.72,.175)),b.world('head',V(0,1.64,.175)),...[1.44,1.38,1.32,1.24,1.16,1.08,1.02].map(y=>b.world(y>1.28?'spine01':y>1.16?'spine03':y>1.05?'spine05':'root',V(0,y,.155))),...[.15,.35,.55,.75,.95].map(m=>mix(H0,K,m).add(V(0,0,.100)))];
    [-1,1].forEach((k,n)=>{const e=w.clone().add(V(k*.055,0,0)),top=V(k*.02,2.232,.012),q=[top,...front.filter(f=>f.y<2.21),e].sort((x,y)=>y.y-x.y),h=[];for(const f of q){while(h.length>1){const A=h[h.length-2],B=h[h.length-1];if((B.z-A.z)*(A.y-f.y)<=(f.z-A.z)*(A.y-B.y))h.pop();else break}h.push(f)}
      const pts=h.map(f=>f===top||f===e?f:V(lerp(e.x,top.x,(f.y-e.y)/(top.y-e.y)),f.y,f.z));for(let m=0;m<6;m++)this.band[n*6+m].set(pts[Math.min(m,pts.length-2)],pts[Math.min(m+1,pts.length-1)])});
    this.band[12].set(w.clone().add(V(-.055,0,0)),w.clone().add(V(.055,0,0)));i.kz=K.z;return i}};

// lowest lever angle at which the arms are almost straight
const low=(lo,hi,f,flex=9)=>{for(let k=0;k<18;k++){const m=(lo+hi)/2,r=f(m);r.short>0||r.flex<flex?lo=m:hi=m}return hi};
const LMP=V(0,.05,-1.20),LMR=1.52;
export const tbar_row={name:'t-bar-row',fedb:['T-Bar_Row_with_Handle'],es:'Remo en barra T',en:'T-bar row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt','lowerback'],gear:['v_handle'],camera:{az:58,el:9,d:5.4,at:[0,.68,-.10]},
  extra(){this.bar=rod(V(),V(0,1,0),.015,M.steel);this.slv=rod(V(),V(0,1,0),.025,M.steel);this.pl=[.15,.15].map(r=>rod(V(),V(0,1,0),r,M.rub));return[this.bar,this.slv,...this.pl,box(.16,.05,.22,M.frame,0,.025,-1.22),rod(V(-.05,.05,-1.20),V(.05,.05,-1.20),.03,M.frame)]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:lerp(52,49,p)};body(b,hipFrom(b,{shin:11,knee:42}),i.lean,{spine:-3,neck:-8,headq:-8,shrug:-4,scap:lerp(-6,15,p)});flat(b,-.03,.23,14,i);
    // the handle travels on the arc of the bar
    const on=a=>LMP.clone().add(V(0,Math.sin(a)*LMR,Math.cos(a)*LMR)),nn=a=>V(0,Math.cos(a),-Math.sin(a)),HH=.075,at=a=>on(a).addScaledVector(nn(a),HH),hold=(s,g,a)=>grip(b,s,at(a).setX(g*.05),V(0,Math.sin(a),Math.cos(a)),V(-g,0,0),n3(g*.30,.6,-.8));
    this.a0??=low(0,60*R,a=>hold('L',1,a));const a0=this.a0,g0=b.world('spine04',V(0,1.17,this.gap??.185)),w=g0.clone().sub(LMP),a1=Math.atan2(w.y,w.z)-HH/LMR,a=lerp(a0,a1,p),h=at(a);i.a0=a0/R;i.a1=a1/R;i.hzd=h.z-g0.z;i.rad=Math.hypot(w.y,w.z);
    const d=V(0,Math.sin(a),Math.cos(a));this.bar.set(LMP,LMP.clone().addScaledVector(d,LMR+.05));this.slv.set(LMP.clone().addScaledVector(d,LMR+.05),LMP.clone().addScaledVector(d,LMR+.36));this.pl[0].set(LMP.clone().addScaledVector(d,LMR+.15),LMP.clone().addScaledVector(d,LMR+.20));this.pl[1].set(LMP.clone().addScaledVector(d,LMR+.21),LMP.clone().addScaledVector(d,LMR+.255));
    two(b,i,(s,g)=>hold(s,g,a));P.v_handle.position.copy(h);P.v_handle.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X.clone().negate(),d,nn(a).negate()));P.v_handle.scale.z=.6;return{p,...i}}};

const RL=48,RH=V(0,.80,0);
export const chest_tbar={name:'chest-supported-t-bar-row',fedb:['Lying_T-Bar_Row'],es:'Remo en T con apoyo de pecho',en:'Chest-supported T-bar row',tempo:T,duration:4,primary:['lats','traps'],secondary:['biceps','reardelt'],
  pads(){const q=rot(X,RL),u=Y.clone().applyQuaternion(q),f=Z.clone().applyQuaternion(q);return[{o:RH.clone().addScaledVector(u,.235).addScaledVector(f,.152),u,n:f.clone().negate(),len:.54,w:.25,legs:false}]},
  extra(){const q=rot(X,RL),u=Y.clone().applyQuaternion(q),f=Z.clone().applyQuaternion(q),o=RH.clone().addScaledVector(f,.235),c=[];this.arm=rod(V(),V(0,1,0),.022,M.frame);this.cross=rod(V(),V(0,1,0),.016,M.steel);this.pl=[.14,.14].map(r=>rod(V(),V(0,1,0),r,M.rub));this.slv=rod(V(),V(0,1,0),.02,M.steel);this.stem=rod(V(),V(0,1,0),.02,M.frame);
    const tp=o.clone().addScaledVector(u,.38);c.push(rod(tp.clone().setX(-.25),tp.clone().setX(.25),.02,M.frame));for(const k of[-1,1]){c.push(rod(tp.clone().setX(k*.25),V(k*.26,.03,.62),.02,M.frame),rod(V(k*.26,.03,-.62),V(k*.26,.03,.62),.022,M.frame),box(.16,.03,.32,M.frame,k*.20,.045,-.34))}return[...c,rod(V(-.26,.03,-.62),V(.26,.03,-.62),.022,M.frame),rod(V(0,.03,-.62),V(0,.12,-.62),.03,M.frame),this.arm,this.cross,this.slv,this.stem,...this.pl]},
  camera:{az:58,el:11,d:5.2,at:[0,.72,.06]},
  pose(b,t){const p=rep(t,this.tempo),i={};body(b,RH,RL,{spine:-2,neck:-5,headq:-6,shrug:-4,scap:lerp(-6,17,p)});for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.20,b.leg.L.A.y+.06,-.40),rot(Y,g*8),n3(g*.15,0,1));b.toes(s);leg(i,s,r)}
    const Pv=V(0,.12,-.62),x=.27,Rr=this.Rr??1.02,on=a=>Pv.clone().add(V(0,Math.sin(a)*Rr,Math.cos(a)*Rr)),hold=(s,g,h)=>grip(b,s,h.clone().setX(g*x),X,V(0,-.2,-1),n3(g*.75,1,-.3));this.a0??=low(0,70*R,a=>hold('L',1,on(a)));const a0=this.a0,a=lerp(a0,a0+(this.da??15.5)*R,p),h=on(a),d=V(0,Math.sin(a),Math.cos(a));i.a0=a0/R;i.hy=h.y;
    two(b,i,(s,g)=>hold(s,g,h));this.arm.set(Pv,h.clone().addScaledVector(d,.04));this.cross.set(h.clone().setX(-.36),h.clone().setX(.36));const w=h.clone().add(V(0,-.09*Math.cos(a),.09*Math.sin(a)));this.slv.set(w.clone().addScaledVector(d,-.10),w.clone().addScaledVector(d,.22));this.stem.set(h.clone().addScaledVector(d,-.05),w.clone().addScaledVector(d,-.05));this.pl[0].set(w.clone().addScaledVector(d,.05),w.clone().addScaledVector(d,.10));this.pl[1].set(w.clone().addScaledVector(d,.11),w.clone().addScaledVector(d,.16));return{p,...i}}};

export const ab_wheel={name:'ab-wheel-rollout',fedb:['Ab_Roller'],es:'Rueda abdominal',en:'Ab wheel rollout',tempo:[1.9,.3,1.6,.4],duration:4.2,primary:['abs'],secondary:['obliques','lats','frontdelt'],gear:['mat'],extra(){this.wh=rod(V(),V(0,1,0),.09,M.rub);this.ax=rod(V(),V(0,1,0),.014,M.steel);return[this.wh,this.ax]},camera:{az:64,el:9,d:5.2,at:[0,.36,-.02]},
  pose(b,t){b.floor=G;const p=rep(t,this.tempo),i={},a=lerp(4,this.end??60,p)*R,L=b.leg.L,K=V(0,.062,-.60),h=K.clone().add(V(0,Math.cos(a)*L.a,Math.sin(a)*L.a)),lean=lerp(58,this.le??80,p);body(b,h,lean,{spine:lerp(8,4,p),neck:lerp(-2,-6,p),headq:lerp(-2,-8,p),scap:-4,shrug:lerp(0,6,p)});
    for(const s of SIDES){const g=sg(s),H=jp(b,'upperleg01.'+s);leg(i,s,legDir(b,s,V(g*.10,K.y,K.z).sub(H).normalize(),n3(0,.02,-1),60,{pole:fw}))}
    const wy=.09+G,hold=(s,g,z)=>grip(b,s,V(g*.11,wy,z),X,V(0,-1,-.4),n3(g*.7,.1,-.5)),S=reach(b,'L',n3(-.1,lerp(-1,-.3,p),lerp(.1,1,p)));let l=S.z,q=S.z+.75;for(let k=0;k<16;k++){const m=(l+q)/2,r=hold('L',1,m);r.short>0||r.flex<10?q=m:l=m}const z=l;i.shY=S.y;i.wz=z;
    two(b,i,(s,g)=>hold(s,g,z));this.wh.set(V(-.028,wy,z),V(.028,wy,z));this.ax.set(V(-.18,wy,z),V(.18,wy,z));return{p,...i}}};
