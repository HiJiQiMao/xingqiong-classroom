import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
# A through-window classroom, in metres, with the top of the optical bench
# at Z=0. The front is clear for the teacher, rear faces the fjord.
wall=finish('Warm powdercoat','ecece5',.05,.58)
floor=finish('Mineral tiles','8c959e',.07,.72)
linen=finish('Slatted timber','b8824e',.023,.597)
mat=finish('Worktop / basalt','384a58',.31,.39)
ink=finish('Anodised graphite','223444',.48,.31)
alloy=finish('Aluminium edging','93abb6',.589,.294)
opal=finish('Opaline diffuser','d2e9f7',.06,.224,1.68)
brass2=finish('Lacquered oak','d3aa78',.022,.549)
ceramic=finish('Cabinet / polar','c1d0d4',.258,.386)
sea=finish('Island teal','287479',.32,.43)
bottle=finish('Amber bottle','693e20',.29,.203)
bottle2=finish('Cobalt bottle','195470',.257,.237)
# Deck and ceiling, a continuous curved instrument bench and a wall service run.
box((0,0,-.978),(10.88,8.76,.115),floor,.017)
for i in range(-5,6):
    box((i*.934,0,-.918),(.007,8.51,.004),gun,.001)
for i in range(-4,5):
    box((0,i*.954,-.917),(10.68,.009,.004),gun,.001)
box((0,0,2.518),(10.79,8.73,.31),wall,.037)
for i in range(-9,10):
    x=i*.568
    box((x,0,2.323),(.027,8.638,.11),alloy,.005)
    if i%3==1:
        box((x+.257,0,2.28),(.114,7.91,.082),ink,.023)
        box((x+.257,0,2.234),(.089,7.837,.021),opal,.007)
for s in (-1,1):
    box((s*5.259,0,.686),(.245,8.846,3.496),wall,.019)
    box((0,s*4.191,-.46),(10.5,.165,1.232),wall,.05)
    box((0,s*4.075,.178),(10.43,.373,.064),brass2,.019)
    box((0,s*4.134,2.257),(10.46,.239,.301),wall,.017)
    for i in range(8):
        x=(i-3.5)*1.463
        box((x,s*4.172,1.201),(.08,.148,2.068),ink,.013)
        box((x,s*4.086,1.201),(.063,.025,2.079),alloy,.006)
    for z in [.241,1.88,2.146]:
        box((0,s*4.168,z),(10.31,.136,.059),ink,.009)
    # Exposed insulation and clips above the service bench.
    for j in range(3):
        rod((s*4.738,-4.096,1.965+j*.132),(s*4.738,4.11,1.965+j*.132),.041,alloy,10)
    for j in range(5):
        box((s*4.73,(j-2)*1.77,2.115),(.158,.061,.522),ink,.011)
# A graphite inlaid, chamfered phenolic worktop. Cabinet plinths, handles and
# drawer spacing are independent geometry, visible at shallow angles.
group('Benchtop')
box((0,0,-.051),(4.238,1.947,.075),ceramic,.021)
box((0,0,-.015),(4.267,1.98,.027),mat,.013)
box((0,0,-.102),(4.178,1.92,.051),ink,.013)
for k in (-1,1):
    x=1.652*k
    box((x,0,-.492),(.79,1.897,.771),wall,.03)
    box((x,0,-.868),(.723,1.795,.101),ink,.018)
    for j in range(4):
        z=-.229-.176*j
        box((x,-.958,z),(.739,.04,.169),ceramic,.009)
        box((x,-.989,z+.034),(.312,.045,.022),alloy,.006)
        box((x+k*.264,-.981,z+.031),(.072,.021,.034),ink,.005)
    # Flush side rails, earthed optical mounting points and counterbored holes.
    box((1.868*k,0,-.002),(.072,1.811,.014),ink,.006)
    for j in range(12):
        y=-.766+.139*j
        rod((1.868*k,y,.002),(1.868*k,y,.005),.014,black,12)
    for j in range(7):
        box((k*1.052,-.804+j*.053,.0004),(.078 if j%3==0 else .04,.003,.001),alloy,0)
    for j in range(4):
        box((k*1.694,.764-j*.092,.0005),(.168,.009,.001),alloy,0)
    for a in (-1,1):
        rod((k*2.008,a*.872,0),(k*2.008,a*.872,.004),.021,alloy,12)
        rod((k*2.008,a*.872,.003),(k*2.008,a*.872,.005),.012,ink,6)
