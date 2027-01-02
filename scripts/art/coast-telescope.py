"""A sliding slit dome and alt-azimuth telescope with independent drives."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *

pearl=finish('Insulated white panels','e6e7e4',.434,.362)
tin=finish('Roof ribs','acb8bf',.627,.314)
light=finish('Warm service lights','ffda91',.09,.314,1.7)
slate=finish('Grille','0c1921',.167,.446)
optic=finish('Corrector plate','194269',.687,.106)
r=4.432
# The telescope aperture is a true opening with a constant clear width.
# Parameterize the hemisphere in cylindrical strips along the X direction.
def shell(u,v,radius=r):
    return (radius*sin(u),-radius*cos(u)*cos(v),radius*cos(u)*sin(v))
def patch(low,high,a,b,xcount,ycount,rad,m):
    points=[shell(low+(high-low)*i/xcount,a+(b-a)*j/ycount,rad)
        for j in range(ycount+1) for i in range(xcount+1)]
    faces=[]
    for j in range(ycount):
        for i in range(xcount):
            k=(xcount+1)*j+i
            faces.append((k,k+1,k+xcount+2,k+xcount+1))
    return poly(points,faces,m)
# A dark gallery floor lies behind the aperture, never across the sightline.
rod((0,0,-.19),(0,0,.041),4.648,paint,64)
for z,rr,w,m in [(.034,4.607,.12,gun),(.147,4.577,.042,tin),(.212,4.553,.037,white)]:
    hoop((0,0,z),(0,0,1),rr,w,m,64,6)
for j in range(64):
    a=tau*j/64
    box((4.48*cos(a),4.48*sin(a),.063),(.329,.14,.18),tin,.013,a)
    if j%4==0:ellipsoid((4.621*cos(a),4.621*sin(a),.074),(.063,.063,.057),light,8,4)
group('AzimuthRing')
gap=.327
for s in (-1,1):
    low,high=(gap,1.57) if s==1 else (-1.57,-gap)
    patch(low,high,0,pi,19,44,r,pearl)
    patch(low,high,0,pi,13,24,r-.118,slate)
    for j in range(9):
        a=s*(gap+j*(1.551-gap)/9)
        pipe([shell(a,pi*k/26,r+.014) for k in range(27)],.029,tin,6)
    for j in range(1,10):
        pipe([shell(s*(gap+(1.563-gap)*k/13),pi*j/10,r+.01) for k in range(14)],.016,tin,6)
    pipe([shell(s*gap,pi*k/36,r-.036) for k in range(37)],.132,gun,8)
    pipe([shell(s*gap,pi*k/36,r+.089) for k in range(37)],.043,tin,7)
    for j in range(20):
        p=shell(s*gap,pi*j/20,r+.104)
        ellipsoid(p,(.062,.062,.062),silver,7,4)
    for j in range(4):
        v=.61*pi+.126*j
        for k in (-1,1):
            x,y,z=shell(s*(gap+.054),v+k*.04,r+.058)
            box((x,y,z),(.191,.147,.161),yellow,.019)
# Rear section of the slot and fixed optical mount.
patch(-gap,gap,pi*.563,pi,10,22,r-.016,pearl)
patch(-gap,gap,pi*.563,pi,9,22,r-.109,paint)
for j in range(9):
    a=.575*pi+(pi*.425)*j/9
    pipe([shell((k/8-.5)*2*gap,a,r) for k in range(9)],.022,tin,6)
for s in (-1,1):
    box((s*1.156,-.26,.487),(.367,1.972,1.127),slate,.081)
    box((s*1.15,-.09,.86),(.312,1.142,1.281),pearl,.117)
    rod((s*1.41,0,1.039),(s*.875,0,1.039),.416,paint,28)
    rod((s*1.411,0,1.039),(s*1.528,0,1.039),.284,silver,24)
    rod((s*1.418,0,1.039),(s*1.539,0,1.039),.174,orange,24)
    bolts((s*1.53,0,1.039),(s,0,0),.236,12,.022)
    box((s*1.236,-2.123,.342),(.171,1.631,.169),yellow)
    box((s*1.236,-2.91,.377),(.218,.416,.267),black)
# Curved segmented shutter follows the existing rails, retracting rearward.
group('RoofShutter',(0,0,0),'AzimuthRing')
patch(-gap-.034,gap+.034,0,pi*.57,12,24,r+.203,pearl)
patch(-gap-.034,gap+.034,0,pi*.57,9,21,r+.142,gun)
for j in range(12):
    a=.57*pi*j/12
    pipe([shell((k/10-.5)*2*(gap+.034),a,r+.223) for k in range(11)],.036,tin,6)
for s in (-1,1):
    pipe([shell(s*(gap+.034),.57*pi*k/22,r+.207) for k in range(23)],.082,tin)
    for j in [2,7,12,17]:
        x,y,z=shell(s*(gap+.034),.57*pi*j/22,r+.246)
        ellipsoid((x,y,z),(.138,.118,.118),slate,10,4)
# The optical tube is created level. Its web rotation is an actual altitude.
group('OpticalTube',(0,0,1.039),'AzimuthRing')
center=(0,0,1.039)
lathe(center,(0,-1,0),[(-1.441,.641),(-1.31,.914),(-.663,.92),(.24,.862),(2.431,.752),(3.597,.711),(4.12,.812),(4.427,.812)],white,36)
for y,rr,w,m in [(-.82,.921,.074,paint),(.71,.832,.067,tin),(1.443,.81,.056,blue),(2.56,.759,.046,gun),(3.051,.741,.041,silver),(3.871,.836,.078,paint),(4.287,.837,.063,silver)]:
    hoop((0,-y,1.039),(0,-1,0),rr,w,m,36,6)
for s in (-1,1):
    rod((s*.552,-.197,1.567),(s*.539,-3.622,1.569),.061,gun,8)
    rod((s*.561,-.217,.484),(s*.524,-3.586,.497),.061,gun,8)
    rod((s*.728,-.555,1.04),(s*.728,-2.528,1.04),.143,slate,14)
    rod((s*.728,-2.519,1.04),(s*.728,-2.623,1.04),.171,tin,14)
    box((s*.81,-1.164,1.09),(.156,.457,.351),orange,.04)
rod((0,-4.422,1.039),(0,-4.519,1.039),.799,slate,36)
hoop((0,-4.549,1.039),(0,-1,0),.741,.079,paint,36,8)
lathe((0,-4.543,1.039),(0,-1,0),[(0,.664),(.061,.49),(.095,.24),(.105,.016)],optic,40)
for i in range(3):
    a=i*tau/3
    rod((0,-4.697,1.039),(.713*cos(a),-4.609,1.039+.713*sin(a)),.021,tin,6)
rod((0,-4.619,1.039),(0,-4.723,1.039),.174,gun)
bolts((0,-4.611,1.039),(0,-1,0),.741,18,.024)
# Pose is baked on the actual nodes, not on each primitive.
group('PressureHull')
# The two azimuth drives, slit rollers, cabling and guides are intentionally
# modelled in the correct mechanical coordinate frame, including the visor.
group('AzimuthRing')
for s in (-1,1):
    box((s*.96,-2.372,.253),(.481,2.173,.22),gun,.043)
    box((s*.973,-2.677,.379),(.341,1.219,.11),yellow,.023)
    for j in range(8):
        box((s*.961,-2.238-.128*j,.44),(.334,.043,.033),paint,.007)
    for j in range(6):
        p=shell(s*.276,.195+j*.217,4.386)
        rod((p[0]-s*.045,p[1],p[2]),(p[0]+s*.146,p[1],p[2]),.105,tin,12)
        rod((p[0]-.055*s,p[1],p[2]),(p[0]+.163*s,p[1],p[2]),.046,gun,9)
    # Optical height bearings, protected by stepped dark-blue and brass rings.
    hoop((s*1.379,0,1.039),(1,0,0),.41,.038,brass,24,7)
    rod((s*1.42,-.321,.394),(s*1.427,-.998,.391),.081,tin,10)
    box((s*1.205,-1.066,.44),(.343,.437,.27),slate,.05)
    for j in range(2):
        pipe([(s*1.119,-.429,.861+j*.084),(s*1.266,-.819,.729+j*.087),(s*1.309,-1.329,.485+j*.115),(s*1.037,-2.137,.288+j*.071)],.034,black if j==0 else orange)
    for j in range(4):
        a=s*(.517+.27*j)
        pipe([shell(a,.138*k,r+.042) for k in range(4)],.022,gun,6)
        for k in range(4):
            p=shell(a,.138*k,r+.043)
            ellipsoid(p,(.034,.036,.037),tin,7,4)
    # A row of air vents follows the bottom of the shell.
    for j in range(13):
        a=s*(.61+j*.054)
        p=shell(a,.113,r+.025)
        q=shell(a,.21,r+.025)
        rod(p,q,.032,gun,7)
    pipe([shell(s*.361,pi*k/30,r+.115) for k in range(31)],.023,brass,6)
# Flush aluminium shutters and the amber safety light on the service step.
for j in range(17):
    box((0,-3.961+.149*j,.077),(1.201,.055,.053),gun,.011)
for s in (-1,1):rod((s*.724,-3.937,.267),(s*.724,-3.749,.267),.066,light,10)
group('OpticalTube')
for s in (-1,1):
    rod((s*.661,-.923,1.681),(s*.661,-3.942,1.681),.055,gun,11)
    for j in range(3):
        box((s*.638,-1.043-j*1.26,1.612),(.227,.141,.27),tin,.026)
    pipe([(s*.861,-.512,1.042),(s*.881,-1.268,1.072),(s*.761,-1.98,1.493),(s*.642,-2.631,1.687)],.027,orange,7)
    # Secondary finder and focuser with two clamp rings.
    for j in (1.38,3.114):
        hoop((s*.696,-j,1.441),(0,-1,0),.164,.029,slate,14,6)
    rod((s*.696,-1.151,1.441),(s*.696,-3.372,1.441),.126,tin,16)
    rod((s*.696,-3.218,1.441),(s*.696,-3.437,1.441),.144,slate,16)
    rod((s*.696,-3.436,1.441),(s*.696,-3.453,1.441),.111,optic,16)
    box((s*.79,-3.746,1.039),(.131,.391,.205),blue,.029)
for j in range(12):
    a=tau*j/12;x=.837*cos(a);z=1.039+.837*sin(a)
    rod((x,-3.92,z),(x,-4.28,z),.031,tin,7)
    rod((x,-4.254,z),(x,-4.32,z),.037,slate,7)
hoop((0,-4.43,1.039),(0,-1,0),.815,.026,brass,36,6)
hoop((0,-4.694,1.039),(0,-1,0),.162,.017,tin,26,6)
for j in range(5):hoop((0,-3.132-j*.09,1.039),(0,-1,0),.745,.012,slate,34,5)
group('PressureHull')


export('ORBIT / Optical observatory','coast-optics',eye=(10,-15,8.5),focus=(0,0,1.876),lighting=1.61)
