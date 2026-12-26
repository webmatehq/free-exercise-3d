// Eleventh batch: legs, jumps, whole body and abs.
import * as THREE from 'three';
import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,hipFrom,legDir,legTo,ballFoot,grip,flatHand,arc,reach,hang,overhead,dumb,abd} from './lib.js';
import {rod,box,M} from './gear.js';
import {_squat as squat,_flat as flat,_pullBar as pullBar} from './ex_legs.js';
import {_onHip as onHip} from './ex_tenth.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43,G=.012;
const SG=(g,a)=>V(g*a[0],a[1],a[2]);
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const leg=(i,s,r)=>{i['knee'+s]=r.flex;i['lg'+s]=r.short;return r};
const REST=V(0,1.482,-.072);
function backArms(b,bar,lean,i,x=.40){const q=rot(X,lean),F=Z.clone().applyQuaternion(q),U=Y.clone().applyQuaternion(q);for(const s of SIDES){const g=sg(s),d=U.clone().multiplyScalar(.93).addScaledVector(F,-.25).addScaledVector(X,g*.12).normalize(),pm=F.clone().addScaledVector(d,-F.dot(d)).normalize();
  const r=b.solveArm(s,bar.clone().setX(g*x),b.handQ(s,d,pm),U.clone().negate().addScaledVector(F,-.55).addScaledVector(X,g*.25).normalize(),{curl:.95});i['el'+s]=r.flex;i['ar'+s]=r.short}}
const side=(b,i,w,z)=>{for(const s of SIDES){const g=sg(s);leg(i,s,b.solveLeg(s,V(g*w,b.leg.L.A.y+G,z),rot(Y,g*5),n3(g*.05,1,.4)));b.toes(s)}};
// hands behind the head
const behind=(b,i)=>{const q=b.q[b.ix.head],U=up.clone().applyQuaternion(q),F=fw.clone().applyQuaternion(q),RX=X.clone().applyQuaternion(q);two(b,i,(s,g)=>flatHand(b,s,b.world('head',V(g*.092,1.665,-.015)),U.clone().multiplyScalar(.75).addScaledVector(F,-.45).addScaledVector(RX,-g*.12),RX.clone().multiplyScalar(-g),RX.clone().multiplyScalar(g).addScaledVector(U,-.1).addScaledVector(F,.1).normalize()))};

// ---------- legs ----------
export const bb_lunge={name:'barbell-lunge',fedb:['Barbell_Lunge'],es:'Zancada con barra',en:'Barbell lunge',duration:4.4,primary:['quads','glutes'],secondary:['hamstrings','calves','adductors'],gear:['barbell'],camera:{az:58,el:7,d:5.4,at:[0,.88,.30]},
  pose(b,t,P){b.floor=.001;const st=ease(clamp(t/.95))*(1-ease(clamp((t-3.0)/1.0))),d=ease(clamp((t-.65)/1.15))*(1-ease(clamp((t-2.1)/1.15))),A=b.leg.L.A.y,step=.80,hz=lerp(0,.385,st),top=Math.min(.957,A+Math.sqrt((b.leg.L.a+b.leg.L.b)**2*.988-(step*st-hz)**2)),hy=lerp(top,.515,d),i={},lean=lerp(2,6,d);
    body(b,V(0,hy,hz),lean,{spine:-3,neck:1,headq:lerp(0,-3,d),shrug:5,scap:14});const lift=Math.sin(Math.PI*clamp(st))*(1-d)*.10;leg(i,'L',b.solveLeg('L',V(.105,A+lift,step*st),rot(X,-lift*90),n3(.06,.03,1)));b.toes('L');leg(i,'R',ballFoot(b,'R',V(-.105,.028,.105),lerp(0,58,Math.max(st*.55,d)),n3(-.05,-.45,1)));
    const bar=b.world('spine01',REST);backArms(b,bar,lean,i);P.barbell.position.copy(bar);return{p:d,...i}}};

