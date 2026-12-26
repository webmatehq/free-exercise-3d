import * as THREE from 'three';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Q=()=>new THREE.Quaternion();
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
export const rot=(axis,deg)=>Q().setFromAxisAngle(axis,deg*Math.PI/180);
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10)};
function basis(d,h){const a=d.clone().normalize(),c=a.clone().cross(h).normalize(),b=c.clone().cross(a);return new THREE.Matrix4().makeBasis(a,b,c)}
// rotation taking the rest frame (direction, hinge) to a new one
export function frame(d0,h0,d,h){const m=basis(d,h).multiply(basis(d0,h0).transpose());return Q().setFromRotationMatrix(m)}

// ---------- Catmull-Clark (one level), topology precomputed ----------
function subdiv(nv,F){
  const E=new Map(),fe=[];
  F.forEach((f,fi)=>{const l=[];for(let i=0;i<4;i++){const a=f[i],b=f[(i+1)%4],k=a<b?a*1e6+b:b*1e6+a;let e=E.get(k);if(!e){e={a,b,f:[],i:E.size};E.set(k,e)}e.f.push(fi);l.push(e.i)}fe.push(l)});
  const el=[...E.values()],nf=F.length,vf=Array.from({length:nv},()=>[]),ve=Array.from({length:nv},()=>[]);
  F.forEach((f,i)=>f.forEach(v=>vf[v].push(i)));el.forEach(e=>{ve[e.a].push(e.i);ve[e.b].push(e.i)});
  const G=[];F.forEach((f,i)=>{for(let k=0;k<4;k++)G.push([f[k],nv+nf+fe[i][k],nv+i,nv+nf+fe[i][(k+3)%4]])});
  const N=nv+nf+el.length;
  const apply=(P,dim=3)=>{const O=new Float32Array(N*dim);
    for(let i=0;i<nf;i++)for(const v of F[i])for(let d=0;d<dim;d++)O[(nv+i)*dim+d]+=P[v*dim+d]/4;
    for(const e of el){const o=(nv+nf+e.i)*dim;for(let d=0;d<dim;d++){const m=P[e.a*dim+d]+P[e.b*dim+d];O[o+d]=e.f.length==2?(m+O[(nv+e.f[0])*dim+d]+O[(nv+e.f[1])*dim+d])/4:m/2}}
    for(let v=0;v<nv;v++){const bd=ve[v].filter(i=>el[i].f.length<2),n=vf[v].length;
      for(let d=0;d<dim;d++){const p=P[v*dim+d];let r;
        if(bd.length){r=p*.75;for(const i of bd){const e=el[i];r+=P[(e.a==v?e.b:e.a)*dim+d]*.25/bd.length}}
        else{let a=0,b=0;for(const i of vf[v])a+=O[(nv+i)*dim+d]/n;for(const i of ve[v]){const e=el[i];b+=(p+P[(e.a==v?e.b:e.a)*dim+d])/2/n}r=(a+2*b+(n-3)*p)/n}
        O[v*dim+d]=r}}
    return O};
  return{N,G,apply};
}

