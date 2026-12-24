# solid.py [keys] -> does ANY piece of equipment (frames, levers, plates, cables, pads) go through the body? worst depth per piece in mm (hands excluded)
import sys
from shot import *
JS='''k=>{const D=load(k),B=K.body,T=K.THREE,N=24;const skip=B.w.map(w=>w.reduce((a,[i,x])=>a+(/wrist|finger|metacarpal/.test(B.bones[i].name)?x:0),0)>.15);const hp=B.head.geometry.attributes.position.array,out={};const stage=K.sc.children.filter(c=>c.isGroup&&c!==B.group)[0],v=new T.Vector3();
const draws=K.cur();for(let f=0;f<=N;f++){const t=D*f/N;draw(t);K.sc.updateMatrixWorld(true);const pts=[];for(let i=0;i<B.nv;i++)if(!skip[i])pts.push([B.P[i*3],B.P[i*3+1],B.P[i*3+2],i]);for(let i=0;i<hp.length;i+=9){v.set(hp[i],hp[i+1],hp[i+2]).applyQuaternion(B.head.quaternion).add(B.head.position);pts.push([v.x,v.y,v.z,-1])}
 let n=0;stage.traverse(m=>{if(!m.isMesh)return;n++;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const s=new T.Vector3(),q=new T.Quaternion(),p=new T.Vector3();m.matrixWorld.decompose(p,q,s);q.invert();const h=g.boundingBox.max.clone().multiply(s),l=g.boundingBox.min.clone().multiply(s),round=/Cylinder|Lathe/.test(g.type),ball=/Sphere/.test(g.type);if(h.x<=0)return;
  for(const[x,y,z,i]of pts){v.set(x,y,z).sub(p).applyQuaternion(q);let d;if(ball)d=h.x-v.length();else if(round)d=Math.min(h.x-Math.hypot(v.x,v.z),h.y-v.y,v.y-l.y);else d=Math.min(h.x-Math.abs(v.x),h.y-Math.abs(v.y),h.z-Math.abs(v.z));if(d>.004&&d>(out[n]?.[0]||0))out[n]=[+(d*1000).toFixed(0)/1000,+t.toFixed(2),g.type.slice(0,6)+' '+h.toArray().map(a=>a.toFixed(2)),i<0?'head':B.bones[B.w[i][0][0]].name,x.toFixed(2),y.toFixed(2),z.toFixed(2)]}})}
return Object.values(out).sort((a,b)=>b[0]-a[0]).slice(0,7)}'''
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=open_kit(p);ks=sys.argv[1:] or [x['key'] for x in pg.evaluate('()=>list()')]
        for k in ks:
            for r in pg.evaluate(JS,k):print(k,round(r[0]*1000),'mm',*r[1:])
        b.close()
