"""Dioramas for physical geography. Camera and ground coordinates match geo.js.
Run with bpy 4.5, Pillow and the scene name. No imported meshes or image textures.
"""
from atelier import *
from mathutils.noise import noise
from math import exp, hypot

scene = sys.argv[-1]
random.seed(3141)
sc.cycles.max_bounces = 6
sc.cycles.adaptive_threshold = .031
sc.cycles.transmission_bounces = 4
sea = mat('Water', '128cbb', .18,.23,.06,.37)
foam = mat('Shore break','b7f3f0',.08,.25,.12,.4)
ocean_side = mat('Ocean section','087ba0',.16,.4,0,.15)
chalk = mat('Limestone','f6ede0',.07,.51)
cedar = mat('Wood','996442',.02,.7)
roof = mat('Red tile','c34f26',.03,.36)
blueglass = mat('Glazing','368ab3',.33,.18)
road = mat('Asphalt','52647a',.09,.55)
steel = mat('Steel','a7c3d9',.65,.29)
paint = mat('Markings','f5f7e9',.06,.45)
brick = mat('Brick','df8d63',.04,.43)
rocks = [mat('Sediment',t,.02,.82) for t in ['594039','825333','c4915e','edc38b','d7a268','b57543','988470','b6a595']]
soil = [mat('Cover',t,.025,.72) for t in ['eac78b','6eae52','a4bb49','3c9655','84b046','4c985a','557767','657e84','79888e','9daab0','c4ced1','e1edfa']]
leaves = [mat('Foliage',t,.03,.67) for t in ['145745','34884b','4b9a4c','176656','64ae4f','82b746','98c944','236543']]
R = random.uniform
clamp = lambda u: max(0,min(1,u))
def flake(x,y,n=5):
    return sum(noise(Vector((x*2**j,y*2**j,8.362)),noise_basis='PERLIN_NEW')/2**j for j in range(n))

def peak(x,y,u,v,h,s,k=1):
    d=hypot(x-u,(y-v)*k)
    return h-s*(d+.103*flake(2*x,2*y))

# Scatter thousands of blades, canopy facets and twigs as a handful of batches.
clouds={}
def facets(material,vertices,polygons):
    pts,faces=clouds.setdefault(material,([],[]));off=len(pts)
    pts.extend(vertices);faces.extend(tuple(off+v for v in p) for p in polygons)

