import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,legDir,grip,flatHand,arc,reach,overhead,dumb,abd,backPad,benchLegs} from './lib.js';
import {rod,box,M} from './gear.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43,HY=BH+.084;
const FLAT=[{o:V(0,BH,-.28),u:Z,n:up,len:1.24,w:.28}];
const supine=(b,t={})=>body(b,V(0,HY,0),-90,{spine:-3,neck:3,headq:3,scap:14,shrug:-4,...t});
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const SG=(g,a)=>V(g*a[0],a[1],a[2]);

export const bench={name:'barbell-bench-press',fedb:['Barbell_Bench_Press_-_Medium_Grip'],es:'Press de banca con barra',en:'Barbell bench press',tempo:TD,duration:4,primary:['chest'],secondary:['triceps','frontdelt'],gear:['barbell'],pads:FLAT,
  camera:{az:52,el:14,d:4.9,at:[0,.56,-.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};supine(b);benchLegs(b,i);const low=b.world('spine01',V(0,1.295,.172)),S=jp(b,'upperarm01.L'),hi=V(0,overhead(b,'L',.29,S.z+.03),S.z+.03);const bar=mix(hi,low,p);bar.z=lerp(hi.z,low.z,ease(p)*.35+p*.65);
    two(b,i,(s,g)=>grip(b,s,bar.clone().setX(g*.29),X,fw,n3(g*.85,-.45,.62)));P.barbell.position.copy(bar);i.barY=bar.y;i.barZ=bar.z;return{p,...i}}};

export const db_bench={name:'dumbbell-bench-press',fedb:['Dumbbell_Bench_Press'],es:'Press de banca con mancuernas',en:'Dumbbell bench press',tempo:TD,duration:4,primary:['chest'],secondary:['triceps','frontdelt'],gear:['dumbbell:L','dumbbell:R'],pads:FLAT,
  camera:{az:50,el:15,d:4.5,at:[0,.54,-.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};supine(b);benchLegs(b,i);two(b,i,(s,g)=>{const u=mix(SG(g,[.06,1,.10]),SG(g,[.80,-.34,.50]),p),r=arc(b,s,u,SG(g,[lerp(-.06,.04,p),1,0]),X,fw);dumb(P['dumbbell:'+s],r.at,X);return r});return{p,...i}}};

const IL=-52,IH=V(0,.53,0);
export const incline={name:'incline-dumbbell-press',fedb:['Incline_Dumbbell_Press'],es:'Press inclinado con mancuernas',en:'Incline dumbbell press',tempo:TD,duration:4,primary:['chest','frontdelt'],secondary:['triceps'],gear:['dumbbell:L','dumbbell:R'],
  pads:[{...backPad(IH,IL,.82,.03),legs:[.25]},{o:V(0,.445,.10),u:Z,n:up,len:.34,w:.28,legs:[-.1]}],
  camera:{az:48,el:10,d:4.8,at:[0,.80,-.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,IH,IL,{spine:-2,neck:5,headq:5,scap:14,shrug:-4});benchLegs(b,i,{z:.42,x:.20});two(b,i,(s,g)=>{const u=mix(SG(g,[.08,1,.06]),SG(g,[.84,-.50,.22]),p),r=arc(b,s,u,SG(g,[lerp(-.07,.02,p),1,0]),X,fw);dumb(P['dumbbell:'+s],r.at,X);return r});return{p,...i}}};

export const flyes={name:'dumbbell-fly',fedb:['Dumbbell_Flyes'],es:'Aperturas con mancuernas',en:'Dumbbell fly',tempo:TD,duration:4,primary:['chest'],secondary:['frontdelt'],gear:['dumbbell:L','dumbbell:R'],pads:FLAT,
  camera:{az:38,el:16,d:4.7,at:[0,.56,-.16]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};supine(b);benchLegs(b,i);const a=lerp(8,93,p),e=24;two(b,i,(s,g)=>{const ua=a*R,fa=(a-e)*R,r=arc(b,s,V(g*Math.sin(ua),Math.cos(ua),lerp(.06,.14,p)),V(g*Math.sin(fa),Math.cos(fa),lerp(.06,.10,p)),Z,V(-g*Math.cos(fa),Math.sin(fa),0));dumb(P['dumbbell:'+s],r.at,Z);return r});return{p,...i}}};

