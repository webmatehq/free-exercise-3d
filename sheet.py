# sheet.py out.png key key ...  -> per exercise: start, middle, end (exercise camera) + end from the side; prints checks
import sys
from shot import *
with sync_playwright() as p:
    b,pg=open_kit(p);rows=[];S=440
    for k in sys.argv[2:]:
        try:
            D=pg.evaluate('n=>load(n)',k);L=[pg.evaluate('t=>draw(t)',D*i/48) for i in range(48)]
        except Exception as e: print(k,'ERROR',str(e)[:400]);continue
        pk=max(range(48),key=lambda i:L[i]['p']);ts=[0,D*pk/96,D*pk/48]
        row=Image.new('RGB',(S*5,S))
        for j,(t,v) in enumerate([(ts[0],None),(ts[1],None),(ts[2],None),(ts[0],dict(az=90,el=3)),(ts[2],dict(az=90 if k not in() else 0,el=3))]):
            pg.evaluate('([t,v])=>draw(t,v)',[t,v]);row.paste(grab(pg).resize((S,S),Image.LANCZOS),(S*j,0))
        rows.append(row);keys=[q for q in L[0] if isinstance(L[0][q],(int,float))]
        bad={q:round(max(x[q] for x in L),3) for q in keys if q[:2] in('lg','ar') and max(x[q] for x in L)>.004}
        print(k,'SHORT' if bad else 'ok',bad,{q:(L[0][q],L[pk][q]) for q in keys if q[:2] not in('lg','ar') and not q.endswith('R') and q not in('p','minZ','maxZ')},'minY',min(x['minY'] for x in L))
    im=Image.new('RGB',(S*5,S*len(rows)));[im.paste(r,(0,S*i)) for i,r in enumerate(rows)];im.save(sys.argv[1]);b.close()
