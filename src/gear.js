import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {V} from './body.js';
export const M={steel:new THREE.MeshStandardMaterial({color:'#c3c8ce',metalness:.9,roughness:.28}),frame:new THREE.MeshStandardMaterial({color:'#7d8691',metalness:.35,roughness:.5}),rub:new THREE.MeshStandardMaterial({color:'#2c3036',roughness:.62}),pad:new THREE.MeshStandardMaterial({color:'#3b4149',roughness:.72}),mat:new THREE.MeshStandardMaterial({color:'#59616b',roughness:.9}),cable:new THREE.MeshStandardMaterial({color:'#30343a',roughness:.5})};
const sh=m=>{m.castShadow=m.receiveShadow=true;return m};
const cyl=(R,L,m,x=0,seg=48)=>{const c=sh(new THREE.Mesh(new THREE.CylinderGeometry(R,R,L,seg),m));c.rotation.z=Math.PI/2;c.position.x=x;return c};
export const rod=(a,b,r,m)=>{const d=b.clone().sub(a),c=sh(new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,r>.1?96:32),m));const set=(a,b)=>{const d=b.clone().sub(a);c.scale.set(1,d.length(),1);c.position.copy(a).lerp(b,.5);c.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};set(a,b);c.set=set;return c};
export const box=(w,h,d,m,x,y,z,r=.012)=>{const c=sh(new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),m));c.position.set(x,y,z);return c};
export function plate(R,T,x){const s=[[.026,-T/2],[R*.30,-T/2],[R*.33,-T*.32],[R*.80,-T*.32],[R*.84,-T/2],[R-.006,-T/2],[R,-T/2+.006],[R,T/2-.006],[R-.006,T/2],[R*.84,T/2],[R*.80,T*.32],[R*.33,T*.32],[R*.30,T/2],[.026,T/2]].map(a=>new THREE.Vector2(...a));const p=sh(new THREE.Mesh(new THREE.LatheGeometry(s,96),M.rub));p.rotation.z=Math.PI/2;p.position.x=x;return p}
const G=(...c)=>{const g=new THREE.Group();g.add(...c);return g};
// pad: o = centre of the top surface, u = length direction, n = normal
export function pad({o,u,n,len,w=.28,th=.07,legs=true,clampTo}){const g=new THREE.Group(),m=sh(new THREE.Mesh(new RoundedBoxGeometry(w,th,len,4,.024),M.pad));u=u.clone().normalize();n=n.clone().normalize();const x=n.clone().cross(u);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,n,u));m.position.copy(o).addScaledVector(n,-th/2);g.add(m);
  if(legs)for(const k of(legs===true?[-.36,.36]:legs)){const p=o.clone().addScaledVector(u,k*len).addScaledVector(n,-th);if(p.y>.06){const along=Math.abs(u.x)>.5;g.add(rod(p,V(p.x,.02,p.z),.022,M.frame),along?box(.045,.035,.40,M.frame,p.x,.018,p.z):box(.40,.035,.045,M.frame,p.x,.018,p.z))}}
  g.clamp={o,n,u,w:x,l0:-len/2,l1:clampTo??len/2,hw:w/2};return g}
