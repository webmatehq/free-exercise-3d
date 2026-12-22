// Third batch.
import {V,rot,lerp,ease,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,feet,stand,hipFrom,legDir,legTo,grip,flatHand,arc,reach,hang,overhead,dumb,abd} from './lib.js';
import {_squat as squat,_pullBar as pullBar,_both as both} from './ex_legs.js';
import {pushup} from './ex_base.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1);
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const SG=(g,a)=>V(g*a[0],a[1],a[2]);

export const reverse_curl={name:'reverse-barbell-curl',fedb:['Reverse_Barbell_Curl'],es:'Curl inverso con barra',en:'Reverse barbell curl',tempo:T,duration:4,primary:['brachioradialis','biceps'],secondary:['forearm'],gear:['bar_small'],camera:{az:34,el:6,d:4.6,at:[0,.92,.06]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{info:i,t:{shrug:-5,scap:8}});const a=lerp(22,124,p)*R;const at=two(b,i,(s,g)=>arc(b,s,V(g*.02,-1,.16),V(g*lerp(.07,.0,p),-Math.cos(a),Math.sin(a)),X,V(0,-Math.sin(a),-Math.cos(a)),{pole:bk}));at.x=0;P.bar_small.position.copy(at);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const upright_row={name:'barbell-upright-row',fedb:['Upright_Barbell_Row'],es:'Remo al mentón con barra',en:'Barbell upright row',tempo:T,duration:4,primary:['sidedelt','traps'],secondary:['frontdelt','biceps'],gear:['bar_small'],camera:{az:36,el:6,d:4.6,at:[0,1.00,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),q=sm(0,1,p),i={};stand(b,{info:i,t:{shrug:lerp(-6,4,p),scap:lerp(6,-2,p)}});
    const at=two(b,i,(s,g)=>{const u=mix(n3(g*.07,-1,.26),n3(g*.93,this.uy??.16,.18),q).normalize(),f=mix(n3(-g*.02,-1,.32),n3(-g*.82,-.36,.26),q).normalize();return arc(b,s,u,f,X,mix(bk,n3(0,-.45,-1),q).normalize(),{pole:SG(g,[1,0,-.3])})});at.x=0;P.bar_small.position.copy(at);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const close_pushup={...pushup,name:'close-grip-push-up',fedb:['Push-Ups_-_Close_Triceps_Position'],es:'Flexiones con agarre cerrado',en:'Close-grip push-up',primary:['triceps','chest'],secondary:['frontdelt'],handX:.13,poleX:.2,
  camera:{az:40,el:9,d:4.75,at:[0,.27,-.02],fov:26}};

export const straight_pulldown={name:'straight-arm-pulldown',fedb:['Straight-Arm_Pulldown'],es:'Pullover en polea con brazos rectos',en:'Straight-arm pulldown',tempo:T,duration:4,primary:['lats'],secondary:['triceps','reardelt'],gear:['lat_bar','tower','cable'],opts:{tower:{z:.98,y:2.02,reach:.50,h:2.15}},
  camera:{az:-112,el:6,d:5.8,at:[0,1.10,.28]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};stand(b,{lean:22,info:i,y:.95,z:-.05,t:{spine:-3,neck:-4,headq:-3,shrug:lerp(4,-6,p),scap:lerp(-4,10,p)}});const a=lerp(122,14,p)*R,e=.14;
    const at=two(b,i,(s,g)=>arc(b,s,V(g*.10,-Math.cos(a),Math.sin(a)),V(g*.10,-Math.cos(a+e),Math.sin(a+e)),X,V(0,-Math.sin(a+e),-Math.cos(a+e)),{pole:bk}));at.x=0;P.lat_bar.position.copy(at);P.cable.set(at,P.tower.pulley);i.barY=at.y;i.barZ=at.z;return{p,...i}}};

export const db_squat={name:'dumbbell-squat',fedb:['Dumbbell_Squat'],es:'Sentadilla con mancuernas',en:'Dumbbell squat',tempo:TD,duration:4,primary:['quads','glutes'],secondary:['hamstrings','adductors'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:50,el:7,d:4.6,at:[0,.84,.05]},
  pose(b,t,P){const p=rep(t,this.tempo),i=squat(b,{shin:lerp(2,30,p),knee:lerp(4,108,p),ax:.15,yaw:10,load:V(0,1.20,lerp(.09,.17,p)),t:{spine:-3,neck:lerp(1,-8,p),headq:lerp(0,-8,p),scap:8,shrug:-4}});
    both(b,0,(s,g)=>{const S=jp(b,'upperarm01.'+s),at=hang(b,s,g*.315,S.z-.01),r=grip(b,s,at,Z,V(-g,0,0),bk);dumb(P['dumbbell:'+s],at,Z);return r},i);return{p,...i}}};

export const superman={name:'superman',fedb:['Superman'],es:'Superman',en:'Superman',tempo:[1.0,.8,1.2,.6],duration:3.6,primary:['lowerback','glutes'],secondary:['hamstrings','reardelt'],gear:['mat'],camera:{az:62,el:10,d:5.0,at:[0,.24,.15]},
  pose(b,t){b.floor=.012;const p=rep(t,this.tempo),i={};body(b,V(0,this.hy??.115,0),90,{spine:lerp(0,-9,p),upper:lerp(0,-10,p),neck:lerp(-2,-8,p),headq:lerp(-4,-6,p),scap:lerp(4,8,p),shrug:2});
    const D=dirs(b),la=lerp(4,16,p)*R;for(const s of SIDES){const g=sg(s),d=V(g*.04,Math.sin(la),-Math.cos(la)),r=legDir(b,s,d,d.clone().add(V(0,.03,0)).normalize(),55,{pole:dn});i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const aa=lerp(6,22,p)*R;two(b,i,(s,g)=>{const u=V(g*.22,Math.sin(aa),Math.cos(aa)).normalize();return arc(b,s,u,u,u.clone().cross(dn).normalize(),dn,{pole:up})});return{p,...i}}};