export const bb_step={name:'barbell-step-up',fedb:['Barbell_Step_Ups'],es:'Subida al banco con barra',en:'Barbell step-up',tempo:[2.4,.4,2.4,.4],duration:5.6,primary:['quads','glutes'],secondary:['hamstrings','calves'],gear:['barbell'],pads:[{o:V(0,BH,.34),u:X,n:up,len:1.0,w:.36}],camera:{az:62,el:6,d:6.0,at:[0,1.18,.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},A=b.leg.L.A.y,q=sm(0,.9,p),k=sm(0,1,p),lean=lerp(12,2,q);body(b,V(.01,lerp(.93,BH+.955,q),lerp(.0,.30,q)),lean,{spine:-3,neck:lerp(-2,2,q),headq:lerp(-3,2,q),scap:14,shrug:5});
    leg(i,'L',b.solveLeg('L',V(.10,BH+A,.32),rot(Y,4),n3(.05,.05,1)));b.toes('L');const ra=V(-.11,lerp(A,BH+A,sm(0,.7,k))+.14*Math.sin(Math.PI*k),lerp(-.07,.30,sm(.45,1,k)));leg(i,'R',b.solveLeg('R',ra,rot(X,lerp(0,-22,Math.sin(Math.PI*k))).multiply(rot(Y,-4)),n3(-.05,.05,1)));b.toes('R');
    const bar=b.world('spine01',REST);backArms(b,bar,lean,i);P.barbell.position.copy(bar);return{p,...i}}};

export const plie={name:'dumbbell-plie-squat',fedb:['Plie_Dumbbell_Squat'],es:'Sentadilla plié con mancuerna',en:'Dumbbell plié squat',tempo:TD,duration:4,primary:['quads','adductors','glutes'],secondary:['hamstrings'],gear:['dumbbell'],camera:{az:24,el:7,d:4.8,at:[0,.82,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},lean=lerp(2,9,p),L=b.leg.L,ax=.36;let lo=.4,hi=1;const kn=lerp(12,88,p),want=Math.sqrt(L.a**2+L.b**2+2*L.a*L.b*Math.cos(kn*R)),hx=L.H.x,hz=lerp(-.02,-.06,p),dy=Math.sqrt(want**2-(ax-hx)**2-(hz+.03)**2);body(b,V(0,L.A.y+dy,hz),lean,{spine:-3,neck:lerp(0,-3,p),headq:lerp(0,-4,p),shrug:-6,scap:-4});
    for(const s of SIDES){const g=sg(s);leg(i,s,b.solveLeg(s,V(g*ax,L.A.y,-.03),rot(Y,g*42),n3(g*.86,.02,.62)));b.toes(s)}
    const S=reach(b,'L',n3(-.10,-1,.22)),z=S.z+.13,c=hang(b,'L',.05,z,.865);c.x=0;two(b,i,(s,g)=>flatHand(b,s,c.clone().add(V(g*.052,-.040,.0)),n3(-g*.45,-.62,.64),V(-g*.55,1,.35),n3(g*.8,0,-1)));dumb(P.dumbbell,c.clone().add(V(0,-.112,0)),up);i.dy=c.y;return{p,...i}}};

export const stiff_dl={name:'barbell-stiff-leg-deadlift',fedb:['Stiff-Legged_Barbell_Deadlift'],es:'Peso muerto piernas rígidas con barra',en:'Barbell stiff-leg deadlift',tempo:TD,duration:4,primary:['hamstrings','glutes'],secondary:['lowerback'],gear:['barbell'],camera:{az:62,el:8,d:4.9,at:[0,.84,.02]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:lerp(1,80,p)};body(b,hipFrom(b,{shin:lerp(1,-4,p),knee:lerp(8,12,p)}),i.lean,{spine:-2,neck:lerp(1,-9,p),headq:lerp(0,-9,p),scap:8,shrug:-5});flat(b,-.03,.115,6,i);const at=pullBar(b,P,{x:.245,info:i,gap:lerp(.125,.165,p)});P.barbell.position.copy(at).setX(0);i.barY=at.y;return{p,...i}}};

