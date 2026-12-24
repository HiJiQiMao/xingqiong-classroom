"""Original caustics, depth layers and plant silhouettes for the math lessons.
Uses only Pillow and NumPy. Water here is illustrative, coordinates are in the lesson.
"""
import os, random, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
out=Path(os.getenv('ART_OUT','public/covers'))
out.mkdir(exist_ok=True,parents=True)
rng=np.random.default_rng(5721)
r=random.Random(3167)


def save(key,im):
    file=out/('math-'+key+'.webp')
    im.save(file,'WEBP',quality=95,method=6)
    print(file,im.size,file.stat().st_size,flush=True)


def field(w,h,s,t=None):
    a=Image.fromarray(rng.normal(size=(max(2,int(h/(t or s))),max(2,int(w/s)))).astype('f'))
    return np.asarray(a.resize((w,h),Image.Resampling.BICUBIC))


def rgb(col):return np.array(list(bytes.fromhex(col)),dtype='f')
def sat(z):return z.clip(0,1)
def mix(a,b,t):return a+(b-a)*sat(t)[...,None]


def refraction(x,y,w,h):
    # A refracted ray density map made by collecting rays through a rippled sheet.
    X=x*w;Y=y*h
    dx,dy=0,0
    for rad,mag in [(98,27),(46,5.3),(20,1.4),(8,.18)]:
        ny,nx=np.gradient(field(w,h,rad,rad*.68))
        dx+=nx*rad*mag
        dy+=ny*rad*mag*.54
    loc=((Y+dy).astype(int)%h)*w+(X+dx).astype(int)%w
    heat=np.bincount(loc.ravel(),minlength=w*h).reshape(h,w)
    im=Image.fromarray(np.uint8(np.clip(heat*17,0,255)))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(1.48)),dtype='f')/17


def ocean():
    w,h=1656,1060
    y,x=np.mgrid[:h,:w].astype('f');y/=h;x/=w
    caustic=refraction(x,y,w,h)
    tint=.45*y+.36*x+.145*field(w,h,220)+.046*field(w,h,59)
    tile=mix(rgb('c9f2e6'),rgb('2bbcd6'),tint)
    tile=mix(tile,rgb('1288c7'),tint*.78)
    tile+=((caustic-1)*13+field(w,h,24,6)*2+field(w,h,6,2)*1.3)[...,None]
    tile+=(np.maximum(0,field(w,h,18,3)-1.75)*26)[...,None]
    save('lagoon',Image.fromarray(np.uint8(tile.clip(0,255))))


def dive():
    w,h=1144,1160
    y,x=np.mgrid[:h,:w].astype('f');y/=h;x/=w
    caustic=refraction(x,y,w,h)
    u=(x+.44*y-.66)/(y+.28)
    shafts=np.zeros_like(x)
    for n in range(52):
        a=r.uniform(-2,1.34);spread=r.uniform(.003,.083)
        shafts+=np.exp(-((u-a)/spread)**2)*r.uniform(.14,.43)
    base=mix(rgb('5ee8f7'),rgb('0288bc'),y*1.7+.21*(1-x))
    base=mix(base,rgb('042c64'),.8*y**1.36+np.abs(x-.5)*.54)
    base=mix(base,rgb('cffeff'),(shafts+.64*np.exp(-(u-.21)**2/.37))*(1-y)**2.4*.92)
    base+=((caustic-1)*31*np.exp(-y*13)+field(w,h,95)*6+field(w,h,8)*.92)[...,None]
    im=Image.fromarray(np.uint8(base.clip(0,255)))
    # Different depths use progressively less contrast and scattered light.
    def reef(k):
        nonlocal im
        plane=Image.new('RGBA',im.size)
        d=ImageDraw.Draw(plane)
        ripple=field(w,20,24,18)[0]*.011+field(w,20,79,20)[0]*.032
        shore=[]
        for j in range(w):
            v=j/w
            yy=(.955+k*.056-.72*math.exp(-v*7)-.41*math.exp(-(1-v)*6)+ripple[j])
            shore.append((j,yy*h))
        colors=[(16,102,142,83),(9,67,108,135),(4,41,77,204)]
        col=colors[k]
        d.polygon(shore+[(w,h),(0,h)],col)
        def kelp(px,py,a,L,n):
            tx=px+L*math.sin(a);ty=py-L*math.cos(a)
            d.line((px,py,tx,ty),col,max(1,round(n*1.08)))
            if n>0:
                kelp(tx,ty,a+r.uniform(-.47,.54),L*r.uniform(.65,.98),n-1)
                kelp(tx,ty,a+r.choice([-1,1])*r.uniform(.34,.89),L*r.uniform(.54,.95),n-1)
        for j in range(115):
            xx,yy=r.choice(shore)
            if .196<xx/w<.798:continue
            kelp(xx,yy+4,r.uniform(-.62,.54),r.uniform(7,48),r.randint(2,5))
        plane=plane.filter(ImageFilter.GaussianBlur([8,4,1.2][k]));im.paste(plane,(0,0),plane)
    for k in range(3):reef(k)
    d=ImageDraw.Draw(im,'RGBA')
    for cx,cy,count in [(.15,.24,23),(.91,.63,13),(.95,.15,21)]:
        for j in range(count):
            px=w*r.gauss(cx,.079);py=h*r.gauss(cy,.042);size=r.uniform(4,15)
            d.polygon([(px+a*size,py+b*size) for a,b in [(-1.7,-.64),(-1.13,0),(-1.64,.65),(-.66,.14),(.03,.33),(1.08,0),(.02,-.36),(-.8,-.1)]],(0,72,108,r.randint(45,116)))
    for j in range(2300):
        rad=r.uniform(.29,2.92);px=r.random()*w;py=r.random()*h
        d.ellipse((px-rad,py-rad,px+rad,py+rad),(204,253,255,r.randint(14,86)))
    save('dive',im)


if __name__=='__main__':
    ocean()
    dive()
