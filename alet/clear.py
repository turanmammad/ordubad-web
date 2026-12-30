import math
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely.affinity import translate
D='/home/claude/ordubad/data/'
R=[]
for l in open(D+'roads.txt').read().split('\n'):
    if not l: continue
    b,_,n=l.partition('=');k,*q=b.split(' ');x=z=0;P=[]
    for s in q:
        a=s.split(',');x+=float(a[0]);z+=float(a[1]);P.append([x,z])
    R.append([k,P,n,l])
for r in R:
    if r[0]=='R' and math.hypot(r[1][0][0]+544,r[1][0][1]-59)<2:
        P=r[1][:1]+[[-550,66],[-554.7,81.5],[-561.9,96.6],[-569.9,107.7],[-581.8,123.6],[-594,133],[-630,191.7],[-641,211]]+r[1][1:];r[1]=P;r[3]=r[0]+' '+' '.join(f"{round(a[0]-(P[t-1][0] if t else 0),1):g},{round(a[1]-(P[t-1][1] if t else 0),1):g}" for t,a in enumerate(P))+'='+r[2];print('bağça küçəsi')
# Mərkəzi bazara giriş yolu: iki bina arasından
hit=0
for r in R:
    if r[0]=='V' and any(math.hypot(p[0]+515,p[1]-612)<3 for p in r[1]) and any(math.hypot(p[0]+552,p[1]-585)<6 for p in r[1]):
        P=r[1];i=min(range(len(P)),key=lambda i:math.hypot(P[i][0]+557,P[i][1]-571));j=min(range(len(P)),key=lambda i:math.hypot(P[i][0]+515,P[i][1]-612))
        new=[[-549,579],[-541,587],[-525,602.5]];
        r[1]=(P[:i+1]+new+P[j:]) if i<j else (P[:j+1]+new[::-1]+P[i:]);hit=1
        q=r[1];s=r[0]+' '+' '.join(f"{round(a[0]-(q[t-1][0] if t else 0),1):g},{round(a[1]-(q[t-1][1] if t else 0),1):g}" for t,a in enumerate(q));r[3]=s+('='+r[2] if r[2] else '')
print('bazar yolu',hit)
def yol(k,P,n):
    s=k+' '+' '.join(f"{round(a[0]-(P[t-1][0] if t else 0),1):g},{round(a[1]-(P[t-1][1] if t else 0),1):g}" for t,a in enumerate(P));R.append([k,P,n,s+('='+n if n else '')])
def node(x,z,ks='TPSU'): return min((q for r in R if r[0] in ks for q in r[1]),key=lambda q:math.hypot(q[0]-x,q[1]-z))
a=node(-13591,-18609);print('Behrud düyün',a);yol('U',[list(a),[-13630,-18596],[-13682,-18584],[-13704,-18565],[-13713,-18520],[-13704,-18475],[-13693,-18452],[-13660,-18419],[-13600,-18389],[-13591,-18363],[-13584,-18341],[-13588,-18320],[-13580,-18311],[-13559,-18316],[-13540,-18318],[-13521,-18317],[-13491,-18325],[-13473,-18334],[-13449,-18334]],'Behrud kənd yolu')
a=node(-16110,-19150);print('bənd düyün',a);yol('U',[list(a),[-16085,-19172],[-16045,-19194],[-15965,-19186],[-15930,-19178]],'Biləv bəndi yolu')
for r in R:
    if r[2] in('N. Rəfiyev küçəsi','N.Rəfiyev') and r[0] in 'RU': r[0]='S';r[3]='S'+r[3][1:];print('Rəfiyev enləndi',len(r[1]))
# peyk şəklindən (Google, 1200 m) oxunan kənd döngələri: OSM-də yoxdur
def pk(X,Z,L,m=1.1016): return [[X+(a-490.2)*m,Z+(b-504.7)*m] for a,b in L]
BI=(-15428.3,-18892.2);BE=(-13591.8,-18603.6)
def onroad(q):
    b=None
    for r in R:
        if r[0] not in 'TPSUR' or len(r[1])<2: continue
        for (x0,z0),(x1,z1) in zip(r[1],r[1][1:]):
            if min(abs(x0-q[0]),abs(x1-q[0]))>400: continue
            dx,dz=x1-x0,z1-z0;t=max(0,min(1,((q[0]-x0)*dx+(q[1]-z0)*dz)/(dx*dx+dz*dz or 1)));u=[x0+dx*t,z0+dz*t];d=math.hypot(u[0]-q[0],u[1]-q[1])
            if b is None or d<b[0]: b=(d,u)
    return b
def dongə(k,P,n,s0=1,s1=0):
    for f,i in((s0,0),(s1,-1)):
        if f:
            d,u=onroad(P[i]);print(n,'qoşulma',round(d,1))
            if d<30: P[i]=u
    yol(k,P,n)
