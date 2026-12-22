import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,on,feet,stand,hipFrom,legTo,legDir,ballFoot,grip,flatHand,arc,hang,reach,legFront,dumb,abd} from './lib.js';
import {box,rod,M} from './gear.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1);
const flat=(b,az,ax,yaw,info)=>{for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*ax,b.leg.L.A.y,az),rot(Y,g*yaw),V(g*Math.sin((yaw+6)*R),0,Math.cos(yaw*R)));b.toes(s);info['knee'+s]=r.flex;info['lg'+s]=r.short;info['hipY'+s]=r.hip.y;info['kneeY'+s]=r.knee.y}};
// squat family: keeps `load` (a point of the trunk) over the middle of the foot
function squat(b,{shin,knee,ax=.185,yaw=15,az=-.03,load,mid=.045,t}){const h=hipFrom(b,{shin,knee,az});h.z=az+(h.z-az)*Math.cos(yaw*R);let lo=-12,hi=65;for(let i=0;i<22;i++){const m=(lo+hi)/2;body(b,h,m,t);b.world('spine01',load).z<mid+az+.03?lo=m:hi=m}const info={lean:(lo+hi)/2};flat(b,az,ax,yaw,info);return info}
const both=(b,props,fn,info)=>{for(const s of SIDES){const r=fn(s,sg(s));info['el'+s]=r.flex;info['ar'+s]=r.short}};
// hinge family: straight arms, load close to the legs
function pullBar(b,props,{x,info,palm=bk,gap,y0,fz}){let z=.1,at;const G={};for(let k=0;k<14;k++){at=hang(b,'L',x,z);z=fz??(z*.4+legFront(b,at.y,gap)*.6)}
  if(y0!=null)at.y=y0;both(b,props,(s,g)=>{for(let k=0;k<3;k++){const r=grip(b,s,V(g*x,at.y,at.z),X,palm,n3(g*.6,0,-1));if(y0==null){const h=hang(b,s,g*x,at.z);at.y=h.y}}return grip(b,s,V(g*x,at.y,at.z),X,palm,n3(g*.6,0,-1))},info);return at}

export const bodyweight_squat={name:'bodyweight-squat',fedb:['Bodyweight_Squat'],es:'Sentadilla sin peso',en:'Bodyweight squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','adductors'],
  camera:{az:50,el:7,d:4.6,at:[0,.84,.05]},
  pose(b,t){const p=rep(t,this.tempo),i=squat(b,{shin:lerp(2,34,p),knee:lerp(4,122,p),load:V(0,1.22,lerp(.03,.14,p)),t:{spine:-3,neck:lerp(1,-10,p),headq:lerp(0,-10,p),scap:lerp(6,-4,p)}});
    const a=lerp(12,88,sm(0,.8,p));both(b,0,(s,g)=>{const d=n3(g*lerp(.20,.04,p),-Math.cos(a*R),Math.sin(a*R)),S=reach(b,s,d);const palm=n3(-g*lerp(1,0.05,p),-lerp(0,1,p)*Math.sin(a*R),-lerp(0,1,p)*Math.cos(a*R));return flatHand(b,s,S.clone().addScaledVector(d,.625),d,palm,n3(g*.6,-.5,-.6))},i);return{p,...i}}};

export const front_squat={name:'barbell-front-squat',fedb:['Front_Barbell_Squat'],es:'Sentadilla frontal con barra',en:'Barbell front squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','lowerback'],gear:['barbell'],
  camera:{az:40,el:7,d:4.8,at:[0,.84,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),rest=V(0,1.528,.118),i=squat(b,{shin:lerp(3,38,p),knee:lerp(5,126,p),load:rest,t:{spine:-3,neck:lerp(0,-5,p),headq:lerp(0,-6,p),shrug:6,scap:-6}});
    const bar=b.world('spine01',rest),D=dirs(b);both(b,0,(s,g)=>{const o=s=='L'?.03:.060;return flatHand(b,s,bar.clone().addScaledVector(X,-g*.125).addScaledVector(D.up,o).addScaledVector(D.fw,.012),D.fw.clone().multiplyScalar(-.62).addScaledVector(X,-g*.78),D.up.clone().negate(),D.fw.clone().addScaledVector(D.up,s=='L'?.15:.45).addScaledVector(X,g*.4).normalize())},i);P.barbell.position.copy(bar);i.barZ=bar.z;return{p,...i}}};