// ---------- body ----------
export class Body{
  constructor(data,colors){
    this.bones=data.bones;this.ix={};data.bones.forEach((b,i)=>{b.h=V(...b.head);b.t=V(...b.tail);this.ix[b.name]=i});
    this.rest=new Float32Array(data.v);this.nv=this.rest.length/3;this.w=data.w;
    this.faces=data.f;this.sub=subdiv(this.nv,data.f);
    const idx=[];this.sub.G.forEach(([a,b,c,d])=>idx.push(a,b,c,a,c,d));
    const g=this.geo=new THREE.BufferGeometry();g.setIndex(idx);
    const rp=this.sub.apply(this.rest);g.setAttribute('position',new THREE.BufferAttribute(rp.slice(),3));g.computeVertexNormals();
    this.colors=colors;this.paint(rp,g.attributes.normal.array);
    this.mat=this.makeMat();
    this.mesh=new THREE.Mesh(g,this.mat);this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;
    const hg=new THREE.BufferGeometry(),hi=[];data.hf.forEach(([a,b,c,d])=>hi.push(a,b,c,a,c,d));hg.setIndex(hi);
    const hv=new Float32Array(data.hv),hh=this.R('head');for(let i=0;i<hv.length;i+=3){hv[i]-=hh.x;hv[i+1]-=hh.y;hv[i+2]-=hh.z}
    hg.setAttribute('position',new THREE.BufferAttribute(hv,3));hg.computeVertexNormals();
    this.head=new THREE.Mesh(hg,new THREE.MeshPhysicalMaterial({color:colors.skin,roughness:.5,clearcoat:.25,clearcoatRoughness:.5}));this.head.castShadow=this.head.receiveShadow=true;
    this.group=new THREE.Group();this.group.add(this.mesh,this.head);
    this.restInfo();this.reset();
  }
  // depth of the body surface at a height, measured on the rest pose
  depth(y,front,x=0){let r=front?-9:9;const P=this.rest;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-y)<.014&&Math.abs(Math.abs(P[i])-x)<.025)r=front?Math.max(r,P[i+2]):Math.min(r,P[i+2]);return r}
  R(n){return this.bones[this.ix[n]].h}
  restInfo(){this.arm={};this.leg={};
    for(const s of['L','R']){const S=this.R('upperarm01.'+s),E=this.R('lowerarm01.'+s),W=this.R('wrist.'+s),sg=s=='L'?1:-1;
      const u=E.clone().sub(S),f=W.clone().sub(E);
      const k=i=>this.R(`finger${i}-1.${s}`);const mid=k(3).clone().add(k(4)).multiplyScalar(.5);
      const hd=mid.clone().sub(W).normalize();let pn=k(2).clone().sub(W).cross(k(5).clone().sub(W)).normalize();
      const tip=this.bones[this.ix['finger3-3.'+s]].t.clone().sub(k(3));if(pn.dot(tip)<0)pn.negate();pn.addScaledVector(hd,-pn.dot(hd)).normalize();
      this.arm[s]={S,E,W,u,f,a:u.length(),b:f.length(),hinge:u.clone().cross(f).normalize(),hd,pn,
        grip:mid.clone().addScaledVector(pn,.028).addScaledVector(hd,-.008),palm:mid.clone().addScaledVector(pn,.016)};
      const H=this.R('upperleg01.'+s),K=this.R('lowerleg01.'+s),A=this.R('foot.'+s),t=K.clone().sub(H),c=A.clone().sub(K);
      this.leg[s]={H,K,A,u:t,f:c,a:t.length(),b:c.length(),hinge:X.clone()};}
  }
  reset(){this.q=this.bones.map(()=>Q());this.p=this.bones.map(b=>b.h.clone())}
  set(n,q,pr,pw){const i=this.ix[n];this.q[i].copy(q);this.p[i].copy(this.bones[i].h).sub(pr).applyQuaternion(q).add(pw)}
  world(n,r){const i=this.ix[n];return r.clone().sub(this.bones[i].h).applyQuaternion(this.q[i]).add(this.p[i])}
  // child follows parent, plus an extra world-space rotation
  fk(n,extra){const i=this.ix[n],b=this.bones[i],j=this.ix[b.parent];this.q[i].copy(this.q[j]);if(extra)this.q[i].premultiply(extra);this.p[i].copy(this.world(b.parent,b.h))}
  torso({pos,lean=0,spine=0,neck=0,headq=0,shrug=0,scap=0,armLift=0,twist=0,upper=0,spin=0,side=0}){this.gird={shrug,scap};
    this.reset();const i=0;this.q[i]=rot(X,lean).multiply(rot(Y,spin));this.p[i]=pos.clone();
    const ax=X;for(const b of['spine05','spine04','spine03','spine02','spine01']){const up=/0[123]$/.test(b)?upper/3:0,yy=Y.clone().applyQuaternion(this.q[this.ix[this.bones[this.ix[b]].parent]]),xx=X.clone().applyQuaternion(this.q[this.ix[this.bones[this.ix[b]].parent]]);const e=rot(yy,twist/5).multiply(rot(twist||side?xx:ax,spine/5+up));if(side)e.premultiply(rot(Z.clone().applyQuaternion(this.q[this.ix[this.bones[this.ix[b]].parent]]),side/5));this.fk(b,e)}
    for(const b of['neck01','neck02','neck03'])this.fk(b,rot(ax,neck/3));this.fk('head',rot(ax,headq));
    for(const s of['L','R']){const sg=s=='L'?1:-1,q=this.q[this.ix.spine01];this.fk('pelvis.'+s);
      const up=Z.clone().applyQuaternion(q),yy=Y.clone().applyQuaternion(q);
      this.fk('clavicle.'+s,rot(up,sg*shrug).multiply(rot(yy,sg*scap)));this.fk('shoulder01.'+s,rot(up,sg*armLift));this.fk('upperarm01.'+s);this.fk('upperleg01.'+s)}
  }
  // shoulder blade and deltoid follow the upper arm
  girdle(s,u){const g=s=='L'?1:-1,q=this.q[this.ix.spine01],up=Z.clone().applyQuaternion(q),yy=Y.clone().applyQuaternion(q),G=this.gird;
    const u0=this.arm[s].u.clone().normalize().applyQuaternion(q),sw=Q().setFromUnitVectors(u0,u.clone().normalize()),k=a=>Q().slerp(sw,a);
    const el=u.clone().normalize().dot(yy);// -1 hanging, 1 overhead
    this.fk('clavicle.'+s,k(clamp((el+.6)*.12,0,.17)).multiply(rot(up,g*G.shrug)).multiply(rot(yy,g*G.scap)));this.fk('shoulder01.'+s,k(.24))}
  ik(S,T,a,b,pole){const d=T.clone().sub(S);let L=d.length();const m=(a+b)*.9995;d.normalize();if(L>m)L=m;
    const x=(a*a-b*b+L*L)/(2*L),y=Math.sqrt(Math.max(0,a*a-x*x));const p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
    return{h:p.clone().cross(d).normalize(),J:S.clone().addScaledVector(d,x).addScaledVector(p,y),E:S.clone().addScaledVector(d,L),short:T.distanceTo(S)-m}}
  swingTwist(parentQ,d0,d,full,k){const cur=d0.clone().applyQuaternion(parentQ).normalize();
    const sw=Q().setFromUnitVectors(cur,d.clone().normalize()).multiply(parentQ);return sw.slerp(full,k)}
  solveLeg(s,ankle,footQ,pole){const L=this.leg[s];this.fk('upperleg01.'+s);const S=this.p[this.ix['upperleg01.'+s]].clone();
    const r=this.ik(S,ankle,L.a,L.b,pole),t=r.J.clone().sub(S),c=r.E.clone().sub(r.J);
    const h=r.h;
    const q1=frame(L.u,L.hinge,t,h),q2=frame(L.f,L.hinge,c,h),pq=this.q[this.ix['pelvis.'+s]];
    this.set('upperleg01.'+s,this.swingTwist(pq,L.u,t,q1,.5),L.H,S);this.set('upperleg02.'+s,q1,L.H,S);
    this.set('lowerleg01.'+s,q2,L.K,r.J);this.set('lowerleg02.'+s,q2,L.K,r.J);this.set('foot.'+s,footQ,L.A,r.E);
    return{knee:r.J,hip:S,ankle:r.E,flex:t.angleTo(c)*180/Math.PI,short:r.short}}
  toes(s,q){for(let i=1;i<=5;i++){this.fk(`toe${i}-1.${s}`,q);for(let j=2;j<=(i==1?2:3);j++)this.fk(`toe${i}-${j}.${s}`)}}
  // hand described by knuckle direction + palm normal, placed so the grip point lands on target
  handQ(s,dir,palm){const A=this.arm[s];return frame(A.hd,A.pn,dir,palm)}
  solveArm(s,target,handQ,pole,{flat=false,curl=1}={}){const A=this.arm[s],g=flat?A.palm:A.grip;
    const W=target.clone().sub(g.clone().sub(A.W).applyQuaternion(handQ));
    this.fk('upperarm01.'+s);const S=this.p[this.ix['upperarm01.'+s]].clone();
    const r=this.ik(S,W,A.a,A.b,pole),u=r.J.clone().sub(S),f=r.E.clone().sub(r.J);
    const hh=r.h;
    const q1=frame(A.u,A.hinge,u,hh),q2=frame(A.f,A.hinge,f,hh),pq=this.q[this.ix['shoulder01.'+s]];
    this.set('upperarm01.'+s,this.swingTwist(pq,A.u,u,q1,.45),A.S,S);this.set('upperarm02.'+s,q1,A.S,S);
    const tw=k=>this.swingTwist(q2,A.f,f,this.swingTwist(handQ,A.f,f,q2,0),k);
    this.set('lowerarm01.'+s,tw(.3),A.E,r.J);this.set('lowerarm02.'+s,tw(.75),A.E,r.J);this.set('wrist.'+s,handQ,A.W,r.E);
    this.fingers(s,handQ,flat?0:curl);
    return{elbow:r.J,sh:S,wrist:r.E,flex:u.angleTo(f)*180/Math.PI,short:r.short}}
  fingers(s,hq,c){const A=this.arm[s];const pal=A.pn.clone().applyQuaternion(hq),dir=A.hd.clone().applyQuaternion(hq);
    const ax=dir.clone().cross(pal).normalize();
    for(let i=1;i<=4;i++)this.fk(`metacarpal${i}.${s}`);
    for(let i=2;i<=5;i++){const a=c?[50,80,55]:[-4,-12,-10];for(let j=1;j<=3;j++)this.fk(`finger${i}-${j}.${s}`,rot(ax,a[j-1]*(c||1)))}
    const g=s=='L'?1:-1,T=this.thumb??[42,-6,32,38];
    if(!c){for(let j=1;j<=3;j++)this.fk(`finger1-${j}.${s}`);return}
    this.fk('finger1-1.'+s,rot(dir,g*T[0]).multiply(rot(pal,g*T[1])));
    // remaining thumb joints bend across the fingers
    const i1=this.ix['finger1-1.'+s],td=this.bones[i1].t.clone().sub(this.bones[i1].h).applyQuaternion(this.q[i1]).normalize();
    const tx=td.clone().cross(dir.clone().multiplyScalar(T[4]??.3).sub(pal.clone().multiplyScalar(T[5]??-.2)).add(dir.clone().cross(pal).multiplyScalar(g*(T[6]??1)))).normalize();
    this.fk('finger1-2.'+s,rot(tx,T[2]));this.fk('finger1-3.'+s,rot(tx,T[3]))}
  // ---------- shoulder correction (linear blend + delta mush around the joint, grows as the arm rises) ----------
  initShoulders(){const n=this.nv,R=this.rest,nb=Array.from({length:n},()=>new Set());
    for(const f of this.faces)for(let i=0;i<4;i++){nb[f[i]].add(f[(i+1)%4]);nb[f[(i+1)%4]].add(f[i])}
    this.sh={};for(const s of['L','R']){const S=this.arm[s].S,u=this.arm[s].u.clone().normalize(),g=s=='L'?1:-1,ids=[],m=[];
      for(let v=0;v<n;v++){const x=R[v*3],y=R[v*3+1],z=R[v*3+2];if(x*g<.03||y<1.0)continue;
        const al=(x-S.x)*u.x+(y-S.y)*u.y+(z-S.z)*u.z;            // along the upper arm
        const d=Math.hypot(x-S.x,(y-S.y)*(y<S.y?.62:1),(z-S.z)*.8);
        let k=1-clamp((d-.13)/.10);if(al>.10&&this.w[v].reduce((a,[i,w])=>a+(/upperarm|lowerarm/.test(this.bones[i].name)?w:0),0)>.6)k*=1-clamp((al-.10)/.08);
        k=k*k*(3-2*k);if(k>.01){ids.push(v);m.push(k)}}
      this.sh[s]={ids,m}}
    this.nb=nb.map(x=>[...x]);for(const s of['L','R']){const H=this.sh[s];const sm=this.mush(this.rest,H);H.delta=this.frames(sm,H.ids,(v,F)=>{const d=[R[v*3]-sm[v*3],R[v*3+1]-sm[v*3+1],R[v*3+2]-sm[v*3+2]];return[0,1,2].map(i=>d[0]*F[i][0]+d[1]*F[i][1]+d[2]*F[i][2])})}}
  mush(P,H,it=24){let A=Float32Array.from(P),B=Float32Array.from(P);for(let k=0;k<it;k++){for(const v of H.ids){const N=this.nb[v];let x=0,y=0,z=0;for(const j of N){x+=A[j*3];y+=A[j*3+1];z+=A[j*3+2]}const c=1/N.length;B[v*3]=A[v*3]*.4+.6*x*c;B[v*3+1]=A[v*3+1]*.4+.6*y*c;B[v*3+2]=A[v*3+2]*.4+.6*z*c}for(const v of H.ids)for(let i=0;i<3;i++)A[v*3+i]=B[v*3+i]}return A}
  frames(P,ids,fn){const g=v=>[P[v*3],P[v*3+1],P[v*3+2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
    this.vn??=(()=>{const r=Array.from({length:this.nv},()=>[]);for(const f of this.faces)for(let i=0;i<4;i++)r[f[i]].push([f[(i+1)%4],f[(i+3)%4]]);return r})();
    return ids.map(v=>{const p=g(v);let n=[0,0,0];for(const[a,b]of this.vn[v]){const c=cr(sub(g(a),p),sub(g(b),p));n=[n[0]+c[0],n[1]+c[1],n[2]+c[2]]}n=nm(n);let t=sub(g(this.vn[v][0][0]),p);const d=t[0]*n[0]+t[1]*n[1]+t[2]*n[2];t=nm([t[0]-d*n[0],t[1]-d*n[1],t[2]-d*n[2]]);return fn(v,[n,t,cr(n,t)],p)})}
  shoulders(P,dq){if(!this.sh)this.initShoulders();const R=this.rest,q=this.q[this.ix.spine01],yy=Y.clone().applyQuaternion(q),p=V(),t=V();
    for(const s of['L','R']){const H=this.sh[s],A=this.arm[s],u=A.u.clone().normalize().applyQuaternion(this.q[this.ix['upperarm02.'+s]]),e=clamp((u.dot(yy)+.75)/.95),str=e*e*(3-2*e);if(str<.001)continue;
      const L=Float32Array.from(P);for(const v of H.ids){t.set(0,0,0);for(const[i,w]of this.w[v]){p.set(R[v*3],R[v*3+1],R[v*3+2]).sub(this.bones[i].h).applyQuaternion(this.q[i]).add(this.p[i]);t.addScaledVector(p,w)}const k=this.lbs??.7;L[v*3]+=(t.x-L[v*3])*k;L[v*3+1]+=(t.y-L[v*3+1])*k;L[v*3+2]+=(t.z-L[v*3+2])*k}
      const M=this.mush(L,H);let j=0;const out=this.frames(M,H.ids,(v,F,pt)=>{const d=H.delta[j++];return[0,1,2].map(i=>pt[i]+d[0]*F[0][i]+d[1]*F[1][i]+d[2]*F[2][i])});
      H.ids.forEach((v,i)=>{const k=H.m[i]*str;for(let c=0;c<3;c++)P[v*3+c]+=(out[i][c]-P[v*3+c])*k})}}
  // dual-quaternion skinning keeps volume in deep bends
  update(){const n=this.bones.length,dq=new Float64Array(n*8);const t=V();
    for(let i=0;i<n;i++){const q=this.q[i];t.copy(this.bones[i].h).applyQuaternion(q).negate().add(this.p[i]);const o=i*8;
      dq[o]=q.x;dq[o+1]=q.y;dq[o+2]=q.z;dq[o+3]=q.w;
      dq[o+4]=.5*(t.x*q.w+t.y*q.z-t.z*q.y);dq[o+5]=.5*(-t.x*q.z+t.y*q.w+t.z*q.x);dq[o+6]=.5*(t.x*q.y-t.y*q.x+t.z*q.w);dq[o+7]=-.5*(t.x*q.x+t.y*q.y+t.z*q.z)}
    const P=new Float32Array(this.rest.length),b=new Float64Array(8),R=this.rest;
    for(let v=0;v<this.nv;v++){b.fill(0);const w=this.w[v],o0=w[0][0]*8;
      for(const[i,x]of w){const o=i*8,s=dq[o]*dq[o0]+dq[o+1]*dq[o0+1]+dq[o+2]*dq[o0+2]+dq[o+3]*dq[o0+3]<0?-x:x;for(let k=0;k<8;k++)b[k]+=s*dq[o+k]}
      const l=Math.hypot(b[0],b[1],b[2],b[3]);for(let k=0;k<8;k++)b[k]/=l;
      const[x,y,z,w0,dx,dy,dz,dw]=b,px=R[v*3],py=R[v*3+1],pz=R[v*3+2];
      const ux=y*pz-z*py+w0*px,uy=z*px-x*pz+w0*py,uz=x*py-y*px+w0*pz;
      P[v*3]=px+2*(y*uz-z*uy)+2*(w0*dx-dw*x+y*dz-z*dy);P[v*3+1]=py+2*(z*ux-x*uz)+2*(w0*dy-dw*y+z*dx-x*dz);P[v*3+2]=pz+2*(x*uy-y*ux)+2*(w0*dz-dw*z+x*dy-y*dx)}
    this.shoulders(P,dq);
    if(this.floor!=null)for(let i=1;i<P.length;i+=3)if(P[i]<this.floor+.003)P[i]=this.floor+.003;
    for(const c of this.pads||[]){const{o,n,u,l0,l1,hw}=c;for(let i=0;i<P.length;i+=3){const x=P[i]-o.x,y=P[i+1]-o.y,z=P[i+2]-o.z,d=x*n.x+y*n.y+z*n.z;if(d>-.10&&d<.002){const l=x*u.x+y*u.y+z*u.z,w=Math.abs(x*c.w.x+y*c.w.y+z*c.w.z);if(l>l0&&l<l1&&w<hw){const e=clamp(Math.min(l-l0,l1-l,hw-w)/.05)*clamp((d+.10)/.04),k=(.002-d)*e*e*(3-2*e);P[i]+=n.x*k;P[i+1]+=n.y*k;P[i+2]+=n.z*k}}}}
    this.P=P;this.geo.attributes.position.array.set(this.sub.apply(P));this.geo.attributes.position.needsUpdate=true;this.geo.computeVertexNormals();
    const h=this.ix.head;this.head.position.copy(this.p[h]);this.head.quaternion.copy(this.q[h]);
    this.bbox=new THREE.Box3().setFromBufferAttribute(this.geo.attributes.position)}
  // ---------- muscles: fields painted on the rest pose ----------
  paint(P,N){const n=P.length/3,names=Object.keys(MUSCLES);this.fields={};names.forEach(k=>this.fields[k]=new Float32Array(n).fill(-1));
    const fib=new Float32Array(n),edge=new Float32Array(n).fill(-1);
    const wb=this.sub.apply(Float32Array.from({length:this.nv*4},(_,i)=>{const v=i>>2,k=i&3;let s=0;for(const[b,x]of this.w[v]){const m=this.bones[b].name;
      if((k==0&&m.startsWith('upperleg'))||(k==1&&m.startsWith('lowerleg'))||(k==2&&m.startsWith('upperarm'))||(k==3&&m.startsWith('lowerarm')))s+=x}return s}),4);
    const seg={};for(const s of['L','R']){const g=m=>this.R(m+'.'+s),sg=s=='L'?1:-1;
      const mk=(a,b,front)=>{const d=b.clone().sub(a),l=d.length();d.normalize();const f=front.clone().addScaledVector(d,-front.dot(d)).normalize(),o=f.clone().cross(d).normalize();if(o.x*sg<0)o.negate();return{a,d,l,f,o}};
      const fa=g('wrist').clone().sub(g('lowerarm01')),ua=g('lowerarm01').clone().sub(g('upperarm01'));
      seg[s]={thigh:mk(g('upperleg01'),g('lowerleg01'),Z),shin:mk(g('lowerleg01'),g('foot'),Z),arm:mk(g('upperarm01'),g('lowerarm01'),fa),fore:mk(g('lowerarm01'),g('wrist'),ua.clone().negate())}}
    const kI={thigh:0,shin:1,arm:2,fore:3},p=V();
    for(let i=0;i<n;i++){p.fromArray(P,i*3);const s=p.x>=0?'L':'R',ax=Math.abs(p.x),nz=N[i*3+2],nx=N[i*3]*Math.sign(p.x||1);let best=-1;
      for(const k of names){const m=MUSCLES[k];let f=-1,fb=0;
        for(const r of m){let g=-1,c=0;
          if(r.seg){const S=seg[s][r.seg],q=p.clone().sub(S.a),t=q.dot(S.d)/S.l;let th=Math.atan2(q.dot(S.o),q.dot(S.f))*180/Math.PI,d=th-r.a;d=((d+540)%360)-180;d+=(r.tw||0)*(t-.5);
            const u=(t-(r.t0+r.t1)/2)/((r.t1-r.t0)/2);g=1-Math.pow(Math.abs(u),2.2)-Math.pow(Math.abs(d/r.hw),2);c=d/r.hw;g=Math.min(g,(wb[i*4+kI[r.seg]]-(r.minw??.35))*3)}
          else{if(r.side*nz<(r.nz??-.05))continue;const a=(r.r||0)*Math.PI/180,dx=ax-r.x,dy=p.y-r.y,u=(dx*Math.cos(a)+dy*Math.sin(a))/r.w,v=(-dx*Math.sin(a)+dy*Math.cos(a))/(r.h*(1-(r.k||0)*u));
            g=1-Math.pow(Math.abs(u),r.p||2.2)-Math.pow(Math.abs(v),r.p||2.2);c=v;g=Math.min(g,((r.maxArm??.6)-wb[i*4+2])*3)}
          if(g>f){f=g;fb=c}}
        this.fields[k][i]=f;if(f>best&&!HIDDEN.has(k)){best=f;fib[i]=fb}}
      edge[i]=best}
    this.geo.setAttribute('aFib',new THREE.BufferAttribute(fib,1));this.geo.setAttribute('aEdge',new THREE.BufferAttribute(edge,1));
    this.geo.setAttribute('aPri',new THREE.BufferAttribute(new Float32Array(n).fill(-1),1));this.geo.setAttribute('aSec',new THREE.BufferAttribute(new Float32Array(n).fill(-1),1))}
  highlight(pri,sec){for(const[a,l]of[['aPri',pri],['aSec',sec]]){const o=this.geo.attributes[a].array.fill(-1);for(const k of l){const f=this.fields[k];if(!f)throw Error(k);for(let i=0;i<o.length;i++)o[i]=Math.max(o[i],f[i])}this.geo.attributes[a].needsUpdate=true}}
  makeMat(){const c=this.colors,m=new THREE.MeshPhysicalMaterial({color:c.skin,roughness:.5,clearcoat:.25,clearcoatRoughness:.5});
    m.onBeforeCompile=s=>{s.uniforms.uP={value:new THREE.Color(c.primary)};s.uniforms.uS={value:new THREE.Color(c.secondary)};this.u=s.uniforms;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aFib,aEdge,aPri,aSec;varying float vF,vE,vP,vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=aFib;vE=aEdge;vP=aPri;vS=aSec;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vF,vE,vP,vS;uniform vec3 uP,uS;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        float p_=smoothstep(G0,GW,vP),s_=smoothstep(G0,GW,vS)*(1.-p_);
        float st=.5+.5*sin(vF*34.);float ins=smoothstep(.05,.3,vE);
        diffuseColor.rgb=mix(diffuseColor.rgb,uS,s_*.85);diffuseColor.rgb=mix(diffuseColor.rgb,uP,p_*.95);
        float gr=1.-smoothstep(.0,.13,abs(vE-.02));
        diffuseColor.rgb*=1.-GR*gr;diffuseColor.rgb*=1.-(ST+.13*max(p_,s_))*st*ins;`.replace(/G0/g,(c.glow?-.75:0).toFixed(2)).replace(/GW/g,(c.glow?.25:.10).toFixed(2)).replace(/GR/g,(c.glow?.14:.20).toFixed(2)).replace(/ST/g,(c.glow?.10:.05).toFixed(2)))};
    return m}
}
// seg: limb-cylinder coordinates (t along bone, a = angle, 0 front / 90 outside / 180 back). Otherwise torso ellipse seen from front (side 1) or back (-1).
// muscles listed in HIDDEN only show when highlighted
export const HIDDEN=new Set(['abs','obliques','hipflexors']);
export const MUSCLES={
  abs:[{side:1,x:.036,y:1.245,w:.034,h:.034,p:3.2},{side:1,x:.036,y:1.172,w:.034,h:.034,p:3.2},{side:1,x:.034,y:1.075,w:.034,h:.058,p:3.2}],
  obliques:[{side:1,x:.112,y:1.12,w:.034,h:.105,r:8,nz:-.35}],
  hipflexors:[{seg:'thigh',a:-8,hw:26,t0:-.06,t1:.34,minw:.1}],
  quads:[{seg:'thigh',a:4,hw:24,t0:.14,t1:.90},{seg:'thigh',a:54,hw:30,t0:.16,t1:.93},{seg:'thigh',a:-42,hw:26,t0:.42,t1:.99}],
  adductors:[{seg:'thigh',a:-88,hw:26,t0:.08,t1:.72}],
  hamstrings:[{seg:'thigh',a:148,hw:28,t0:.22,t1:.97},{seg:'thigh',a:-154,hw:30,t0:.22,t1:.97}],
  calves:[{seg:'shin',a:150,hw:34,t0:.03,t1:.52},{seg:'shin',a:-146,hw:34,t0:.03,t1:.56}],
  tibialis:[{seg:'shin',a:22,hw:20,t0:.06,t1:.75}],
  glutes:[{side:-1,x:.082,y:.925,w:.088,h:.098,r:-20,nz:-.35}],
  lowerback:[{side:-1,x:.036,y:1.10,w:.030,h:.115}],
  lats:[{side:-1,x:.115,y:1.245,w:.062,h:.13,r:-14,nz:-.2}],
  traps:[{side:-1,x:.045,y:1.43,w:.060,h:.115,r:-24,nz:-.3}],
  chest:[{side:1,x:.094,y:1.356,w:.096,h:.068,r:16,k:.28,p:2.7,nz:-.1,maxArm:.5}],
  frontdelt:[{seg:'arm',a:20,hw:40,t0:-.22,t1:.42,minw:.12}],
  sidedelt:[{seg:'arm',a:95,hw:36,t0:-.25,t1:.46,minw:.12}],
  reardelt:[{seg:'arm',a:168,hw:36,t0:-.22,t1:.40,minw:.12}],
  biceps:[{seg:'arm',a:-8,hw:44,t0:.34,t1:.98}],
  triceps:[{seg:'arm',a:178,hw:64,t0:.30,t1:.94}],
  brachioradialis:[{seg:'fore',a:40,hw:38,t0:-.02,t1:.62}],
  forearm:[{seg:'fore',a:-50,hw:42,t0:.03,t1:.66},{seg:'fore',a:150,hw:50,t0:.05,t1:.70}],
};