def cone(x,y,z,r,h,material,n=8,top=0):
    theta=R(0,2*pi)
    verts=[(x+rad*cos(theta+tau*j/n),y+rad*sin(theta+tau*j/n),high) for rad,high in ((r,z),(top,z+h)) for j in range(n)]
    faces=[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
    if top>0:faces.append(tuple(range(n,2*n)))
    facets(material,verts,faces)

def pebble(x,y,z,r,h,m):
    n=8;v=[];f=[]
    for k in range(5):
        a=pi*(-.495+.244*k)
        for j in range(n):
            b=tau*(j+.42*k)/n;rp=r*R(.82,1.1)*cos(a)
            v.append((x+rp*cos(b),y+rp*sin(b),z+h*sin(a)))
            if k:
                l=n*(k-1)+j;u=n*(k-1)+(j+1)%n
                f.extend([(l,u,l+n),(u,u+n,l+n)])
    facets(m,v,f)

def tree(x,y,z,h,evergreen=True):
    cone(x,y,z-.08,h*.038,h*.63+.08,cedar,6,h*.028)
    m=random.choice(leaves[0:4] if evergreen else leaves[2:])
    if evergreen:
        for j in range(4):
            cone(x,y,z+h*(.16+.159*j),h*(.201-.031*j),h*.35,m,9)
    else:
        pebble(x,y,z+h*.71,h*.281,h*.382,m)
        for j in range(3):
            a=j*tau/3;pebble(x+cos(a)*h*.152,y+sin(a)*h*.152,z+h*.56,h*.179,h*.235,m)

def hut(x,y,z,k):
    box((x,y,z+.115*k),(.34*k,.32*k,.27*k),chalk,.006)
    for side in (-1,1):
        obj=box((x+.102*k*side,y,z+.30*k),(.25*k,.39*k,.029*k),roof,.004);obj.rotation_euler.y=side*.55
        box((x+.103*side*k,y-.165*k,z+.139*k),(.067*k,.012*k,.079*k),blueglass,.004)
    box((x,y-.167*k,z+.092*k),(.075*k,.013*k,.19*k),cedar,.005)
    box((x-.073*k,y+.035*k,z+.352*k),(.064*k,.061*k,.126*k),brick,.006)

def ground(height,tint,left=-4.2,right=4.2,front=-1.72,back=1.72,bottom=-.61,beds=4,n=244,m=104):
    grid=[(left+(right-left)*a/n,front+(back-front)*b/m) for b in range(m+1) for a in range(n+1)]
    vertices=[(x,y,height(x,y)) for x,y in grid]; faces=[]
    for j in range(m):
        for i in range(n):
            a=i+j*(n+1);b=a+1;d=a+n+1;c=d+1
            faces.extend([(a,b,d),(b,c,d)] if (i+j)%2 else [(a,b,c),(a,c,d)])
    top=mesh('Relief',vertices,faces,None)
    for material in soil+rocks:top.data.materials.append(material)
    for f in top.data.polygons:f.material_index=tint(*f.center,f.normal.z)
    edge=list(range(n))+[k*(n+1)+n for k in range(m)]+list(range((n+1)*(m+1)-1,m*(n+1),-1))+[k*(n+1) for k in range(m,0,-1)]
    def border(i,j):
        x,y,z=vertices[edge[j]]
        if i==beds:return x,y,z
        spread=min(.144,(z-bottom)/beds)
        return x,y,bottom+i*spread+(.031*sin(x*3.2+2.8*y+.37*i) if i else 0)
    size=len(edge)
    for i in range(beds):
        mesh('Layer '+str(i),[border(i+u,k) for u in [0,1] for k in range(size)],[(k,(k+1)%size,(k+1)%size+size,k+size) for k in range(size)],rocks[i%len(rocks)])

def water(extent,level=0,front=-1.72,back=1.72,bottom=-.585,n=109,m=78):
    points=[];faces=[]
    for j in range(m+1):
        y=front+(back-front)*j/m
        L,R=extent(y)
        for i in range(n+1):
            x=L+(R-L)*i/n
            wave=.017*flake(x*3,y*9,3)
            points.append((x,y,level+wave))
            if i<n and j<m:
                a=i+j*(n+1);faces.append((a,a+1,a+n+2,a+n+1))
    mesh('Rippled surface',points,faces,sea,smooth=True)
    x0,x1=extent(front)
    mesh('Water section',[(x,front-.004,z) for x,y,z in points[:n+1]]+[(x,front-.004,bottom) for x,y,z in points[:n+1]],[(i+1,i,i+1+n,i+n+2) for i in range(n)],ocean_side)

def expose(center=1.08,angle=4.8,width=9.6):
    for material,(v,f) in clouds.items():mesh('Planting',v,f,material)
    shoot('relief-'+scene,(0,0,center),(0,-16,angle),width,int(os.getenv('ART_RES','1560')),520/900,crop=False,color=1.075,contrast=1.035)

def alpine():
    # Snow, exposed rock, meadow, conifer and broadleaf belts. The projection of the
    # summit and the base is independent of the lateral camera angle.
    def height(x,y):
        h=max(peak(x,y,.03,.44,3.35,.91,1.36),peak(x,y,1.52,.77,2.18,.84,1.49),peak(x,y,-1.48,.85,2.26,.86,1.51),peak(x,y,-.41,-.24,2.33,1.16,1.27))
        return max(.075+.045*flake(x,y),h+.29*flake(1.61*x,1.69*y))
    def tint(x,y,z,normal):
        d=z+.065*flake(x,y,2)
        return 11 if d>2.57 and normal>.51 or d>2.92 else 10 if d>2.68 else 9 if d>2.3 else 8 if d>2.02 else 7 if normal<.5 else 2 if d>1.59 else 5 if d>1.1 else 3 if d>.45 else 4
    ground(height,tint)
    for j in range(1280):
        x=R(-4.16,4.16);y=R(-1.64,1.71);z=height(x,y)
        if abs(x)>3.62 and y<-.6:continue
        if z<1.53 and flake(x*2,y*2,2)>-.112:tree(x,y,z,R(.12,.35)*(1-.19*z),z>.62)
        if z>1.44 and z<2.34 and j%2==0:pebble(x,y,z,.034,.021,rocks[7])
    expose(1.24,3.3)


def shore():
    center=lambda y:-.55+.42*sin(y*1.64)+.13*sin(y*3+.55)
    def height(x,y):
        u=x-center(y)
        h=max(peak(x,y,3.04,.64,2.03,1.13),peak(x,y,1.93,.84,1.68,1.08),peak(x,y,4.1,1.2,1.65,.99))
        ridge=max(0,h+flake(2.03*x,1.92*y)*.246)
        return max(-.49,min(u*.23,.24))+ridge+.045*flake(x*4,y*4)*clamp(2*u)
    def tint(x,y,z,normal):
        return 11 if z>1.96 and normal>.51 else 9 if z>1.53 else 7 if z>1.22 or normal<.5 else 5 if z>.87 else 3 if z>.44 else 4 if z>.18 else 0
    ground(height,tint)
    water(lambda y:(-4.2,center(y)+.09))
    for j in range(600):
        x=R(.1,4.1);y=R(-1.61,1.66);z=height(x,y)
        if .25<z<1.29 and flake(2*x,y,2)>-.12:tree(x,y,z,R(.134,.37),z>.58)
    for j in range(196):
        y=R(-1.71,1.71);x=center(y)+R(-.59,.15);z=height(x,y)
        if j%4:pebble(x,y,.008,R(.013,.038),.01,foam)
        elif z>0:pebble(x,y,z,.057,.043,rocks[7])
    expose(1.04,5.24)


def ridge():
    # A model transect with three steps descending eastward to a shallow coast.
    def level(x):
        return .14+1.08*clamp((-x-1.14)*3.6)+.90*clamp((1.46-x)*3.7)-.74*clamp((x-3.45)*2.3)
    def height(x,y):
        h=level(x)
        if x>3.48:return max(-.47,h)
        n=flake(x*1.85,y*1.33)
        return h+clamp((y+1.9)*.53)*(.13*n+.47*max(0,n+.34))*clamp(1.5-x)+.06*flake(x*3,y*2,3)
    def tint(x,y,z,normal):
        return 11 if z>2.53 and normal>.43 else 9 if z>2.25 else 8 if z>1.82 else 7 if normal<.45 else 5 if z>1.26 else 2 if z>.87 else 3 if z>.54 else 4 if x<3.16 else 0
    ground(height,tint)
    water(lambda y:(3.49,4.20))
    for j in range(530):
        x=R(-1.13,3.29);y=R(-1.59,1.67)
        if 1.14<x<1.5:continue
        z=height(x,y)
        if z<1.51 and flake(x*2,y*3,2)>.068:tree(x,y,z,R(.11,.235),z>.6)
    expose(1.23,3.4)


def gorge():
    def height(x,y):
        a=abs(x+.13*sin(y*2.3))
        return -.27+clamp(a*1.68)*(.35+max(0,a-.59)*.49+.17*flake(1.5*x,1.51*y)+.3*clamp(y-.18))
    def tint(x,y,z,normal):
        return 9 if z>1.79 else 7 if z>1.38 or normal<.49 else 5 if z>.96 else 3 if z>.49 else 4 if z>.11 else 0
    ground(height,tint)
    water(lambda y:(-.13*sin(y*2.3)-.77,-.13*sin(y*2.3)+.77))
    for j in range(990):
        x=R(-4.1,4.1);y=R(-1.6,1.62);z=height(x,y)
        if .146<z<1.58 and flake(2*x,1.8*y,2)>.07:tree(x,y,z,R(.17,.37),z>.49)
        if .039<z<.10:pebble(x,y,z,.072,.046,rocks[7])
    expose(1.14,4.24)


def coast():
    # Sea on the right, relief and a runway on the left.
    def height(x,y):
        cliff=clamp((1.64-x+.25*sin(y*2))*2.12)
        h=max(peak(x,y,-3.62,.84,1.2,1.19),peak(x,y,-2.23,.75,.87,.99))
        return -.46+cliff*(.62+max(0,h+flake(2*x,2*y)*.21)+.05*flake(x,y)*clamp(y+.4))
    def tint(x,y,z,normal):return 8 if z>.98 else 5 if z>.72 else 3 if z>.32 else 4 if x<1.05 else 0
    ground(height,tint);water(lambda y:(.94+.25*sin(y*2),4.2))
    box((-1.58,-1.095,.192),(4.74,.52,.052),road,.02)
    for j in range(21):box((-3.79+.223*j,-1.095,.219),(.148,.022,.012),paint,.003)
    for s in [-1,1]:
        for m in range(5):box((-1.58+2.245*s,-1.237+.07*m,.219),(.127,.028,.011),paint,.002)
    for j in range(450):
        x=R(-4.05,1);y=R(.05,1.62);z=height(x,y)
        if z<.84 and flake(x*2,y*2,2)>-.09:tree(x,y,z,R(.17,.39),z>.49)
    for j in range(4):hut(-2.13+.451*j,-.31,.16,.82)
    x=.03;y=-.32
    cone(x,y,.16,.112,.56,chalk,24,.105);cone(x,y,.64,.142,.12,steel,24,.199);cone(x,y,.76,.202,.172,blueglass,8,.245);cone(x,y,.93,.251,.041,paint,8,.245);cone(x,y,.96,.013,.19,steel,10,.009)
    for k in range(125):
        yy=R(-1.63,1.59);xx=1.516+.25*sin(yy*2)+R(-.05,.16)
        pebble(xx,yy,.01,.031,.017,foam)
    expose(.91,5.1)


def hamlet():
    # A ridge of houses, a meteorological station and a meadow under the front.
    def height(x,y):return .056+clamp(y+.71)*(.052+.08*flake(1.78*x,1.65*y)+max(0,min(.29,y*.25)*(.66+.97*sin(1.74*x)))+.14*max(0,y))
    def tint(x,y,z,normal):return 5 if z>.39 else 3 if z>.17 else 4 if y>.1 else 2
    ground(height,tint)
    for j in range(320):
        x=R(-4.06,4.1);y=R(.06,1.64);z=height(x,y)
        if abs(x)>.59 and flake(1.25*x,2*y,2)>-.05:tree(x,y,z,R(.21,.51),abs(x)>1.95)
    for x in [-2.41,-1.98,-1.5,1.38,2.02,2.51]:hut(x,-.62,.059,R(.9,1.13))
    # A louvred instrument shelter raised on legs.
    for a in [-.148,.148]:
        for b in [-.099,.099]:box((a,b-1,.264),(.029,.028,.435),paint,.003)
    box((0,-1,.6),(.4,.269,.31),paint,.011)
    for m in range(6):box((0,-1.14,.486+m*.046),(.359,.029,.024),steel,.002)
    box((0,-1,.771),(.48,.34,.05),chalk,.01)
    expose(.93,4.54)


def downhill():
    covered=scene=='forest'
    def height(x,y):return max(-.49,.056+max(0,1.62-x)*.343+.077*flake(x*2,y*2)-clamp(x-1.72))
    def tint(x,y,z,normal):return (4 if y<-.4 else 5) if covered and z>.04 else 12+(3 if z<.11 else 4 if z<1.1 else 5)
    ground(height,tint);water(lambda y:(1.57,4.2))
    for k in range(1200):
        x=R(-4.19,1.75);y=R(-1.69,1.68);z=height(x,y);r=R(.008,.039);pebble(x,y,z,r,r*.57,rocks[random.randrange(1,7)])
    if covered:
        for k in range(616):
            x=R(-4.11,1.43);y=R(-1.64,1.61);z=height(x,y)
            if z>.075:tree(x,y,z,R(.093,.31),z>.98)
    expose(1.1,3.04)


def district():
    def height(x,y):return .145
    def tint(x,y,z,normal):return 4
    ground(height,tint,n=35,m=12)
    box((0,-1.073,.16),(8.39,.54,.041),road,.012)
    for j in range(40):box((-4.11+j*.21,-1.073,.187),(.113,.026,.009),paint,.001)
    for j in range(45):
        x=-3.95+.56*(j%15);y=-.48+.76*(j//15);n=round(1+R(2,6)*clamp((1.67-x)*.27));H=n*.218
        if x>=-.12 and x<1.26:hut(x,y,.15,1.16);continue
        if x>=1.26:
            if j%15==13 and j>20:continue
            box((x,y,.373),(.5,.614,.476),chalk,.017);box((x,y,.61),(.507,.619,.053),steel,.008);box((x,y-.32,.365),(.383,.018,.144),blueglass,.006)
            if j%2==0:cone(x+.104,y+.159,.63,.047,.42,brick,18,.041)
            continue
        box((x,y,.141+H/2),(.394,.521,H),[steel,blueglass,paint,brick][j%4],.013)
        for f in range(n):box((x,y-.263,.251+.218*f),(.334,.026,.093),[navy,paint,blueglass,blueglass][j%4],.008)
        box((x,y,.156+H),(.407,.54,.039),paint,.009)
    for j in range(62):
        x=R(-4.12,4.08);y=R(-1.63,-1.45);tree(x,y,.15,R(.16,.29),False)
    expose(.89,4.5)


def corridor():
    # The ore source, highway and buyers stay anchored while the mill moves.
    def height(x,y):
        z=max(peak(x,y,-3.60,.86,1.68,.82),peak(x,y,-2.79,1.11,1.11,.78))
        return .136+clamp((y+.51)*2.5)*(max(0,z+.139*flake(2*x,2*y))+.11*flake(x,y))
    def tint(x,y,z,normal):return 8 if z>1 else 7 if z>.54 else 17 if x<-2.41 and y>0 else 4 if y>-.74 else 1
    ground(height,tint)
    box((0,-1.209,.151),(8.38,.405,.035),road,.008)
    for j in range(51):box((-4.111+j*.164,-1.209,.173),(.097,.019,.009),paint,.003)
    for s in [-1,1]:box((0,-1.209+s*.161,.174),(8.299,.012,.01),paint,.003)
    for j in range(190):
        x=R(-2.51,4.042);y=R(.79,1.6);z=height(x,y);tree(x,y,z,R(.18,.53),j%3==0)
    for j in range(7):
        x=2.372+.514*(j%4);y=-.232+.613*(j//4);z=height(x,y)
        hut(x,y,z,1.11)
    for j in range(3):
        x=2.791+j*.44
        box((x,.69,.48),(.336,.45,.719),[brick,paint,blueglass][j],.011)
        for f in range(4):box((x,.46,.241+f*.171),(.27,.017,.071),navy,.004)
    for j in range(9):
        x=-4+.105*j;y=-.18
        box((x,y,.155+.039*j),(.079,.055,.062+.077*j),steel,.005)
    obj=box((-3.58,-.18,.521),(1.26,.163,.064),road,.008);obj.rotation_euler.y=-.638
    for j in range(124):
        x=R(-3.14,-2.39);y=R(-.595,-.202);z=height(x,y)+max(0,.226-hypot(x+2.784,y+.422))
        pebble(x,y,z,R(.041,.084),R(.037,.088),rocks[1+j%3])
    expose(.94,4.05)


def foundry():
    box((0,0,.046),(2.321,1.176,.091),steel,.035)
    box((-.33,0,.437),(1.46,.996,.757),chalk,.021)
    for i in range(3):
        x=-.821+i*.462
        obj=box((x,0,.894),(.512,1.076,.081),blueglass,.012);obj.rotation_euler.y=-.34
        box((x,-.063,.845),(.389,.871,.179),steel,.009)
        box((x,-.506,.602),(.365,.043,.17),navy,.011)
        box((x,-.515,.28),(.356,.044,.33),steel,.008)
        for j in range(5):box((x,-.538,.207+j*.038),(.308,.014,.009),paint,.001)
    for j in range(2):
        x=.626+.319*j;h=1.831-.362*j
        cone(x,.221,.083,.148,h,roof,32,.121)
        for k in range(3):cone(x,.221,h-.149-.31*k,.138,.127,paint,32,.136)
        cone(x,.221,h+.056,.14,.058,steel,32,.14)
        cone(x,.221,h+.11,.097,.007,navy,32,.097)
        cone(x,-.296,.072,.173,.697,steel,28,.163)
        cone(x,-.296,.761,.17,.109,blueglass,28,.024)
    for material,(v,f) in clouds.items():mesh('Plant',v,f,material)
    shoot('relief-foundry',(0,0,.91),(4,-14,4),3.43,596,1,color=1.114,contrast=1.072)


def waterfront():
    # A cut through a shore. The road, village and lookout have identical depth
    # in the orthographic view so their deck elevations can be read off one scale.
    def ramp(x):
        p=[(-4.2,-.52),(-2.16,-.45),(-1.16,.306),(-.21,.306),(.61,.981),(1.69,.981),(2.64,1.924),(4.2,1.924)]
        for (a,h),(b,k) in zip(p,p[1:]):
            if x<=b:return h+(k-h)*(x-a)/(b-a)
        return p[-1][1]
    def height(x,y):return ramp(x)+clamp(y+.57)*(.22+.217*flake(x*1.61,y*1.25))
    def tint(x,y,z,normal):return 0 if x< -1.08 else 7 if normal<.876 else 2 if y<-.4 else 1 if z>1 else 5
    ground(height,tint,front=-1.45,bottom=-.71)
    for k in range(325):
        x=R(-1.07,4.096);y=R(.26,1.64);z=height(x,y)
        if abs(x+.61)>.45 and abs(x-3.12)>.39:tree(x,y,z,R(.145,.508),z>1.07)
    for k in range(178):
        x=R(-2.21,-1.13);y=R(-1.37,1.57);z=height(x,y);pebble(x,y,z,R(.017,.048),R(.012,.044),rocks[k%7])
    box((-.684,.123,.313),(.763,3.09,.041),road,.008)
    for j in range(13):box((-.684,-1.317+j*.24,.336),(.022,.14,.012),paint,.002)
    for d in [-1,1]:box((-.684+.332*d,.123,.335),(.016,3.059,.01),paint,.002)
    for j in range(2):hut(.915+j*.455,-1.067,.984,1.05)
    for x in [2.713,3.673]:
        for y in [-1.195,-.273]:cone(x,y,1.922,.051,.306,cedar)
    box((3.186,-.712,2.229),(1.194,1.22,.072),cedar,.007)
    for x in [2.623,3.75]:
        for k in range(4):cone(x,-1.246+.32*k,2.252,.018,.339,cedar)
        box((x,-.76,2.588),(.04,1.091,.04),cedar,.006)
    for j in range(2):box((3.186,-1.262,2.264+.281*j),(1.178,.037,.039),cedar,.006)
    expose(1.022,3.13)


def pavement():
    hard=scene=='paved'
    def height(x,y):return .09-.106*x if hard else .09-.106*x+.022*flake(2*x,3*y)
    def tint(x,y,z,normal):return 7 if hard else 4
    ground(height,tint)
    if hard:
        for i in range(24):
            x=-4.025+i*.35
            for k in range(6):
                y=-1.434+k*.573
                obj=box((x,y,height(x,y)+.026),(.343,.565,.049),[steel,rocks[7],rocks[6],steel,steel][random.randrange(5)],.006)
                obj.rotation_euler.y=.1056
    else:
        for j in range(18682):
            x=R(-4.195,4.195);y=R(-1.719,1.7);z=height(x,y)
            cone(x,y,z-.019,R(.008,.029),R(.038,.149),random.choice(leaves[3:]),4)
    expose(.913,5.51)


if __name__=='__main__':
    {'summit':alpine,'shore':shore,'valley':gorge,'coast':coast,'station':hamlet,'slope':downhill,'transect':ridge,'city':district,'forest':downhill,'foundry':foundry,'corridor':corridor,'flood':waterfront,'paved':pavement,'grass':pavement}[scene]()
