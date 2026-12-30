import base64,gzip,math,numpy as np
from shapely.geometry import Polygon,LineString
from shapely.strtree import STRtree
import shapely
D='/home/claude/ordubad/data/'
b=gzip.decompress(base64.b64decode(open(D+'blk.txt').read()));n=len(b)//11;A=np.frombuffer(b,np.uint8)[:n*11].reshape(n,11).astype(np.int64)
x=((A[:,0]|A[:,1]<<8|A[:,2]<<16)-4194304)/4;z=((A[:,3]|A[:,4]<<8|A[:,5]<<16)-4194304)/4;f=A[:,8];w=(A[:,6]|(f&3)<<8)/4;d=(A[:,7]|(f>>2&3)<<8)/4;a=A[:,9]/255*math.pi;h=A[:,10];ft=f>>4&7
import re
s=open('/home/claude/ordubad/js/core.js').read();print(re.findall(r"const [A-Z]+ *= *\{ *T:.{0,160}",s)[:2])
W={'T':11,'P':12,'S':8,'U':5.8,'R':4.8,'V':3.6,'K':3.2,'Y':5}
L=[];M=[]
for l in open(D+'roads.txt'):
    q,_,_n=l.strip().partition('=');k,*q=q.split(' ')
    if k not in 'TPSURV': continue
    X=Z=0;P=[]
    for t in q:
        u,v=map(float,t.split(','));X+=u;Z+=v;P.append((X,Z))
    if len(P)<2: continue
    L.append(LineString(P));M.append(W[k]/2+(1.9 if k in 'TPS' else 1.0 if k!='V' else .3))
R=np.array([l.buffer(m,cap_style='flat',join_style='mitre',mitre_limit=2) for l,m in zip(L,M)],dtype=object);T=STRtree(R)
def rect(x,z,w,d,a):
    c,s=math.cos(a),math.sin(a);return Polygon([(x+i*w/2*c-j*d/2*s,z+i*w/2*s+j*d/2*c) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
P=np.array([rect(*q) for q in zip(x,z,w,d,a)],dtype=object)
hit=np.unique(T.query(P,predicate='intersects')[0]);print('yolda',len(hit),'/',n)
g=np.cumsum(ft&1);idx={}
for i in range(n): idx.setdefault(g[i],[]).append(i)
def bad(p): return any(R[i].intersection(p).area>.25 for i in T.query(p,predicate='intersects'))
G=sorted({g[i] for i in hit});mv=dl=sh=0;kill=np.zeros(n,bool)
dirs=[(math.cos(t*math.pi/6),math.sin(t*math.pi/6)) for t in range(12)]
for q in G:
    I=idx[q];ps=[P[i] for i in I]
    if not any(bad(p) for p in ps): continue
    done=False
    for r in (.8,1.6,2.5,3.5,4.6,6):
        for cx,cz in dirs:
            if not any(bad(shapely.affinity.translate(p,cx*r,cz*r)) for p in ps):
                for i in I: x[i]+=cx*r;z[i]+=cz*r
                done=True;mv+=1;break
        if done: break
    if done: continue
    for i in I:
        if not bad(P[i]): continue
        ok=False;m=max(w[i],d[i])
        for cut in np.arange(1,m*.65,1.):
            for ax,sg in((0,1),(0,-1),(1,1),(1,-1)):
                w2,d2=(w[i]-cut,d[i]) if ax==0 else (w[i],d[i]-cut)
                if min(w2,d2)<4: continue
                c,s=math.cos(a[i]),math.sin(a[i]);x2,z2=(x[i]+sg*cut/2*c,z[i]+sg*cut/2*s) if ax==0 else (x[i]-sg*cut/2*s,z[i]+sg*cut/2*c)
                if not bad(rect(x2,z2,w2,d2,a[i])): x[i],z[i],w[i],d[i]=x2,z2,w2,d2;ok=True;break
            if ok: break
        if ok: sh+=1
        else: kill[i]=True;dl+=1
print('sürüşdü',mv,'kiçildi',sh,'çıxdı',dl)
# qrup başı silinibsə növbəti parça baş olur
for q in G:
    I=[i for i in idx[q] if not kill[i]]
    if I: ft[I[0]]|=1
by=bytearray()
for i in range(n):
    if kill[i]: continue
    for v in (x[i],z[i]):
        u=round(v*4)+4194304;by.extend((u&255,u>>8&255,u>>16&255))
    W4,D4=round(w[i]*4),round(d[i]*4);by.extend((W4&255,D4&255,(W4>>8&3)|(D4>>8&3)<<2|int(ft[i])<<4,int(A[i,9]),int(h[i])))
open(D+'blk.txt','w').write(base64.b64encode(gzip.compress(bytes(by),9)).decode())
O=[];k=0
for l in open(D+'own.txt').read().split('\n'):
    if not l.startswith('H '): O.append(l);continue
    X,Z,ww,dd,aa=map(float,l.split()[1:6]);t=math.radians(aa)
    p=rect(X,Z,ww,dd,t)
    if not bad(p): O.append(l);continue
    for r in np.arange(.8,9,.8):
        o=[(cx*r,cz*r) for cx,cz in dirs if not bad(rect(X+cx*r,Z+cz*r,ww,dd,t))]
        if o: O.append('H %g %g %g %g %g'%(round(X+o[0][0],1),round(Z+o[0][1],1),ww,dd,aa));k+=1;break
open(D+'own.txt','w').write('\n'.join(O));print('H sürüşdü',k)
