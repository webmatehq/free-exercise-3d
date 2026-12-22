import json,numpy as np
V=[];F=[];g=None
for l in open('vendor-mh/base.obj'):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '):g=l.split()[1]
    elif l.startswith('f ') and g=='body':F.append([int(x.split('/')[0])-1 for x in l.split()[1:]])
V=np.array(V)
def tgt(n,w):
    for l in open(f'vendor-mh/{n}.target'):
        if l[0] in '#\n':continue
        a=l.split();V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
import os;LEAN=os.environ.get('BODY')!='classic'
tgt('caucasian-male-young',1)
if LEAN:tgt('universal-male-young-maxmuscle-minweight',1);tgt('male-young-maxmuscle-averageweight-idealproportions',.8)
else:tgt('universal-male-young-maxmuscle-averageweight',.75);tgt('male-young-maxmuscle-averageweight-idealproportions',.8)
S=json.load(open('vendor-mh/default.mhskel'));W=json.load(open('vendor-mh/default_weights.mhw'))['weights']
J={k:V[v].mean(0) for k,v in S['joints'].items()}
used=sorted({i for f in F for i in f}); ys=V[used][:,1]; y0=ys.min(); s=1.78/(ys.max()-y0)
T=lambda p:(np.asarray(p)-[0,y0,0])*s
keep=lambda b:any(b.startswith(p) for p in('root','spine','neck','pelvis','clavicle','shoulder','upper','lower','wrist','meta','finger','foot','toe')) or b=='head'
def anc(b):
    while not keep(b):b=S['bones'][b]['parent']
    return b
B=[b for b in S['bones'] if keep(b)]
order=[]
def add(b):
    if b in order:return
    p=S['bones'][b]['parent']
    if p:add(p)
    order.append(b)
for b in B:add(b)
bones=[dict(name=b,parent=S['bones'][b]['parent'],head=T(J[S['bones'][b]['head']]).round(5).tolist(),tail=T(J[S['bones'][b]['tail']]).round(5).tolist()) for b in order]
ix={b:i for i,b in enumerate(order)}
w=[{} for _ in V]
for b,l in W.items():
    for i,x in l: a=ix[anc(b)];w[i][a]=w[i].get(a,0)+x
P=T(V)
# smooth faceless head: low order spherical-harmonic-like polynomial fit of the outer skull
hi=ix['head']; hv=np.array([i for i in used if w[i].get(hi,0)>.6])
H=P[hv]; c=np.array([0,(H[:,1].min()+H[:,1].max())/2+.01,np.median(H[:,2])])
c=np.array([0,1.685,.052])
def sd(p):
    def el(q,ce,ra):
        k=np.linalg.norm((q-ce)/ra,axis=1);return (k-1)*min(ra)
    A=el(p,np.array([0,1.700,.040]),np.array([.077,.087,.096]));B=el(p,np.array([0,1.640,.080]),np.array([.052,.066,.062]))
    k=.05;h=np.clip(.5+.5*(B-A)/k,0,1);return B*(1-h)+A*h-k*h*(1-h)
n1,n2=64,96;hp=[];hf=[]
for i in range(n1+1):
    for j in range(n2):
        a,b=np.pi*i/n1,2*np.pi*j/n2;hp.append([np.sin(a)*np.sin(b),np.cos(a),np.sin(a)*np.cos(b)])
hp=np.array(hp);lo=np.zeros(len(hp));up=np.full(len(hp),.25)
for _ in range(40):
    m_=(lo+up)/2;ins=sd(c+hp*m_[:,None])<0;lo=np.where(ins,m_,lo);up=np.where(ins,up,m_)
hp=c+hp*lo[:,None]
print('skull',H.min(0),H.max(0))
for i in range(n1):
    for j in range(n2):hf.append([i*n2+j,(i+1)*n2+j,(i+1)*n2+(j+1)%n2,i*n2+(j+1)%n2])
# tuck the old face/jaw inside the smooth head
for i in {i for f in F for i in f}:
    x=w[i].get(hi,0)
    if x>.05:
        d_=P[i]-c;l_=np.linalg.norm(d_);ks=np.linspace(.2,1.6,141);q=sd(c+d_/l_*(ks*l_)[:,None]);ins=ks[q<-.007]
        k=min(1,ins.max()) if len(ins) else 1;t_=np.clip((x-.05)/.45,0,1);P[i]=c+d_*(1+(k-1)*t_)
F=[f for f in F if not all(w[i].get(hi,0)>.93 for i in f)]
used=sorted({i for f in F for i in f});m={i:k for k,i in enumerate(used)}
out=dict(bones=bones,v=P[used].round(5).ravel().tolist(),f=[[m[i] for i in f] for f in F],
 w=[[[b,round(x/sum(w[i].values()),4)] for b,x in sorted(w[i].items(),key=lambda t:-t[1])[:6]] for i in used],
 hv=hp.round(5).ravel().tolist(),hf=hf)
json.dump(out,open('src/body.json' if LEAN else 'src/body-classic.json','w'))
print(len(used),len(F),'quads only',all(len(f)==4 for f in F))
