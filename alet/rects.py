import math,gzip,collections,random
exec(open('/home/claude/bin.py').read().split("print(len(B))")[0].replace("open('/home/claude/ordubad/data/bld.bin','wb').write(gzip.compress(D,9))",""))
from shapely.geometry import Polygon,LineString,Point,box
from shapely import affinity
from shapely.strtree import STRtree
from shapely import affinity
W=dict(T=10,P=8.5,S=7,U=5.8,R=4.8,V=3.6,K=3.2,F=1.6)
lines=[];wd=[]
for l in open('/home/claude/ordubad/data/roads.txt'):
    l=l.rstrip('\n')
    if not l or l[0] not in W:continue
    a,_,n=l.partition('=');t=a.split();x=z=0;P=[]
    for q in t[1:]:
        u,v=map(float,q.split(','));x+=u;z+=v;P.append((x,z))
    if len(P)>1: lines.append(LineString(P)); wd.append((10.5 if n=='Heydər Əliyev prospekti' and l[0]=='S' and P[0][0]>-5000 else W[l[0]])/2+.6)
RT=STRtree(lines)
osm=[]
for l in open('/home/claude/ordubad/data/bld.txt'):
    t=l.split('|')[0].split();x=z=0;P=[]
    for q in t:
        u,v=map(float,q.split(','));x+=u;z+=v;P.append((x,z))
    if len(P)>2: osm.append(Polygon(P).buffer(0))
for l in open('/home/claude/ordubad/data/own.txt'):
    if l[0]=='B':
        t=list(map(float,l.split()[1:6])); osm.append(affinity.rotate(box(t[0]-t[2]/2-1,t[1]-t[3]/2-1,t[0]+t[2]/2+1,t[1]+t[3]/2+1),t[4]))
    elif l[0]=='H': pass
    elif l[2] in 'gtan':
        t=list(map(float,l.split()[2:7])); osm.append(affinity.rotate(box(t[0]-t[2]/2,t[1]-t[3]/2,t[0]+t[2]/2,t[1]+t[3]/2),t[4]))
OT=STRtree(osm)
def rect(g):
    r=g.minimum_rotated_rectangle
    if r.geom_type!='Polygon':return None
    c=list(r.exterior.coords);a,b=c[0],c[1];d=c[2];w=math.dist(a,b);h=math.dist(b,d);an=math.atan2(b[1]-a[1],b[0]-a[0]);m=r.centroid
    if w<h:w,h=h,w;an+=math.pi/2
    return m.x,m.y,w,h,an%math.pi,r
def split(g,dep=0):
    r=rect(g)
    if not r:return []
    f=g.area/max(r[2]*r[3],1e-6)
    if f>.77 or dep>=3 or g.area<30:
        # sahəni saxla
        k=math.sqrt(min(1,max(f,.6)));return [(r[0],r[1],r[2]*(k if f<.77 else 1),r[3]*(k if f<.77 else 1),r[4])]
    best=None;L=r[2]+r[3]+50
    for ax in(0,math.pi/2):
        for t in(.33,.5,.67):
            an=r[4]+ax;ln=r[2] if ax==0 else r[3];ux,uy=math.cos(an),math.sin(an);px=r[0]+ux*(t-.5)*ln;py=r[1]+uy*(t-.5)*ln
            hb=affinity.rotate(box(px,py-L,px+2*L,py+L),math.degrees(an),origin=(px,py))
            A=g.intersection(hb);B_=g.difference(hb);s=0;ps=[]
            for q in(A,B_):
                for p in getattr(q,'geoms',[q]):
                    if p.geom_type=='Polygon' and p.area>8: ps.append(p);rr=rect(p);s+=rr[2]*rr[3] if rr else 0
            if ps and(best is None or s<best[0]):best=(s,ps)
    return [x for p in best[1] for x in split(p,dep+1)] if best else []
out=[];st=collections.Counter();rnd=random.Random(3)
for bi,(P,h,ms) in enumerate(B):
    g=Polygon(P).buffer(0)
    if g.geom_type!='Polygon':g=max(getattr(g,'geoms',[g]),key=lambda q:q.area) if not g.is_empty else None
    if g is None or g.area<12:st['bad']+=1;continue
    if any(osm[k].intersection(g).area>.3*min(g.area,osm[k].area) for k in OT.query(g)):st['osm']+=1;continue
    for k in RT.query(g.buffer(6)):
        if lines[k].distance(g)<wd[k]:
            g=g.difference(lines[k].buffer(wd[k],cap_style=2))
            if g.is_empty:break
    if g.is_empty:st['road']+=1;continue
    ps=[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>14]
    if not ps:st['road']+=1;continue
    A=sum(p.area for p in ps);first=1
    for p in ps:
        for x,z,w,d,a in split(p.simplify(.6)):
            if d<2.4 or w<3:continue
            out.append((x,z,w,d,a,h,ms,first,min(A,6000)));first=0
    st['ok']+=1
print(st,len(out))
cl=lambda v:(math.floor(v[0]/1600),math.floor(v[1]/1600))
grp=[];
for r in out:
    if r[7]:grp.append([r])
    else:grp[-1].append(r)
grp.sort(key=lambda g:(cl(g[0]),g[0][0]))
by=bytearray()
def i24(v):v=round(v)+4194304;by.extend((v&255,v>>8&255,v>>16&255))
for q in grp:
    for x,z,w,d,a,h,ms,f,A in q:
        i24(x*4);i24(z*4);w2=min(1023,round(w*4));d2=min(1023,round(d*4));by.extend((w2&255,d2&255,(w2>>8)|(d2>>8)<<2|f<<4|(1 if A>420 else 0)<<5|(1 if A>1100 else 0)<<6|ms<<7,round(a/math.pi*255),h))
open('/home/claude/ordubad/data/bld.bin','wb').write(gzip.compress(bytes(by),9));print(len(by)//11,len(gzip.compress(bytes(by),9)))
