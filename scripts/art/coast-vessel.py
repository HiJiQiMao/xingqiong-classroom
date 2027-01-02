import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
# An original jacketed observation cell, optical stand and low-speed
# stirrer. Only the glass, fixture, lighting and sensor are modelled here.
# Solution, growth fronts and optical effects belong to the state simulator.
navy=finish('Instrument teal','164659',.415,.308)
aluminium=finish('Chassis aluminium','9fafba',.719,.264)
nickel=finish('Satin nickel','aeb6b5',.658,.296)
porcelain=finish('Ceramic shell','e6ece9',.103,.336)
tint=finish('Borosilicate outer','b5e4f1',.09,.092)
sleeve=finish('Dewar sleeve','55b2d2',.093,.089)
seal=finish('Cell gasket','344551',.181,.462)
chill=finish('Cold light','adf4fa',.139,.224,1.319)
dial=finish('Blue dial','146980',.39,.233)
ruby=finish('Relay red','e64928',.172,.292)
cobalt=finish('Coolant line','2076a0',.159,.411)
mac=finish('Ceramic transfer','f3f1e2',.221,.34)
contr=finish('Screen charcoal','111c24',.081,.478)
water=finish('Water jacket','a4e2f7',.058,.139)
# Feet and insulated case with channels separated by stainless seams.
for s in (-1,1):
    for k in (-1,1):
        x,y=.546*s,.263*k
        rod((x,y,.002),(x,y,.041),.046,black,14)
        rod((x,y,.036),(x,y,.056),.049,nickel,14)
box((0,0,.074),(1.247,.694,.096),navy,.037)
box((0,0,.122),(1.231,.68,.044),porcelain,.019)
box((0,0,.143),(1.201,.657,.012),aluminium,.005)
box((-.092,-.349,.087),(.562,.009,.071),paint,.004)
label('ORBIT    /    CRYO   C03',(-.092,-.355,.086),.035,white)
for s in (-1,1):
    for x in [-.52,.43]:
        for j in range(5):
            box((x+.021*j,-.35,.077),(.011,.006,.054),black,.002)
# Cold plate, central inspection stage, optical lighting, lower rotary bearing.
cx=-.173;cy=.012
for z,r,h,m in [(.146,.311,.037,paint),(.182,.284,.032,aluminium),(.211,.265,.021,navy),(.227,.24,.014,chill),(.237,.205,.014,porcelain)]:
    rod((cx,cy,z),(cx,cy,z+h),r,m,60)
for z,r,w,m in [(.184,.297,.008,nickel),(.2,.282,.006,chill),(.218,.264,.006,seal),(.249,.228,.009,black)]:
    hoop((cx,cy,z),(0,0,1),r,w,m,60,6)
for j in range(20):
    a=tau*j/20
    x,y=cx+.294*sin(a),cy+.294*cos(a)
    rod((x,y,.178),(x,y,.193),.0082,nickel,6)
# Hollow vessel with two real rolled lips, etched scales and a protective cage.
lathe((cx,cy,0),(0,0,1),[(.242,.164),(.241,.181),(.255,.189),(.275,.191),(.717,.191),(.729,.195),(.728,.183),(.273,.183),(.258,.175),(.258,.163)],tint,64,True,True)
lathe((cx,cy,0),(0,0,1),[(.249,.224),(.262,.233),(.276,.234),(.698,.234),(.712,.228),(.707,.221),(.269,.223),(.258,.218)],sleeve,64,True,True)
for r in [.19,.232]:
    for z in [.267,.704]:hoop((cx,cy,z),(0,0,1),r,.0065,tint,56,6)
for j in range(21):
    a=-.789
    x,y=cx+.234*sin(a),cy-.234*cos(a)
    z=.302+.0178*j
    length=.039 if j%5==0 else .025 if j%2==0 else .013
    rod((x,y,z),(x-length*cos(a),y-length*sin(a),z),.0019,mac,6)
# Four sprung clamps and a removable, guided top cover.
for j in [0,1,2,3]:
    a=tau*j/4+.035
    x,y=cx+.255*cos(a),cy+.255*sin(a)
    if j==3:continue
    rod((x,y,.186),(x,y,.745),.009,aluminium,12)
    for z in [.231,.664,.716]:rod((x,y,z),(x,y,z+.033),.015,gun,10)
    rod((x,y,.752),(x,y,.768),.016,aluminium,6)
for z,r,h,m in [(.694,.249,.016,seal),(.71,.264,.021,nickel),(.731,.263,.019,navy)]:
    lathe((cx,cy,z),(0,0,1),[(0,r),(.003,r+.001),(h,r),(h,.178),(0,.178)],m,48,True,True)
for j in range(12):
    a=tau*(j+.5)/12
    x,y=cx+.235*cos(a),cy+.235*sin(a)
    rod((x,y,.745),(x,y,.763),.0115,nickel,6)