export const rack_pull={name:'rack-pull',fedb:['Rack_Pulls'],es:'Rack pull (peso muerto desde soportes)',en:'Rack pull',tempo:[1.4,.4,1.7,.45],duration:3.95,primary:['lowerback','glutes','traps'],secondary:['hamstrings','forearm'],gear:['barbell'],
  extra(){const c=[];for(const k of[-1,1]){c.push(box(.06,2.0,.06,M.frame,k*.56,1.0,.34),box(.06,2.0,.06,M.frame,k*.56,1.0,-.52),box(.06,.05,1.0,M.frame,k*.56,.025,-.09),box(.06,.05,.92,M.frame,k*.56,1.98,-.09),rod(V(k*.56,.462,-.52),V(k*.56,.462,.34),.022,M.steel))}c.push(box(1.12,.06,.06,M.frame,0,1.98,-.52));return c},camera:{az:40,el:8,d:5.8,at:[0,.96,0]},
  pose(b,t,P){const q=rep(t,this.tempo),k=1-(1-q)**1.6,Y0=.498;const set=(lean,q,k)=>{body(b,hipFrom(b,{shin:lerp(6,2,k),knee:lerp(34,4,k)}),lean,{spine:-3,neck:lerp(-8,1,q),headq:lerp(-8,0,q),scap:lerp(0,14,q),shrug:-5});const i={lean};flat(b,-.03,.115,8,i);return i};
    if(this.l0==null){let lo=15,hi=85;for(let n=0;n<18;n++){const m=(lo+hi)/2;set(m,0,0);pullBar(b,P,{x:.245,info:{}}).y>Y0?lo=m:hi=m}this.l0=(lo+hi)/2}
    const i=set(lerp(this.l0,0,q**1.15),q,k),at=pullBar(b,P,{x:.245,info:i,gap:.122});P.barbell.position.set(0,Math.max(at.y,Y0),at.z);i.barY=at.y;i.barZ=at.z;return{p:q,...i}}};

export const oh_squat={name:'overhead-squat',fedb:['Overhead_Squat'],es:'Sentadilla con barra sobre la cabeza',en:'Overhead squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','lowerback','abs','frontdelt'],gear:['barbell'],camera:{az:42,el:7,d:6.3,at:[0,1.10,.02]},
  pose(b,t,P){const p=rep(t,this.tempo),x=.47,i=squat(b,{shin:lerp(4,37,p),knee:lerp(6,120,p),ax:.20,yaw:18,load:V(0,1.42,lerp(.0,.03,p)),t:{spine:-4,neck:lerp(1,-9,p),headq:lerp(0,-8,p),shrug:8,scap:8}}),z=.03,y=overhead(b,'L',x,z,.965);
    two(b,i,(s,g)=>grip(b,s,V(g*x,y,z),X,fw,n3(g*.9,-.3,-.5)));P.barbell.position.set(0,y,z);i.barY=y;return{p,...i}}};

// rope between the legs, facing away from a low pulley
export const pull_through={name:'cable-pull-through',fedb:['Pull_Through'],es:'Pull through en polea',en:'Cable pull-through',tempo:[1.3,.45,1.8,.4],duration:3.95,primary:['glutes'],secondary:['hamstrings','lowerback'],gear:['rope','tower','cable'],opts:{tower:{z:1.35,y:.24,reach:.22,h:2.0}},camera:{az:64,el:8,d:6.0,at:[0,.88,-.28]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},at={},ax={};body(b,hipFrom(b,{shin:lerp(4,1,p),knee:lerp(28,11,p)}),lerp(66,-1,p),{spine:-3,neck:lerp(-8,1,p),headq:lerp(-8,0,p),scap:lerp(-6,4,p),shrug:-5});flat(b,-.03,.215,16,i);
    const a=lerp(-30,17,sm(0,1,p))*R;two(b,i,(s,g)=>{const S=reach(b,s,V(-g*.2,-Math.cos(a),Math.sin(a))),l=b.arm[s].a+b.arm[s].b+.06,dx=(.045-Math.abs(S.x))/l,d=V(g*dx,-Math.cos(a),Math.sin(a)).normalize();ax[s]=V(0,Math.sin(a),Math.cos(a));const r=arc(b,s,d,d,ax[s],V(-g,0,0),{pole:SG(g,[1,0,-.6])});at[s]=r.at;return r});
    const m=at.L.clone().add(at.R).multiplyScalar(.5).setX(0),pu=V(0,P.tower.pulley.y,-P.tower.pulley.z);P.tower.rotation.y=Math.PI;const ap=m.clone().addScaledVector(pu.clone().sub(m).normalize(),.20);for(const[s,r,k]of[['L','a','ka'],['R','b','kb']]){const e=at[s].clone().addScaledVector(ax[s],.075);P.rope[r].set(ap,at[s]);P.rope[r+'2'].set(at[s].clone().addScaledVector(ax[s],-.012),e);P.rope[k].position.copy(e)}P.cable.set(ap,pu);i.hz=m.z;i.hy=m.y;return{p,...i}}};

