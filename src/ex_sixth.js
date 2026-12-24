// Sixth batch: the ones left over from the list.
import {V,rot,lerp,clamp,X,Y,Z,R,SIDES,sg,sm,rep,T,TD,n3,mix,jp,body,dirs,stand,legTo,grip,flatHand,arc,reach,dumb,abd,benchLegs} from './lib.js';
const up=V(0,1,0),dn=V(0,-1,0),fw=V(0,0,1),bk=V(0,0,-1),BH=.43,HY=BH+.084,G=.012;
const two=(b,i,fn)=>{let at=V();for(const s of SIDES){const r=fn(s,sg(s));i['el'+s]=r.flex;i['ar'+s]=r.short;i['abd'+s]=abd(b,s,r);if(r.at)at.add(r.at)}return at.multiplyScalar(.5)};
const SG=(g,a)=>V(g*a[0],a[1],a[2]);

// standing between two low pulleys, each hand holds the cable of the opposite side
const TW=g=>({x:g*.80,y:.14,z:g>0?.30:.36,reach:.04,h:2.1});
export const cable_lateral={name:'cable-lateral-raise',fedb:['Cable_Seated_Lateral_Raise'],es:'Elevación lateral en polea',en:'Cable lateral raise',tempo:T,duration:4,primary:['sidedelt'],secondary:['traps','frontdelt'],
  gear:['tower:L','tower:R','cable:L','cable:R','handle:L','handle:R'],opts:{'tower:L':TW(1),'tower:R':TW(-1)},
  camera:{az:20,el:6,d:5.6,at:[0,.92,.08]},
  pose(b,t,P){const p=rep(t,this.tempo),q=sm(0,1,p),i={};stand(b,{lean:4,info:i,t:{shrug:-5,scap:6}});
    two(b,i,(s,g)=>{const a=lerp(3,88,p)*R,e=lerp(-14,-3,p)*R,u=V(g*Math.sin(a),-Math.cos(a),lerp(.30,.26,p)).normalize(),f=V(g*Math.sin(a+e),-Math.cos(a+e),lerp(.42,.34,p)).normalize(),palm=mix(n3(g*.2,0,-1),n3(0,-1,-.1),p).normalize(),ax=f.clone().cross(palm).normalize();
      const r=arc(b,s,u,f,ax,palm,{pole:SG(g,[.2,-.2,-1])});const h=P['handle:'+s];dumb(h,r.at,ax);const o=s=='L'?'R':'L';P['cable:'+s].set(r.at,P['tower:'+o].pulley);return r});return{p,...i}}};

// lying on the bench, both palms pressed under the top plate of one dumbbell
const FLAT=[{o:V(0,BH,-.20),u:Z,n:up,len:1.24,w:.28}];
export const db_pullover={name:'dumbbell-pullover',fedb:['Bent-Arm_Dumbbell_Pullover','Straight-Arm_Dumbbell_Pullover'],es:'Pullover con mancuerna',en:'Dumbbell pullover',tempo:TD,duration:4,primary:['lats','chest'],secondary:['triceps','frontdelt'],gear:['dumbbell'],pads:FLAT,
  camera:{az:62,el:12,d:4.9,at:[0,.66,-.25]},
  pose(b,t,P){const p=rep(t,this.tempo),i={};body(b,V(0,HY,.10),-90,{spine:-3,neck:3,headq:3,scap:lerp(10,2,p),shrug:lerp(-4,8,p)});benchLegs(b,i,{z:.50,x:.22});
    const a=lerp(4,this.amax??74,p)*R,D=V(0,Math.cos(a),-Math.sin(a)),S=jp(b,'upperarm01.L'),P0=V(0,S.y,S.z).addScaledVector(D,this.len??.585),W=D.clone().cross(X);
    two(b,i,(s,g)=>{const r=flatHand(b,s,P0.clone().addScaledVector(X,g*.042),X.clone().multiplyScalar(-g*.55).addScaledVector(W,-.85),D,SG(g,[1,-.2,.2]));return r});
    dumb(P.dumbbell,P0.clone().addScaledVector(D,-.083),D);i.dbY=P0.y;return{p,...i}}};

