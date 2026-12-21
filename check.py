# check.py [keys] -> every frame of every exercise: limbs out of reach, body below the floor, sudden jumps, loop closure
import sys,json
from shot import *
JS='''(k)=>{const D=load(k),F=Math.round(D*30),P=[],B=K.body,L=[];for(let f=0;f<=F;f++){L.push(draw(f/30));P.push(B.geo.attributes.position.array.slice())}
let vmax=0,amax=0,af=0,loop=0;const n=P[0].length;for(let i=0;i<n;i+=3){loop=Math.max(loop,Math.hypot(P[F][i]-P[0][i],P[F][i+1]-P[0][i+1],P[F][i+2]-P[0][i+2]))}
for(let f=1;f<F;f++)for(let i=0;i<n;i+=9){const d=(a,b,j)=>P[a][i+j]-P[b][i+j];const v=Math.hypot(d(f,f-1,0),d(f,f-1,1),d(f,f-1,2)),a=Math.hypot(d(f+1,f,0)-d(f,f-1,0),d(f+1,f,1)-d(f,f-1,1),d(f+1,f,2)-d(f,f-1,2));if(v>vmax)vmax=v;if(a>amax){amax=a;af=f}}
let sh=0;for(const l of L)for(const q in l)if(/^(lg|ar|as|ks)/.test(q))sh=Math.max(sh,l[q]);
return{sh,vmax,amax,at:af/30,loop,minY:Math.min(...L.map(l=>l.minY))}}'''
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=open_kit(p);ks=sys.argv[1:] or [x['key'] for x in pg.evaluate('()=>list()')];print(len(ks))
        for k in ks:
            r=pg.evaluate(JS,k);bad=[n for n,c in dict(reach=r['sh']>.004,jump=r['amax']>.014,loop=r['loop']>.004,floor=r['minY']<-.004).items() if c];print(f"{k:18}",{q:round(v,4) for q,v in r.items()},*bad)
        b.close()
