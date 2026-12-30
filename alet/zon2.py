import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates as mc,gaussian_filter
Image.MAX_IMAGE_PIXELS=None
def rd(f,q):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float);return (a[...,0]*256+a[...,1])*q
D='ordubad/data/';G={'ord':(-6400,-6400,25,rd(D+'h_ord.png',.1)),'city':(-59840,-40640,25,rd(D+'h_city.png',.1))}
R=rd(D+'h_reg.png',2);reg=lambda X,Z:mc(R,[(Z+112000)/160,(X+118400)/160],order=1,mode='nearest')
def edge(X,Z):
    o=reg(X,Z)
    for x0,z0,c,H in G.values():
        m=(X>=x0)&(X<=x0+12800)&(Z>=z0)&(Z<=z0+12800);v=mc(H,[(Z-z0)/c,(X-x0)/c],order=1,mode='nearest');o=np.where(m,v,o)
    return o
ZS=[[-43200,-57600],[-36800,-8000],[-24000,-72000],[-92800,-75200],[-102400,-92800],[-81600,-57600],[-75200,-60800],[-52800,-27840],[-6400,-12800],[-32000,-35200],[-14400,-28800],[-14400,-38400]]
E=np.load('Z.npy');N=257;im=np.zeros((N*3,N*4,3),np.uint8);g=np.arange(N)*25.
def s(t):t=np.clip(t,0,1);return t*t*(3-2*t)
for n,(x0,z0) in enumerate(ZS):
    X,Z=np.meshgrid(x0+g,z0+g);A=gaussian_filter(mc(E[n],[(Z-z0)/(6400/192),(X-x0)/(6400/192)],order=3,mode='nearest'),.8,mode='nearest')
    r=reg(X,Z);d=A-r;u=X-x0;v=Z-z0
    # hər kənarda fərq sıfıra enir
    L=[(edge(np.full_like(X,x0),Z)-reg(np.full_like(X,x0),Z),u),(edge(np.full_like(X,x0+6400.),Z)-reg(np.full_like(X,x0+6400.),Z),6400-u),(edge(X,np.full_like(Z,z0))-reg(X,np.full_like(Z,z0)),v),(edge(X,np.full_like(Z,z0+6400.))-reg(X,np.full_like(Z,z0+6400.)),6400-v)]
    DD=np.minimum.reduce([q[1] for q in L]);t=s(DD/400);T=r.copy()
    for e,w in L:T+=e*(1-s(w/400))
    B=T*(1-t)+A*t;q=np.round(B/.1).astype(int);i,j=n%4,n//4;im[j*N:(j+1)*N,i*N:(i+1)*N,0]=q>>8;im[j*N:(j+1)*N,i*N:(i+1)*N,1]=q&255
    print(n,'REG fərq std %.0f max %.0f'%(d.std(),abs(d).max()),B.min().round(),B.max().round())
Image.fromarray(im).save(D+'h_zon.png',optimize=True)
# rəng: ümumi peyk vərəqinə uyğunlaşdırma
a=Image.open('out/zat.png').convert('RGB');S=Image.open(D+'sat_reg.jpg').convert('RGB');k=S.width/140800;P=[];Q=[]
for n,(x0,z0) in enumerate(ZS):
    t=a.crop((n%4*512,n//4*512,n%4*512+512,n//4*512+512)).resize((128,128),Image.BOX);P.append(np.asarray(t).reshape(-1,3).astype(float));Q.append(np.asarray(S.resize((128,128),Image.BOX,box=((x0+118400)*k,(z0+112000)*k,(x0+124800)*k,(z0+118400)*k))).reshape(-1,3).astype(float))
P=np.concatenate(P);Q=np.concatenate(Q);o=np.asarray(a).astype(float)
for c in range(3):p=np.polyfit(P[:,c],Q[:,c],2);o[...,c]=np.polyval(p,o[...,c]);print(p,abs(np.polyval(p,P[:,c])-Q[:,c]).mean())
Image.fromarray(o.clip(0,255).astype(np.uint8)).save(D+'sat_zon.jpg',quality=84,optimize=True)
