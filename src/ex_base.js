import {V,rot,lerp,ease,clamp} from './body.js';
const R=Math.PI/180,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
// phase 0 (start) -> 1 (end range) -> 0, with holds
function rep(t,[a,hold1,b,hold2]){t%=a+hold1+b+hold2;if(t<a)return ease(t/a);t-=a;if(t<hold1)return 1;t-=hold1;if(t<b)return 1-ease(t/b);return 0}
const sgn=s=>s=='L'?1:-1, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};

export const squat={name:'barbell-back-squat',tempo:[1.9,.25,1.35,.5],duration:4,primary:['quads','glutes'],secondary:['hamstrings','lowerback','adductors'],gear:['barbell'],
  camera:{az:50,el:8,d:4.75,at:[0,.84,.02],fov:26},
  pose(b,t,props){const p=rep(t,this.tempo),L=b.leg.L,yaw=15;
    // sagittal targets: shin leans 33 deg, knee ends at 125 deg flexion
    const shin=lerp(7,35,p)*R,knee=lerp(6,127,p)*R,th=knee-shin,ax=.185;
    const fwd=L.b*Math.sin(shin)-L.a*Math.sin(th),up=L.b*Math.cos(shin)+L.a*Math.cos(th);
    const hipY=L.A.y+up*.997,hipZ=-.03+fwd*Math.cos(yaw*R);
    const root=b.R('root'),off=L.H.clone().sub(root);off.x=0;
    const mid=-.03+.075; // middle of the foot
    const barRest=V(0,1.482,-.070);
    const place=lean=>{const o=off.clone().applyAxisAngle(X,lean*R);b.torso({pos:V(0,hipY-o.y,hipZ-o.z),lean,spine:-3,neck:lerp(0,-12,p),headq:lerp(0,-12,p),shrug:5,scap:14,armLift:0});return b.world('spine01',barRest)};
    let lo=-5,hi=60;for(let i=0;i<24;i++){const m=(lo+hi)/2;place(m).z<mid?lo=m:hi=m}
    const lean=(lo+hi)/2,bar=place(lean);const info={p,lean};
    for(const s of['L','R']){const g=sgn(s),fq=rot(Y,g*yaw);const r=b.solveLeg(s,V(g*ax,L.A.y,-.03),fq,V(g*Math.sin((yaw+6)*R),0,Math.cos(yaw*R)));b.toes(s);
      info['knee'+s]=r.flex;info['hipY'+s]=r.hip.y;info['kneeY'+s]=r.knee.y;info.shin=Math.atan2(r.knee.z-r.ankle.z,r.knee.y-r.ankle.y)/R;info['ks'+s]=r.short;
      const tq=rot(X,lean),fw=Z.clone().applyQuaternion(tq),upv=Y.clone().applyQuaternion(tq);
      const dir=upv.clone().multiplyScalar(.93).addScaledVector(fw,-.25).addScaledVector(X,g*.12).normalize();
      const palm=fw.clone().addScaledVector(dir,-fw.dot(dir)).normalize();
      const a=b.solveArm(s,bar.clone().add(V(g*.40,0,0)),b.handQ(s,dir,palm),upv.clone().negate().addScaledVector(fw,-.55).addScaledVector(X,g*.25).normalize(),{curl:.95});info['elb'+s]=a.flex;info['as'+s]=a.short}
    props.barbell.position.copy(bar);info.barZ=bar.z;info.mid=mid;return info}};

