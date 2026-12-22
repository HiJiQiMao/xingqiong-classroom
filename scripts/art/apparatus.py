"""Optically lit, isolated pieces for physics diagrams. Render with bpy 4.5.
Where a scale is read directly, the lens is orthographic and faces the scale.
"""
from atelier import *
from math import atan2, exp, hypot
key=sys.argv[-1]
random.seed(831)
pearl=mat('Porcelain', 'dbe6f2',.16,.31)
teal=mat('Petrol blue','007483',.23,.26)
marine=mat('Marine','02315d',.51,.28)
cobalt=mat('Cobalt','094cc4',.31,.25)
steel=mat('Steel','72849c',.86,.28)
satin=mat('Anodized aluminium','c3d5e4',.74,.35)
honey=mat('Brass','da8733',.69,.21)
orange=mat('Tangerine','ff7115',.19,.23)
wood=mat('Oak','cf8650',.01,.54)
lightblue=mat('Aqua','0699df',.12,.28)
display=mat('Tinted glass','003955',.51,.21)
tube=mat('Lab glass','cbf3ff',.02,.082,.99,.39)


def bolt(x,y,z,r=.065,m=silver):
    cyl((x,y,z),(x,y-r*.403,z),r,m,r*.09)
    o=box((x,y-r*.41,z),(r*1.32,.009,r*.246),graphite,.002);o.rotation_euler[1]=.81


def forward(pos,r,d,m,bevel=.014,n=80):
    x,y,z=pos;return cyl((x,y,z),(x,y-d,z),r,m,bevel,n)


def face(x,y,z,r,mid=None):
    for i in range(60):
        a=tau*i/60;big=i%5==0
        o=box((x+.891*r*sin(a),y,z+.891*r*cos(a)),(.036*r if big else .011*r,.014,.102*r if big else .045*r),marine if big else steel,.004)
        o.rotation_euler[1]=a
    if mid is None:return
    for m,q,rad,k in [(navy,.638,.105,10.23),(marine,.816,.076,2),(orange,.91,.023,7.2)]:
        a=k*pi/6
        o=box((x+r*q*.335*sin(a),y-.032,z+r*q*.335*cos(a)),(r*rad,.033,r*q),m,.014);o.rotation_euler[1]=a
    forward((x,y-.053,z),r*.108,.038,silver);forward((x,y-.085,z),r*.057,.052,red)


def clock():
    forward((0,.412,1.447),1.142,.884,cobalt,.154)
    forward((0,-.44,1.447),1.103,.14,silver,.058)
    forward((0,-.532,1.447),1.022,.052,navy)
    forward((0,-.555,1.447),.988,.042,ivory)
    face(0,-.608,1.447,.99,1)
    ring((0,-.595,1.447),1.021,.044,silver,'y')
    for s in (-1,1):
        cyl((.492*s,.03,.721),(.826*s,.03,.075),.092,silver)
        disc((.826*s,.032,.025),.158,.106,rubber,.023)
        cyl((.416*s,.03,2.133),(.902*s,.03,2.943),.066,graphite)
        station=set(bpy.data.objects)
        lathe(.868*s,0,2.686,[(.623,0),(.642,.032),(.63,.091),(.575,.263),(.504,.35),(.409,.41),(.27,.465),(.132,.487),(.0,.491)],orange)
        ring((.868*s,0,2.712),.621,.044,honey)
        disc((.868*s,0,3.147),.098,.118,silver)
        pivot(set(bpy.data.objects)-station,(.868*s,0,2.69),(0,s*.568,0))
    cyl((0,.057,2.48),(0,.057,2.957),.032,graphite)
    cyl((-.203,.057,2.874),(.203,.057,2.874),.098,steel)
    wire([(.588*cos(pi*j/48),.115,2.775+.747*sin(pi*j/48)) for j in range(49)],.042,silver)
    shoot('apparatus-clock',(0,0,1.763),(2,-13,1.38),4.28,704,1.06)


