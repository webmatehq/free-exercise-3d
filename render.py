# render.py [keys]  -> out/<slug>.mp4 (1080), -540.mp4, .webp poster (middle of the repetition) and catalog.json
import os,sys,subprocess,json
from shot import *
os.makedirs('out',exist_ok=True);FPS=30
with sync_playwright() as p:
    b,pg=open_kit(p);L=pg.evaluate('()=>list()');want=sys.argv[1:]
    for x in L:
        if want and x['key'] not in want:continue
        n=x['slug'];F=round(pg.evaluate('k=>load(k)',x['key'])*FPS);best=-1
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','png','-i','-','-vf','format=yuv420p','-c:v','libx264','-preset','slow','-crf','20','-movflags','+faststart',f'out/{n}.mp4'],stdin=subprocess.PIPE)
        for f in range(F):
            i=pg.evaluate('t=>draw(t)',f/FPS);raw=base64.b64decode(pg.evaluate("document.querySelector('canvas').toDataURL('image/png')").split(',')[1]);ff.stdin.write(raw)
            if i['p']>best and i['p']<=.6:best=i['p'];Image.open(io.BytesIO(raw)).convert('RGB').save(f'out/{n}.webp',quality=88)
        ff.stdin.close();assert ff.wait()==0
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'out/{n}.mp4','-vf','scale=540:-2:flags=lanczos','-c:v','libx264','-preset','slow','-crf','24','-movflags','+faststart',f'out/{n}-540.mp4'],check=True)
        print(n,F,os.path.getsize(f'out/{n}.mp4')//1024,os.path.getsize(f'out/{n}-540.mp4')//1024,flush=True)
    json.dump([dict(id=x['slug'],name_en=x['en'],name_es=x['es'],primary=x['primary'],secondary=x['secondary'],duration=x['duration'],free_exercise_db_ids=x['fedb'],video=f"out/{x['slug']}.mp4",video_small=f"out/{x['slug']}-540.mp4",poster=f"out/{x['slug']}.webp") for x in L],open('catalog.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
    b.close()