# Twin feed lines with union nuts and hose ends. All end points meet a flange.
for j in [-1,1]:
    z=.494+.145*j
    x=cx-.237
    rod((x+.013,cy,z),(x-.073,cy,z),.025,seal,14)
    rod((x-.033,cy,z),(x-.056,cy,z),.037,brass,6)
    rod((x-.068,cy,z),(x-.096,cy,z),.026,nickel,12)
    pts=[(x-.083,cy,z),(x-.115,cy,z),(x-.139,cy+.028,z-.017),(x-.152,cy+.08,z-.056),(x-.143,cy+.146,z-.13),(x-.112,cy+.211,.162)]
    if j>0:pts=[(p[0]-.018*i,p[1]+i*.008,p[2]) for i,p in enumerate(pts)]
    pipe(pts,.019,cobalt if j<0 else ruby,10)
    x0,y0,_=pts[-1]
    rod((x0,y0,.14),(x0,y0,.185),.035,gun,10)
    rod((x0,y0,.172),(x0,y0,.197),.028,nickel,7)
# Optical head, collet, sensor cable and vertical shaft.
group('BathCover',(cx,cy,.748))
# Machined through-bore and replaceable shaft bush. Leave the moving
# shaft a visible annular gap throughout the height of the cap.
lathe((cx,cy,0),(0,0,1),[(.747,.025),(.747,.194),(.75,.199),(.76,.199),(.763,.196),(.763,.025)],porcelain,56,False,True)
lathe((cx,cy,0),(0,0,1),[(.739,.0134),(.739,.022),(.742,.024),(.76,.024),(.76,.0134)],brass,28,False,True)
hoop((cx,cy,.764),(0,0,1),.183,.005,gun,40,5)
rod((cx,cy,.761),(cx,cy,.791),.117,aluminium,32)
rod((cx,cy,.788),(cx,cy,.889),.091,navy,32)
for j in range(4):hoop((cx,cy,.814+.015*j),(0,0,1),.092,.003,gun,28,5)
rod((cx,cy,.889),(cx,cy,.904),.081,nickel,24)
rod((cx,cy,.902),(cx,cy,.917),.062,paint,20)
bolts((cx,cy,.785),(0,0,1),.103,8,.007,aluminium)
for s in (-1,1):
    x=cx+s*.141
    rod((x,cy,.757),(x,cy,.803),.029,gun,10)
    rod((x,cy,.784),(x,cy,.798),.031,brass,6)
    rod((x,cy,.803),(x,cy,.836),.018,black,10)
    rod((x,cy,.553),(x,cy,.75),.008,aluminium,10)
    rod((x,cy,.54),(x,cy,.568),.01,seal,9)
    pipe([(x,cy,.828),(x,cy,.873),(x,cy+.049,.909),(x,cy+.144,.91),(cx+.119*s,cy+.168,.864),(cx,cy+.089,.836)],.008,black,7)
group('Impeller',(cx,cy,.561),'BathCover')
rod((cx,cy,.544),(cx,cy,.759),.0115,nickel,12)
rod((cx,cy,.54),(cx,cy,.586),.027,gun,12)
for j in range(3):
    a=tau*j/3
    blade=box((cx+.061*cos(a),cy+.061*sin(a),.553),(.091,.016,.035),nickel,.005,a)
    blade.rotation_euler[0]=.41
group('PressureHull')
# The recirculator sits on the right with its own live display, cryostat knob
# and a labelled control panel facing the visitor.
x=.353
box((x,.017,.344),(.43,.477,.398),porcelain,.029)
box((x,.021,.533),(.448,.49,.033),navy,.013)
box((x,-.232,.356),(.389,.03,.328),paint,.014)
box((x,-.249,.425),(.323,.016,.101),contr,.006)
for s in (-1,1):
    px=x+s*.111
    rod((px,-.245,.282),(px,-.27,.282),.053,aluminium,18)
    rod((px,-.269,.282),(px,-.293,.282),.041,dial if s<0 else gun,16)
    rod((px,-.29,.282),(px,-.299,.282),.034,black,18)
    box((px,-.302,.303),(.004,.009,.021),white,.001)
    for k in range(-4,5):
        a=k*pi/7
        rod((px+.062*sin(a),-.25,.282+.062*cos(a)),(px+.072*sin(a),-.25,.282+.072*cos(a)),.0018,mac,5)
    rod((x+s*.031,-.245,.317),(x+s*.031,-.268,.317),.012,chill if s<0 else ruby,10)
for j in range(12):
    y=-.152+j*.031
    box((x+.217,y,.345),(.009,.017,.254),paint,.002)
for s in [-1,1]:
    x0=x+s*.139
    rod((x0,.129,.531),(x0,.129,.594),.026,gun,9)
    q=x0-.068*s
    pipe([(x0,.129,.59),(x0,.127,.645),(q,.136,.692),(.313,.219,.687),(.271,.292,.573),(.275,.305,.193)],.014,black if s>0 else cobalt,8)
    rod((x0,.129,.564),(x0,.129,.586),.032,nickel,6)
label('OPTICS    /    03',(x,-.249,.351),.021,mac)
from polar_stage import build_stage
build_stage()
export('C03  /  Crystal observation cell','coast-vessel',eye=(1.116,-2.841,1.086),focus=(0,0,.463),lighting=.51)