export const ohp={name:'standing-military-press',fedb:['Standing_Military_Press'],es:'Press militar de pie',en:'Standing military press',tempo:T,duration:4,primary:['frontdelt','sidedelt'],secondary:['triceps'],gear:['barbell'],
  camera:{az:38,el:5,d:6.0,at:[0,1.16,.03]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,z:-.02,t:{spine:-3,neck:lerp(-3,2,p),headq:lerp(-8*(1-p),0,p),shrug:lerp(0,8,sm(.6,1,p)),scap:4}});const low=b.world('spine01',V(0,1.475,.150)),hy=overhead(b,'L',.275,.035);const y=lerp(low.y,hy,p),z=lerp(low.z+.012*Math.sin(Math.PI*clamp(p*1.6)),.035,sm(.50,1,p));
    two(b,i,(s,g)=>grip(b,s,V(g*.275,y,z),X,fw,n3(g*.45,-.75,lerp(.35,-.1,p))));P.barbell.position.set(0,y,z);i.barY=y;i.barZ=z;return{p,...i}}};

const SL=-9,SH=V(0,.545,0);
export const db_press={name:'seated-dumbbell-shoulder-press',fedb:['Dumbbell_Shoulder_Press'],es:'Press de hombros con mancuernas sentado',en:'Seated dumbbell shoulder press',tempo:T,duration:4,primary:['frontdelt','sidedelt'],secondary:['triceps'],gear:['dumbbell:L','dumbbell:R'],
  pads:[{...backPad(SH,SL,.72,.02),legs:false},{o:V(0,.455,.10),u:Z,n:up,len:.42,w:.30,legs:[-.28,.28]}],extra(){return[rod(V(0,.40,-.12),V(0,.95,-.215),.022,M.frame)]},
  camera:{az:38,el:6,d:4.9,at:[0,.92,.03]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,SH,SL,{spine:0,neck:4,headq:4,scap:8,shrug:lerp(-3,6,p)});benchLegs(b,i,{z:.44,x:.20});two(b,i,(s,g)=>{const r=arc(b,s,mix(SG(g,[.80,-.62,.28]),SG(g,[.20,1,.12]),p),SG(g,[lerp(.02,-.17,p),1,0]),X,fw);dumb(P['dumbbell:'+s],r.at,X);return r});return{p,...i}}};

export const lateral={name:'dumbbell-lateral-raise',fedb:['Side_Lateral_Raise'],es:'Elevaciones laterales',en:'Dumbbell lateral raise',tempo:T,duration:4,primary:['sidedelt'],secondary:['traps'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:24,el:5,d:4.5,at:[0,.90,.03]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:6}});const a=lerp(11,87,p)*R;two(b,i,(s,g)=>{const u=V(g*Math.sin(a),-Math.cos(a),lerp(.02,.22,p)),f=V(g*Math.sin(a-.02),-Math.cos(a-.02),lerp(.20,.42,p)),ax=mix(Z,SG(g,[-.36,0,1]),p).normalize(),r=arc(b,s,u,f,ax,V(-g*Math.cos(a),-Math.sin(a),0),{pole:bk});dumb(P['dumbbell:'+s],r.at,ax);return r});return{p,...i}}};

export const front_raise={name:'dumbbell-front-raise',fedb:['Front_Two-Dumbbell_Raise'],es:'Elevaciones frontales con mancuernas',en:'Dumbbell front raise',tempo:T,duration:4,primary:['frontdelt'],secondary:['sidedelt'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:52,el:5,d:4.5,at:[0,.90,.15]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:2}});const a=lerp(16,94,p),e=9;two(b,i,(s,g)=>{const u=V(g*lerp(.08,.0,p),-Math.cos(a*R),Math.sin(a*R)),fa=(a+e)*R,r=arc(b,s,u,V(g*.0,-Math.cos(fa),Math.sin(fa)),X,V(0,-Math.sin(fa),-Math.cos(fa)),{pole:bk});dumb(P['dumbbell:'+s],r.at,X);return r});return{p,...i}}};

