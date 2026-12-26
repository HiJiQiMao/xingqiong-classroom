"""Dawn above a cloud layer. Rebuild the desktop artwork with Python, NumPy,
Pillow and OpenCV. No photos, downloaded resources or runtime dependencies.
"""
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

W, H = 2560, 1050
rng = np.random.default_rng(2378)
y, x = np.mgrid[0:H,0:W].astype('f')
u, v = x / W, y / H

def clip(a):
    return np.clip(a, 0, 1)

def smooth(a):
    t=clip(a)
    return t*t*(3-2*t)

def tint(bottom, top, amount):
    return bottom+(np.array(top,'f')-bottom)*clip(amount)[:,:,None]

def gaussian(cx,cy,a,b):
    return np.exp(-((u-cx)/a)**2-((v-cy)/b)**2)

def turbulence(scale, proportion, octaves, gain=.57):
    total=np.zeros((H,W),'f')
    mag=1.
    for _ in range(octaves):
        cols,rows=max(2,round(W/scale)),max(2,round(H/(scale*proportion)))
        n=rng.normal(0,1,(rows,cols)).astype('f')
        total+=cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC)*mag
        mag*=gain
        scale*=.49
    return total

# Zenith transitions from the paper-white reading margin to clear, icy blue.
light=gaussian(.552,.22,.27,.37)
field=turbulence(680,.52,7)
grad=clip(.03+1.04*gaussian(.91,.41,.48,.87)+field*.017)
base=tint(np.array([249,252,255],'f'),[167,207,255],grad)
base=tint(base,[236,246,255],.66*light)
base=tint(base,[226,233,254],.35*gaussian(.99,.95,.45,.3))
# Fine streamers and milky far haze. Their shape is bent by a larger wind field.
wind=turbulence(310,.3,6)
plume=turbulence(222,.084,6,.6)
plume=cv2.remap(plume,x,(y+wind*3+.19*(x-W*.66)+84*np.sin(u*5.8)).astype('f'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
base=tint(base,[255,255,255],(.035+.14*smooth((plume+.65)*.46))*smooth((v-.12)*1.62))
base=tint(base,[252,254,255],.33*smooth((v-.42)/.5))
# Four distance planes. Each plane is a density field lit from the upper left.
for layer,(height,scale,fog) in enumerate([(.795,60,.79),(.825,94,.60),(.97,155,.40),(1.12,220,.24)]):
    projection=v+.27*(u-.48)**2+.05*np.sin(6*u+layer*2)+.155*gaussian(1.025,.88,.16,.55)+.12*gaussian(0,.85,.19,.47)
    n=turbulence(scale,.61,7,.545)
    billows=turbulence(scale*.6,.57,6,.64)
    n=cv2.remap(n,(x+billows*scale*.03).astype('f'),(y+wind*scale*.034).astype('f'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    shape=(projection-height)*(H/scale)*1.65+.49*n+.10*billows
    body=smooth((shape+.42)*1.18)
    thickness=clip(shape*.42+.29)
    shade=np.zeros_like(u)
    for distance,weight in [(.12,.25),(.28,.35),(.59,.4)]:
        shadow=cv2.remap(thickness,x-distance*scale,y-distance*scale*.7,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        shade+=weight*clip((shadow-.16)*1.26)
    # Brighter silver rim and multiple-scattered blue light in the interior.
    detail=smooth((shape+.25)*.8)
    shadow=clip(.46*shade+.54*detail-.09*n)
    tone=tint(np.array([255,255,255],'f'),[157,193,241],shadow)
    tone=tint(tone,[242,250,255],np.full_like(u,fog*.7))
    base=tint(base,tone,body*(1-fog*.3))
base=tint(base,[255,255,255],smooth((v-.74)/.25))
base=tint(base,[255,255,255],.58*gaussian(.16,.39,.39,.62))
base+=rng.normal(0,.68,(H,W,1)).astype('f')
image=Image.fromarray(np.clip(base+.5,0,255).astype('uint8'))
image.save(Path('public/covers/skydawn.webp'),quality=95,method=6)
