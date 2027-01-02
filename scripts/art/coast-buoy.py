"""XQ Wave 07. A small, moored teaching buoy. Z = 0 is its waterline.
The meteorological instruments are independent Blender assemblies.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *

up=(0,0,1)
floatcoat=finish('Safety amber polyurethane','f9a914',.121,.291)
strip=finish('Marine reflective tape','ebe9cf',.238,.307)
clamp=finish('Satin zinc','879294',.724,.38)
seal=finish('Chloroprene fender','19292c',.081,.679)
grille=finish('Textured graphite','26343f',.43,.427)
cells=finish('Monocrystalline silicon','11274f',.321,.136)
bus=finish('Fine bus bars','687e94',.527,.261)
teal=finish('Dark teal enclosure','15445a',.212,.311)
light=finish('Beacon amber','ffac38',.19,.154,2.864)
pale=finish('Pale meteorological shield','f1f0e4',.122,.299)
rust=finish('Red warning vinyl','d44829',.174,.365)
cer=finish('GNSS ceramic','e9eef1',.133,.173)

def disc(z,a,b,r,m,n=32):
    rod((0,0,z+a),(0,0,z+b),r,m,n)
def cylinder(x,y,bottom,top,r,m,n=12):
    rod((x,y,bottom),(x,y,top),r,m,n)
def local(a,x,y,z):
    return x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z

# The mooring collar and ballast disappear under the surface. Rolled edges
# support two black sacrificial rub bands and a recessed service deck.
lathe((0,0,0),up,[(-.49,.475),(-.433,.687),(-.369,.88),(-.266,1.057),(-.199,1.095),(.121,1.111),(.249,1.061),(.284,1.008),(.346,.895),(.36,.827)],floatcoat,64)
lathe((0,0,0),up,[(-.791,.218),(-.692,.277),(-.525,.35),(-.487,.482)],grille,32)
hoop((0,0,-.811),(0,1,0),.142,.035,clamp)
for j in [0,1]:
    h=-.104+.217*j
    lathe((0,0,h),up,[(-.039,1.094),(-.034,1.117),(-.013,1.126),(.024,1.126),(.042,1.112),(.043,1.081)],seal,64,True,True)
for a in [j*tau/12 for j in range(12)]:
    # Flush foil follows the curved skin; bottom corners have a larger radius.
    pts=[local(a+q,0,-r,z) for q,r,z in [(-.092,1.105,.151),(.092,1.105,.151),(.092,1.076,.229),(-.092,1.076,.229)]]
    poly(pts,[(0,1,2,3)],strip,False)
    q=local(a,0,-.941,.332)
    cylinder(q[0],q[1],.306,.359,.03,clamp,8)
    rod((q[0],q[1],.358),(q[0],q[1],.37),.021,silver,6)
disc(.36,0,.021,.821,grille,56)
disc(.379,0,.015,.728,paint,52)
disc(.394,0,.021,.387,clamp,36)
disc(.415,0,.028,.286,teal,32)
bolts((0,0,.415),up,.331,16,.021)
# Rounded safety rail, orange lifting eyes, drainage and tether cleats.
hoop((0,0,.641),up,.89,.021,silver,56,8)
for j in range(8):
    a=(j+.5)*tau/8
    x,y,_=local(a,0,-.866,0)
    cylinder(x,y,.344,.377,.059,clamp,10)
    rod((x,y,.372),local(a,0,-.89,.639),.019,silver,9)
    if j%2==0:
        hoop(local(a,0,-.723,.445),(cos(a),sin(a),0),.078,.021,orange,16,6)
    else:
        cylinder(x*.8,y*.8,.393,.429,.046,white,12)
        rod(local(a,-.094,-.693,.424),local(a,.094,-.693,.424),.022,clamp,10)
# A service plate facing the ship. Two clearly separated latch handles.
box((0,-.893,.543),(.606,.029,.213),teal,.011)
box((0,-.912,.544),(.57,.015,.172),white,.006)
label('XQ   /   07',(0,-.923,.545),.116,paint)
for x in [-.269,.269]:
    for h in [.482,.606]:rod((x,-.927,h),(x,-.919,h),.009,silver,7)
# Logger box, hinged door and plug glands behind the PV panels.
box((0,0,.852),(.428,.464,.795),teal,.049)
box((0,-.233,.852),(.409,.032,.738),grille,.018)
box((0,-.254,.852),(.381,.029,.709),white,.016)
for k in [-1,1]:
    for z in [.59,1.089]:
        box((.18*k,-.272,z),(.036,.036,.092),clamp,.009)
    pipe([(.172*k,.05,.596),(.263*k,.05,.522),(.28*k,.05,.479),(.25*k,.05,.437)],.015,black)
for j in range(4):
    a=pi/4+j*pi/2
    rod(local(a,0,-.601,.394),local(a,0,-.247,1.416),.036,floatcoat,12)
    pt=local(a,0,-.6,.416)
    cylinder(pt[0],pt[1],.391,.449,.072,clamp,12)
    rod(local(a,0,-.488,.719),local(a+pi/2,0,-.268,1.35),.014,clamp,8)
# Inclined PV panels. Light-catching metal rims sit above dark cells with
# silver collector fingers, rubber corners and two bolted supports per panel.
for a in [0,pi/2,pi,pi*1.5]:
    pitch=-.372
    def pv(x,y,z,w,d,h,m,bevel=.002):
        pos=local(a,x,-.501+y*cos(pitch)-z*sin(pitch),1.022+y*sin(pitch)+z*cos(pitch))
        o=box(pos,(w,d,h),m,bevel,a);o.rotation_euler[0]=pitch
        return o
    pv(0,0,0,.594,.043,.717,clamp,.012)
    pv(0,-.024,0,.558,.015,.682,black,.006)
    for k in [-1,1]:
        pv(k*.283,-.025,0,.012,.021,.692,silver)
        pv(0,-.024,k*.338,.552,.021,.013,silver)
        for l in [-1,1]:
            pv(.28*k,-.017,.335*l,.035,.046,.041,seal,.006)
    pv(0,-.032,0,.527,.009,.644,cells,.002)
    for j in range(6):
        pv(0,-.038,(j-2.5)*.106,.525,.0011,.0035,bus,0)
    for j in [-1,0,1]:pv(j*.132,-.039,0,.003,.0011,.637,bus,0)
    for j in range(4):pv((j-1.5)*.132,-.039,0,.002,.0011,.637,clamp,0)
# Central mast with two high-visibility stripes and cap screws.
disc(1.392,0,.038,.292,floatcoat)
disc(1.43,0,.034,.219,clamp)
bolts((0,0,1.466),up,.17,10,.017)
lathe((0,0,0),up,[(1.451,.102),(1.527,.101),(1.6,.079),(2.711,.077),(2.772,.064)],floatcoat,24)
for z in [1.719,2.325]:
    disc(z,0,.13,.08,strip)
    disc(z+.132,0,.036,.08,rust)
for z in [1.638,1.934,2.451,2.628]:
    disc(z,0,.035,.091,clamp)
    box((0,-.088,z+.017),(.051,.035,.047),silver,.006)
# Gill radiation shield and ceramic antenna on the instrument arm.
rod((-.442,.009,1.956),(.47,.009,1.956),.024,silver,12)
for k in [-1,1]:rod((k*.38,.01,1.948),(k*.079,.013,1.685),.011,clamp,8)
cylinder(-.437,.009,1.932,2.227,.053,clamp)
for j in range(8):
    z=1.988+j*.03
    lathe((-.437,.009,z),up,[(0,.104),(.008,.104),(.022,.068)],pale,18)
cylinder(.447,.009,1.937,2.01,.036,paint)
lathe((.447,.009,2.004),up,[(0,.056),(.019,.109),(.056,.115),(.09,.074),(.112,.051)],cer,24)
# Central amber Fresnel beacon. The dark cage sits outside the lens.
lathe((0,0,0),up,[(2.744,.072),(2.773,.127),(2.821,.119)],grille)
lathe((0,0,0),up,[(2.821,.102),(2.96,.102),(2.979,.084),(2.986,.041)],light)
for j in range(5):hoop((0,0,2.838+.027*j),up,.102,.006,gold,24,5)
for k in [-1,1]:
    pipe([(k*.128,0,2.781),(k*.128,0,2.998),(k*.066,0,3.052),(0,0,3.052)],.009,silver)
# Cross arm and bearing housings stop below the rotating sensors.
rod((-.672,0,2.529),(.659,0,2.529),.023,white,10)
for k in [-1,1]:
    rod((k*.484,0,2.518),(k*.076,0,2.271),.011,clamp,8)
    cylinder(k*.645,0,2.483,2.735,.037,paint)
    cylinder(k*.645,0,2.731,2.764,.026,silver)
    cylinder(k*.645,0,2.764,2.812,.009,silver)
group('WindCups',(.645,0,2.823))
lathe((.645,0,2.777),up,[(0,.013),(0,.033),(.006,.038),(.087,.038),(.092,.03),(.092,.013)],white,18,True,True)
for j in range(3):
    a=tau*j/3
    x,y=.645+.182*cos(a),.182*sin(a)
    rod((.645+.033*cos(a),.033*sin(a),2.823),(x,y,2.823),.009,silver,7)
    lathe((x,y,2.823),(-sin(a),cos(a),0),[(-.058,.008),(-.045,.039),(-.019,.055),(.007,.062),(.012,.061),(.012,.054),(-.016,.048),(-.039,.032),(-.048,.008)],black,16,True,True)
group('Weathercock',(-.645,0,2.823))
lathe((-.645,0,2.777),up,[(0,.013),(0,.029),(.005,.032),(.081,.032),(.089,.028),(.089,.013)],white,18,True,True)
rod((-.963,0,2.823),(-.673,0,2.823),.012,silver,8)
rod((-.617,0,2.823),(-.352,0,2.823),.012,silver,8)
box((-.898,0,2.865),(.15,.018,.127),rust,.009)
rod((-.406,0,2.823),(-.335,0,2.823),.026,black,12,.008)
export('XQ 07  /  Oceanographic wave buoy','coast-buoy',eye=(3.42,-6.75,3.621),focus=(0,0,1.246),lighting=.93)