// push-up top position, knees driven towards the chest one after the other
export const mountain_climber={name:'mountain-climber',fedb:['Mountain_Climbers'],es:'Escaladores',en:'Mountain climber',duration:2.4,primary:['quads','abs'],secondary:['hipflexors','frontdelt','chest'],gear:['mat'],
  camera:{az:68,el:8,d:5.0,at:[0,.32,-.05]},
  pose(b,t){b.floor=G;const i={},L=b.leg.L,ang=this.ang??18.2,lean=90-ang,q=rot(X,lean),ball=V(0,G+.035,-.86);
    const ank=ball.clone().add(V(0,Math.cos(ang*.35*R)*.118,-Math.sin((ang*.35+8)*R)*.118)),hip=ank.clone().add(V(0,(L.a+L.b)*.9975,0).applyQuaternion(q));
    const c0=Math.cos(2*Math.PI*t/this.duration),c=c0*(1.5-.5*c0*c0),u=1-c*c,rise=this.rise??.19;const o={spine:1,neck:0,headq:-6,scap:-6,shrug:0},h1=hip.clone().add(V(0,rise*u,0)),l1=lean+rise*u/.5/R;body(b,hip,lean,o);const S0=jp(b,'upperarm01.L');body(b,h1,l1,o);h1.add(S0.sub(jp(b,'upperarm01.L')).setX(0));body(b,h1,l1,o);
    for(const s of SIDES){const g=sg(s),k=s=='L'?.5+.5*c:.5-.5*c,A0=V(g*.09,ank.y+.004,ank.z+.02),A1=V(g*.11,G+(this.ay??.13),hip.z+(this.az??-.04)),a=mix(A0,A1,k);a.y+=(this.lift??.07)*Math.sin(Math.PI*k);
      const r=b.solveLeg(s,a,rot(X,lerp(84,78,k)),mix(n3(0,-1,.2),n3(0,-.25,1),sm(0,.5,k)).normalize());b.toes(s,rot(X,lerp(-80,-15,sm(0,.5,k))));i['knee'+s]=r.flex;i['lg'+s]=r.short;i['kneeY'+s]=r.knee.y}
    for(const s of SIDES){const g=sg(s),a=b.solveArm(s,V(g*.27,G+.004,this.hz??.53),b.handQ(s,n3(-g*.03,0,1),dn),n3(g*.75,.15,-.75),{flat:true});i['as'+s]=a.short}
    return{p:0,...i}}};

// side plank on the right forearm, elbow under the shoulder, body in one straight line
export const side_plank={name:'side-plank',fedb:['Side_Bridge'],es:'Plancha lateral',en:'Side plank',still:true,duration:3,primary:['obliques','abs'],secondary:['sidedelt','glutes'],gear:['mat'],
  camera:{az:72,el:6,d:5.2,at:[0,.36,-.05]},
  pose(b,t){b.floor=G;const p=.5-.5*Math.cos(t/3*2*Math.PI),i={},L=b.leg.L,A=b.arm.R,len=(L.a+L.b)*.997,o=a=>({spine:lerp(1,0,p),neck:0,headq:0,scap:-4,shrug:lerp(-2,0,p),spin:90});
    const at=(a,h)=>{body(b,h,90-a,o(a));const d=Y.clone().applyQuaternion(b.q[0]).negate(),Hr=jp(b,'upperleg01.R').addScaledVector(d,len),S=reach(b,'R',dn);return{Hr,S}};
    const want=A.a+.035-(this.ay??.05);let lo=0,hi=45;for(let k=0;k<18;k++){const m=(lo+hi)/2,{Hr,S}=at(m,V());(S.y-Hr.y)<want?lo=m:hi=m}
    const a=(lo+hi)/2+lerp(0,.6,p);let {Hr,S}=at(a,V());const h=V(0,G+A.a+.035-S.y,-.05);({Hr,S}=at(a,h));i.ang=a;
    const d=Y.clone().applyQuaternion(b.q[0]).negate(),F=Z.clone().applyQuaternion(b.q[0]);
    const side=X.clone().applyQuaternion(b.q[0]),AR=jp(b,'upperleg01.R').addScaledVector(d,len);for(const s of SIDES){const r=legTo(b,s,s=='R'?AR:AR.clone().addScaledVector(side,this.stack??.10).addScaledVector(d,-.01),F,6);i['knee'+s]=r.flex;i['lg'+s]=r.short}
    const E=V(S.x,G+.035,S.z);const r=flatHand(b,'R',E.clone().addScaledVector(X,A.b+.06).setY(G+.016),X,dn,n3(-1,-1,0));i.arR=r.short;
    const HL=jp(b,'upperleg01.L').addScaledVector(side,this.hx??.05).addScaledVector(d,-(this.hy??.06)).addScaledVector(F,this.hz??-.01),l=flatHand(b,'L',HL,F.clone().multiplyScalar(.45).addScaledVector(d,.9),side.clone().negate(),F.clone().negate().addScaledVector(side,.6));i.arL=l.short;return{p,...i}}};