// ---------- jumps: starts low, drives up, flies and lands ----------
function jump(b,t,i,{D,lowK,J,arms,spread=0,ax=.15,yaw=10}){const u=t/D,t0=.36,t1=.64,L=b.leg.L;b.floor=.001;
  const knee=k=>lerp(8,lowK,k),h=k=>{const q=hipFrom(b,{shin:lerp(2,lowK*.27,k),knee:knee(k)});return q},lo=h(1).y,hi=h(0).y,dy=hi-lo,air=clamp((u-t0)/(t1-t0)),m=4*J/(t1-t0)*t0,gr=x=>lo+(3*dy-m)*x*x+(m-2*dy)*x*x*x,y=u<t0?gr(u/t0):u>t1?gr((1-u)/(1-t1)):hi+4*J*air*(1-air);
  const k=sm(0,1,clamp((hi-y)/dy)),q={z:lerp(h(0).z,h(1).z,k)},lean=lerp(1,lowK*.33,k);body(b,V(0,y,q.z),lean,{spine:-3,neck:lerp(0,-7,k),headq:lerp(0,-7,k)});
  const toe=sm(t0-.13,t0,u)*(1-sm(t1,t1+.10,u)),foot=4*Math.max(0,J-.03)*air*(1-air),w=Math.sin(Math.PI*air)**2*spread;for(const s of SIDES){const g=sg(s);leg(i,s,ballFoot(b,s,V(g*(ax+Math.sin(yaw*R)*.125+w),.028+foot+w*.18,-.03+.125),toe*38,n3(g*(Math.sin(yaw*R)+w),0,1),yaw))}
  i.hipY=y;i.k=k;arms(k,Math.sin(Math.PI*clamp((u-t0+.13)/(t1-t0+.26)))**2,u);return clamp((y-lo)/(hi+J-lo))}
export const jump_squat={name:'jump-squat',fedb:['Freehand_Jump_Squat'],es:'Sentadilla con salto',en:'Jump squat',duration:2.4,primary:['quads','glutes'],secondary:['hamstrings','calves'],camera:{az:52,el:6,d:5.4,at:[0,.96,0]},
  pose(b,t){const i={},p=jump(b,t,i,{D:this.duration,lowK:104,J:.20,arms:k=>{const D=dirs(b);two(b,i,(s,g)=>{const c=b.world('spine01',V(-g*.075,g>0?1.335:1.385,g>0?.215:.185));return flatHand(b,s,c,D.rt.clone().multiplyScalar(-g).addScaledVector(D.up,.35),D.fw.clone().negate(),D.up.clone().negate().addScaledVector(D.rt,g*.8).addScaledVector(D.fw,.35).normalize())})}});return{p,...i}}};
