"""Draw the daylight classroom used in the chemistry bench. Optional, requires Pillow and numpy."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from pathlib import Path
import random
random.seed(1221)
f=3
w,h=680*f,402*f
Y,X=np.mgrid[:h,:w]/f
def glow(x,y,s,t):return np.exp(-((X-x)/s)**2-((Y-y)/t)**2)
def rgb(a):return np.array(a)[None,None,:]
base=rgb([171,191,200])+glow(233,80,310,260)[:,:,None]*rgb([84,68,52])-glow(692,130,110,290)[:,:,None]*rgb([46,28,20])
def image(x):return Image.fromarray(np.clip(x,0,255).astype('uint8'))
im=image(base);d=ImageDraw.Draw(im,'RGBA')
def coord(a):return tuple(round(v*f) for v in a)
def rect(a,c,r=0):d.rounded_rectangle(coord(a),r*f,c)
def oval(a,c):d.ellipse(coord(a),c)
def poly(a,c):d.polygon([coord(q) for q in a],c)
def chain(a,c,t):d.line([coord(q) for q in a],c,int(f*t))
rect((12,-25,239,252),(249,255,254,250));rect((16,4,232,246),(198,227,237,180))
for _ in range(640):
 x=random.uniform(2,228);y=random.gauss(151,51);r=random.uniform(3,26)
 oval((x-r,y-r,x+r,y+r),random.choice([(125,173,105,66),(78,166,118,56),(255,255,213,120),(247,253,241,140),(255,251,166,115),(68,152,94,55)]))
for x in (2,75,230):
 rect((x-2,0,x+12,252),'#a0bec5');rect((x-2,0,x+8,250),'#f9ffff')
rect((0,243,249,258),'#fafffe');rect((0,256,249,269),'#8fabb6')
for x in [431,612]:rect((x,0,x+12,245),'#8da2ae');rect((x,0,x+4,242),'#ffffff')
def bottle(x,y,w,h,shade,fill):
 a=x-w/2;k=y-h
 poly([(a,y),(a,k+20),(x-w*.2,k+9),(x-w*.2,k),(x+w*.2,k),(x+w*.2,k+9),(a+w,k+20),(a+w,y)],shade)
 rect((a+1,y-h*.55,a+w-1,y-2),fill,4);rect((x-w*.25,k-4,x+w*.25,k+4),(42,70,89,220),1);rect((a+w*.23,k+16,a+w*.31,y-5),(255,255,255,180));rect((a+3,y-h*.44,a+w-3,y-h*.19),(255,255,253,200))
for y in (88,213):
 for x in [458,506,559,597,651,696]:
  bottle(x,y,random.randint(22,39),random.randint(46,85),random.choice([(107,149,157,102),(139,80,30,175),(91,145,165,115)]),random.choice([(58,145,160,129),(138,84,45,200),(53,111,170,146)]))
 rect((410,y,690,y+8),'#dce8e8');rect((410,y+6,690,y+12),'#758d98');rect((410,y+12,690,y+21),'#91a7b4')
rect((0,267,682,275),'#78909c');rect((0,276,682,297),'#c2d1da');rect((0,280,682,283),'white')
for x in (75,105,135,165,195):
 rect((x,178,x+13,265),(171,203,212,140),6);rect((x+2,211,x+11,262),random.choice(['#48bcc2','#91c9ea','#f5cb67']),4);rect((x,175,x+16,179),'white',1)
rect((53,235,226,246),'#759bab');rect((50,261,230,269),'#487288')
im=im.filter(ImageFilter.GaussianBlur(4.2*f));a=np.array(im).astype(float)
a=a*.87+rgb([232,246,251])*.13+glow(60,40,210,238)[:,:,None]*rgb([24,18,3])
plane=rgb([173,195,207])+glow(302,352,335,75)[:,:,None]*rgb([68,53,42]);u=X+(Y-300)*1.45
shine=(.4+np.tanh((u-22)/8)*.4)*(1-.65*np.exp(-((u-210)/18)**2))*(1-.75*np.exp(-((u-448)/29)**2))*(1-np.tanh((u-590)/16))*.5
plane+=shine[:,:,None]*rgb([50,42,29]);a=np.where((Y>296)[:,:,None],plane,a)
a+=np.random.default_rng(45).normal(0,1,(h,w,1));image(a).resize((1360,804),Image.Resampling.LANCZOS).save(Path(__file__).resolve().parents[1]/'public/covers/daylab.webp',quality=91)