export const deadlift={name:'barbell-deadlift',fedb:['Barbell_Deadlift'],es:'Peso muerto con barra',en:'Barbell deadlift',tempo:[1.5,.35,1.75,.4],duration:4,primary:['glutes','hamstrings','lowerback'],secondary:['quads','traps','forearm','lats'],gear:['barbell'],
  camera:{az:52,el:8,d:4.9,at:[0,.80,.05]},
  pose(b,t,P){const q=rep(t,this.tempo),k=1-(1-q)**1.8,shin=lerp(17,2,k),knee=lerp(80,4,k);const set=lean=>{body(b,hipFrom(b,{shin,knee}),lean,{spine:-3,neck:lerp(-8,1,q),headq:lerp(-10,0,q),scap:lerp(0,12,q),shrug:-5});const i={lean};flat(b,-.03,.115,8,i);return i};
    // start position: the lean that leaves the plates on the floor
    if(this.l0==null){const s2=17,k2=80;let lo=25,hi=85;for(let n=0;n<18;n++){const m=(lo+hi)/2;body(b,hipFrom(b,{shin:s2,knee:k2}),m,{spine:-3,scap:0,shrug:-5});flat(b,-.03,.115,8,{});const at=pullBar(b,P,{x:.245,info:{}});at.y>.226?lo=m:hi=m}this.l0=(lo+hi)/2}
    const i=set(lerp(this.l0,1,q**1.25));const at=pullBar(b,P,{x:.245,info:i,fz:lerp(.114,.104,q)+.014*Math.sin(Math.PI*q)});i.gap=at.z-legFront(b,at.y,0);P.barbell.position.set(0,Math.max(at.y,.2255),at.z);i.barY=at.y;i.barZ=at.z;return{p:q,...i}}};