export const star_jump={name:'star-jump',fedb:['Star_Jump'],es:'Salto de estrella',en:'Star jump',duration:2.8,primary:['quads','glutes'],secondary:['calves','sidedelt','adductors'],camera:{az:18,el:5,d:6.4,at:[0,1.06,0]},
  pose(b,t){const i={},p=jump(b,t,i,{D:this.duration,lowK:82,J:.30,spread:.38,ax:.13,arms:(k,w)=>{const a=lerp(lerp(16,30,k),138,w)*R;two(b,i,(s,g)=>{const u=V(g*Math.sin(a),-Math.cos(a),lerp(lerp(.0,.55,k),0,w)).normalize(),f=V(g*Math.sin(a-lerp(lerp(.15,.5,k),0,w)),-Math.cos(a),lerp(lerp(.15,1.1,k),0,w)).normalize(),S=reach(b,s,u),A=b.arm[s];return flatHand(b,s,S.clone().addScaledVector(u,A.a).addScaledVector(f,A.b+.06),f,V(-g*Math.cos(a),-Math.sin(a),0),SG(g,[.6,-.3,-1]))})}});return{p,...i}}};

// ---------- whole body ----------
const bell=(o,at,ax,down)=>{o.position.copy(at);const y=down.clone().negate().normalize(),x=ax.clone().addScaledVector(y,-ax.dot(y)).normalize();o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y)))};
export const thruster={name:'kettlebell-thruster',fedb:['Kettlebell_Thruster'],es:'Thruster con kettlebells',en:'Kettlebell thruster',duration:4.8,primary:['quads','glutes','frontdelt'],secondary:['triceps','sidedelt','hamstrings'],gear:['kettlebell:L','kettlebell:R'],camera:{az:38,el:6,d:6.2,at:[0,1.08,.03]},
  pose(b,t,P){const d=ease(clamp(t/1.45))*(1-ease(clamp((t-1.6)/1.1))),p=ease(clamp((t-2.05)/1.15))*(1-ease(clamp((t-3.3)/1.2))),i=squat(b,{shin:lerp(2,31,d),knee:lerp(5,112,d),ax:.18,yaw:16,load:V(0,1.34,lerp(.03,.15,d)),t:{spine:-3,neck:lerp(1,-6,d),headq:lerp(0,-6,d),shrug:lerp(-2,7,sm(.5,1,p)),scap:4}});
    two(b,i,(s,g)=>{const h=lerp(25,90,sm(0,.7,p))*R,palm=V(-g*Math.cos(h),0,Math.sin(h)),u=mix(mix(SG(g,[.42,-1,lerp(.22,.55,d)]),SG(g,[1,-.05,.25]),sm(0,.6,p)),SG(g,[.14,1,.04]),sm(.35,1,p)),f=SG(g,[lerp(.02,-.10,p),1,lerp(.10,0,p)]),ax=f.clone().normalize().cross(palm).normalize(),r=arc(b,s,u,f,ax,palm,{pole:SG(g,[1,-.4,0])});bell(P['kettlebell:'+s],r.at,ax,palm.clone().negate().addScaledVector(f.clone().normalize(),-.7));return r});return{p:Math.max(d*.6,p),...i}}};

export const push_press={name:'push-press',fedb:['Push_Press'],es:'Push press con barra',en:'Push press',duration:4.2,primary:['frontdelt','sidedelt'],secondary:['triceps','quads','glutes'],gear:['barbell'],camera:{az:40,el:5,d:6.7,at:[0,1.16,.03]},
  pose(b,t,P){const d=ease(clamp(t/.60))*(1-ease(clamp((t-.60)/.42))),p=ease(clamp((t-.80)/.95))*(1-ease(clamp((t-2.05)/1.4))),lk=ease(clamp((t-2.95)/.40))*(1-ease(clamp((t-3.35)/.45)))*.30,k=Math.max(d,lk),i={};
    body(b,hipFrom(b,{shin:lerp(2,18,k),knee:lerp(5,44,k),az:-.03}),lerp(0,2,k),{spine:-3,neck:lerp(-3,2,p),headq:lerp(-8,0,p),shrug:lerp(0,8,sm(.6,1,p)),scap:4});flat(b,-.03,.145,12,i);
    const low=b.world('spine01',V(0,1.475,.150)),S=jp(b,'upperarm01.L'),hz=S.z+.035,y=lerp(low.y,overhead(b,'L',.275,hz),p),z=lerp(low.z+.012*Math.sin(Math.PI*clamp(p*1.6)),hz,sm(.50,1,p));two(b,i,(s,g)=>grip(b,s,V(g*.275,y,z),X,fw,n3(g*.45,-.75,lerp(.35,-.1,p))));P.barbell.position.set(0,y,z);i.barY=y;return{p:Math.max(p,k*.5),...i}}};

