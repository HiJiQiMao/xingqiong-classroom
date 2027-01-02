"""Paired mixing vessels. The clear walls and liquid are supplied in real
time by the classroom renderer. Blender units are metres, local Z=0 floor.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
up=(0,0,1)
front=(0,-1,0)
porcelain=finish('White control cabinet','e6f1ef',.26,.291)
deep=finish('Ocean enamel','0c3d52',.29,.232)
anod=finish('Cool titanium','aab9bc',.772,.221)
coil=finish('Copper jacket','dd7e39',.64,.218)
trim=finish('Teal piping','117785',.29,.241)
ink=finish('Readout strip','092133',.26,.18)
led=finish('Spectrum lights','6de9fb',.088,.266,1.29)
bloom=finish('Task lights','fff3cf',.09,.331,1.87)
# A common plinth, vibration feet and a removable return circuit.
box((0,.036,.123),(9.24,1.86,.187),deep,.039)
box((0,.036,.229),(9.28,1.89,.071),anod,.019)
for x in range(-4,5):
    box((x,-.834,.067),(.241,.213,.119),black,.014)
    rod((x,-.815,.268),(x,-.815,.298),.045,gun,6)
box((0,.047,.489),(1.966,1.538,.422),porcelain,.041)
box((0,-.741,.472),(1.729,.042,.279),deep,.01)
label('ORBIT    /    HYDRO   LAB',(0,-.767,.487),.104,white)
# The side skids contain labelled fluid meters, pump bodies and intake coils.
for s in [-1,1]:
    x=s*1.638
    color=coil if s>0 else trim
    k='B' if s>0 else 'A'
    box((3.824*s,.122,1.139),(1.394,1.298,1.694),porcelain,.084)
    box((3.824*s,-.542,1.174),(1.237,.095,1.541),deep,.038)
    box((3.824*s,-.614,1.38),(1.113,.064,.952),ink,.027)
    for n in range(5):
        y=-.662
        i=3.834*s-.393+n*.196
        rod((i,y,.996),(i,y,1.704),.043,anod,10)
        rod((i,y-.012,1.036),(i,y-.012,1.109+.079*((n+2)%5)),.048,led if n%2 else color,12)
    for j in range(4):
        i=3.824*s-.324+.216*j
        rod((i,-.619,.685),(i,-.704,.685),.078,anod,12)
        rod((i,-.711,.685),(i,-.721,.685),.052,[green,orange,red,white][j],12)
    for n in range(2):
        dx=s*(3.383+n*.273)
        pipe([(dx,.204,1.918),(dx,.204,2.36+n*.18),(dx-s*.112,.204,2.472+n*.18),(x,.204,2.472+n*.18)],.047,anod if n else color,10)
        rod((dx,.204,2.051),(dx,.204,2.104),.079,ink,10)
    # Access vessels and high-contrast thermal jacket rings.
    for j in range(4):
        a=tau*j/4+pi/4
        dx,dy=x+.743*cos(a),.743*sin(a)
        rod((dx,dy,.261),(dx,dy,2.46),.036,anod,10)
        for z in [.352,.627,2.36]:
            rod((dx,dy,z),(dx,dy,z+.068),.073,gun,8)
    lathe((x,0,0),up,[(.303,.436),(.366,.58),(.504,.661),(.56,.704)],anod,32)
    for z in [.537,2.298]:
        lathe((x,0,z),up,[(0,.719),(.03,.762),(.096,.76),(.129,.682)],deep,38)
        hoop((x,0,z+.013),up,.748,.022,anod,36,6)
        hoop((x,0,z+.089),up,.749,.023,color,36,6)
        for j in range(12):
            a=tau*j/12
            dx,dy=x+.712*sin(a),.712*cos(a)
            rod((dx,dy,z+.089),(dx,dy,z+.163),.037,silver,6)
    lathe((x,0,2.397),up,[(0,.686),(.061,.647),(.186,.414),(.204,.231)],anod,36)
    lathe((x,0,2.539),up,[(0,.18),(.12,.22),(.331,.193),(.358,.161)],color,18)
    for n in range(5):
        rod((x,0,2.653+n*.041),(x,0,2.674+n*.041),.236,deep,18)
    rod((x,0,2.862),(x,0,2.962),.179,anod,18,.141)
    for d in [-1,1]:
        rod((x+d*.372,-.186,2.442),(x+d*.372,-.186,2.692),.049,gun,14)
        rod((x+d*.372,-.186,2.675),(x+d*.372,-.186,2.742),.089,white,10)
    # Reference graduations, a thermowell and individual vessel identifiers.
    dx=x+.717*s
    rod((dx,-.332,.594),(dx,-.332,2.352),.036,porcelain,10)
    for tick in range(15):
        box((dx,-.373,.733+.101*tick),(.132 if tick%5 else .219,.032,.015),silver,.004)
    box((x,-.768,.579),(.693,.058,.182),deep,.023)
    label('R  -  0'+('1' if s<0 else '2'),(x,-.804,.575),.115,white)
    box((3.915*s,.044,2.082),(.792,.462,.149),deep,.023)
    pipe([(s*.222,.441,.631),(s*.222,.441,2.675),(s*.301,.441,2.765),(x-.395*s,.441,2.765),(x-.245*s,.324,2.634),(x-.245*s,.324,2.391)],.051,color,10)
    for n in range(4):
        z=1.041+n*.436
        rod((s*.222,.441,z),(s*.222,.441,z+.053),.081,anod,12)
    # An angled heat exchange pipe, isolated from the instrument front.
    xcoil=s*2.787
    points=[]
    for n in range(86):
        a=tau*n/14
        points.append((xcoil+.181*cos(a),-.172+.184*sin(a),.614+n*.021))
    pipe(points,.035,coil,7)
    rod((xcoil,-.172,.343),(xcoil,-.172,2.513),.061,anod,12)
    # Pitch the individual impeller bands and leave the shaft as a pivot.
    group('Mixer'+k,(x,0,1.408))
    rod((x,0,.723),(x,0,2.412),.044,anod,16)
    for z in [.931,1.441]:
        rod((x,0,z-.078),(x,0,z+.078),.112,gun,14)
        for j in range(3):
            a=tau*j/3+.317*z
            vane=box((x+.316*cos(a),.316*sin(a),z),(.472,.183,.064),porcelain if j!=2 else color,.021,a)
            vane.rotation_euler.x=.598
    group('PressureHull')
# Permanently lit reading stations. Real-time ripples, tracer and gas column
# layers are deliberately not baked onto the vessels.
box((0,-.316,1.42),(.88,.216,1.123),deep,.06)
box((0,-.443,1.42),(.758,.071,1.01),ink,.024)
for i in range(3):
    z=1.162+.224*i
    box((0,-.482,z),(.633,.02,.022),anod,.004)
    box((-.114+.088*i,-.493,z),(.173+.164*i,.024,.044),led,.004)
for x in [-.319,.319]:
    rod((x,-.313,.524),(x,-.313,1.877),.042,silver,10)
export('Paired fluid vessels','coast-process',eye=(1.99,-14.981,4.45),focus=(0,0,1.477),lighting=1.46)