export const rdl={name:'barbell-romanian-deadlift',fedb:['Romanian_Deadlift'],es:'Peso muerto rumano con barra',en:'Barbell Romanian deadlift',tempo:TD,duration:4,primary:['hamstrings','glutes'],secondary:['lowerback','forearm'],gear:['barbell'],
  camera:{az:118,el:8,d:4.8,at:[0,.84,-.02]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:lerp(1,72,p)};body(b,hipFrom(b,{shin:lerp(2,3,p),knee:lerp(5,24,p)}),i.lean,{spine:-3,neck:lerp(1,-9,p),headq:lerp(0,-9,p),scap:10,shrug:-5});flat(b,-.03,.115,6,i);const at=pullBar(b,P,{x:.245,info:i,gap:.128});P.barbell.position.copy(at).setX(0);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const db_sldl={name:'dumbbell-stiff-leg-deadlift',fedb:['Stiff-Legged_Dumbbell_Deadlift'],es:'Peso muerto piernas rígidas con mancuernas',en:'Dumbbell stiff-leg deadlift',tempo:TD,duration:4,primary:['hamstrings','glutes'],secondary:['lowerback'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:118,el:8,d:4.6,at:[0,.84,-.02]},
  pose(b,t,P){const p=rep(t,this.tempo),i={lean:lerp(1,76,p)};body(b,hipFrom(b,{shin:lerp(1,-3,p),knee:lerp(9,13,p)}),i.lean,{spine:-2,neck:lerp(1,-9,p),headq:lerp(0,-9,p),scap:8,shrug:-5});flat(b,-.03,.115,6,i);const at=pullBar(b,P,{x:.20,info:i,gap:.172});for(const s of SIDES)dumb(P['dumbbell:'+s],V(sg(s)*.20,at.y,at.z),X);return{p,...i}}};

export const lunge={name:'dumbbell-forward-lunge',fedb:['Dumbbell_Lunges'],es:'Zancada al frente con mancuernas',en:'Dumbbell forward lunge',duration:4.4,primary:['quads','glutes'],secondary:['hamstrings','calves','adductors'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:62,el:7,d:4.7,at:[0,.84,.30]},
  pose(b,t,P){b.floor=.001;const st=ease(clamp(t/.95))*(1-ease(clamp((t-3.0)/1.0))),d=ease(clamp((t-.65)/1.15))*(1-ease(clamp((t-2.1)/1.15)));const A=b.leg.L.A.y,step=.80,hz=lerp(0,.385,st),top=Math.min(.957,A+Math.sqrt((b.leg.L.a+b.leg.L.b)**2*.988-(step*st-hz)**2)),hy=lerp(top,.515,d);
    const i={};body(b,V(0,hy,hz),lerp(0,5,d),{spine:-2,neck:1,headq:lerp(0,-3,d)});const lift=Math.sin(Math.PI*clamp(st))*(1-d)*.10;
    const r1=b.solveLeg('L',V(.105,A+lift,lerp(0,step,st)),rot(X,-lift*90),n3(.06,.03,1));b.toes('L');const pitch=lerp(0,58,Math.max(st*.55,d));const r2=ballFoot(b,'R',V(-.105,.028,.105),pitch,n3(-.05,-.45,1));i.kneeL=r1.flex;i.kneeR=r2.flex;i.lgL=r1.short;i.lgR=r2.short;i.kneeYR=r2.knee.y;i.kneeZ=r1.knee.z;i.toeZ=step*st+.19;i.hipY=hy;
    both(b,0,(s,g)=>{const x=g*.285,S=jp(b,'upperarm01.'+s);let r=grip(b,s,hang(b,s,x,S.z),Z,V(-g,0,0),bk);const at=hang(b,s,x,S.z+.01);r=grip(b,s,at,Z,V(-g,0,0),bk);dumb(P['dumbbell:'+s],at,Z);return r},i);return{p:d,...i}}};

export const split_squat={name:'dumbbell-bulgarian-split-squat',fedb:['Split_Squat_with_Dumbbells'],es:'Sentadilla búlgara con mancuernas',en:'Dumbbell Bulgarian split squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','adductors'],gear:['dumbbell:L','dumbbell:R'],
  pads:[{o:V(0,.42,-.69),u:X,n:up,len:.95,w:.30,clampTo:-9}],camera:{az:62,el:8,d:4.7,at:[0,.80,-.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},A=b.leg.L.A.y,fz=.24;body(b,V(0,lerp(.934,.545,p),lerp(.07,-.12,p)),lerp(6,16,p),{spine:-2,neck:lerp(0,-4,p),headq:lerp(0,-6,p)});
    const r1=b.solveLeg('L',V(.10,A,fz),rot(Y,4),n3(.06,.02,1));b.toes('L');const r2=legTo(b,'R',V(-.11,.492,-.63),n3(-.03,-1,.5),0,{foot:rot(X,lerp(158,168,p))});Object.assign(i,{kneeL:r1.flex,kneeR:r2.flex,lgL:r1.short,lgR:r2.short,kneeYR:r2.knee.y,kneeZ:r1.knee.z,toeZ:fz+.17});
    both(b,0,(s,g)=>{const x=g*.285,S=jp(b,'upperarm01.'+s);let r=grip(b,s,hang(b,s,x,S.z),Z,V(-g,0,0),bk);const at=hang(b,s,x,S.z+.01);r=grip(b,s,at,Z,V(-g,0,0),bk);dumb(P['dumbbell:'+s],at,Z);return r},i);return{p,...i}}};

export const hip_thrust={name:'barbell-hip-thrust',fedb:['Barbell_Hip_Thrust'],es:'Hip thrust con barra',en:'Barbell hip thrust',tempo:[1.2,.5,1.7,.4],duration:3.8,primary:['glutes'],secondary:['hamstrings','quads'],gear:['barbell'],
  pads:[{o:V(0,.40,-.50),u:X,n:up,len:1.1,w:.32}],camera:{az:60,el:10,d:4.7,at:[0,.42,.0]},
  pose(b,t,P){const p=rep(t,this.tempo),lean=lerp(-52,-91,p),i={lean},piv=V(0,.405,-.385),rest=V(0,1.315,-.075);const h=b.leg.L.H.clone().setX(0).sub(rest).applyAxisAngle(X,lean*R).add(piv);body(b,h,lean,{spine:lerp(3,0,p),neck:lerp(6,14,p),headq:lerp(6,14,p),scap:4});
    for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.15,b.leg.L.A.y,.425),rot(Y,g*12),n3(g*.12,1,.5));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}i.hipY=h.y;
    const bar=b.world('root',V(0,1.05,.180));both(b,0,(s,g)=>grip(b,s,bar.clone().add(V(g*.335,0,0)),X,n3(0,-.6,.5),n3(g*.7,-.4,-.4)),i);P.barbell.position.copy(bar);return{p,...i}}};