def cart():
    tint=cobalt if key=='cart' else orange
    for y in [-.435,.435]:
        for x in [-1.095,1.095]:
            forward((x,y+.134,.388),.387,.268,rubber,.033)
            forward((x,y-.118,.388),.293,.064,satin,.012)
            forward((x,y-.176,.388),.222,.018,navy)
            ring((x,y-.201,.388),.243,.016,silver,'y')
            for j in range(6):
                a=tau*j/6
                o=box((x+.153*sin(a),y-.199,.388+.153*cos(a)),(.044,.036,.162),satin,.015);o.rotation_euler[1]=a
            bolt(x,y-.201,.388,.093)
    box((0,0,.798),(3.363,1.039,.167),graphite,.049)
    box((0,0,1.032),(3.53,1.144,.428),tint,.095)
    box((0,-.576,1.067),(2.836,.019,.044),snow,.008)
    for s in [-1,1]:
        box((s*1.776,0,.988),(.115,.983,.277),rubber,.044)
        bolt(s*1.546,-.563,1.048,.065)
        box((s*.823,0,1.319),(.753,.848,.171),satin,.054)
        for j in range(4):box((s*.823+.138*j-.207,-.042,1.413),(.066,.428,.029),graphite,.012)
    box((0,0,1.431),(.387,.668,.436),marine,.046)
    box((0,-.341,1.433),(.247,.035,.239),display,.021)
    disc((0,0,1.626),.125,.085,gold)
    shoot('apparatus-'+key,(0,0,.872),(0,-18,1.81),4.08,821,.592)


def pump():
    box((0,0,.168),(3.172,1.68,.316),navy,.088)
    for s in [-1,1]:
        box((1.212*s,0,.03),(.425,1.36,.167),rubber,.031)
        bolt(1.335*s,-.823,.165)
    cyl((-.236,0,.916),(1.415,0,.916),.663,steel,.079)
    for i in range(10):cyl((.104+i*.112,0,.916),(.154+i*.112,0,.916),.678,marine,.011)
    cyl((1.19,0,.916),(1.491,0,.916),.708,teal,.073)
    box((.633,0,1.58),(.916,.534,.353),rubber,.056)
    box((.584,-.275,1.593),(.442,.042,.151),cyan,.018)
    box((-.941,0,.961),(1.102,1.24,1.285),teal,.114)
    box((-.985,-.63,.91),(.773,.05,.797),satin,.092)
    forward((-.984,-.625,.904),.322,.084,honey,.04)
    forward((-.984,-.688,.904),.279,.046,display)
    for s in [-1,1]:
        for h in [.588,1.21]:bolt(-.986+s*.307,-.659,h,.039)
    for i,m in enumerate([navy,honey,graphite,silver]):disc((-.985,0,1.54+.115*i),.206 if i!=2 else .278,.154,m,.017,8 if i==2 else 48)
    wire([(-.985,0,1.991),(-.985,0,2.19),(-1.021,0,2.27),(-1.136,0,2.32),(-1.767,0,2.32)],.099,honey)
    cyl((-1.868,0,2.319),(-1.569,0,2.319),.131,graphite,.016)
    wire([(-.194,0,1.461),(-.194,0,2.12),(-.114,0,2.202),(1.079,0,2.202),(1.148,0,2.079),(1.148,0,1.446)],.056,steel)
    cyl((-.045,0,2.202),(.972,0,2.202),.106,rubber)
    shoot('apparatus-pump',(-.14,0,1.22),(4.4,-14,4.7),4.52,715,.796)


def stone():
    from mathutils.noise import noise
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1)
    obj=bpy.context.object;obj.scale=(1.1,.92,.771)
    for v in obj.data.vertices:
        v.co*=1+.27*noise(v.co*2.8)+.13*noise(v.co*4.92)+.059*noise(v.co*22)
    palette=[mat('Ore',h,.16,.73) for h in ['72727a','7b7982','64616b','959095','a39898','7f736f']]
    for k in palette:obj.data.materials.append(k)
    for f in obj.data.polygons:f.material_index=max(0,min(5,int(2.5+noise(f.center*8)*2+random.gauss(0,.73))))
    shoot('apparatus-basalt',(0,0,0),(3,-8,3),2.8,512,.87)


if __name__=='__main__':
    {'clock':clock,'cart':cart,'cart-orange':cart,'pump':pump,'basalt':stone}[key]()
