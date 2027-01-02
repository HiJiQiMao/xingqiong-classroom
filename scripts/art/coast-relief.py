import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
# Physical sandbox in the fjord lab. On the model the long route runs from
# -X to +X along Y=0. Vertical scale is deliberately exaggerated.
from math import exp,floor,sqrt
import random
rng=random.Random(741582)
R=rng.uniform
timber=finish('Oiled birch','b0824d',.049,.477)
dark=finish('Anodised plinth','16344b',.427,.274)
stone=finish('Mountain relief','afa494',.035,.821)
alloy=finish('Satin aluminium','a3b8c5',.766,.253)
white2=finish('Translucent resin','ecebdc',.137,.384)
metal=finish('Nickel stud','869598',.688,.316)
gold2=finish('Brass rule','b99153',.558,.295)
foam=finish('Exposed core','716653',.041,.86)
tape=finish('Map index','0e2032',.068,.395)
red2=finish('Vaned plate','e24a2c',.246,.326)
moss=finish('Forest canopy','3d5934',.011,.802)
conifer=finish('Forest spruce','25402f',.018,.789)
bark=finish('Spruce bole','4e4134',.036,.83)
chalk=finish('Calibration line','efd49b',.046,.52)
# The terrain is generated once, smoothed and stored as physical mesh, including
# its overlaid cross section. JS samples these actual vertices for the probe.
def noise(x,y):
    return (sin(x*127.1+y*311.7)*43758.5453123)%1
def smooth(x,y):
    i,j=floor(x),floor(y)
    u,v=x-i,y-j
    u,v=u*u*(3-2*u),v*v*(3-2*v)
    return (noise(i,j)*(1-u)+u*noise(i+1,j))*(1-v)+(noise(i,j+1)*(1-u)+u*noise(i+1,j+1))*v
def terrain(x,y):
    axis=.037+.097*sin(6.6*y)+.021*cos(31*y)
    d=abs(x-axis)
    backing=.85+.09*sin(y*16)+.052*cos(y*21)
    ridge=.526*exp(-3.29*d)*backing
    base=.026+.043*cos(3.2*x+1.6*y)+.047*sin(3*y-1.6*x)+.072*exp(-((x+.42)**2+(y-.24)**2)*17)
    high=.123*exp(-((x-.116)**2+(y-.029)**2)*228)+.117*exp(-((x+.095)**2+(y+.268)**2)*203)
    valley=.083*exp(-((y+.109*sin(9.7*x)-.142)**2)*268)*min(1.,10*d)
    rough=0
    for i in range(5):
        k=2.054**i
        val=smooth(5.63*k*(x-y*.3),4.72*k*(y+.17*x)+71)
        rough+=(.056*.532**i)*(1-abs(2*val-1.0)-.476)
    z=ridge+base+high-valley+rough*(.78+ridge*4.71)
    return .118+max(.009,z)
extent=(.871,.471)
nx=122;ny=72
heights=[[terrain((i/nx*2-1)*extent[0],(j/ny*2-1)*extent[1]) for i in range(nx+1)] for j in range(ny+1)]
verts=[];faces=[]
for j,row in enumerate(heights):
    for i,z in enumerate(row):
        x,y=(i/nx*2-1)*extent[0],(j/ny*2-1)*extent[1]
        verts.append((x,y,z))
        if i and j:
            k=j*(nx+1)+i
            if heights[j-1][i]<z:faces.extend([(k-nx-2,k-nx-1,k-1),(k-1,k-nx-1,k)])
            else:faces.extend([(k-nx-2,k-nx-1,k),(k-nx-2,k,k-1)])
for s in [-1,1]:
    for t in [-1,1]:
        x=.801*s;y=.397*t
        rod((x,y,.002),(x,y,.033),.052,black,14)
        rod((x,y,.023),(x,y,.045),.054,metal,14)
box((0,0,.058),(1.927,1.082,.061),dark,.018)
box((0,0,.085),(1.899,1.074,.012),alloy,.005)
box((0,0,.112),(1.874,1.051,.041),timber,.011)
box((0,0,.129),(1.831,1.023,.009),dark,.004)
for k in (-1,1):
    box((0,k*.492,.137),(1.818,.047,.014),gold2,.006)
    box((.89*k,0,.137),(.041,.965,.014),gold2,.006)
    for j in range(51):
        x=(j-25)*.034
        box((x,k*.49,.145),(.0019,.039 if j%5==0 else .018,.001),tape,0)
    for j in range(29):
        y=(j-14)*.031
        box((.887*k,y,.145),(.034 if j%5==0 else .016,.0017,.001),tape,0)
    for t in [-1,1]:
        rod((k*.897,t*.491,.136),(k*.897,t*.491,.15),.015,alloy,9)
        box((k*.897,t*.491,.151),(.018,.004,.002),black,0)
    label('W' if k<0 else 'E',(k*.841,-.542,.067),.052,white2)
