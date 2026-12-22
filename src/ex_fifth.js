// Fifth batch.
import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,hipFrom,legDir,legTo,grip,flatHand,arc,reach,hang,dumb,abd} from './lib.js';
import {_squat as squat,_both as both} from './ex_legs.js';
import {db_press} from './ex_push.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43;
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const SG=(g,a)=>V(g*a[0],a[1],a[2]);
const path=(p,pts)=>{const n=pts.length-1,x=clamp(p)*n,k=Math.min(n-1,Math.floor(x)),f=x-k;return mix(pts[k],pts[k+1],f).normalize()};

export const arnold={...db_press,name:'arnold-dumbbell-press',fedb:['Arnold_Dumbbell_Press'],es:'Press Arnold con mancuernas',en:'Arnold dumbbell press',tempo:[1.9,.3,2.1,.5],duration:4.8,
  pose(b,t,P){const info=db_press.pose.call(this,b,t,P),p=info.p,i={...info};
    two(b,i,(s,g)=>{const u=path(p,[n3(g*.30,-.62,.72),n3(g*.85,-.55,.30),n3(g*.20,1,.12)]),f=path(p,[n3(-g*.06,1,-.16),SG(g,[.02,1,0]),SG(g,[-.17,1,0])]),th=Math.PI*(.5-.5*Math.cos(Math.PI*clamp(p/.8))),palm=V(-g*Math.sin(th),0,-Math.cos(th)),ax=f.clone().cross(palm).normalize();
      const r=arc(b,s,u,f,ax,palm,{pole:SG(g,[1,-.3,-.2])});dumb(P['dumbbell:'+s],r.at,ax);return r});return i}};

export const goblet={name:'goblet-squat',fedb:['Goblet_Squat'],es:'Sentadilla goblet',en:'Goblet squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','adductors','abs'],gear:['dumbbell'],
  camera:{az:50,el:7,d:4.6,at:[0,.84,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i=squat(b,{shin:lerp(2,30,p),knee:lerp(4,108,p),ax:.17,yaw:14,load:V(0,1.20,lerp(.09,.17,p)),t:{spine:-3,neck:lerp(1,-6,p),headq:lerp(0,-6,p),scap:8,shrug:-3}});
    const c=b.world('spine01',V(0,1.22,.25)),U=dirs(b).up,F=dirs(b).fw;dumb(P.dumbbell,c,U);
    both(b,0,(s,g)=>flatHand(b,s,c.clone().addScaledVector(U,.035).addScaledVector(X,g*.045).addScaledVector(F,-.01),n3(-g*.75,.15,.6).addScaledVector(U,.2),U,n3(g,-.8,-.2)),i);return{p,...i}}};

export const step_up={name:'dumbbell-step-up',fedb:['Dumbbell_Step_Ups'],es:'Subida al banco con mancuernas',en:'Dumbbell step-up',tempo:[2.4,.4,2.4,.4],duration:5.6,primary:['quads','glutes'],secondary:['hamstrings','calves'],gear:['dumbbell:L','dumbbell:R'],
  pads:[{o:V(0,BH,.34),u:X,n:up,len:1.0,w:.36}],camera:{az:62,el:6,d:5.4,at:[0,1.15,.12]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},A=b.leg.L.A.y,q=sm(0,.9,p),k=sm(0,1,p);body(b,V(.01,lerp(.93,BH+.955,q),lerp(.0,.30,q)),lerp(12,1,q),{spine:-2,neck:lerp(-2,2,q),headq:lerp(-3,2,q),scap:8,shrug:-4});
    const r1=b.solveLeg('L',V(.10,BH+A,.32),rot(Y,4),n3(.05,.05,1));b.toes('L');const R0=V(-.11,A,-.07),R1=V(-.11,BH+A,.30),ra=V(-.11,lerp(A,BH+A,sm(0,.7,k))+.14*Math.sin(Math.PI*k),lerp(R0.z,R1.z,sm(.45,1,k)));const r2=b.solveLeg('R',ra,rot(X,lerp(0,-22,Math.sin(Math.PI*k))).multiply(rot(Y,-4)),n3(-.05,.05,1));b.toes('R');
    Object.assign(i,{kneeL:r1.flex,kneeR:r2.flex,lgL:r1.short,lgR:r2.short});
    two(b,i,(s,g)=>{const S=jp(b,'upperarm01.'+s),at=hang(b,s,g*.30,S.z),r=grip(b,s,at,Z,V(-g,0,0),bk);dumb(P['dumbbell:'+s],at,Z);return r});return{p,...i}}};

