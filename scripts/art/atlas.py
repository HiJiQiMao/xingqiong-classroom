"""Build offline cartographic layers. Generated terrain has no real-world coordinates.
Orthographic planets and map use the credited local Solar System Scope textures.
Run with Pillow and NumPy. Portraits use the same equirectangular origin as the globes.
"""
from pathlib import Path
import os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter

out=Path(os.getenv('ART_OUT','public/covers'))
out.mkdir(exist_ok=True,parents=True)
source=Path('public/assets')

def save(key,photo):
    filename=out/('relief-'+key+'.webp')
    photo.save(filename,'WEBP',quality=95,alpha_quality=100,method=6)
    print(key,photo.size,filename.stat().st_size,flush=True)

def sample(name,u,v):
    image=np.asarray(Image.open(source/name).convert('RGB'))
    h,w=image.shape[:2]
    return image[np.int32(np.clip(v*h,0,h-1)),np.int32(u*w)%w].astype('f')/255

def orb(key,name,lon,lat,n):
    # Unit disk with a supersampled rim and a directional soft light.
    y,x=np.mgrid[:n,:n].astype('f')/(n-1)*2.014-1.007
    y=-y
    a=x*x+y*y
    z=np.sqrt((1-a).clip(0,1))
    c,s=np.cos(np.radians(lat)),np.sin(np.radians(lat))
    v=.5-np.arcsin(np.clip(c*y+s*z,-1,1))/np.pi
    u=.5+lon/360+np.arctan2(x,c*z-s*y)/(2*np.pi)
    albedo=sample(name,u,v)
    if key=='planet':
        b=((albedo[:,:,2]-albedo[:,:,0])/.17).clip(0,1)[...,None]
        albedo=albedo*(1-b*.67)+(albedo*[.29,.72,1.26]+[.015,.204,.313])*b*.67
        clouds=sample('2k_earth_clouds.jpg',u,v)**.69*.81
        rgb=albedo*(1-clouds)+clouds
        rgb=rgb*(.74+.5*(-.45*x+.32*y+.83*z))[...,None]+[.1,.45,.94]*(1-z[...,None])**3
    elif key=='satellite':
        rgb=albedo**.774*(.43+1.16*(-.29*x+.51*y+.8*z))[...,None]
    else:rgb=albedo[...,0:1]**.61*[1,.718,.132]+albedo*[.25,.21,.1]+[.137,.01,0]
    pixels=np.dstack((rgb,np.clip((1-a)*n*.25,0,1)))
    save(key,Image.fromarray(np.uint8(pixels.clip(0,1)*255)).resize((n//2,n//2),Image.Resampling.LANCZOS))

def meridians():
    # Geographic window of 220° longitude × 150° latitude.
    photo=Image.open(source/'earth.jpg').convert('RGB');w,h=photo.size
    photo=photo.crop((round(70/360*w),round(15/180*h),round(290/360*w),round(165/180*h)))
    a=np.array(photo.resize((1760,1200),Image.Resampling.LANCZOS),'f')/255
    water=((a[:,:,2]-a[:,:,0])*14).clip(0,1)[...,None]
    c=a*[.57,.62,.39]+[.41,.468,.377]
    b=[.227,.568,.799]+a*[.7,.68,.561]
    save('longitudes',Image.fromarray(np.uint8(255*((1-water)*c+b*water).clip(0,1))))

def landscape(survey=True):
    W,H=1560,900
    rng=np.random.default_rng(37)
    Y,X=np.mgrid[:H,:W].astype('f');X*=900/W;Y*=520/H
    def noise(o):
        x=rng.normal(0,1,(o,o*2)).astype('f')
        return np.asarray(Image.fromarray(x).resize((W,H),Image.Resampling.BICUBIC))
    f=noise(4)+.58*noise(8)+.27*noise(14)+.08*noise(32)+.052*noise(60)
    def hill(x,y,r,h):return h*np.exp(-((X-x)**2+.88*(Y-y)**2)/r**2)
    river=276+54*np.sin(.0117*X+2.67)+43*np.sin(.0198*X-1.73)
    slope=hill(174,93,137,189)+hill(737,365,146,231)+hill(418,25,93,70)
    z=25+slope+16*f-(34*np.exp(-(Y-river)**2/800) if survey else 0)
    gy,gx=np.gradient(z)
    shade=(gx*.44+gy*.76+.69)/np.sqrt(gx*gx+gy*gy+1)
    k=(z/249).clip(0,1)[...,None]
    plate=np.array([.667,.825,.58])*(1-k)+np.array([.694,.626,.478])*k
    plate=(plate*.8+.145)*(.85+.31*shade[...,None])
    for spacing,width,alpha in [(15,1,.23),(60,2.1,.36)]:
        mask=np.clip(1-np.abs((z+spacing/2)%spacing-spacing/2)/(width*.66*(.1+np.hypot(gx,gy))),0,1)
        plate*=1-mask[...,None]*alpha
    delta=np.abs(Y-river) if survey else np.full_like(Y,900);wide=9+3*np.cos(X*.051)+1.51*f
    foam=np.clip(wide+2-delta,0,1)[...,None]
    wet=np.clip(wide-delta,0,1)[...,None]
    plate=plate*(1-foam)+foam
    plate=plate*(1-wet)+wet*(np.array([.157,.644,.807])+.052*f[...,None]+.061*noise(162)[...,None])
    forest=(noise(42)+.3*f>.035)&(delta>16)&(z>55)&(z<189)
    plate[forest]=plate[forest]*[.794,.928,.801]
    im=Image.fromarray(np.uint8(plate.clip(0,1)*255))
    draw=ImageDraw.Draw(im,'RGBA')
    for i in range(14831):
        x=int(rng.integers(0,W));y=int(rng.integers(0,H))
        if not forest[y,x]:continue
        r=rng.integers(1,5)
        draw.ellipse((x-r,y-r,x+r,y+r),(36,109,70,56))
        draw.ellipse((x-r,y-r,x,y),(178,212,136,84))
    save('survey' if survey else 'basin',im)

if __name__=='__main__':
    orb('planet','earth.jpg',90,9,1200)
    orb('satellite','2k_moon.jpg',0,3,606)
    orb('sun','2k_sun.jpg',0,0,594)
    meridians();landscape();landscape(False)
