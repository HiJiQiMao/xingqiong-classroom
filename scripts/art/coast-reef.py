"""Original temperate cove below the XQ ship, in the rig's metre frame.
The sample line enters at x = y = 0 and the nominal sea level is z = 0.
The inner sampling corridor stays free for the moving rosette and its camera.
"""
import sys,random
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
rng=random.Random(27593)
R=rng.uniform
sand=finish('Tidal silt','ae9e7d',.03,.86)
pale=finish('Limpet chalk','d9d2bb',.07,.53)
stones=[finish('Submerged granite','777875',.03,.81),finish('Siltstone','676051',.04,.87),finish('Algal crust','656d45',.03,.79)]
star=finish('Ochre sea star','ec7636',.02,.63)
weeds=[finish('Sugar kelp','998838',.04,.563),finish('Olive wrack','747737',.02,.61),finish('Sea lettuce','96b653',.02,.58)]
clam=finish('Blue mussel','334254',.28,.313)
def elevation(x,y):
    return -4.892+.116*sin(x*1.32+y*.49)+.073*cos(y*2.31-x*.29)+.048*cos(x*3.2+y*2.67)+.078*sin(y*.35-x*.17)+min(.86,.0065*(x*x+y*y))
# Gently asymmetric ripples are modelled into the sediment rather than a flat plane.
N=42
v=[];f=[]
for j in range(N+1):
    y=(j-N/2)/N*39
    for i in range(N+1):
        x=(i-N/2)/N*38
        a,b=x*.62+x*abs(x)*.033,y*.62+y*abs(y)*.033
        v.append((a,b,elevation(a,b)+R(-.05,.05)))
        if i and j:
            n=j*(N+1)+i
            f.append((n-N-2,n-N-1,n,n-1))
poly(v,f,sand)
def pebble(x,y,r,kind,tall=False):
    z=elevation(x,y)-.093*r-.023
    a=R(0,tau)
    seg=8 if r>.61 else 6
    verts=[];faces=[]
    w=R(.81,1.26);h=R(.48,.93) if not tall else R(.87,1.52)
    profile=[(-.28,.86),(.21,1),(.73,.56),(.81,.28)] if r>.58 else [(-.28,.91),(.34,.96),(.73,.52)]
    for j,(height,width) in enumerate(profile):
        for i in range(seg):
            t=tau*i/seg+a+.062*j
            u=R(.84,1.17)*r*width
            verts.append((x+u*cos(t)+height*r*.21,y+u*sin(t)*w,z+(height+R(-.092,.073))*r*h))
            if j:
                s=(j-1)*seg+i;k=(j-1)*seg+(i+1)%seg
                faces.append((s,k,k+seg,s+seg))
    faces.append(tuple(range(len(verts)-seg,len(verts))))
    poly(verts,faces,kind,True)
def kelp(x,y,scale,count):
    # Curved central stipes, corrugated margins and different signed twists
    # give each kelp a real silhouette under a moving close-up lens.
    z=elevation(x,y)-.062
    for k in range(count):
        a=R(0,tau);length=R(.32,1.32)*scale
        w=length*R(.027,.071)
        verts=[];faces=[]
        q=R(-1.4,1.4);phase=R(0,tau)
        for j in range(8):
            u=j/7
            spread=(.203*u+.189*u*u)*length
            angle=a+q*u
            width=w*(.044+sin(pi*u)**.56)*(.87+.23*sin(18*u+phase))
            p=x+spread*cos(a)+.115*length*sin(6*u+phase)*u+.198*length*u*u
            v=y+spread*sin(a)+.034*length*sin(8*u+phase)
            for side in (-1,1):
                verts.append((p-width*sin(angle)*side,v+width*cos(angle)*side,z+length*(u-.238*u**3)+.23*width*side*sin(17*u)))
            if j:faces.append((j*2-2,j*2-1,j*2+1,j*2))
        poly(verts,faces,rng.choice(weeds))
