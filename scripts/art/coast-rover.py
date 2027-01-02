"""Battery sample shuttle. Z=0 is the pier deck. Independent axles and lidar."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *

u=(0,0,1)
teal=finish('Service enamel','0a656d',.27,.291)
body=finish('Ice white bodywork','f7f4e8',.21,.263)
rubber=finish('Vulcanized tread','13202a',.044,.72)
stitch=finish('Signal yellow','ffc02e',.26,.305)
screen=finish('Sensor ceramic','1e3439',.54,.12)
box((0,0,.366),(1.128,1.934,.344),paint,.093)
box((0,0,.566),(1.151,2.039,.172),rubber,.051)
box((0,0,.716),(1.103,2.001,.305),body,.064)
box((0,0,.742),(1.137,2.012,.062),teal,.017)
box((0,0,.842),(1.091,1.928,.098),gun,.039)
# Cold-chain crate. External tie rails & captive hinges.
box((0,.173,1.076),(.984,1.366,.436),teal,.061)
box((0,.173,1.256),(1.023,1.395,.072),black,.031)
box((0,.173,1.339),(1.053,1.43,.146),body,.049)
box((0,.173,1.417),(.936,1.284,.036),silver,.009)
for i in range(6):
    box((-.37+i*.148,.173,1.438),(.115,1.1,.014),paint,.004)
for s in (-1,1):
    for j in range(6):
        box((s*.494,-.344+j*.19,1.064),(.04,.076,.29),teal,.017)
    for k in [-.37,.728]:
        box((s*.515,k,1.286),(.05,.125,.216),gun,.018)
        box((s*.547,k,1.303),(.016,.083,.128),stitch,.006)
    for h in (.953,1.156):
        rod((s*.525,-.509,h),(s*.525,.863,h),.024,silver,8)
    box((s*.569,0,.718),(.035,.836,.137),teal,.014)
    label('OCEAN   /   03',(s*.59,0,.723),.086,white,(pi/2,0,s*pi/2))
    for j in range(4):
        box((s*.518,.848-j*.074,.965),(.025,.041,.061),black,.01)
    for end in [-1,1]:
        box((s*.362,end*1.008,.715),(.264,.064,.157),black,.019)
        box((s*.362,end*1.047,.724),(.196,.022,.084),lamp if end<0 else red,.011)
        rod((s*.446,end*.56,.846),(s*.446,end*.56,.945),.03,gun)
        rod((s*.446,end*.56,.919),(s*.446,end*.56,.974),.032,orange)
        # Side bump stops and bearing caps.
        box((.573*s,.616*end,.47),(.113,.6,.107),rubber,.036)
        box((.573*s,.616*end,.518),(.115,.563,.023),stitch,.009)
for d in [-1,1]:
    box((0,1.012*d,.724),(.357,.049,.133),screen,.021)
    for j in [-1,0,1]:
        rod((.098*j,1.021*d,.724),(.098*j,1.052*d,.724),.048,gun,12)
        rod((.098*j,1.052*d,.724),(.098*j,1.057*d,.724),.029,glass,12)
    box((0,1.021*d,.46),(.807,.05,.09),stitch,.019)
    for j in range(8):
        box((-.354+j*.101,1.048*d,.46),(.046,.009,.081),black,.002).rotation_euler.y=-.41
rod((0,-.74,.83),(0,-.74,1.438),.068,silver,12,.048)
rod((0,-.74,.86),(0,-.74,1.031),.107,gun)
for h in [1.081,1.182,1.283]:
    rod((0,-.74,h),(0,-.74,h+.06),.062,orange,10)
lathe((0,-.74,1.392),u,[(0,.068),(.046,.113),(.09,.124)],teal)
group('LaserHead',(0,-.74,1.49))
lathe((0,-.74,1.469),u,[(0,.118),(.063,.126),(.116,.116),(.125,.068)],screen)
box((0,-.867,1.527),(.068,.016,.029),green,.006)
rod((0,-.74,1.579),(0,-.74,1.617),.117,orange,16,.089)

for d in [-1,1]:
    y=d*.617
    group('ForwardAxle' if d==-1 else 'AftAxle',(0,y,.221))
    for s in [-1,1]:
        axis=(s,0,0)
        p=(s*.503,y,.221)
        lathe(p,axis,[(-.036,.166),(-.01,.216),(.11,.216),(.15,.178),(.159,.12)],rubber,22)
        lathe(p,axis,[(.139,.132),(.169,.117),(.178,.068),(.19,.058)],silver,16)
        rod((s*.697,y,.221),(s*.716,y,.221),.059,teal,10)
        for i in range(12):
            a=i*tau/12
            box((s*.563,y+cos(a)*.213,.221+sin(a)*.213),(.13,.018,.05),rubber,.005).rotation_euler.x=a
            if i%2==0:
                rod((s*.671,y+cos(a)*.092,.221+sin(a)*.092),(s*.688,y+cos(a)*.092,.221+sin(a)*.092),.014,paint,6)
export('M-03 / sample shuttle','coast-rover',eye=(2.71,-3.92,2.09),focus=(0,0,.79),lighting=.64)
