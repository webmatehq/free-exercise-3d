# zoom.py out.png "key,t,az,el,d,x,y,z" ...
import sys
from shot import *
with sync_playwright() as p:
    b,pg=open_kit(p);im=[]
    for a in sys.argv[2:]:
        k,*v=a.split(',');v=[float(x) for x in v];pg.evaluate('n=>load(n)',k);pg.evaluate('([t,v])=>draw(t,v)',[v[0],dict(az=v[1],el=v[2],d=v[3],at=v[4:7])]);im.append(grab(pg).resize((500,500)))
    c=4;s=Image.new('RGB',(500*c,500*((len(im)+c-1)//c)));[s.paste(m,(500*(i%c),500*(i//c))) for i,m in enumerate(im)];s.save(sys.argv[1]);b.close()