def seastar(x,y,r):
    z=elevation(x,y)+.056;t=R(0,tau)
    verts=[(x,y,z+.21*r)];faces=[]
    for j in range(20):
        a=t+j*tau/20
        width=[1.,.391,.303,.427][j%4]*r
        px,py=x+cos(a)*width,y+sin(a)*width
        verts.append((px,py,elevation(px,py)+.062+r*(.042 if j%4==0 else .087)))
        faces.append((0,j+1,(j+1)%20+1))
    poly(verts,faces,star)
    for i in range(5):
        a=t+i*tau/5
        for k in range(1,4):
            s=k*.186*r
            ellipsoid((x+s*cos(a),y+s*sin(a),z+r*(.237-.029*k)),(.026*r,.026*r,.038*r),pale,5,2)
def scallop(x,y,r):
    z=elevation(x,y)+.04;a=R(0,tau)
    fan=[(x,y,z)];faces=[]
    for i in range(13):
        t=a-.9+1.8*i/12
        length=(.94+i%2*.06)*r
        fan.append((x+length*cos(t),y+length*sin(t),z+r*(.048+.134*(i%2))))
        if i:faces.append((0,i,i+1))
    poly(fan,faces,pale,False)
for i in range(58):
    ang=R(0,tau);d=R(5.81,14.66);r=R(.53,2.3)
    x,y=d*cos(ang),d*sin(ang)
    pebble(x,y,r,rng.choice(stones),True)
    if i%4==0:kelp(x-r*.95,y-.23,1.53,6)
for i in range(155):
    a=R(0,tau);d=R(.04,8.5)
    x,y=d*cos(a),d*sin(a)
    pebble(x,y,R(.074,min(.77,.16+.077*d)),rng.choice(stones))
for i in range(38):
    a=R(0,tau);d=R(2.02,6.36)
    x,y=d*cos(a),d*sin(a)
    kelp(x,y,R(.32,1.21),rng.randint(3,7))
    if i%3==0:
        for j in range(4):
            px=x+R(-.16,.16);py=y+R(-.16,.16)
            mussel=ellipsoid((px,py,elevation(px,py)+.056),(.054,.113,.062),clam,7,4)
            mussel.rotation_euler[2]=R(0,tau)
for i in range(63):
    scallop(R(-4.1,4.1),R(-5.,4.),R(.083,.224))
for x,y,r in [(-.91,-.13,.285),(.92,.68,.217),(-2.56,-.193,.333),(2.13,1.15,.315),(-1.22,2.66,.226)]:seastar(x,y,r)
# The port piles are continuous below the waterline. Their distance is
# measured from the ship's stern A-frame, at the two rows of the service pier.
for x in [-2.86,-6.38]:
    for i in range(5):
        y=.46-i*3.927
        rod((x,y,-5.24),(x,y,.66),.193,paint,10)
        rod((x,y,-.54),(x,y,.317),.206,stones[2],10)
        hoop((x,y,-1.17),(0,0,1),.193,.032,gun,12,4)
        for k in range(4):
            a=R(0,tau)
            ellipsoid((x+.181*sin(a),y+.181*cos(a),R(-2.,-.45)),(.058,.064,.083),clam,7,3)
# The herring has a forked tail, dorsal fin and paired pectoral fins.
# The HTML instances this single assembly with different swimming phases.
group('Herring')
scales=finish('Herring scales','bcd5d6',.67,.26)
fin=finish('Herring fin','375663',.29,.47)
profile=[(-.234,.011),(-.184,.013),(-.072,.046),(.041,.063),(.135,.054),(.182,.035),(.224,.006)]
body=lathe((0,0,0),(1,0,0),profile,scales,10)
body.scale.y=.536
for s in (-1,1):
    poly([(-.207,0,.009*s),(-.283,0,.058*s),(-.247,0,.007*s),(-.217,0,-.002*s)],[(0,1,2,3)],fin)
    poly([(.08,.029*s,.008),(-.02,.054*s,-.033),(.019,.037*s,-.019)],[(0,1,2)],fin)
    ellipsoid((.155,.023*s,.016),(.01,.007,.01),black,7,4)
poly([(-.118,0,.031),(-.078,0,.088),(.008,0,.06)],[(0,1,2)],fin)
export('North inlet  /  sampling bed','coast-reef',(4.9,5.5,-2.04),(0,0,-3.83),1.03)
