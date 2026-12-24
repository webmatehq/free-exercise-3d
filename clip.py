# clip.py [keys] -> does a bar or dumbbell go through the body? depth in mm of the worst frame (hands excluded)
import sys
from shot import *
JS='''k=>{const D=load(k),B=K.body,T=K.THREE,res=[];const skip=B.w.map(w=>w.reduce((a,[i,x])=>a+(/wrist|finger|metacarpal/.test(B.bones[i].name)?x:0),0)>.15);const hp=B.head.geometry.attributes.position.array;
const caps={barbell:[[.6,.014]],bar_small:[[.55,.014]],ez_bar:[[.36,.014]],smith_bar:[[.57,.014]],kettlebell:[[.066,.016]],short_bar:[[.25,.014]],lat_bar:[[.43,.014]],dumbbell:[[.147,.05,.077],]};let worst=[0];
for(let f=0;f<=24;f++){const t=D*f/24;draw(t);const pts=[];for(let i=0;i<B.nv;i++)if(!skip[i])pts.push([B.P[i*3],B.P[i*3+1],B.P[i*3+2],i]);const v=new T.Vector3();for(let i=0;i<hp.length;i+=9){v.set(hp[i],hp[i+1],hp[i+2]).applyQuaternion(B.head.quaternion).add(B.head.position);pts.push([v.x,v.y,v.z,-1])}
 for(const n in K.cur().props){const c=caps[n.split(':')[0]];if(!c)continue;const g=K.cur().props[n],q=g.quaternion.clone().invert();if(n.startsWith('kettle')){const o=new T.Vector3(0,-.122,0).applyQuaternion(g.quaternion).add(g.position);for(const[x,y,z,i]of pts){const d=.078-Math.hypot(x-o.x,y-o.y,z-o.z);if(d>worst[0])worst=[d,+t.toFixed(2),'bell '+(i<0?'head':B.bones[B.w[i][0][0]].name),x,y,z]}}for(const[x,y,z,i]of pts){v.set(x,y,z).sub(g.position).applyQuaternion(q);const ax=Math.abs(v.x);for(const[h,r,h0]of c){if(ax<h&&ax>(h0||0)){const d=r-Math.hypot(v.y,v.z);if(d>worst[0])worst=[d,+t.toFixed(2),i<0?'head':B.bones[B.w[i][0][0]].name,x,y,z]}}}}}
return worst}'''
with sync_playwright() as p:
    b,pg=open_kit(p);ks=sys.argv[1:] or [x['key'] for x in pg.evaluate('()=>list()')]
    for k in ks:
        r=pg.evaluate(JS,k)
        if r[0]>.002:print(k,round(r[0]*1000),'mm',r[1:3],[round(x,3) for x in r[3:]])
    b.close()