export const glute_bridge={name:'glute-bridge',fedb:['Butt_Lift_Bridge'],es:'Puente de glúteos',en:'Glute bridge',tempo:[1.1,.6,1.5,.4],duration:3.6,primary:['glutes'],secondary:['hamstrings'],gear:['mat'],camera:{az:62,el:11,d:4.9,at:[0,.28,.0]},
  pose(b,t){b.floor=.012;const p=rep(t,this.tempo),lean=lerp(-90,-117,p),i={lean},piv=V(0,.094,-.50),rest=V(0,1.455,-.004);const h=b.leg.L.H.clone().setX(0).sub(rest).applyAxisAngle(X,lean*R).add(piv);h.y=Math.max(h.y,.097);body(b,h,lean,{upper:lerp(0,9,p),neck:lerp(2,14,p),headq:lerp(2,5,p),scap:0});
    for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*.13,b.leg.L.A.y+.012,.40),rot(Y,g*5),n3(g*.05,1,.4));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short}i.hipY=h.y;
    both(b,0,(s,g)=>flatHand(b,s,V(g*.28,.018,.095),V(g*.06,0,1),dn,n3(g,.3,0)),i);return{p,...i}}};

const LP={o:V(0,.36,0),d:n3(0,1,1)};
export const leg_press={name:'leg-press',fedb:['Leg_Press'],es:'Prensa de piernas',en:'Leg press',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','adductors'],
  pads:[{o:V(0,.30,-.005).add(n3(0,1,-1).multiplyScalar(.36)).add(n3(0,-1,-1).multiplyScalar(.045)),u:n3(0,1,-1),n:n3(0,1,1),len:.95,w:.42,legs:false},{o:V(0,.265,.10),u:n3(0,.25,1),n:n3(0,1,-.25),len:.24,w:.42,legs:false}],
  extra(){this.sled=new (rod(V(),V(0,1,0),.01,M.steel).constructor)();const q=rot(X,-45);const pl=box(.62,.62,.045,M.frame,0,0,0);this.sled.add(pl,box(.10,.10,.10,M.frame,-.34,0,.03),box(.10,.10,.10,M.frame,.34,0,.03));
    for(const k of[-1,1])for(const j of[0,1]){const w=rod(V(k*(.40+j*.05),0,.03),V(k*(.445+j*.05),0,.03),.205,M.rub);this.sled.add(w)}this.sled.quaternion.copy(q);
    const c=[this.sled];for(const k of[-1,1]){c.push(rod(V(k*.34,.16,.02),V(k*.34,1.42,1.28),.024,M.steel),rod(V(k*.34,1.42,1.28),V(k*.34,.02,1.28),.028,M.frame),rod(V(k*.34,.035,-.62),V(k*.34,.035,1.28),.028,M.frame),rod(V(k*.17,.04,-.45),V(k*.12,.80,-.62),.024,M.frame))}
    c.push(rod(V(-.34,.035,-.45),V(.34,.035,-.45),.028,M.frame),rod(V(-.34,.035,1.28),V(.34,.035,1.28),.028,M.frame));for(const k of[-1,1])c.push(rod(V(k*.27,.20,.12),V(k*.27,.36,.20),.016,M.steel));return c},
  camera:{az:62,el:9,d:5.3,at:[0,.72,.28]},
  pose(b,t){const p=rep(t,this.tempo),i={},H=V(0,.36,0),lean=-43;body(b,H,lean,{spine:0,neck:8,headq:6});const dist=lerp(.884,.585,p);const up1=n3(0,1,-1),base=H.clone().addScaledVector(LP.d,dist).addScaledVector(up1,.06);
    const fq=rot(X,-135);for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,base.clone().setX(g*.155),rot(LP.d,0).multiply(rot(X,-45-90+0)).multiply(rot(Y,g*8)),n3(g*.18,1,-.75));b.toes(s);i['knee'+s]=r.flex;i['lg'+s]=r.short;i.hipFlex=r.knee.clone().sub(r.hip).angleTo(dirs(b).up.negate())/R}
    this.sled.position.copy(base).addScaledVector(LP.d,.078+.024).addScaledVector(up1,.03).setX(0);
    both(b,0,(s,g)=>grip(b,s,V(g*.27,.345,.195),n3(0,.9,.45),V(-g,0,0),n3(g*.8,-.2,-.6)),i);return{p,...i}}};