group('PressureHull')
# Secondary bench directly below the windows with side-mounted microscopes,
# reagent storage, a sink, book trays and compact PLCs in the peripheral field.
for side in (-1,1):
    x=3.782*side
    for j in range(6):
        y=2.917-j*1.086
        box((x+side*.718,y,-.422),(1.288,1.049,.929),ceramic,.018)
        box((x+side*.073,y,-.413),(.051,1.039,.768),wall,.009)
        box((x+side*.025,y,-.185),(.063,.33,.033),alloy,.009)
    box((x+side*.723,.158,.087),(1.386,6.656,.113),mat,.036)
    for y in [-2.73,.799,2.977]:
        rod((x+side*1.186,y,.109),(x+side*1.186,y,1.744),.038,alloy,10)
    for j in [0,1]:
        z=1.033+j*.515
        box((x+side*.802,.21,z),(.866,5.843,.059),brass2,.014)
        box((x+side*.39,.218,z-.044),(.029,5.671,.026),opal,.005)
    for j in range(12):
        y=2.731-j*.414
        z=1.064+(.515 if j%3==1 else 0)
        h=[.202,.241,.211,.315][j%4]
        if j%4==3:
            box((x+side*.711,y,z+.12),(.397,.325,.249),[ink,wall,sea][j%3],.024)
            box((x+side*.501,y,z+.136),(.015,.13,.052),white,.004)
        else:
            rod((x+side*.748,y,z),(x+side*.748,y,z+h),.094,bottle if (j+side)%3 else bottle2,11)
            rod((x+side*.748,y,z+h),(x+side*.748,y,z+h+.054),.065,ink,11)
            rod((x+side*.748,y,z+.041),(x+side*.748,y,z+.151),.097,wall,11)
# Window-side line. Pale tiles behind the inlaid shelves.
box((0,3.476,-.436),(8.68,.986,1.058),wall,.037)
box((0,3.474,.109),(8.77,1.017,.082),mat,.022)
for j in range(-5,6):
    x=j*.765
    box((x,2.966,-.349),(.742,.031,.828),ceramic,.01)
    box((x,2.934,-.126),(.312,.034,.036),gun,.013)
for s in (-1,1):
    # control console with an angled display and perforated vent
    x=s*2.065
    box((x,3.272,.362),(.826,.482,.428),[white,sea][int(s>0)],.054)
    box((x,3.015,.364),(.769,.054,.349),ink,.021)
    box((x-.096,2.976,.375),(.409,.021,.212),glass,.007)
    for j in [-1,1]:
        rod((x+.241,2.986,.351+j*.075),(x+.241,2.936,.351+j*.075),.049,silver,12)
    for j in range(8):
        h=.034+.038*(sin(.713*j)+1)
        box((x-.268+.048*j,2.961,.297+h*.5),(.016,.006,h),opal,.002)
    for j in range(5):
        z=.183+j*.062
        box((x+s*.83,3.311,z),(.574,.408,.052),[wall,sea,ink,brass2,bottle2][j],.008)
        box((x+s*.83,3.102,z),(.466,.018,.029),white,.002)
# Shelved archive on one side. Keep the clear aperture behind the main object.
for j in range(12):
    box((-4.04+.091*j,3.6,1.22),(.041,.07,2.047),linen,.007)
for x in (-1.069,1.18):
    y=3.479
    pipe([(x,y,.152),(x,y,.434),(x,y-.061,.518),(x,y-.169,.52),(x,y-.227,.473),(x,y-.227,.416)],.019,alloy,8)
    box((x,y-.181,.153),(.575,.439,.016),ink,.005)
export('Fjord observatory / shared worktop','coast-studio',eye=(2.636,-3.746,1.842),focus=(0,0,.23))