// walking on the spot of the camera: the ground moves back under the feet
export const farmer={name:'farmers-walk',fedb:['Farmers_Walk'],es:'Paseo del granjero con mancuernas',en:"Farmer's walk",duration:2.4,primary:['forearm','traps'],secondary:['abs','glutes','quads','calves'],gear:['dumbbell:L','dumbbell:R'],camera:{az:42,el:6,d:4.9,at:[0,.92,0]},
  pose(b,t,P){b.floor=.001;const i={},u=(t/1.2)%1,ST=.60,sp=.21,v=-2*sp/ST;body(b,V(.012*Math.sin(2*Math.PI*(u-.05)),.936-.010*Math.cos(4*Math.PI*(u-.05)),0),3,{spine:-3,neck:0,headq:-1,shrug:-4,scap:9,twist:2.5*Math.sin(2*Math.PI*u)});
    for(const s of SIDES){const g=sg(s),f=(u+(s=='L'?0:.5))%1;let z,y=0,pt;if(f<ST){z=sp+v*f;pt=32*sm(ST-.20,ST,f)}else{const k=(f-ST)/(1-ST),m=v*(1-ST),h=[2*k**3-3*k*k+1,k**3-2*k*k+k,-2*k**3+3*k*k,k**3-k*k];z=-sp*h[0]+m*h[1]+sp*h[2]+m*h[3];y=.055*Math.sin(Math.PI*k)**2;pt=32*(1-sm(0,.85,k))}
      leg(i,s,ballFoot(b,s,V(g*.105,.028+y,z+.10),pt,n3(g*.05,0,1),4))}
    two(b,i,(s,g)=>{const S=jp(b,'upperarm01.'+s),w=g*.012*Math.sin(2*Math.PI*u),at=hang(b,s,g*.285,S.z+.01+w),r=grip(b,s,at,Z,V(-g,0,0),bk);dumb(P['dumbbell:'+s],at,Z);return r});return{p:.5+.5*Math.sin(2*Math.PI*u),...i}}};

// ---------- abs ----------
export const situp={name:'sit-up',fedb:['Sit-Up'],es:'Abdominales completos (sit-up)',en:'Sit-up',tempo:[1.4,.3,1.7,.4],duration:3.8,primary:['abs'],secondary:['hipflexors','obliques'],gear:['mat'],camera:{az:66,el:10,d:5.2,at:[0,.40,.02]},
  pose(b,t){b.floor=G;const p=rep(t,this.tempo),i={},c=Math.sin(Math.PI*Math.min(1,p*.62));body(b,V(0,lerp(.098,.106,p),0),lerp(-90,-22,p**1.35),{spine:lerp(0,20,sm(0,.6,p)),upper:lerp(0,18,sm(0,.5,p)),neck:lerp(5,8,p),headq:lerp(5,6,p),scap:6});side(b,i,.13,.50);behind(b,i);return{p,...i}}};

export const cross_crunch={name:'cross-body-crunch',fedb:['Cross-Body_Crunch'],es:'Crunch cruzado (codo a rodilla)',en:'Cross-body crunch',duration:6.0,primary:['abs','obliques'],secondary:['hipflexors'],gear:['mat'],camera:{az:62,el:14,d:4.9,at:[0,.28,.0]},
  pose(b,t){b.floor=G;const E=[1.1,.3,1.3,.3],k={L:t<3?rep(t,E):0,R:t>=3?rep(t-3,E):0},p=Math.max(k.L,k.R),w=k.L-k.R,i={};body(b,V(0,.098,0),-90,{spine:lerp(0,8,p),upper:lerp(0,27,p),twist:w*30,neck:lerp(5,11,p),headq:lerp(5,8,p),scap:6});
    for(const s of SIDES){const g=sg(s),q=k[s],A0=V(g*.13,b.leg.L.A.y+G,.50),A1=V(g*.06,.46,.26);const a=mix(A0,A1,q);a.y+=.03*Math.sin(Math.PI*q);leg(i,s,b.solveLeg(s,a,rot(X,lerp(0,12,q)).multiply(rot(Y,g*5*(1-q))),n3(-g*.10*q+g*.05,1,lerp(.4,-.35,q))));b.toes(s)}behind(b,i);return{p,...i}}};