export const glute_kick={name:'glute-kickback',fedb:['Glute_Kickback'],es:'Patada de glúteo en cuadrupedia',en:'Glute kickback',tempo:[1.0,.5,1.2,.5],duration:3.2,primary:['glutes'],secondary:['hamstrings'],gear:['mat'],camera:{az:70,el:10,d:5.0,at:[0,.40,-.05]},
  pose(b,t){b.floor=.012;const p=rep(t,this.tempo),i={},hz=-.28,lean=this.lean??82;body(b,V(0,this.hy??.50,hz),lean,{spine:lerp(0,-3,p),neck:-8,headq:-6,scap:2,shrug:0});
    const H=jp(b,'upperleg01.L'),Lg=b.leg.L;for(const s of SIDES){const g=sg(s),Hs=jp(b,'upperleg01.'+s);let th,sh;
      if(s=='L'){const K=V(g*.11,.06,Hs.z+.02);th=K.clone().sub(Hs).normalize();sh=n3(0,.02,-1)}else{const a=lerp(4,105,p)*R;th=V(g*.03,-Math.cos(a),-Math.sin(a)).normalize();const c=a+Math.PI/2;sh=V(0,-Math.cos(c)*.97,-Math.sin(c)).normalize()}
      const r=legDir(b,s,th,sh,s=='L'?60:lerp(55,20,p),{pole:s=='L'?fw:mix(fw,up,p)});i['knee'+s]=r.flex;i['lg'+s]=r.short}
    two(b,i,(s,g)=>{const S=jp(b,'upperarm01.'+s);return flatHand(b,s,V(g*.17,.026,S.z+.02),n3(g*.05,0,1),dn,bk)});return{p,...i}}};

export const oh_rope={name:'cable-rope-overhead-triceps-extension',fedb:['Cable_Rope_Overhead_Triceps_Extension'],es:'Extensión de tríceps sobre la cabeza en polea',en:'Cable rope overhead triceps extension',tempo:T,duration:4,primary:['triceps'],secondary:[],gear:['rope','tower','cable'],opts:{tower:{z:-1.25,y:1.30,reach:.04,h:2.15}},
  camera:{az:70,el:6,d:5.4,at:[0,1.10,-.10]},
  pose(b,t,P){const p=rep(t,this.tempo),i={},at={},ax={};stand(b,{lean:28,info:i,t:{spine:-2,neck:-4,headq:-2,shrug:4,scap:-4}});const a=lerp(150,55,p)*R;
    two(b,i,(s,g)=>{const D=dirs(b),u=D.up.clone().addScaledVector(D.fw,.10).addScaledVector(X,g*.14).normalize(),f=V(-g*.06,-Math.cos(a),-Math.sin(a)).normalize();ax[s]=V(0,-Math.sin(a),Math.cos(a));const r=arc(b,s,u,f,ax[s],V(-g,0,0),{pole:SG(g,[.3,0,1])});at[s]=r.at;return r});
    const m=at.L.clone().add(at.R).multiplyScalar(.5).setX(0),pu=P.tower.pulley,ap=m.clone().addScaledVector(pu.clone().sub(m).normalize(),.16);for(const[s,r,kn]of[['L','a','ka'],['R','b','kb']]){const e=at[s].clone().addScaledVector(ax[s],.075);P.rope[r].set(ap,at[s]);P.rope[r+'2'].set(at[s].clone().addScaledVector(ax[s],-.012),e);P.rope[kn].position.copy(e)}P.cable.set(ap,pu);return{p,...i}}};