dongə('R',pk(*BI,[(428,600),(445,617),(470,628),(500,637),(523,638),(560,650),(585,664),(612,680),(640,688)]),'Biləv çay yolu')
dongə('R',pk(*BI,[(528,638),(540,592),(528,545),(515,505),(503,470),(492,440),(478,412),(472,396),(480,380),(503,365),(530,352),(560,332),(592,312)]),'Biləv yuxarı yol')
dongə('V',pk(*BI,[(515,505),(524,478),(518,450),(510,425)]),'')
dongə('R',pk(*BI,[(494,738),(470,707),(440,680),(400,650),(355,628),(312,618)]),'Biləv dağ yolu')
dongə('R',pk(*BI,[(78,325),(110,320),(150,335),(178,348),(195,362),(222,382)]),'Biləv bağ yolu')
dongə('V',pk(*BI,[(272,477),(258,488),(246,502),(224,526)]),'')
dongə('K',[[-14908.5+(a-728)*.7344,-18703.5+(b-408.5)*.7344] for a,b in[(352,622),(356,680),(348,722),(300,704),(262,662),(243,672),(236,700),(222,770)]],'')
dongə('R',pk(*BE,[(368,418),(378,404),(392,391),(420,382),(438,373),(451,352),(449,330),(433,296),(416,270),(410,235)]),'Behrud dərə yolu')
dongə('U',[[-13449,-18334]]+pk(*BE,[(626,742),(636,722),(650,708),(680,695),(712,683),(745,671),(778,657),(808,647),(838,635)]),'Behrud kənd yolu',0,1)
dongə('R',pk(*BE,[(490,778),(484,805),(478,832),(470,852)]),'')
open(D+'roads.txt','w').write('\n'.join(r[3] for r in R)+'\n')
W={'T':11,'P':12,'S':8,'U':5.8,'R':4.8,'V':3.6}
inb=lambda x,z:-32000<x<12000 and -36000<z<6000
L=[LineString(r[1]).buffer(W[r[0]]/2-.1,cap_style=2) for r in R if r[0] in W and len(r[1])>1 and any(inb(*p) for p in r[1])]
from shapely.strtree import STRtree
T=STRtree(L);bad=lambda p:sum(L[i].intersection(p).area for i in T.query(p))
st=[0,0,0,0]
def fix(p,lim=7):
    if bad(p)<.3: return p
    for r in [x*.75 for x in range(1,int(lim/.75)+1)]:
        for a in range(16):
            q=translate(p,math.cos(a*math.pi/8)*r,math.sin(a*math.pi/8)*r)
            if bad(q)<.3: st[0]+=1;return q
    return None
out=[]
for l in open(D+'bld.txt').read().split('\n'):
    if not l: continue
    f=l.split('|');x=z=0;P=[]
    for q in f[0].split():
        u,v=map(float,q.split(','));x+=u;z+=v;P.append((x,z))
    if not inb(*P[0]) or len(P)<3: out.append(l);continue
    p=Polygon(P)
    if not p.is_valid: p=p.buffer(0)
    if bad(p)<.3: out.append(l);continue
    q=fix(p,3 if f[1] else 7)
    if q is None:
        q=p.difference(unary_union([L[i] for i in T.query(p)]))
        if q.geom_type!='Polygon': q=max(q.geoms,key=lambda g:g.area) if len(getattr(q,'geoms',[])) else None
        if q is None or q.area<35: st[1]+=1;continue
        q=q.simplify(.6);st[2]+=1
    c=list(q.exterior.coords)[:-1];s=' '.join(f"{round(a[0]-(c[t-1][0] if t else 0),1):g},{round(a[1]-(c[t-1][1] if t else 0),1):g}" for t,a in enumerate(c));out.append('|'.join([s]+f[1:]))
open(D+'bld.txt','w').write('\n'.join(out)+'\n')
O=[]
for l in open(D+'own.txt').read().split('\n'):
    if not l.startswith('B '): O.append(l);continue
    f=l.split();x,z,w,d,a=map(float,f[1:6]);A=math.radians(a);c,s=math.cos(A),math.sin(A)
    mk=lambda x,z,w,d:Polygon([(x+i*w/2*c-j*d/2*s,z+i*w/2*s+j*d/2*c) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    p=mk(x,z,w,d)
    if not inb(x,z) or bad(p)<.3: O.append(l);continue
    q=fix(p,3.1);
    if q is not None: x,z=q.centroid.x,q.centroid.y
    else:
        done=0
        for cut in [i*1. for i in range(1,int(max(w,d)*.6))]:
            for ax,sg in((0,1),(0,-1),(1,1),(1,-1)):
                W2,D2=(w-cut,d) if ax==0 else (w,d-cut)
                if W2<5 or D2<5: continue
                X,Z=(x+sg*cut/2*c,z+sg*cut/2*s) if ax==0 else (x-sg*cut/2*s,z+sg*cut/2*c)
                if bad(mk(X,Z,W2,D2))<.3: x,z,w,d=X,Z,W2,D2;done=1;break
            if done: break
        if not done: st[1]+=1;continue
        st[3]+=1
    O.append('B %g %g %g %g %s %s'%(round(x,1),round(z,1),round(w,1),round(d,1),f[5],' '.join(f[6:])))
open(D+'own.txt','w').write('\n'.join(O))
print('sürüşdü %d, çıxdı %d, kəsildi %d+%d'%tuple([st[0],st[1],st[2],st[3]]))
