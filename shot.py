# usage: shot.py out.png ex "t,az[,el,d]" ...   -> contact sheet
import sys,io,http.server,threading,functools,base64
from PIL import Image
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
H.extensions_map['.js']='text/javascript'
def open_kit(p):
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);pg=b.new_page(viewport=dict(width=1080,height=1080))
    pg.on('console',lambda m:print('JS',m.text) if m.type in('error','warning') and 'GPU stall' not in m.text else None);pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'+(('?look='+__import__('os').environ['LOOK']) if __import__('os').environ.get('LOOK') else ''));pg.wait_for_function('window.ready',timeout=60000);return b,pg
def grab(pg,q=None):
    d=pg.evaluate("document.querySelector('canvas').toDataURL('image/png')");return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=open_kit(p);pg.evaluate('n=>load(n)',sys.argv[2]);im=[]
        for a in sys.argv[3:]:
            x=[float(v) for v in a.split(',')];v=dict(zip(['az','el','d','fov'],x[1:]))
            if len(x)>5:v['at']=x[5:8]
            print(a,pg.evaluate('([t,v])=>draw(t,v)',[x[0],v]));im.append(grab(pg).resize((640,640)))
        c=min(3,len(im));s=Image.new('RGB',(640*c,640*((len(im)+c-1)//c)))
        for i,m in enumerate(im):s.paste(m,(640*(i%c),640*(i//c)))
        s.save(sys.argv[1]);b.close()