const swing=a=>V(0,Math.sin(a*R),Math.cos(a*R));
export const jackknife={name:'jackknife-sit-up',fedb:['Jackknife_Sit-Up'],es:'Abdominal en V (jackknife)',en:'Jackknife sit-up',tempo:[1.3,.35,1.7,.45],duration:3.8,primary:['abs'],secondary:['hipflexors'],gear:['mat'],camera:{az:66,el:10,d:5.6,at:[0,.42,.02]},
  pose(b,t){b.floor=G;const p=rep(t,this.tempo),i={};body(b,V(0,lerp(.098,.108,p),0),lerp(-90,-52,p),{spine:lerp(0,14,p),upper:lerp(0,14,p),neck:lerp(3,4,p),headq:lerp(3,3,p),scap:lerp(4,-6,p),shrug:lerp(6,-2,p)});
    for(const s of SIDES){const g=sg(s),a=lerp(2,44,p);leg(i,s,legDir(b,s,swing(a+1).add(V(g*-.02,0,0)).normalize(),swing(a-3),lerp(28,18,p),{pole:up}))}
    two(b,i,(s,g)=>{const d=swing(lerp(174,30,p)).add(V(g*.02,0,0)).normalize(),S=reach(b,s,d);return flatHand(b,s,S.clone().addScaledVector(d,.625),d,V(-g,0,0),n3(g*.8,.4,-.2))});return{p,...i}}};

export const toe_touch={name:'toe-toucher',fedb:['Toe_Touchers'],es:'Toques a los pies',en:'Toe toucher',tempo:[1.1,.35,1.5,.4],duration:3.35,primary:['abs'],secondary:['obliques'],gear:['mat'],camera:{az:66,el:10,d:5.4,at:[0,.48,-.04]},
  pose(b,t){b.floor=G;const p=rep(t,this.tempo),i={};body(b,V(0,.098,0),lerp(-90,-86,p),{spine:lerp(0,16,p),upper:lerp(0,32,p),neck:lerp(5,10,p),headq:lerp(5,6,p),scap:lerp(2,-12,p)});for(const s of SIDES){const g=sg(s);leg(i,s,legDir(b,s,swing(88).add(V(-g*.05,0,0)).normalize(),swing(83).add(V(-g*.03,0,0)).normalize(),-8,{pole:bk}))}
    const F=jp(b,'foot.L').setX(0).add(V(0,.02,.12));two(b,i,(s,g)=>{const S0=jp(b,'upperarm01.'+s),d=F.clone().setX(g*.05).sub(S0).normalize().lerp(swing(62),1-sm(0,.7,p)).normalize(),S=reach(b,s,d);i.gap=F.distanceTo(S)-.70;return flatHand(b,s,S.clone().addScaledVector(d,.625),d,V(-g,0,0),n3(g*.8,-.4,-.2))});return{p,...i}}};

