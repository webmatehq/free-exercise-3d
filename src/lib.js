import * as THREE from 'three';
import {V,rot,lerp,ease,clamp,frame} from './body.js';
export {V,rot,lerp,ease,clamp};
export const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),R=Math.PI/180,SIDES=['L','R'],sg=s=>s=='L'?1:-1;
export const sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function rep(t,[a,h,b,r]){t%=a+h+b+r;if(t<a)return ease(t/a);t-=a;if(t<h)return 1;t-=h;return t<b?1-ease(t/b):0}
export const T=[1.35,.25,1.9,.5];           // lift fast, lower slow (starts at the bottom)
export const TD=[1.9,.25,1.35,.5];          // lower slow, lift fast (starts at the top)
export const n3=(x,y,z)=>V(x,y,z).normalize();
export const mix=(a,b,t)=>a.clone().lerp(b,t);
export const jp=(b,n)=>b.p[b.ix[n]].clone();
// torso placed by the point midway between the hip joints
export function body(b,hip,lean,o={}){const L=b.leg.L,off=L.H.clone().sub(b.R('root'));off.x=0;off.applyQuaternion(rot(X,lean).multiply(rot(Y,o.spin||0)));b.torso({pos:hip.clone().sub(off),lean,scap:6,shrug:-3,...o})}
export const dirs=b=>{const q=b.q[b.ix.spine01];return{up:Y.clone().applyQuaternion(q),fw:Z.clone().applyQuaternion(q),rt:X.clone().applyQuaternion(q)}};
// point of the trunk/head given in rest-pose coordinates
export const on=(b,x,y,z,bone)=>b.world(bone||(y>1.56?'head':y>1.28?'spine01':y>1.16?'spine03':y>1.05?'spine05':'root'),V(x,y,z));
export function feet(b,{ax=.135,z=.004,yaw=10,info={}}={}){for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*ax,b.leg.L.A.y,z),rot(Y,g*yaw),n3(g*Math.sin((yaw+5)*R),.02,1));b.toes(s);info['knee'+s]=r.flex;info['lg'+s]=r.short;info['hipY'+s]=r.hip.y;info['kneeY'+s]=r.knee.y}return info}
export function stand(b,o={}){body(b,V(0,(o.y??.963),o.z??-.003),o.lean??0,{spine:-2,neck:2,...o.t});return feet(b,o)}
// hip height/position from shin and knee angles with the foot flat
export function hipFrom(b,{shin,knee,az=-.03}){const L=b.leg.L,th=(knee-shin)*R,a=shin*R;return V(0,L.A.y+(L.b*Math.cos(a)+L.a*Math.cos(th))*.9988,az+L.b*Math.sin(a)-L.a*Math.sin(th))}
// leg from directions; foot keeps its angle with the shin (plantar>0 points the toes)
export function legTo(b,s,ankle,pole,plantar=0,o={}){b.fk('upperleg01.'+s);const S=jp(b,'upperleg01.'+s),L=b.leg[s];let r=b.solveLeg(s,ankle,rot(X,0),pole);const q=b.q[b.ix['lowerleg02.'+s]].clone(),h=X.clone().applyQuaternion(q);const fq=o.foot||rot(h,plantar).multiply(q);r=b.solveLeg(s,ankle,fq,pole);b.toes(s,o.toes);return r}
export function legDir(b,s,t,c,plantar=0,o={}){b.fk('upperleg01.'+s);const S=jp(b,'upperleg01.'+s),L=b.leg[s],K=S.clone().addScaledVector(t,L.a),A=K.clone().addScaledVector(c,L.b);const mid=S.clone().lerp(A,.5),p=K.clone().sub(mid);return legTo(b,s,A,p.length()>.01?p.normalize():o.pole||Z,plantar,o)}
// foot turning about the ball: pitch>0 lifts the heel, the toes stay flat
export function ballFoot(b,s,ball,pitch,pole,yaw=0){const L=b.leg[s],g=sg(s),br=V(L.A.x,.028,L.A.z+.125),q=rot(Y,g*yaw).multiply(rot(X,pitch));const A=ball.clone().add(L.A.clone().sub(br).applyQuaternion(q));const r=b.solveLeg(s,A,q,pole);b.toes(s,rot(X.clone().applyQuaternion(rot(Y,g*yaw)),-pitch*.92));return r}
function handFor(b,s,dirIn,axis,palm){const d=dirIn.clone().addScaledVector(axis,-dirIn.dot(axis)).normalize();let p=axis.clone().cross(d).normalize();if(p.dot(palm)<0)p.negate();return b.handQ(s,d,p)}
// closed grip on a handle: centre, handle axis, rough palm direction, elbow direction. Wrist stays straight.
export function grip(b,s,at,axis,palm,pole,o={}){axis=axis.clone().normalize();b.girdle(s,at.clone().sub(jp(b,'shoulder01.'+s)));let f=at.clone().sub(jp(b,'upperarm01.'+s)).normalize(),r;
  for(let i=0;i<7;i++){const fd=o.bend?f.clone().applyQuaternion(o.bend):f;r=b.solveArm(s,at,handFor(b,s,fd,axis,palm),pole,o);f=r.wrist.clone().sub(r.elbow).normalize();if(i<3)b.girdle(s,r.elbow.clone().sub(r.sh))}return r}
