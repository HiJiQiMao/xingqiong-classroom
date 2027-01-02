"""Interior kit, crane and inspection lane for the small submersible hangar."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
teal=finish('Weathered resin floor','344956',.193,.493)
iron=finish('Titanium panels','838d95',.53,.415)
bluegrey=finish('Enamel bulkhead','426274',.361,.326)
piping=finish('Stainless piping','81919e',.641,.342)
beam=finish('Steel beams','697476',.528,.345)
wall=finish('Acoustic liner','617480',.364,.54)
hull=finish('Salt white','ced3cf',.314,.342)
lampStrip=finish('Strip lights','e4f7ff',.03,.26,1.65)
warm=finish('Task lighting','ffd491',.09,.247,1.71)
blackout=finish('Vent','0e1722',.153,.471)
# The asset uses the same origin and orientation as the wet workshop shell.
box((0,-.14,.016),(7.119,9.035,.032),teal,.007)
box((0,4.096,2.424),(7.079,.085,4.795),wall,.014)
for j in range(-8,9):
    box((j*.399,4.028,2.43),(.053,.046,4.782),beam,.006)
for k in range(5):
    y=-4.51+k*1.932
    box((0,y,.036),(7.121,.022,.008),gun,0)
box((0,-4.386,.041),(7.148,.236,.02),yellow,.01)
for n in range(28):
    box(((n-13.5)*.251,-4.389,.061),(.118,.286,.018),black,0,-.535)
for s in (-1,1):
    x=s*3.496
    box((x,0,2.418),(.068,8.758,4.799),bluegrey)
    for j in range(6):
        y=-4.321+1.539*j
        box((s*3.416,y,2.378),(.12,.11,4.705),beam)
        box((s*3.418,y,.511),(.143,.136,.916),yellow)
        box((s*3.418,y,.211),(.149,.143,.123),black,.015)
    for k in range(3):
        x=s*(2.938+.147*k)
        pipe([(x,-4.388,4.71),(x,3.28,4.71),(x,3.607,4.532),(x,3.655,4.281),(x,3.655,3.45)],.044,[silver,orange,gun][k],7)
    for i in range(12):
        y=i*.638-4.251
        box((s*1.812,y,.048),(.086,.473,.028),gold,0)
    box((s*1.214,-1.346,.093),(.161,5.896,.112),iron,.016)
    box((s*1.214,-1.346,.147),(.088,5.688,.034),silver,.006)
    box((s*1.992,-.498,.052),(.229,7.499,.036),blackout,.01)
    for j in range(31):
        box((s*1.992,-4.164+.241*j,.076),(.224,.04,.016),iron,0)
    # Ladder and four racing-yellow doors for service equipment.
    for k in range(4):
        y=k*1.064-.661
        box((s*3.087,y,1.008),(.526,1.01,1.905),gun,.036)
        box((s*2.804,y,1.031),(.094,.952,1.789),yellow if (s>0 and k==0) or (s<0 and k==2) else iron,.014)
        for j in range(4):box((s*2.748,y,1.41+.079*j),(.027,.644,.031),blackout,.004)
        box((s*2.717,y-.291,.939),(.056,.066,.235),black,.016)
    for y in (-2.621,-2.119):
        rod((s*3.18,y,.066),(s*3.18,y,3.817),.039,hull,7)
    for j in range(11):rod((s*3.18,-2.607,.26+j*.314),(s*3.18,-2.117,.26+j*.314),.021,piping,6)
    # Exposed manifold with pressure dials and flexible hose reels.
    box((s*3.291,-3.653,1.578),(.139,1.08,2.51),iron)
    for j in range(3):
        y=-4.012+j*.344
        rod((s*3.108,y,1.555),(s*3.108,y,2.735),.029,piping,7)
        rod((s*3.247,y,2.339),(s*3.067,y,2.339),.128,black,10)
        rod((s*3.061,y,2.339),(s*3.053,y,2.339),.107,white,12)
        rod((s*3.041,y,2.339),(s*3.041,y+.046,2.408),.007,gun,6)
    for j in range(4):hoop((s*(3.219-j*.064),-3.661,1.172),(1,0,0),.341,.043,orange if j==0 else black,17,5)
    # Hoist monorails and high intensity roof lights.
    box((s*2.431,-.074,4.491),(.153,8.581,.189),gun)
    box((s*2.431,-.074,4.384),(.31,8.581,.045),yellow,.008)
    for j in range(5):
        y=-3.768+j*1.621
        box((s*1.473,y,4.792),(.215,1.181,.163),gun)
        box((s*1.473,y,4.683),(.182,1.135,.056),lampStrip,.015)
        box((s*3.139,y,3.702),(.316,1.248,.061),hull,.013)
        box((s*3.137,y,3.646),(.231,1.161,.058),warm,.012)
# Rear glazed office and island bench with a bank of diagnostic units.
box((0,3.898,2.42),(5.428,.312,2.124),blackout,.021)
for j in range(6):
    x=(j-2.5)*.862
    box((x,3.701,2.412),(.806,.139,1.831),glass,.033)
    box((x,3.615,2.886),(.806,.039,.042),iron,.005)
box((0,3.763,3.579),(5.818,.131,.098),lampStrip,.021)
box((0,3.208,.528),(5.139,.845,.971),gun)
for j in range(7):
    x=(j-3)*.698
    box((x,2.769,.532),(.654,.081,.802),bluegrey,.016)
    for h in [.277,.514,.76]:
        box((x,2.716,h),(.58,.058,.198),iron,.009)
        box((x,2.667,h+.053),(.292,.036,.024),blackout,.006)
box((0,3.194,1.075),(5.249,1.056,.096),hull)
for s in (-1,1):
    for j in range(3):
        x=(1.382+j*.426)*s
        box((x,3.172,1.38),(.366,.45,.491),hull)
        box((x,2.909,1.48),(.319,.037,.166),black,.011)
        box((x,2.884,1.48),(.261,.022,.124),blue,.004)
        for k in range(3):rod((x+(k-1)*.089,2.904,1.279),(x+(k-1)*.089,2.862,1.279),.023,gun,6)
    box((s*.642,3.442,1.814),(1.059,.079,.678),black,.025)
    box((s*.642,3.381,1.814),(.965,.042,.579),blue,.011)
    for i in range(6):
        box((s*.642-.338+i*.13,3.351,1.724),(.069,.015,.174+.093*sin(i)),green,.005)
    box((s*.642,3.466,1.361),(.115,.126,.477),gun)
# Central traveling crane with independent hook, placed clear of the launch lane.
box((0,-1.161,4.184),(5.275,.494,.366),yellow)
for j in (-1,1):box((0,-1.161,4.182+j*.158),(5.39,.601,.063),gold)
box((1.822,-1.16,3.926),(.647,.586,.27),iron)
rod((1.724,-1.16,3.789),(1.724,-1.16,2.826),.016,gun)
rod((1.928,-1.16,3.789),(1.928,-1.16,2.826),.016,gun)
box((1.828,-1.16,2.824),(.302,.186,.23),yellow)
hoop((1.828,-1.16,2.604),(0,1,0),.125,.034,black,16,6)
label('2.5 t',(-1.111,-1.421,4.174),.212,black)
label('MARINE   /   SERVICE',(0,3.916,4.074),.361,hull)
export('ORBIT / Submersible service dock','coast-dock',eye=(-7.68,-15.22,4.21),focus=(0,0,2.273),lighting=1.428)