export const knee_raise={name:'captains-chair-leg-raise',fedb:['Knee_Hip_Raise_On_Parallel_Bars'],es:'Elevación de piernas en paralelas con apoyo',en:"Captain's chair leg raise",tempo:T,duration:4,primary:['abs'],secondary:['hipflexors','obliques'],
  // forearm pads are placed under the arms of the resting pose
  pads(b){const y=this.set(b,0).y;return[{o:V(0,1.42,-.080),u:up,n:fw,len:.62,w:.30,legs:false},...[-1,1].map(k=>({o:V(k*.255,y-.034,.12),u:Z,n:up,len:.36,w:.11,legs:false}))]},
  set(b,p,i={}){body(b,V(0,1.10,0),0,{spine:lerp(-1,9,p),neck:2,headq:lerp(0,3,p),shrug:9,scap:4});let E;two(b,i,(s,g)=>{const r=arc(b,s,V(g*.17,-1,.06),V(g*.01,0,1),up,V(-g,0,0),{pole:bk});if(g>0)E=r.elbow.clone();i.at=r.at.clone();return r});return E},
  extra(b){const i={},e=this.set(b,0,i),c=[],y=e.y-.103,h=i.at;for(const k of[-1,1])c.push(rod(V(k*.255,y,-.30),V(k*.255,y,.34),.022,M.frame),rod(V(k*.255,y,.32),V(k*Math.abs(h.x),y,h.z),.018,M.frame),rod(V(k*Math.abs(h.x),y,h.z),V(k*Math.abs(h.x),h.y+.07,h.z),.016,M.rub),box(.07,1.85,.07,M.frame,k*.255,.925,-.33),box(.07,.04,1.0,M.frame,k*.255,.02,-.10));c.push(box(.55,.06,.06,M.frame,0,1.55,-.30),box(.55,.06,.06,M.frame,0,1.25,-.30),rod(V(0,1.55,-.30),V(0,1.55,-.145),.02,M.frame),rod(V(0,1.25,-.30),V(0,1.25,-.145),.02,M.frame));return c},camera:{az:52,el:4,d:6.0,at:[0,1.04,.06]},
  pose(b,t){const p=rep(t,this.tempo),i={};this.set(b,p,i);delete i.at;const a=lerp(2,90,p)*R;for(const s of SIDES){const g=sg(s);leg(i,s,legDir(b,s,V(-g*.03,-Math.cos(a+.05),Math.sin(a+.05)),V(-g*.03,-Math.cos(a-.06),Math.sin(a-.06)),lerp(35,22,p),{pole:V(0,Math.sin(a),Math.cos(a))}))}return{p,...i}}};

export const side_bend={name:'dumbbell-side-bend',fedb:['Dumbbell_Side_Bend'],es:'Inclinación lateral con mancuerna',en:'Dumbbell side bend',tempo:[1.5,.3,1.5,.4],duration:3.7,primary:['obliques'],secondary:['abs','lowerback'],gear:['dumbbell'],camera:{az:14,el:6,d:4.6,at:[0,.92,.03]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},w=lerp(9,-27,p);stand(b,{info:i,ax:.15,t:{side:w,neck:1,shrug:-4,scap:6}});const S=reach(b,'L',dn),x=Math.max(.275,S.x+.05),at=hang(b,'L',x,S.z+.01),r=grip(b,'L',at,Z,V(-1,0,0),bk);dumb(P.dumbbell,at,Z);i.elL=r.flex;i.arL=r.short;i.hy=at.y;const l=onHip(b,'R');i.elR=l.flex;i.arR=l.short;return{p,...i}}};

export const heel_touch={name:'alternating-heel-touch',fedb:['Alternate_Heel_Touchers'],es:'Toques alternos de talones',en:'Alternating heel touch',duration:4.4,primary:['obliques'],secondary:['abs'],gear:['mat'],camera:{az:40,el:24,d:5.0,at:[0,.20,.0]},
  pose(b,t){b.floor=G;const E=[.8,.2,.95,.25],k={L:t<2.2?rep(t,E):0,R:t>=2.2?rep(t-2.2,E):0},w=k.L-k.R,i={};body(b,V(0,.098,0),-90,{spine:5,upper:20,side:-w*24,neck:9,headq:6,scap:-4,shrug:-4});side(b,i,.17,.33);
    two(b,i,(s,g)=>{const S=reach(b,s,n3(g*.25,-.2,1)),h=V(g*.255,.075,0),z=S.z+Math.sqrt(Math.max(.01,.610**2-(h.x-S.x)**2-(h.y-S.y)**2));i['hz'+s]=z;return flatHand(b,s,h.setZ(z),n3(-g*.05,0,1),V(-g,0,0),n3(g,.3,0))});return{p:Math.abs(w),...i}}};