export function flatHand(b,s,at,dir,palm,pole){b.girdle(s,at.clone().sub(jp(b,'shoulder01.'+s)));const hq=b.handQ(s,dir.clone().normalize(),palm.clone().addScaledVector(dir.clone().normalize(),-palm.dot(dir.clone().normalize())).normalize());let r;for(let i=0;i<4;i++){r=b.solveArm(s,at,hq,pole,{flat:true});b.girdle(s,r.elbow.clone().sub(r.sh))}return b.solveArm(s,at,hq,pole,{flat:true})}
// upper arm and forearm given as directions; returns the grip centre as well
export function arc(b,s,u,f,axis,palm,o={}){const A=b.arm[s];u=u.clone().normalize();f=f.clone().normalize();b.girdle(s,u);b.girdle(s,u);b.fk('upperarm01.'+s);const S=jp(b,'upperarm01.'+s),E=S.clone().addScaledVector(u,A.a),hq=handFor(b,s,f,axis.clone().normalize(),palm),at=E.clone().addScaledVector(f,A.b).add(A.grip.clone().sub(A.W).applyQuaternion(hq));
  const m=S.clone().lerp(E.clone().addScaledVector(f,A.b),.5),p=E.clone().sub(m);const r=b.solveArm(s,at,hq,p.length()>.012?p.normalize():o.pole||n3(0,0,-1),o);r.at=at;return r}
// straight-arm hang: where the handle ends up for a given x and z
export function reach(b,s,u){b.girdle(s,u);b.fk('upperarm01.'+s);return jp(b,'upperarm01.'+s)}
export function hang(b,s,x,z,k=.994){const A=b.arm[s],S0=jp(b,'upperarm01.'+s),S=reach(b,s,V(x-S0.x,-.55,z-S0.z)),r=(A.a+A.b)*k+A.grip.clone().sub(A.W).dot(A.hd);return V(x,S.y-Math.sqrt(Math.max(.01,r*r-(x-S.x)**2-(z-S.z)**2)),z)}
// front of the legs at a height (to keep a bar close without touching)
export function legFront(b,y,gap=.112){const H=jp(b,'upperleg01.L'),K=jp(b,'lowerleg01.L'),A=jp(b,'foot.L');const at=(p,q)=>p.z+(q.z-p.z)*clamp((y-p.y)/(q.y-p.y));const w=sm(K.y-.09,K.y+.09,y);return at(H,K)*w+(at(K,A)-.012)*(1-w)+gap}
export function dumb(p,at,axis){p.position.copy(at);p.quaternion.setFromUnitVectors(X,axis.clone().normalize())}
export const abd=(b,s,r)=>{const u=r.elbow.clone().sub(r.sh).normalize();return u.angleTo(dirs(b).up.negate())/R};

// backrest lying against the back of a reclined torso; legs resting on the floor for someone on a bench
export function backPad(hip,lean,len,from=-.06,w=.28,gap=.086){const q=rot(X,lean),u=Y.clone().applyQuaternion(q),n=Z.clone().applyQuaternion(q);return{o:hip.clone().addScaledVector(u,from+len/2).addScaledVector(n,-gap),u,n,len,w}}
export function benchLegs(b,info,{z=.37,x=.22,y=0,yaw=12}={}){for(const s of SIDES){const g=sg(s),r=b.solveLeg(s,V(g*x,b.leg.L.A.y+y,z),rot(Y,g*yaw),n3(g*.25,1,.6));b.toes(s);info['knee'+s]=r.flex;info['lg'+s]=r.short}}

// height of a handle held overhead with the arms straight
export function overhead(b,s,x,z,k=.988){const A=b.arm[s],S0=jp(b,'upperarm01.'+s),S=reach(b,s,V(x-S0.x,.55,z-S0.z)),r=(A.a+A.b)*k+A.grip.clone().sub(A.W).dot(A.hd);return S.y+Math.sqrt(r*r-(x-S.x)**2-(z-S.z)**2)}
// trunk placed so that the shoulder joints end up at a given height and depth; u = direction of the upper arm
export function bySh(b,y,z,lean,u,o){body(b,V(),lean,o);const S=reach(b,'L',u),h=V(0,y-S.y,z-S.z);body(b,h,lean,o);return h}
