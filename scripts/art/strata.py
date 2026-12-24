"""Seeded cross sections for the soil probe and soluble bedrock plates.
Depth coordinates in the soil illustration correspond to the scale in geoPlus.
"""
from pathlib import Path
import numpy as np, os, math
from PIL import Image,ImageDraw,ImageFilter

out=Path(os.getenv('ART_OUT','public/covers'))
out.mkdir(exist_ok=True,parents=True)

def save(key,image):
    f=out/('relief-'+key+'.webp')
    image.save(f,'WEBP',quality=93,method=6,alpha_quality=100)
    print(f, image.size,f.stat().st_size)

def color(hex):return np.array(list(bytes.fromhex(hex)),'f')
def noise(n,m=None):
    if m is None:m=n
    return np.asarray(Image.fromarray(rng.normal(0,1,(m,n)).astype('f')).resize((W,H),Image.Resampling.BICUBIC))
def fBm(n=4):return sum(noise(n<<i)*.64**i for i in range(6))

def granite():
    y,x=np.mgrid[:H,:W].astype('f')
    rough=noise(69,18)+.86*noise(161,39)+.53*noise(341,213)+.62*noise(781,436)
    d=fBm(5)
    veins=np.abs(np.sin(x*.011+y*.008+d*.43))
    layer=(y+22*np.cos(x*.0048+.81)+d*6+rough*1.117)%104
    cracks=(x+.33*y+d*12+2.751*rough)%175
    patina=(.38+noise(8,3)*.303+.126*rough+.055*noise(549)+.126*d).clip(0,1)
    tint=(color('6b6571')+(color('b7aba0')-color('6b6571'))*patina[:,:,None])
    tint*=1+(.104*rough+.2*(veins<.043)-.58*np.exp(-layer*.19)-.272*(cracks<3.2)+.182*np.exp(-(104-layer)*.34))[:,:,None]
    return Image.fromarray(np.uint8(tint.clip(0,255)))


def profile():
    y,x=np.mgrid[:H,:W].astype('f')
    grain=noise(352,212)+.88*noise(158,149)+.68*noise(41,36)+noise(703,717)
    color_map=np.array([color(key) for key in ['6d4720','493326','985230','b08a65','868080']])
    bounds=[0,10,37,68,103,120]
    depth=(y-112)/6+.38*fBm(13)
    regions=(depth[:,:,None]>=np.array(bounds[1:5],dtype='f')).sum(axis=2)
    m=(grain*.134+noise(33,25)*.123+noise(109,96)*.138)
    splits=np.mod(x+.53*y+8*fBm(14),87)
    m[regions==4]*=.59
    m[(regions==4)&(splits<7)]-=.48
    p=color_map[regions]*(1+m[:,:,None])
    a=np.where(depth>=0,255,0)
    im=Image.fromarray(np.uint8(np.dstack((p,a)).clip(0,255)))
    stroke=ImageDraw.Draw(im)
    def rand(l,r):return float(rng.uniform(l,r))
    def choice(colors):return '#'+str(rng.choice(colors))
    def stone(x,y,r):
        base=int(rand(87,194));pts=[]
        def tone(k):return (int(k*base*1.013),int(k*base*.91),int(k*base*.83),255)
        for j in range(8):
            az=j*math.pi/4;w=r*rand(.75,1.2);pts.append((x+w*math.cos(az),y+w*.622*math.sin(az)))
        stroke.polygon(pts,tone(.603));stroke.polygon(pts[3:]+[pts[0]],tone(.93));stroke.polygon(pts[5:]+[(x,y)],tone(1.18))
    for j in range(462):stone(rand(0,W),rand(539,712),rand(2.8,21.45))
    for j in range(249):stone(rand(0,W),rand(350,510),rand(.86,5.349))
    def root(x,y,l,slant,w):
        if w<.51 or y>426:return
        h=rand(.68,.98)*l;u=x+slant*l+rand(-6,6);v=y+h
        stroke.line((x,y,u,v),choice(['836047','ae8057','876443','ac8b5d']),max(1,int(w)))
        root(u,v,h*.976,.88*slant,w*.89)
        if w>1.4 and rand(0,1)<.482:root(u,v,h*.604,rand(-1.773,1.65),w*.56)
    for j in range(29):root(rand(0,W),116,rand(16,46),rand(-.39,.39),rand(3,7))
    for j in range(529):
        v=rand(116,160);u=rand(0,W);r=rand(2,13);tilt=rand(-.56,.56)
        stroke.polygon(((u-r,v-r*tilt),(u,v-.33*r),(u+r,v+r*tilt),(u,v+.34*r)),choice(['7b4b17','58411f','b67d31','cd9748','9a5d25']))
    for j in range(4151):
        v=rand(106,122);u=rand(0,W);r=min(92,abs(rng.normal(0,24)))+7;w=rand(.89,3.8)
        stroke.polygon(((u-w,v),(u+rand(-21,23),v-r),(u+w,v)),choice(['405824','5d722d','354826','768d2e','889d2c','abb749']))
    return im

rng=np.random.default_rng(71379)
W,H=1230,514
save('limestone',granite())
W,H=954,832
save('profile',profile())
