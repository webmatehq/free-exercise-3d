import sys
from shot import *
from PIL import ImageDraw
with sync_playwright() as p:
    b,pg=open_kit(p);L=pg.evaluate('()=>list()');S=270
    for pn in range(2):
        l=L[pn*22:pn*22+22];s=Image.new('RGB',(S*8,(S)*6))
        for i,x in enumerate(l):
            D=pg.evaluate('k=>load(k)',x['key'])
            for j,t in enumerate((0,D*.40 if x['key']!='twist' else .9)):
                pg.evaluate('t=>draw(t)',t);im=grab(pg).resize((S,S),Image.LANCZOS);ImageDraw.Draw(im).text((6,4),x['key'],fill=(90,90,90));s.paste(im,(S*(i%4*2+j),S*(i//4)))
        s.save(f'all{pn}.png')
    b.close()