export const leg_ext={name:'leg-extension',fedb:['Leg_Extensions'],es:'Extensión de piernas en máquina',en:'Leg extension',tempo:[1.2,.4,1.9,.3],duration:3.8,primary:['quads'],secondary:[],
  pads:[{o:V(0,.555,.16),u:Z,n:up,len:.50,w:.42,legs:false,clampTo:.10},{o:V(0,.90,-.125),u:n3(0,1,-.21),n:n3(0,.21,1),len:.66,w:.40,legs:false}],
  extra(){const c=[box(.10,.46,.46,M.frame,0,.26,.0),box(.55,.045,.70,M.frame,0,.022,0),rod(V(-.28,.62,.02),V(-.28,.48,.02),.016,M.steel),rod(V(.28,.62,.02),V(.28,.48,.02),.016,M.steel),rod(V(-.28,.48,.02),V(.28,.48,.02),.02,M.frame)];this.arm=rod(V(),V(0,1,0),.02,M.frame);this.roll=rod(V(),V(0,1,0),.052,M.pad);this.cross=rod(V(),V(0,1,0),.02,M.frame);return[...c,this.arm,this.roll,this.cross]},
  camera:{az:58,el:8,d:4.2,at:[0,.70,.18]},
  pose(b,t){const p=rep(t,this.tempo),i={},fl=lerp(92,6,p);body(b,V(0,.645,0),-11,{spine:2,neck:5,headq:4});for(const s of SIDES){const g=sg(s),th=n3(g*.03,-.02,1),a=fl*R,c=V(0,-Math.sin(a),Math.cos(a));const r=legDir(b,s,th,c,6,{pole:up});i['knee'+s]=r.flex;i['lg'+s]=r.short;
      if(s=='L'){const K=r.knee.clone().setX(0),fr=V(0,Math.cos(a),Math.sin(a)),q=r.knee.clone().addScaledVector(c,.365).addScaledVector(fr,.098).setX(0);this.roll.set(q.clone().setX(-.24),q.clone().setX(.24));const e=K.clone().setX(.262);this.arm.set(e,q.clone().setX(.262));this.cross.set(e,V(.262,.48,.18))}}
    both(b,0,(s,g)=>grip(b,s,V(g*.28,.625,.02),up,V(-g,0,0),n3(g*.7,0,-1)),i);return{p,...i}}};

export const leg_curl={name:'lying-leg-curl',fedb:['Lying_Leg_Curls'],es:'Curl femoral tumbado',en:'Lying leg curl',tempo:[1.2,.35,1.9,.35],duration:3.8,primary:['hamstrings'],secondary:['calves'],
  pads:[{o:V(0,.60,.085),u:Z,n:up,len:1.21,w:.40}],
  extra(){this.arm=rod(V(),V(0,1,0),.02,M.frame);this.roll=rod(V(),V(0,1,0),.05,M.pad);return[this.arm,this.roll,rod(V(.26,.575,-.50),V(.26,.45,-.30),.022,M.frame),rod(V(.26,.45,-.30),V(0,.45,-.30),.022,M.frame),rod(V(-.23,.50,.60),V(.23,.50,.60),.016,M.steel)]},
  camera:{az:118,el:13,d:4.8,at:[0,.62,-.16]},
  pose(b,t){const p=rep(t,this.tempo),i={},fl=lerp(5,112,p);body(b,V(0,.715,-.02),90,{spine:-4,neck:-6,headq:-12,scap:0});for(const s of SIDES){const g=sg(s),a=fl*R,th=n3(g*.02,-.045,-1),c=V(0,Math.sin(a),-Math.cos(a));const r=legDir(b,s,th,c,lerp(38,12,p),{pole:dn});i['knee'+s]=r.flex;i['lg'+s]=r.short;if(s=='L'){const ba=V(0,Math.cos(a),Math.sin(a)),q=r.knee.clone().addScaledVector(c,.368).addScaledVector(ba,.098).setX(0);this.roll.set(q.clone().setX(-.24),q.clone().setX(.27));this.arm.set(V(.262,r.knee.y,r.knee.z),q.clone().setX(.262))}}
    both(b,0,(s,g)=>grip(b,s,V(g*.16,.50,.60),X,n3(0,.2,-1),n3(g,-.4,-.1)),i);return{p,...i}}};

