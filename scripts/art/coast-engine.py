"""Visible crank and opposed reciprocating pumps for the station power gallery.
Each moving frame has a true bearing centre. Blender -Y faces the windows.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
up=(0,0,1)
front=(0,-1,0)
ca=(1,0,0)
z=1.518
ivory=finish('Marine ceramic','e5e8df',.19,.294)
redwood=finish('Cast vermilion','de4318',.29,.254)
stripe=finish('Porcelain marker','fff3cd',.17,.286)
navy=finish('Deep ocean enamel','123345',.24,.29)
rim=finish('Satin machined steel','bac9d2',.73,.246)
copper=finish('Copper windings','d7803e',.69,.224)
brasscoat=finish('Brass indicator','e6a345',.544,.248)
deck=finish('Skid / graphite','172432',.323,.45)
ink=finish('Charcoal','091620',.29,.52)
pearl=finish('Running lights','ffda89',.13,.13,1.8)
teal=finish('Ready lights','74f8d7',.17,.28,1.6)
# Longitudinal steel bed, isolated feet and brass toe stripes.
for s in (-1,1):
    box((0,s*.794,.184),(8.92,.157,.268),deck,.036)
    box((0,s*.876,.214),(8.815,.016,.042),brasscoat,.005)
    box((0,s*.795,.329),(8.98,.215,.061),rim,.014)
    for i in range(7):
        x=(i-3)*1.403
        box((x,s*.797,.066),(.467,.279,.131),black,.021)
        rod((x,s*.81,.351),(x,s*.81,.393),.053,silver,6)
    for x in (1.507,2.632,3.966):
        box((x*s,.0,.274),(.194,1.59,.173),navy,.038)
        box((x*s,.0,.431),(.246,1.61,.174),rim,.017)
        box((x*s,0,.532),(.221,1.592,.051),redwood,.011)
    # Frame and guide rails, vented cylinder and inlet valve.
    box((s*3.747,.0,.93),(1.33,.962,.845),navy,.056)
    box((s*3.747,-.506,.861),(1.138,.082,.418),ink,.025)
    for i in range(8):box((s*(3.303+i*.13),-.556,.86),(.058,.063,.326),rim,.008,-s*.24)
    for d in (-1,1):
        x=1.626*d
        box((s*2.015,x*.056,.895),(1.62,.064,.072),brass,.014)
        rod((s*1.194,-.376,z+d*.309),(s*3.275,-.376,z+d*.309),.046,rim,14)
    for x in [1.435,2.851]:
        box((s*x,0,.818),(.22,1.121,.542),navy,.042)
        box((s*x,-.365,1.133),(.286,.484,.122),silver,.026)
    for h in [1.166,1.872]:
        box((s*2.134,-.629,h),(1.975,.131,.094),navy,.018)
        box((s*2.134,-.703,h),(1.963,.023,.032),copper,.007)
        for i in range(6):
            rod((s*(1.293+i*.34),-.703,h),(s*(1.293+i*.34),-.733,h),.027,silver,6)
    x=s*3.108
    lathe((x,-.37,z),(s,0,0),[(0,.326),(.063,.513),(.248,.49),(.313,.434),(1.057,.434),(1.178,.522),(1.259,.502),(1.356,.311)],redwood,32)
    for i in range(8):
        rod((s*(3.407+.101*i),-.37,z),(s*(3.457+.101*i),-.37,z),.461,copper if i%2 else rim,24)
    for x in [3.155,3.319,4.272]:
        rod((s*x,-.37,z),(s*(x+.039),-.37,z),.536,gun,24)
        bolts((s*x,-.37,z),(-s,0,0),.472,12,.039)
    pipe([(s*3.524,-.337,1.91),(s*3.524,-.337,2.246),(s*3.442,-.337,2.345),(s*3.281,-.337,2.407),(s*1.796,-.337,2.407),(s*1.563,-.211,2.407),(s*1.563,.461,2.407),(s*1.563,.545,2.336),(s*1.563,.545,1.779)],.099,copper,12)
    for x in [1.856,2.793,3.146]:
        rod((s*x,-.337,2.407),(s*(x+.09),-.337,2.407),.157,navy,18)
        rod((s*(x+.036),-.337,2.407),(s*(x+.054),-.337,2.407),.158,silver,18)
    rod((s*2.596,-.337,2.404),(s*2.596,-.337,2.689),.054,brass)
    hoop((s*2.596,-.337,2.693),up,.18,.028,redwood,22,6)
    for j in range(3):
        a=tau*j/3
        rod((s*2.596,-.337,2.693),(s*2.596+.182*cos(a),-.337+.182*sin(a),2.693),.016,redwood,6)
    # A supported return rail and inlet flange close the circuit.
    rod((s*1.563,.545,1.789),(s*1.563,.545,.471),.117,navy,16)
    for zm in [.587,1.583,1.796]:
        rod((s*1.563,.545,zm),(s*1.563,.545,zm+.072),.164,gun,12)
    rod((s*3.146,-.337,2.268),(s*3.146,-.337,2.66),.061,brass,10)
    rod((s*3.146,-.337,2.652),(s*3.146,-.337,2.688),.086,navy,12)
    for k in [-1,1]:
        rod((s*1.626,k*.056,.895),(s*1.626,k*.056,.521),.047,brass,10)
    # Load dial on the jacket.
    rod((s*3.929,-.365,1.884),(s*3.929,-.365,2.417),.054,brass)
    lathe((s*3.929,-.365,2.406),front,[(0,.23),(.143,.234),(.202,.185)],rim,26)
    rod((s*3.929,-.568,2.406),(s*3.929,-.579,2.406),.173,ivory,22)
    for j in range(11):
        a=(j/10-.5)*4.32
        rod((s*3.929+.124*sin(a),-.581,2.406+.124*cos(a)),(s*3.929+.157*sin(a),-.581,2.406+.157*cos(a)),.006,deck,5)
    group('IndicationWest' if s<0 else 'IndicationEast',(s*3.929,-.589,2.406))
    rod((s*3.929,-.589,2.384),(s*3.929,-.589,2.529),.014,redwood,8,.005)
    rod((s*3.929,-.59,2.406),(s*3.929,-.612,2.406),.021,gun,10)
    group('PressureHull')
    # Adjacent heads are offset in depth for independent connecting rods.
    prefix='West' if s<0 else 'East'
    y=-.739 if s<0 else -.552
    group(prefix+'Piston',(s*2.17,y,z))
    rod((s*2.11,-.37,z),(s*3.86,-.37,z),.104,rim,18)
    box((s*2.17,-.446,z),(.465,.482,.574),redwood,.052)
    for d in [-1,1]:
        box((s*2.17,-.446,z+d*.263),(.537,.469,.082),gun,.018)
        box((s*(2.17+d*.187),-.696,z),(.035,.034,.469),stripe,.007)
    rod((s*2.17,-.356,z),(s*2.17,y-.144,z),.133,brasscoat,18)
    group(prefix+'Arm',(0,y,z))
    box((s*1.085,y,z),(2.17,.109,.148),rim,.029)
    box((s*1.085,y-.061,z),(1.702,.026,.086),navy,.014)
    for x,r in [(0,.211),(s*2.17,.148)]:
        lathe((x,y+.064,z),front,[(0,r),(.19,r),(.206,r*.814)],gun,24)
        rod((x,y-.142,z),(x,y-.164,z),r*.716,brasscoat,20)
        rod((x,y-.164,z),(x,y-.202,z),r*.394,rim,8)
    group('PressureHull')
# Supports behind the wheel. Connect to a substantial rear journal.
for s in (-1,1):
    rod((s*.832,.579,.326),(s*.123,.579,z),.139,navy,12)
    box((s*.818,.564,.36),(.49,.511,.152),gun,.017)
rod((0,.83,z),(0,.13,z),.37,gun,28)
bolts((0,.85,z),(0,1,0),.27,10,.052)
group('Drive',(0,0,z))
# Flywheel at the centre. Radius of crank pin is 450 mm. The two conrods
# share that pin and rotate about it on different physical planes.
lathe((0,0,z),front,[(-.193,1.113),(-.189,1.222),(-.126,1.291),(.177,1.291),(.232,1.242),(.237,1.122)],redwood,72,True,True)
for j in [-1,1]:
    hoop((0,.187*j,z),front,1.266,.039,rim,72,6)
    hoop((0,.21*j,z),front,1.121,.026,brasscoat,72,6)
for i in range(7):
    a=i*tau/7
    rod((.172*cos(a),0,z+.172*sin(a)),(1.184*cos(a),0,z+1.184*sin(a)),.114,redwood,12,.072)
    rod((.289*cos(a),-.092,z+.289*sin(a)),(1.092*cos(a),-.069,z+1.092*sin(a)),.021,brasscoat,7)
    rod((1.192*cos(a),-.22,z+1.192*sin(a)),(1.192*cos(a),-.274,z+1.192*sin(a)),.045,silver,6)
for i in range(3):
    a=tau*i/3+.235
    for j in range(6):
        b=a+j*.045
        box((1.2*cos(b),-.248,z+1.2*sin(b)),(.097,.026,.076),stripe,.003).rotation_euler.y=-b
rod((0,.116,z),(0,-.354,z),.301,navy,28)
rod((0,-.328,z),(0,-.371,z),.232,brasscoat,24)
box((.123,-.398,z),(.953,.133,.264),navy,.054)
rod((.45,-.352,z),(.45,-.81,z),.14,brasscoat,22)
rod((-.252,-.444,z),(-.252,-.494,z),.091,rim,14)
export('Marine station / reciprocating machine','coast-engine',eye=(1.27,-14.865,4.857),focus=(0,0,1.398),lighting=1.45)
