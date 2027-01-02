"""Station mapping quadrotor. Centred on its centre of gravity, nose to -Y."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
carb=finish('Composite arms','16242c',.36,.319)
honey=finish('Signal orange','ff681d',.17,.246)
lid=finish('Mapping optics','092f4c',.72,.067)
ivory=finish('Ceramic radome','edf4f1',.24,.234)
u=(0,0,1)
box((0,0,.008),(.625,.934,.312),carb,.094)
box((0,0,.156),(.66,.953,.16),honey,.064)
box((0,-.014,.229),(.501,.853,.127),ivory,.053)
box((0,.426,.037),(.382,.296,.21),gun,.04)
for s in [-1,1]:
    box((s*.282,.035,.017),(.124,.665,.274),ivory,.052)
    for k in range(5):
        box((s*.343,.056+k*.048,.014),(.019,.022,.136),black,.005)
    box((s*.231,-.465,.024),(.146,.036,.091),black,.023)
    box((s*.231,-.487,.024),(.093,.021,.047),lamp,.011)
    for end in [-1,1]:
        a=(s*.247,end*.252,.066)
        d=(s*.872,end*.672,.083)
        rod(a,d,.064,carb,14,.052)
        for i in [0,.1,.7,.86]:
            span=Vector(d)-Vector(a)
            rod(Vector(a)+span*i,Vector(a)+span*(i+.071),.073 if i<.6 else .059,silver if i<.1 else honey,12)
        x,y,z=d
        lathe(d,u,[(-.126,.063),(-.09,.113),(.098,.111),(.147,.084)],paint,18)
        rod((x,y,.137),(x,y,.183),.114,honey,18)
        rod((x,y,.224),(x,y,.282),.048,silver)
        ellipsoid((x,y,-.032),(.076,.076,.049),red if s<0 else green,10,6)
        # Skid brackets and two carbon runners.
        rod((s*.219,end*.221,-.046),(s*.412,end*.391,-.604),.032,carb,10,.019)
        rod((s*.413,end*.365,-.613),(s*.411,end*.439,-.613),.046,honey,10)
    pipe([(s*.414,-.613,-.566),(s*.414,-.553,-.613),(s*.414,.553,-.613),(s*.414,.613,-.566)],.03,black,10)
    rod((s*.211,.251,.206),(s*.253,.381,.427),.02,gun)
    box((s*.25,.382,.437),(.061,.08,.04),ivory,.012)
lathe((0,.04,.263),u,[(0,.062),(.08,.055),(.131,.142),(.163,.139),(.188,.091)],ivory,22)
label('A-07',(0,-.219,.295),.108,paint,(0,0,0))
# Stabilised dual-band camera
rod((0,-.245,-.046),(0,-.245,-.228),.119,silver,18)
for s in [-1,1]:
    box((s*.203,-.239,-.307),(.05,.124,.251),carb,.02)
    rod((s*.119,-.253,-.365),(s*.246,-.253,-.365),.071,honey,16)
group('CameraTilt',(0,-.253,-.365))
box((0,-.242,-.368),(.36,.284,.264),gun,.077)
for i,r in [(-.055,.107),(.103,.047)]:
    lathe((i,-.329,-.361),(0,-1,0),[(0,r),(.068,r),(.092,.834*r)],black,22)
    hoop((i,-.417,-.361),(0,-1,0),r*.769,.009,silver,20,6)
    rod((i,-.412,-.361),(i,-.432,-.361),r*.656,lid,18)
for i,(s,end) in enumerate([(-1,-1),(1,-1),(1,1),(-1,1)]):
    x,y,z=s*.872,end*.672,.284
    group('Prop'+str(i),(x,y,z))
    lathe((x,y,z),u,[(-.012,.058),(.017,.072),(.051,.039)],silver,12)
    for v in [-1,1]:
        # Swept low-noise tips with a signal-colour registration strip.
        a=v*(math.pi/2)+i*.761
        def blade(r,w,offset=0):
            return (x+sin(a)*r+cos(a)*(offset+w),y+cos(a)*r-sin(a)*(offset+w),z+w*.121)
        coords=[blade(r,k*w,h) for r,w,h in [(.031,.017,0),(.14,.054,0),(.423,.047,.04),(.584,.021,.086)] for k in [-1,1]]
        poly(coords,[(0,1,3,2),(2,3,5,4),(4,5,7,6)],carb,False)
        poly(coords[6:]+[blade(.621,k*.014,.095) for k in [-1,1]],[(0,1,3,2)],honey,False)
export('A-07 / aerial survey','coast-scout',eye=(2.783,-4.49,1.817),focus=(0,0,-.079),lighting=.71)
