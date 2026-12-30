# OSM-in tam həndəsəsi ilə yolları yeniləyir: oxu bak2 + osm.txt, yaz ordubad/data/roads.txt
import math,collections
from shapely.geometry import LineString,box,Point
from shapely.strtree import STRtree
def rd(l,s=1):
    x=z=0;P=[]
    for q in l.split():
        a=q.split(',');x+=float(a[0])*s;z+=float(a[1])*s;P.append((x,z))
    return P
KM={'trunk':'T','trunk_link':'T','primary':'P','primary_link':'P','secondary':'S','secondary_link':'S','tertiary':'U','tertiary_link':'U','unclassified':'U','residential':'R','living_street':'R','service':'V','track':'K','path':'F','footway':'F','pedestrian':'F'}
old=[];rest=[]
for l in open('bak2/data/roads.txt'):
    l=l.rstrip('\n')
    if not l: continue
    b,_,n=l.partition('=')
    if b[0] in 'TPSURVKF' and len(b[2:].split())>1: old.append([b[0],n,rd(b[2:])])
    else: rest.append(l)
osm=[]
for l in open('osm.txt'):
    f=l.rstrip('\n').split('|')
    if f[0][0]!='h' or f[0][2:] not in KM: continue
    p=rd(f[5],.1);q=[p[0]]
    for a in p[1:]:
        if math.dist(a,q[-1])>.3: q.append(a)
    if len(q)>1: osm.append([KM[f[0][2:]],f[1],q,f[0][2:]])
OL=[LineString(o[2]) for o in old];TO=STRtree(OL)
def match(L,r=30):
    """ən yaxşı uyğun köhnə yol: növü və adı"""
    n=max(2,int(L.length/25));V=collections.Counter()
    for i in range(n+1):
        p=L.interpolate(i/n,normalized=True);b=None
        for j in TO.query(p.buffer(r)):
            d=OL[j].distance(p)
            if d<r and (b is None or d<b[0]): b=(d,j)
        if b: V[b[1]]+=1
    return V,n+1
TOWN=box(-1200,-1450,760,1700)
out=[];st=collections.Counter()
def emit(k,n,P): out.append((k,n,P))
def parts(g): return [q for q in (getattr(g,'geoms',None) or [g]) if q.geom_type=='LineString' and q.length>2]
ends=[]
townOld=[]
for (k,n,p),L in zip(old,OL):
    if L.intersects(TOWN):
        for q in parts(L.intersection(TOWN)):
            c=list(q.coords);emit(k,n,c);townOld.append(q);ends+=[e for e in (c[0],c[-1]) if TOWN.boundary.distance(Point(e))<.5]
TT=STRtree(townOld)
def snap(c):
    for i in(0,-1):
        if TOWN.boundary.distance(Point(c[i]))<.5 and ends:
            e=min(ends,key=lambda e:math.dist(e,c[i]))
            if math.dist(e,c[i])<25: c[i]=e
    return c
for k,n,p,h in osm:
    L=LineString(p);V,m=match(L);j=V.most_common(1)[0] if V else None
    nm=old[j[0]][1] if j and j[1]>m*.5 and old[j[0]][0]==k else ''
    if not nm and n and any(c in n for c in 'əüöğışçaeiouAEIOU') and all(ord(c)<0x590 for c in n): nm=n
    if h=='service' and not(p[0][0]>-32000) and not(j and old[j[0]][0]=='V' and L.distance(OL[j[0]])<4 and j[1]>m*.6): st['servis atıldı']+=1;continue
    if h in('footway','pedestrian') and p[0][0]<-32000 and not(j and old[j[0]][0]=='F'): continue
    if L.intersects(TOWN):
        for q in parts(L.difference(TOWN)): emit(k,nm,snap(list(q.coords)))
        for q in parts(L.intersection(TOWN)):
            near=q
            for i in TT.query(q.buffer(9)): near=near.difference(townOld[i].buffer(9))
            for g in parts(near):
                if g.length>14 and h!='footway':
                    c=list(g.coords)
                    for t in(0,-1):
                        P=Point(c[t]);w=min(townOld,key=lambda o:o.distance(P))
                        if w.distance(P)<9.6:
                            e=w.interpolate(w.project(P));c.insert(0 if t==0 else len(c),(e.x,e.y))
                    emit(k,nm,c);st['şəhərdə yeni']+=1;print('yeni',k,nm,round(g.length),[round(v) for v in c[0]])
    else: emit(k,nm,p);st[k]+=1
G=STRtree([LineString(p).buffer(35) for k,n,p,h in osm])
for (k,n,p),L in zip(old,OL):
    r=L.difference(TOWN)
    for i in G.query(L): r=r.difference(G.geometries[i])
    for q in parts(r):
        if q.length>120: emit(k,n,list(q.coords));st['köhnə qalan']+=1
def fmt(k,n,P):
    s=[];x=z=0
    for a in P:
        X,Z=round(a[0],1),round(a[1],1);u,v=round(X-x,1),round(Z-z,1)
        if s and not u and not v: continue
        s.append(f"{u:g},{v:g}");x,z=X,Z
    return k+' '+' '.join(s)+('='+n if n else '') if len(s)>1 else None
open('ordubad/data/roads.txt','w').write('\n'.join([q for q in (fmt(*o) for o in out) if q]+rest)+'\n')
print(dict(st),len(out))
