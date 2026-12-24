"""Seeded cumulus volumes for the geography instrument plates (numpy + Pillow).
Front-to-back illumination is attenuated along a slant through a billow field.
The translucent boundaries work on bright, dark and printed backgrounds.
"""
from pathlib import Path
import os
import numpy as np
from PIL import Image

OUT=Path(os.getenv('ART_OUT','public/covers'))
OUT.mkdir(exist_ok=True,parents=True)

def paint(seed,storm=False):
    rng=np.random.default_rng(seed)
    W,H,D=680,328,68
    y,x=np.mgrid[0:H,0:W].astype('f')
    x=2*x/W-1;y=(y/H-.61)*2*H/W
    scales=[8,16,32,64,128,256]
    tables=[rng.normal(0,1,(max(3,a//5),a//2,a)).astype('f') for a in scales]
    def noise(k):
        values=np.zeros((H,W),'f')
        for q,table in enumerate(tables):
            m=k*(len(table)-1)/D
            u=int(m);p=m-u;p=p*p*(3-2*p)
            grid=table[u]*(1-p)+table[u+1]*p
            img=Image.fromarray(grid).resize((W,H),Image.Resampling.BICUBIC)
            values+=np.asarray(img)*.065*.624**q
        return values
    # Lobes rise near the middle. Each has its own base curvature.
    lobes=[]
    for i in range(26):
        a=rng.uniform(-.771,.771);b=rng.uniform(-.11,.08)
        w=rng.uniform(.137,.267)*(1-.39*abs(a))
        h=(.29-.16*abs(a))*rng.uniform(.48,1.09)
        z=rng.uniform(-.111,.11)
        lobes.append((((x-a)/w)**2+((y-b)/h)**2,z,w))
    for a,b,w,h in [(-.33,-.093,.237,.237),(.048,-.138,.366,.303),(.32,-.082,.227,.241),(.58,.012,.286,.181)]:
        lobes.append((((x-a)/w)**2+((y-b)/h)**2,rng.uniform(-.057,.044),w))
    fog=np.zeros((H,W),'f');alpha=np.zeros_like(fog);tone=np.zeros_like(fog)
    edge=np.minimum((.997-np.abs(x))*23,(.35-y)*12).clip(0,1)*((.585+y)*11).clip(0,1)
    for k in range(D):
        z=(k/(D-1)-.5)*.95
        field=np.full_like(x,4)
        for layer,depth,rad in lobes:np.minimum(field,layer+((z-depth)/rad)**2,out=field)
        field=.236*(1-np.sqrt(field))+.78*noise(k)
        cloud=field.clip(0,.105)*edge*((.223-y)*23).clip(0,1)
        fog=np.roll(fog,(5,3),axis=(0,1))*.984+cloud*1.13
        lit=np.exp(-fog*1.25)*.79+.14-.37*y
        attenuation=1-np.exp(-cloud*3.75)
        trans=(1-alpha)*attenuation
        tone+=trans*lit;alpha+=trans
    lum=np.clip(tone/np.maximum(alpha,1e-7),0,1)
    shade=np.array([.15,.245,.37] if storm else [.447,.581,.713])
    rgb=shade+(1-shade)*np.clip(lum*1.33+.13,0,1)[...,None]**.76
    if storm:rgb*=.96
    color=np.concatenate([rgb,alpha[...,None]],axis=2)
    image=Image.fromarray(np.uint8(np.clip(color*255+.5,0,255)))
    image=image.crop(image.getchannel('A').getbbox())
    out=OUT/('relief-'+('storm' if storm else 'cloud')+'.webp')
    image.save(out,'WEBP',quality=96,alpha_quality=100,method=6)
    print(out,image.size,out.stat().st_size)

if __name__=='__main__':
    paint(417)
    paint(154,True)