export const gear={
  barbell(s=1){const g=G(cyl(.014,1.31,M.steel));for(const k of[-1,1])g.add(cyl(.025,.42,M.steel,k*.875),cyl(.036,.03,M.steel,k*.67),plate(.225,.055,k*.715),...(s==1?[plate(.17,.04,k*.765)]:[]),cyl(.04,.035,M.steel,k*(s==1?.81:.765)));return g},
  bar_small(){const g=G(cyl(.014,1.20,M.steel));for(const k of[-1,1])g.add(cyl(.022,.22,M.steel,k*.70),cyl(.032,.025,M.steel,k*.59),plate(.135,.045,k*.625),plate(.10,.035,k*.668),cyl(.032,.025,M.steel,k*.70));return g},
  // EZ bar: hands go at x = +-.16, on the angled parts
  ez_bar(){const g=new THREE.Group(),q=[[0,.012],[.045,.012],[.10,-.022],[.22,.022],[.285,0],[.36,0]].map(a=>V(a[0],a[1],0));for(const k of[-1,1]){const f=v=>V(k*v.x,v.y,0);for(let i=0;i<5;i++)g.add(rod(f(q[i]),f(q[i+1]),.014,M.steel));for(let i=1;i<5;i++){const j=sh(new THREE.Mesh(new THREE.SphereGeometry(.014,20,14),M.steel));j.position.copy(f(q[i]));g.add(j)}g.add(cyl(.022,.20,M.steel,k*.46),cyl(.032,.025,M.steel,k*.365),plate(.135,.045,k*.40),plate(.10,.035,k*.443),cyl(.032,.025,M.steel,k*.475))}return g},
  dumbbell(){const g=G(cyl(.014,.18,M.steel));for(const s of[-1,1])g.add(cyl(.056,.07,M.rub,s*.112,6),cyl(.030,.008,M.steel,s*.149));return g},
  // kettlebell: origin = middle of the handle (axis x), the bell hangs along -y
  kettlebell(){const g=G(cyl(.016,.13,M.steel)),b=sh(new THREE.Mesh(new THREE.SphereGeometry(.078,40,28),M.rub));b.position.y=-.122;g.add(b);for(const k of[-1,1]){const j=sh(new THREE.Mesh(new THREE.SphereGeometry(.016,18,12),M.steel));j.position.x=k*.065;g.add(j,rod(V(k*.065,0,0),V(k*.045,-.075,0),.016,M.steel))}return g},
  // hex bar seen from above: neutral handles at x = +-.30, sleeves at the sides
  trap_bar(){const g=new THREE.Group(),q=[[.40,0],[.24,.36],[-.24,.36],[-.40,0],[-.24,-.36],[.24,-.36]].map(a=>V(a[0],0,a[1]));for(let i=0;i<6;i++){g.add(rod(q[i],q[(i+1)%6],.017,M.frame));const j=sh(new THREE.Mesh(new THREE.SphereGeometry(.017,18,12),M.frame));j.position.copy(q[i]);g.add(j)}
    for(const k of[-1,1])g.add(rod(V(k*.30,0,-.225),V(k*.30,0,.225),.015,M.steel),cyl(.025,.34,M.steel,k*.57),cyl(.036,.03,M.steel,k*.45),plate(.225,.055,k*.50),plate(.17,.04,k*.55),cyl(.04,.035,M.steel,k*.59));return g},
  smith_bar(s=1){const g=G(cyl(.014,1.62,M.steel));for(const k of[-1,1])g.add(cyl(.034,.09,M.frame,k*.62),cyl(.036,.03,M.steel,k*.69),plate(.225,.055,k*.735),...(s==1?[plate(.17,.04,k*.785)]:[]));return g},
  smith({z=0,h=2.2}={}){const g=new THREE.Group();for(const k of[-1,1])g.add(rod(V(k*.62,.04,z),V(k*.62,h,z),.018,M.steel),box(.06,h,.06,M.frame,k*.62,h/2,z-.16),box(.06,.06,.24,M.frame,k*.62,h-.03,z-.07),box(.06,.04,1.0,M.frame,k*.62,.02,z-.05));g.add(box(1.30,.06,.06,M.frame,0,h-.03,z-.16));return g},
  mat(){const m=box(.68,.012,2.0,M.mat,0,.006,0,.005);m.castShadow=false;return G(m)},
  short_bar(){return G(cyl(.014,.50,M.steel),cyl(.018,.11,M.rub,.19),cyl(.018,.11,M.rub,-.19),cyl(.02,.03,M.frame))},
  lat_bar(){const g=G(cyl(.014,.86,M.steel));for(const k of[-1,1]){const e=rod(V(k*.43,0,0),V(k*.54,-.055,0),.014,M.steel);g.add(e,rod(V(k*.36,0,0),V(k*.43,0,0),.018,M.rub))}return g},
  v_handle(){const g=new THREE.Group();for(const k of[-1,1])g.add(rod(V(k*.05,-.06,0),V(k*.05,.06,0),.015,M.rub),rod(V(k*.05,.06,0),V(0,0,.11),.008,M.steel),rod(V(k*.05,-.06,0),V(0,0,.11),.008,M.steel));return g},
  rope(){const g=new THREE.Group();g.a=rod(V(0,0,0),V(.1,0,0),.013,M.cable);g.b=rod(V(0,0,0),V(-.1,0,0),.013,M.cable);g.ka=sh(new THREE.Mesh(new THREE.SphereGeometry(.024,24,16),M.rub));g.kb=g.ka.clone();g.a2=rod(V(0,0,0),V(.1,0,0),.013,M.cable);g.b2=rod(V(0,0,0),V(.1,0,0),.013,M.cable);g.add(g.a,g.b,g.a2,g.b2,g.ka,g.kb);return g},
  handle(){return G(cyl(.017,.12,M.rub),cyl(.009,.035,M.steel,.075),cyl(.009,.035,M.steel,-.075))},
  cable(){return rod(V(0,0,0),V(0,1,0),.005,M.cable)},
  // column with a pulley arm; opts: z of column, y of pulley, reach towards the user
  tower({z=.9,y=2.15,x=0,reach=.16,h=2.3}={}){const g=G(box(.10,h,.08,M.frame,x-.17,h/2,z),box(.10,h,.08,M.frame,x+.17,h/2,z),box(.44,.07,.10,M.frame,x,h-.035,z),box(.60,.05,.5,M.frame,x,.025,z));for(let i=0;i<9;i++)g.add(box(.20,.045,.10,M.rub,x,.10+i*.05,z,.006));
    g.add(box(.05,.05,reach+.05,M.frame,x,y+.05,z-reach/2));const w=cyl(.045,.022,M.rub,x);w.position.set(x,y+.02,z-reach);g.add(w);g.pulley=V(x,y-.02,z-reach);return g},
  pullup_bar({y=2.25,z=0,w=.72}={}){const b=cyl(.016,w*2,M.steel);b.position.set(0,y,z);const g=G(b);for(const k of[-1,1])g.add(box(.07,y+.05,.07,M.frame,k*w,(y+.05)/2,z),box(.07,.04,.8,M.frame,k*w,.02,z));return g},
  dip_bars({y=1.2,x=.28}={}){const g=new THREE.Group();for(const k of[-1,1]){g.add(rod(V(k*x,y,-.28),V(k*x,y,.26),.017,M.steel));for(const z of[-.28])g.add(box(.06,y,.06,M.frame,k*x,y/2,z));g.add(box(.06,.04,.7,M.frame,k*x,.02,-.05))}g.add(box(x*2,.05,.05,M.frame,0,.5,-.28));return g},
  block({z=.1,h=.07,d=.24}={}){return G(box(.62,h,d,M.mat,0,h/2,z,.008))},
};
