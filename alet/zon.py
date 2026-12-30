import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
Image.MAX_IMAGE_PIXELS=None
def rd(f,q):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float);return (a[...,0]*256+a[...,1])*q
O=rd('ordubad/data/h_ord.png',.1);R=rd('ordubad/data/h_reg.png',2)
def samp(A,x0,z0,c,X,Z,o=1):return map_coordinates(A,[(Z-z0)/c,(X-x0)/c],order=o,mode='nearest')
g=np.arange(513)*25.
E3=np.load('E3.npy');X,Z=np.meshgrid(np.arange(129)*100.-6400,np.arange(129)*100.-6400)
d=E3-O[::4,::4];print('ORD fərq: orta %.1f std %.1f p95 %.1f max %.0f'%(d.mean(),d.std(),np.percentile(abs(d),95),abs(d).max()))
E={n:np.load(n+'.npy') for n in('E1','E2')}
for n,x0,z0,nm in(('E1',-19200,-22400,'bil'),('E2',-19200,-9600,'asa')):
    X,Z=np.meshgrid(x0+g,z0+g);A=map_coordinates(E[n],[(Z-z0)/(12800/384),(X-x0)/(12800/384)],order=3,mode='nearest')
    A=gaussian_filter(A,.8,mode='nearest')
    r=samp(R,-118400,-112000,160,X,Z);d=A-r;print(nm,A.min(),A.max(),'REG fərq',d.mean().round(1),d.std().round(1),abs(d).max().round(0))
    u=X-x0;v=Z-z0;D=np.minimum(u,12800-u)
    if nm=='bil':D=np.minimum(D,v)
    else:
        D=np.minimum(np.where(Z>-6400,u,D),12800-v)
    # ORD-la qonşu kənar
    t=np.clip(D/500,0,1);t=t*t*(3-2*t);A=r+(A-r)*t
    if nm=='asa':
        o=samp(O,-6400,-6400,25,np.full_like(X,-6400.),np.clip(Z,-6400,6400));w=np.clip((12800-u)/400,0,1);w=w*w*(3-2*w)
        m=Z>=-6400;k=np.clip((Z+6400)/300,0,1);A=np.where(m,A*(1-(1-w))+o*(1-w),A)
        E['asa']=A
    else:E['bil']=A
# ortaq kənar
e=(E['bil'][-1]+E['asa'][0])/2
for a,rows in((E['bil'],range(-8,0)),(E['asa'],range(0,8))):
    edge=a[-1].copy() if rows[0]<0 else a[0].copy()
    for r in rows:
        k=1-(( -1-r) if r<0 else r)/8;a[r]+= (e-edge)*k
for nm in('bil','asa'):
    q=np.round(E[nm]/.1).astype(int);im=np.zeros((513,513,3),np.uint8);im[...,0]=q>>8;im[...,1]=q&255;Image.fromarray(im).save(f'ordubad/data/h_{nm}.png',optimize=True)
for n,x,z in(('Biləv',-15400,-18890),('Behrud',-13449,-18334),('SES',-17325,-11775),('göl',-15870,-19225),('məktəb',-15640,-18840),('Beh.mək',-13522,-18270)):
    print(n,samp(E['bil'],-19200,-22400,25,np.array([x]),np.array([z])).round(1),samp(R,-118400,-112000,160,np.array([x]),np.array([z])).round(1))