label('ORBIT   /   TERRAIN    03',(0,-.544,.061),.034,white2)
# Banded cores run from the support to the irregular edge of the terrain.
index=list(range(nx+1))+[j*(nx+1)+nx for j in range(1,ny+1)]+[ny*(nx+1)+i for i in reversed(range(nx))]+[j*(nx+1) for j in reversed(range(1,ny))]
for j in range(4):
    sides=[];strip=[]
    for i in index:
        x,y,z=verts[i]
        for t in [j/4,(j+1)/4]:
            sides.append((x,y,.131+max(0,z-.131)*t))
        k=len(sides)-2
        if k:strip.append((k-2,k,k+1,k-1))
    strip.append((len(sides)-2,0,1,len(sides)-1))
    poly(sides,strip,[foam,timber,stone,foam][j],False)
# The weather station: a wind vane, three-cup anemometer and instrument box.
cx=-.747;cy=.351
z=terrain(cx,cy)
rod((cx,cy,z-.046),(cx,cy,z+.033),.043,dark,14)
rod((cx,cy,z+.026),(cx,cy,.467),.009,alloy,10)
for a in (0,pi*.666,pi*1.333):
    x,y=cx+.065*sin(a),cy+.065*cos(a)
    rod((x,y,terrain(x,y)-.006),(cx,cy,.323),.0036,metal,7)
box((cx+.026,cy,.334),(.047,.039,.062),white2,.005)
for j in range(5):box((cx+.026,cy-.021,.319+.006*j),(.032,.003,.003),dark,0)
group('Rotor',(cx,cy,.452))
lathe((cx,cy,0),(0,0,1),[(.442,.0102),(.442,.0137),(.449,.015),(.464,.015),(.465,.0102)],dark,20,False,True)
for j in range(3):
    a=tau*j/3
    x=cx+.069*cos(a);y=cy+.069*sin(a)
    rod((cx+.013*cos(a),cy+.013*sin(a),.454),(x,y,.454),.0032,alloy,7)
    lathe((x,y,.454),(-sin(a),cos(a),0),[(-.018,.004),(-.012,.014),(0,.018),(.003,.018),(.003,.015),(-.01,.011),(-.014,.003)],dark,12)
group('Vane',(cx,cy,.406))
lathe((cx,cy,0),(0,0,1),[(.396,.0102),(.396,.014),(.417,.014),(.417,.0102)],metal,20,False,True)
rod((cx-.096,cy,.407),(cx-.013,cy,.407),.0036,black,7)
rod((cx+.013,cy,.407),(cx+.099,cy,.407),.0036,black,7)
rod((cx-.061,cy,.407),(cx-.099,cy,.407),.0095,red2,9,.0015)
box((cx+.078,cy,.407),(.038,.003,.035),red2,.001)
box((cx+.063,cy,.407),(.005,.004,.031),white2,0)
group('Forest')
def forest_tree(x,y,z,h,side,base,faces):
    n=len(base)
    for b,r in [(0,.183),(.37,.139),(.71,.092),(.993,.009)]:
        for k in range(5):
            a=tau*k/5.+side
            base.append((x+r*h*sin(a),y+r*h*cos(a),z-.004+h*b))
    for j in range(3):
        for k in range(5):
            q=n+5*j+k;w=n+5*j+(k+1)%5
            faces.append((q,q+5,w+5,w))
for k in [0,1]:
    points=[];polygons=[]
    for i in range(640):
        x=R(-.857,.857);y=R(-.461,.461)
        z=terrain(x,y)
        if z>.428 or z<.224 or abs(y)<.016 or smooth(x*8+31,y*9)<.36:continue
        forest_tree(x,y,z,R(.018,.045),R(0,tau),points,polygons)
    poly(points,polygons,[moss,conifer][k],False)
group('Relief')
poly(verts,faces,stone,True)
print('Altitude span',min(p[2] for p in verts),max(p[2] for p in verts))
export('E03  /  Terrain wind and rain demonstrator','coast-relief',eye=(1.944,-3.383,1.874),focus=(0,0,.358),lighting=.77)