export const calf_raise={name:'standing-dumbbell-calf-raise',fedb:['Standing_Dumbbell_Calf_Raise'],es:'Elevación de talones con mancuernas',en:'Standing dumbbell calf raise',tempo:[1.0,.5,1.4,.3],duration:3.2,primary:['calves'],secondary:[],gear:['dumbbell:L','dumbbell:R','block'],opts:{block:{z:.20,h:.07,d:.26}},
  camera:{az:128,el:7,d:4.5,at:[0,.90,.02]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},pitch=lerp(-17,36,p),L=b.leg.L,ball=V(.12,.07+.028,.135);const br=V(0,.028,L.A.z+.125),A=ball.clone().setX(0).add(V(0,L.A.y,L.A.z).sub(br).applyAxisAngle(X,pitch*R));
    body(b,V(0,A.y+(L.a+L.b)*.9965,lerp(.055,.075,p)),1,{spine:-2,neck:2});for(const s of SIDES){const g=sg(s),r=ballFoot(b,s,V(g*.12,ball.y,ball.z),pitch,n3(g*.08,0,1),5);i['knee'+s]=r.flex;i['lg'+s]=r.short}i.heel=pitch;
    both(b,0,(s,g)=>{const x=g*.29,S=jp(b,'upperarm01.'+s);let r=grip(b,s,hang(b,s,x,S.z),Z,V(-g,0,0),bk);const at=hang(b,s,x,S.z);r=grip(b,s,at,Z,V(-g,0,0),bk);dumb(P['dumbbell:'+s],at,Z);return r},i);return{p,...i}}};

export const zercher={name:'zercher-squat',fedb:['Zercher_Squats'],es:'Sentadilla Zercher',en:'Zercher squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','lowerback'],gear:['barbell'],
  camera:{az:44,el:8,d:4.8,at:[0,.80,.08]},
  pose(b,t,P){const p=rep(t,this.tempo),go=()=>squat(b,{shin:lerp(3,36,p),knee:lerp(9,116,p),ax:.215,yaw:20,load:this.rest??=V(0,1.215,.16),mid:lerp(.125,.045,p),t:{spine:-3,neck:lerp(0,-7,p),headq:lerp(0,-7,p),shrug:-2,scap:-6}});let i,bar;for(let k=0;k<(this.fit?1:5);k++){i=go();
    const D=dirs(b),W=(x,y,z)=>D.rt.clone().multiplyScalar(x).addScaledVector(D.up,y).addScaledVector(D.fw,z);bar=V();
    for(const s of SIDES){const g=sg(s),u=W(g*.02,-1,.42).normalize(),f=W(-g*.56,.70,.44).normalize(),r=arc(b,s,u,f,W(g*.5,.6,-.3),W(-g,0,-.2));i['el'+s]=r.flex;i['ar'+s]=r.short;const e=f.clone().sub(u);e.x=0;bar.add(r.elbow.clone().setX(0).addScaledVector(e.normalize(),.100).multiplyScalar(.5))}if(!this.fit){const j=b.ix.spine01;this.rest=bar.clone().sub(b.p[j]).applyQuaternion(b.q[j].clone().invert()).add(b.bones[j].h)}}this.fit=true;
    P.barbell.position.copy(bar);i.barZ=bar.z;i.barY=bar.y;return{p,...i}}};
export {squat as _squat,flat as _flat,pullBar as _pullBar,both as _both};