export const curl={name:'dumbbell-biceps-curl',tempo:[1.35,.25,1.9,.5],duration:4,primary:['biceps'],secondary:['brachioradialis'],gear:['dumbbell:L','dumbbell:R'],
  camera:{az:34,el:6,d:4.35,at:[0,.90,.05],fov:26},
  pose(b,t,props){const p=rep(t,this.tempo),L=b.leg.L,A=b.arm.L;
    const root=b.R('root');b.torso({pos:V(0,root.y-.006,0),lean:0,spine:-2,neck:3,scap:8,shrug:-5,armLift:-14});
    const info={p};const fl=lerp(8,135,p),sup=smooth(.22,.62,p);
    for(const s of['L','R']){const g=sgn(s);const r=b.solveLeg(s,V(g*.135,L.A.y,.004),rot(Y,g*10),V(g*.17,0,1).normalize());b.toes(s);info.ks=r.short;
      b.fk('upperarm01.'+s);const S=b.p[b.ix['upperarm01.'+s]].clone();
      const out=V(g*.02,-1,lerp(-.03,.05,p)).normalize(),E=S.clone().addScaledVector(out,A.a);
      const carry=g*lerp(.30,.01,p),f=V(carry,-Math.cos(fl*R),Math.sin(fl*R)).normalize();
      // palm: inwards when neutral, turns up (towards the shoulder) when supinated
      const inn=V(-g,0,0);inn.addScaledVector(f,-inn.dot(f)).normalize();const upn=f.clone().cross(inn);if(upn.dot(V(0,Math.sin(fl*R),Math.cos(fl*R)))<0)upn.negate();
      const an=sup*86*R,palm=inn.clone().multiplyScalar(Math.cos(an)).addScaledVector(upn,Math.sin(an)).normalize();
      const hq=b.handQ(s,f,palm);const g0=b.arm[s].grip.clone().sub(b.arm[s].W).applyQuaternion(hq);
      const target=E.clone().addScaledVector(f,A.b).add(g0);
      const a=b.solveArm(s,target,hq,V(0,-.15,-1).addScaledVector(X,g*.1).normalize());info['elb'+s]=a.flex;info['elbowZ'+s]=a.elbow.z;info['sh'+s]=a.short;info.sup=sup*86;
      const axis=f.clone().cross(palm).normalize();const d=props['dumbbell:'+s];d.position.copy(target);d.quaternion.setFromUnitVectors(X,axis)}
    return info}};

export const pushup={name:'push-up',tempo:[1.7,.2,1.2,.5],duration:3.6,primary:['chest'],secondary:['triceps','frontdelt'],gear:['mat'],
  camera:{az:48,el:8,d:4.75,at:[0,.27,-.02],fov:26},
  pose(b,t,props){b.floor=.012;const p=rep(t,this.tempo);const A=b.arm.L,L=b.leg.L,G=.012;
    // body is one rigid line turning about the balls of the feet
    const ball=V(0,G+.035,-.86),root=b.R('root');
    const ang=lerp(this.top??18.6,this.bot??5.5,p); // line above horizontal
    const lean=90-ang,q=rot(X,lean);
    const footLen=.118; // ankle to ball
    const ank=ball.clone().add(V(0,Math.cos((ang*.35)*R)*footLen,-Math.sin((ang*.35+8)*R)*footLen));
    const legv=V(0,(L.a+L.b)*.9975,0).applyQuaternion(q);
    const hip=ank.clone().add(legv); const o=L.H.clone().sub(root);o.x=0;o.applyQuaternion(q);
    b.torso({pos:hip.clone().sub(o),lean,spine:1,neck:0,headq:-4,scap:lerp(-10,10,p),shrug:0,armLift:lerp(4,-4,p)});
    const info={p,ang};
    for(const s of['L','R']){const g=sgn(s);
      const fd=rot(X,lean<90?84+ (21-ang)*.2:84);
      const r=b.solveLeg(s,V(g*.09,ank.y,ank.z),fd,V(0,-1,.2).normalize());b.toes(s,rot(X,-80));info.ks=r.short;info.knee=r.flex;
      const hand=V(g*(this.handX??.285),G+.004,this.handZ??.46);
      const hq=b.handQ(s,V(g*-.03,0,1).normalize(),V(0,-1,0));
      // elbow pole: 45 deg between the torso (towards the feet) and straight out
      const a=b.solveArm(s,hand,hq,V(g*(this.poleX??.75),.15,-.75).normalize(),{flat:true});info['elb'+s]=a.flex;info['as'+s]=a.short;
      const u=a.elbow.clone().sub(a.sh),tor=V(0,-1,0).applyQuaternion(q);info['abd'+s]=u.angleTo(tor)/R;info.shZ=a.sh.z;info.shY=a.sh.y;info.wrZ=a.wrist.z}
    return info}};