export const dips={name:'triceps-dip',fedb:['Dips_-_Triceps_Version','Parallel_Bar_Dip'],es:'Fondos en paralelas (tríceps)',en:'Triceps dip',tempo:TD,duration:4,primary:['triceps'],secondary:['chest','frontdelt'],gear:['dip_bars'],opts:{dip_bars:{y:1.12,x:.27}},
  camera:{az:52,el:6,d:5.0,at:[0,1.02,.0]},
  pose(b,t){const p=rep(t,this.tempo),i={},lean=lerp(3,14,p),o={spine:-2,neck:lerp(0,-5,p),headq:lerp(0,-5,p),shrug:lerp(-6,0,p),scap:lerp(4,10,p)};body(b,V(),lean,o);const S0=reach(b,'L',V(.1,-1,lerp(0,-1.2,p))),want=V(0,lerp(1.12+.612,1.12+.365,p),lerp(.02,.15,p));body(b,V(0,want.y-S0.y,want.z-S0.z),lean,o);
    two(b,i,(s,g)=>grip(b,s,V(g*.27,1.12,0),Z,V(-g,0,0),n3(g*.18,.1,-1)));for(const s of SIDES){const g=sg(s),r=legDir(b,s,n3(g*.02,-1,lerp(.14,.06,p)),n3(-g*.10,-.28,-1),30);i['knee'+s]=r.flex;i['lg'+s]=r.short}return{p,...i}}};

export const pushdown={name:'triceps-pushdown',fedb:['Triceps_Pushdown'],es:'Extensión de tríceps en polea',en:'Triceps pushdown',tempo:T,duration:4,primary:['triceps'],secondary:[],gear:['short_bar','tower','cable'],opts:{tower:{z:.92,y:2.02,reach:.50,h:2.15}},
  camera:{az:-112,el:6,d:5.6,at:[0,1.05,.28]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{lean:9,info:i,y:.95,t:{spine:-2,neck:-3,headq:-2,shrug:-6,scap:2}});const a=lerp(108,16,p)*R;const at=two(b,i,(s,g)=>arc(b,s,V(g*.10,-1,.10),V(-g*.12,-Math.cos(a),Math.sin(a)),X,V(0,-Math.sin(a),-Math.cos(a)),{pole:bk}));at.x=0;P.short_bar.position.copy(at);P.cable.set(at,P.tower.pulley);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const oh_ext={name:'standing-dumbbell-triceps-extension',fedb:['Standing_Dumbbell_Triceps_Extension'],es:'Extensión de tríceps por encima de la cabeza',en:'Standing dumbbell triceps extension',tempo:TD,duration:4,primary:['triceps'],secondary:[],gear:['dumbbell'],
  camera:{az:112,el:7,d:5.7,at:[0,1.12,-.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{spine:-2,neck:4,headq:4,shrug:8,scap:-6}});const a=lerp(-6,112,p)*R,ws={};let C=V();
    for(const s of SIDES){const g=sg(s);const S=reach(b,s,n3(g*.02,1,.06));const E=S.clone().addScaledVector(n3(g*.02,1,.06),b.arm[s].a);const f=V(0,Math.cos(a),-Math.sin(a));ws[s]=E.clone().setX(0).addScaledVector(f,Math.sqrt(b.arm[s].b**2-(Math.abs(E.x)-.075)**2)*.995)}
    const W=ws.L.clone().add(ws.R).multiplyScalar(.5),tilt=lerp(.55,.12,p),d0=n3(0,tilt,-1),D=V(0,1,tilt).normalize();C=W.clone().addScaledVector(d0,.085).addScaledVector(D,.024);
    two(b,i,(s,g)=>flatHand(b,s,C.clone().setX(g*.038),SG(g,[-.55,d0.y,d0.z]),D,n3(g*.12,lerp(.3,1,p),1)));dumb(P.dumbbell,C.clone().addScaledVector(D,-.066),D);return{p,...i}}};

export const skull={name:'skull-crusher',fedb:['Lying_Triceps_Press'],es:'Rompecráneos (press francés tumbado)',en:'Skull crusher (lying triceps extension)',tempo:TD,duration:4,primary:['triceps'],secondary:['forearm'],gear:['bar_small'],pads:FLAT,
  camera:{az:62,el:12,d:4.8,at:[0,.62,-.22]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};supine(b,{scap:2,shrug:2});benchLegs(b,i);const a=lerp(14,121,p)*R;const at=two(b,i,(s,g)=>arc(b,s,V(g*.03,1,lerp(-.10,.10,p)),V(-g*.05,Math.cos(a),-Math.sin(a)),X,V(0,Math.sin(a),Math.cos(a)),{pole:fw}));at.x=0;P.bar_small.position.copy(at);i.barY=at.y;i.barZ=at.z;return{p,...i}}};
