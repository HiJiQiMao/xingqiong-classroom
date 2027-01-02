"""Build the original XQ-02 coastal research sub in an empty Blender process.
Usage: blender -b --factory-startup -P scripts/art/coast-dive.py -- <project root>
Metric frame: X starboard, Y aft, Z up. The glTF exporter converts to Y up.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
# Pressure sphere with gasketed portholes, inner pilot consoles and protective cage.
def open_bow(profile,m):
    # Remove the end cap rather than placing the glass on a solid sphere.
    import bmesh
    part=lathe((0,-1.275,.364),(0,1,0),profile,m,48)
    mesh=bmesh.new();mesh.from_mesh(part.data)
    face=min(mesh.faces,key=lambda f:f.calc_center_median().y)
    bmesh.ops.delete(mesh,geom=[face],context='FACES_ONLY')
    mesh.to_mesh(part.data);mesh.free();part.data.update()
open_bow([(-1.069,.904),(-.857,1.004),(-.554,1.181),(-.332,1.262),(-.115,1.301),(.13,1.296),(.44,1.233),(.713,1.092),(.93,.934),(1.17,.642),(1.332,.148)],yellow)
open_bow([(-1.21,.817),(-1.106,1.032),(-.78,1.188),(-.237,1.294),(.176,1.276),(.716,1.06)],gold)
Z=.393
for depth,r,w,m in [(-2.379,1.004,.126,paint),(-2.475,.986,.082,silver),(-2.52,.887,.052,black),(-2.56,.856,.038,brass)]:
    hoop((0,depth,Z),(0,1,0),r,w,m,56,8)
bolts((0,-2.544,Z),(0,-1,0),.978,28,.038)
front=finish('Bow optical glass','0e4258',.24,.119)
lathe((0,-2.456,Z),(0,-1,0),[(-.042,.868),(.132,.848),(.328,.786),(.512,.661),(.639,.492),(.73,.292),(.762,.117),(.764,.001)],front,72)
# An actual dark pressure liner and back wall lie behind the front seal.
lathe((0,-2.473,Z),(0,1,0),[(0,.815),(.079,.923),(1.241,.973),(1.241,.936),(.063,.812),(0,.804)],paint,42,True,True)
rod((0,-1.289,Z),(0,-1.247,Z),.97,black,36)
group('Cabin')
cyan=finish('Pilot cyan display','62e2ec',.09,.36,1.46)
amber=finish('Cabin amber','ff9142',.12,.44,1.27)
textile=finish('Woven graphite seat','334457',.037,.811)
panel=finish('Display recess','041428',.16,.376,.56)
for y in [-2.316,-1.927,-1.438]:
    hoop((0,y,Z),(0,1,0),.89 if y< -2 else .938,.031,gun,36,6)
for j in range(12):
    a=tau*j/12
    p=.87*sin(a);z=Z+.87*cos(a)
    rod((p,-1.338,z),(p,-2.328,z),.025,gun,8)
# Pilot chair, separate harnesses, headrest, fore/aft rails.
box((0,-1.488,.445),(.591,.183,.866),textile,.084)
box((0,-1.499,.981),(.476,.154,.184),textile,.056)
box((0,-1.72,.071),(.566,.549,.139),textile,.061)
for s in [-1,1]:
    box((s*.261,-1.592,.492),(.116,.156,.644),black,.049)
    box((s*.233,-1.609,.329),(.076,.542,.088),paint,.024)
    pipe([(s*.183,-1.568,.873),(s*.159,-1.606,.772),(s*.143,-1.647,.439),(s*.051,-1.661,.192)],.024,orange,8)
    box((s*.141,-1.676,.442),(.069,.03,.082),gun,.011)
    box((s*.18,-1.722,-.043),(.055,.625,.084),gun,.011)
    # Paired dimmable instrument panels behind the glass. The tick marks,
    # echo traces, selectors and two-tone trims have physical relief.
    x=s*.472
    box((x,-2.097,.377),(.382,.172,.607),paint,.054,-s*.087)
    box((x,-2.199,.431),(.326,.044,.408),black,.013)
    box((x,-2.223,.431),(.271,.01,.368),panel,.006)
    for n in range(6):
        px=x-.099+n*.04
        box((px,-2.235,.578),(.024,.005,.01),cyan if n<4 else amber,.001)
        h=.023+.047*(.5+.5*sin(n*2.23+s))
        box((px,-2.235,.288+h*.5),(.022,.006,h),blue if n%3!=1 else cyan,.001)
    pts=[(x-.106+.212*i/17,-2.236,.449+.033*sin(i*.761+s)+.024*sin(i*1.738+s)) for i in range(18)]
    pipe(pts,.004,cyan,5)
    for j in range(3):
        q=x+.097*(j-1)
        rod((q,-2.176,.161),(q,-2.212,.161),.029,silver,10)
        rod((q,-2.208,.161),(q,-2.218,.161),.019,black,9)
        box((q,-2.221,.17),(.004,.005,.014),amber,.001)
    # Headset rail and ceiling lights, plus a pistol-grip steering column.
    pipe([(s*.645,-1.328,.871),(s*.652,-1.548,.922),(s*.612,-1.924,.934)],.022,orange,8)
    rod((s*.44,-1.432,1.121),(s*.44,-2.183,1.121),.034,cyan,10)
    rod((s*.24,-1.871,.349),(s*.233,-1.967,.548),.019,gun,9)
    ellipsoid((s*.232,-1.967,.548),(.041,.046,.074),black,10,5)
    rod((s*.231,-1.971,.609),(s*.231,-1.972,.629),.016,amber,8)
box((0,-2.209,.049),(.523,.195,.304),gun,.04)
box((0,-2.312,.052),(.473,.034,.264),black,.018)
for s in [-1,1]:
    for j in range(4):
        box((s*.17,-2.331,-.013+j*.043),(.059,.007,.016),cyan if j%3 else amber,.002)
rod((0,-2.327,.053),(0,-2.34,.053),.112,panel,24)
hoop((0,-2.342,.053),(0,-1,0),.114,.009,silver,24,5)
for j in range(11):
    a=pi*(j-5)/10.
    rod((.074*sin(a),-2.343,.053+.074*cos(a)),(.091*sin(a),-2.343,.053+.091*cos(a)),.003,cyan,5)
group('CabinNeedle',(0,-2.349,.053),'Cabin')
rod((0,-2.349,.053),(0,-2.349,.131),.006,amber,6,.002)
rod((0,-2.348,.053),(0,-2.359,.053),.012,brass,10)
group('PressureHull')
for s in (-1,1):
    port((s*1.259,-1.326,.413),(s,-.046,.12),.491)
    rod((s*.916,-1.805,-.132),(s*1.143,-2.069,-.251),.139,gun)
    box((s*1.151,-1.98,-.269),(.344,.407,.342),paint,.086)
    flood((s*1.124,-2.341,-.237),(s*.113,-1,-.06),.169)
    pipe([(s*.18,-2.227,1.212),(s*.328,-2.173,1.603),(s*.439,-1.923,1.752),(s*.551,-1.13,1.751),(s*.557,-.51,1.442)],.034,silver)
# Long tapered pressure hull with alternating ceramic bands.
lathe((0,.224,.179),(0,1,0),[(-1.265,1.011),(-.671,1.179),(-.159,1.236),(1.47,1.164),(2.14,1.051),(2.669,.813),(3.048,.487),(3.254,.198)],yellow,44)
for y,r,w in [(-.243,1.23,.057),(.478,1.236,.072),(1.884,1.147,.065),(2.648,.973,.058),(3.178,.61,.05)]:
    hoop((0,y,.179),(0,1,0),r,w,paint,36,6)
    hoop((0,y-.067,.179),(0,1,0),r,.022,silver,36,5)
for s in (-1,1):
    box((s*1.165,.826,.466),(.156,1.987,.496),gold,.066)
    box((s*1.255,.843,.44),(.056,1.675,.336),paint,.029)
    label('ORBIT   /   XQ-02',(s*1.288,.84,.445),.171,white,(pi/2,0,s*pi/2))
    for j in range(8):
        box((s*1.057,1.751+j*.084,.485),(.06,.059,.523),black,.012)
    for y in [-1.331,-.381,.787,1.867]:
        rod((s*.75,y,-.225),(s*1.108,y,-1.091),.083,silver)
        rod((s*1.021,y,-1.05),(s*1.269,y,-1.409),.073,paint)
    pipe([(s*1.233,-2.543,-1.051),(s*1.233,-2.397,-1.318),(s*1.233,-2.165,-1.417),(s*1.233,2.136,-1.417),(s*1.233,2.356,-1.02)],.084,gun,12)
    box((s*1.231,.065,-1.439),(.257,4.05,.136),black,.036)
    for z in [-.711,-1.186]:rod((s*.993,-1.391,z),(s*.997,2.167,z),.036,yellow)
for y in (-1.945,.55,1.867):rod((-1.221,y,-1.338),(1.221,y,-1.338),.061,silver)
box((0,.21,-.984),(1.76,3.368,.512),paint,.088)
for j in range(7):box((0,.12+j*.209,-1.248),(1.211,.114,.032),gun,.012)


# External ballast bottles, twin shrouded thrusters, grilles and pitch fins.
for side,s in [('Port',-1),('Starboard',1)]:
    group('PressureHull')
    x=s*1.491
    lathe((x,.443,-.263),(0,1,0),[(-1.896,.041),(-1.82,.287),(-1.655,.429),(-1.445,.479),(1.371,.479),(1.641,.421),(1.811,.252),(1.864,.047)],gold,24)
    for y in (-.752,.973,1.632):
        rod((x,y-.062,-.263),(x,y+.062,-.263),.501,paint,24)
        hoop((x,y-.063,-.263),(0,1,0),.471,.033,silver,20,5)
        rod((x,y,.238),(x,y,.447),.045,gun)
        rod((x,y,.441),(s*.984,y,.441),.046,silver)
    for j in range(3):
        pipe([(s*1.192,-.723,.647-.092*j),(s*1.317,-.646,.636-.092*j),(s*1.418,-.239,.411-.091*j),(s*1.476,.204,.342-.071*j),(s*1.478,1.411,.291-.051*j)],.025,[orange,blue,black][j])
    box((x,.311,-.86),(.747,2.394,.16),paint,.051)
    box((x,2.173,.228),(.576,.759,.829),yellow,.071)
    # Shroud and hub, with real through bore rather than a solid cylinder.
    center=(s*1.604,2.542,.237)
    lathe(center,(0,1,0),[(-.44,.563),(-.346,.658),(.462,.682),(.533,.628),(.539,.551),(.49,.506),(-.38,.509)],paint,36,True,True)
    for u in (-.394,.479):hoop((center[0],center[1]+u,center[2]),(0,1,0),.573,.067,gold,36,7)
    for j in range(3):
        a=j*tau/3
        rod((center[0],2.42,.237),(center[0]+.574*cos(a),2.42,.237+.574*sin(a)),.028,gun,6)
    rod((center[0],2.12,.237),(center[0],2.677,.237),.159,silver,20,.124)
    group('Rotor'+side,center)
    rod((center[0],2.672,.237),(center[0],2.792,.237),.122,gun,20,.139)
    rod((center[0],2.765,.237),(center[0],2.95,.237),.149,brass,20,.034)
    for i in range(5):
        verts=[]
        for r,z,theta in [(.084,.027,.0),(.231,.066,.185),(.426,.057,.337),(.493,.021,.408)]:
            for k in (-1,1):
                a=tau*i/5+s*theta+(.226 if r<.485 else .113)*k
                verts.append((center[0]+r*cos(a),2.768+k*s*z,.237+r*sin(a)))
        o=poly(verts,[(0,2,3,1),(2,4,5,3),(4,6,7,5)],brass)
        o.modifiers.new('Airfoil section','SOLIDIFY').thickness=.016
    group('PressureHull')
    # Vertical thruster above the flank and a duct with four exposed stators.
    center=(s*1.497,1.438,.836)
    lathe(center,(0,0,1),[(-.274,.394),(-.226,.482),(.154,.471),(.181,.412),(.178,.35),(-.24,.35)],gun,26,True,True)
    hoop((center[0],center[1],1.026),(0,0,1),.414,.041,gold,26,6)
    for a in (0,pi/2,pi/4,-pi/4):
        rod((center[0]-.362*sin(a),center[1]-.362*cos(a),.969),(center[0]+.362*sin(a),center[1]+.362*cos(a),.969),.018,black,6)
    # The old diving plane crossed the rotor disc. Its pivot now sits on the
    # exterior of the shroud and the vane is swept back beyond the duct.
    rod((s*2.213,2.558,.221),(s*2.327,2.558,.221),.123,gun,16)
    box((s*2.437,2.605,.221),(.427,.714,.071),gold,.03,-s*.154)
    box((s*2.631,2.634,.222),(.063,.709,.089),orange,.021,-s*.154)
    # Stationary guard stands aft of the spinning impeller. Its central cage
    # is concentric with the propeller shaft and braced at three points.
    cx=s*1.604
    hoop((cx,3.086,.237),(0,1,0),.193,.014,silver,28,5)
    hoop((cx,3.072,.237),(0,1,0),.538,.017,paint,36,6)
    for j in range(3):
        a=tau*j/3+.34*s
        rod((cx+.193*cos(a),3.086,.237+.193*sin(a)),(cx+.558*cos(a-.33*s),3.072,.237+.558*sin(a-.33*s)),.016,gun,7)
    group('Rotor'+side)
    rod((cx,2.945,.237),(cx,2.973,.237),.042,gun,6)
    hoop((cx,2.839,.237),(0,1,0),.101,.014,silver,18,5)
    group('PressureHull')
# Dorsal service trunk, white acoustic beacon, rotating sensor and mooring eye.
group('PressureHull')
box((0,.526,1.267),(1.388,2.452,.413),gold,.145)
box((0,.749,1.511),(1.032,1.61,.117),paint,.043)
lathe((0,-.268,1.39),(0,0,1),[(0,.696),(.136,.744),(.32,.661),(.458,.613)],yellow,32)
hoop((0,-.268,1.84),(0,0,1),.566,.079,silver,36,7)
rod((0,-.268,1.842),(0,-.268,1.962),.53,paint,32)
bolts((0,-.268,1.943),(0,0,1),.464,14,.04)
hoop((0,-.268,2.025),(0,0,1),.286,.022,orange,25,6)
for i in range(3):
    a=i*tau/3
    rod((0,-.268,2.025),(.278*cos(a),-.268+.278*sin(a),2.025),.016,orange,6)
rod((0,-.268,1.96),(0,-.268,2.059),.052,silver)
for s in (-1,1):
    pipe([(s*.62,.158,1.19),(s*.705,.237,1.536),(s*.705,.359,1.705),(s*.703,1.636,1.715),(s*.691,1.781,1.457),(s*.606,1.887,1.116)],.029,silver)
    rod((s*.488,.866,1.419),(s*.488,.866,2.072),.069,gun)
    ellipsoid((s*.488,.866,2.122),(.089,.092,.123),red if s<0 else green,12,6)
    for y in (-.615,1.417):
        hoop((s*.807,y,1.263),(1,0,0),.149,.046,orange,18,6)
        box((s*.807,y,1.105),(.158,.295,.131),paint,.023)
        rod((s*.807,y-.179,1.032),(s*.807,y-.179,1.148),.046,silver,6)
        rod((s*.807,y+.179,1.032),(s*.807,y+.179,1.148),.046,silver,6)
rod((0,1.281,1.419),(0,1.281,2.131),.228,paint,20)
rod((0,1.281,2.132),(0,1.281,2.339),.18,silver,20)
ellipsoid((0,1.281,2.397),(.284,.284,.216),white)
rod((.267,1.663,1.082),(.267,1.663,2.748),.029,gun,8,.018)
ellipsoid((.267,1.663,2.756),(.042,.042,.061),red,10,5)
box((0,2.51,1.211),(.229,1.076,.868),yellow,.086)
box((0,2.891,1.412),(.246,.318,.576),orange,.049)
for j in range(5):box((0,1.77+j*.108,1.281),(.786,.053,.044),black,.014)
# Aft inspection cover, echo transducer and a pair of sacrificial zinc pads.
rod((0,3.374,.179),(0,3.486,.179),.281,paint,28,.255)
rod((0,3.482,.179),(0,3.499,.179),.212,gun,28)
hoop((0,3.494,.179),(0,1,0),.206,.013,silver,30,6)
rod((0,3.494,.179),(0,3.519,.179),.141,black,24)
rod((0,3.517,.179),(0,3.529,.179),.106,glass,24)
bolts((0,3.486,.179),(0,1,0),.235,10,.013,silver)
for s in [-1,1]:
    box((s*.382,3.312,.18),(.098,.064,.228),silver,.018)
    for step in [-1,1]:
        rod((s*.382,3.342,.18+step*.064),(s*.382,3.36,.18+step*.064),.019,gun,6)
    # Rubber boots close the open ends of the skids and the upper tie rail.
    for y,z in [(-2.543,-1.051),(2.356,-1.02)]:
        ellipsoid((s*1.233,y,z),(.087,.087,.087),black,12,6)
    # Short runs of pipe join the surface feedthroughs instead of ending in air.
    pipe([(s*1.231,-2.531,-1.072),(s*1.187,-2.416,-.957),(s*1.056,-2.109,-.924)],.036,gun,8)
    rod((s*1.056,-2.108,-.923),(s*.986,-1.873,-.739),.066,paint,10)
# Twin articulated recovery claws. Every joint has its own local-space pivot.
for side,s in [('Port',-1),('Starboard',1)]:
    group('PressureHull')
    shoulder=(s*.924,-1.214,-.686)
    elbow=(s*1.493,-2.374,-.855)
    wrist=(s*1.327,-3.501,-.473)
    rod((s*.623,-1.171,-.738),(s*1.107,-1.171,-.738),.226,paint,18)
    group('Shoulder'+side,shoulder)
    rod(shoulder,elbow,.144,gold,18)
    rod((s*.958,-1.357,-.623),(s*1.218,-1.357,-.623),.096,paint,16)
    rod((s*1.399,-2.257,-.731),(s*1.647,-2.257,-.731),.092,paint,14)
    for j in range(3):
        t=.32+j*.069
        a,b=Vector(shoulder),Vector(elbow)
        rod(a.lerp(b,t),a.lerp(b,t+.027),.146,paint,16)
    rod((s*1.19,-1.357,-.623),(s*1.619,-2.257,-.731),.076,gun)
    rod((s*1.19,-1.357,-.623),(s*1.421,-1.875,-.682),.103,silver)
    for j in (0,1):
        pipe([(s*.91,-1.216,-.793),(s*1.131,-1.493,-1.036-.076*j),(s*1.491,-2,-1.112-.039*j),(s*1.553,-2.423,-.989-.04*j)],.031,[blue,black][j])
    group('Elbow'+side,elbow,'Shoulder'+side)
    rod(elbow,wrist,.126,silver,20)
    a,b=Vector(elbow),Vector(wrist)
    rod(a,a.lerp(b,.632),.159,yellow,22)
    for t,r,m in [(.157,.163,paint),(.51,.161,gold),(.608,.166,gun),(.644,.147,black),(.796,.14,gun)]:
        rod(a.lerp(b,t),a.lerp(b,t+.036),r,m,20)
    for j in (0,1):
        pipe([(s*1.61,-2.46,-.934-.067*j),(s*1.643,-2.986,-.77-.061*j),(s*1.472,-3.332,-.553-.066*j)],.028,[black,blue][j])
    for x,y,z in [elbow,wrist]:
        rod((x-.198,y,z),(x+.198,y,z),.171,paint,22)
        rod((x-.219,y,z),(x+.219,y,z),.115,silver,20)
        for k in [-1,1]:
            hoop((x+k*.199,y,z),(1,0,0),.133,.011,gun,20,5)
            bolts((x+k*.216,y,z),(k,0,0),.077,6,.016,black)
            rod((x+k*.217,y,z),(x+k*.23,y,z),.037,gun,8)
    rod(wrist,(s*1.327,-3.687,-.473),.121,gun)
    box((s*1.327,-3.697,-.473),(.382,.226,.147),gun,.031)
    for jaw in (-1,1):
        x=s*1.327+.134*jaw;y=-3.755;z=-.473
        jname='Outer' if jaw>0 else 'Inner'
        group('Jaw'+side+jname,(x,y,z),'Elbow'+side)
        rod((x,y,z-.101),(x,y,z+.101),.067,brass,16)
        for k in [-1,1]:
            rod((x,y,z+k*.096),(x,y,z+k*.112),.054,gun,14)
            rod((x,y,z+k*.111),(x,y,z+k*.124),.028,silver,6)
        pipe([(x,y,z),(x+.089*jaw,y-.097,z),(x+.128*jaw,y-.163,z),(x+.143*jaw,y-.29,z),(x+.074*jaw,y-.407,z),(x+.012*jaw,y-.502,z)],.046,paint,12)
        # Parallel, ribbed rubber faces meet at the end of travel. The pads
        # are perpendicular to the jaw angle when the clamp is locked.
        box((x+.009*jaw,y-.503,z),(.091,.178,.128),silver,.015,jaw*.132)
        box((x-.042*jaw,y-.51,z),(.022,.166,.12),black,.008,jaw*.132)
        for j in range(5):
            d=.029*(j-2)
            box((x+(-.051-.132*d)*jaw,y-.511+d,z),(.022,.013,.102),gun,.003,jaw*.132)
        for k in [-1,1]:
            rod((x+.007*jaw,y-.503,z+k*.062),(x+.007*jaw,y-.503,z+k*.071),.024,paint,6)
group('PressureHull')
# Camera turret and four lamp cans mounted clear of the pressure seal.
box((0,-2.37,-.824),(.944,.392,.387),paint,.061)
rod((0,-2.544,-.822),(0,-2.712,-.822),.17,silver,20)
rod((0,-2.709,-.822),(0,-2.772,-.822),.129,glass,18)
for s in (-1,1):
    flood((s*.346,-2.659,-.812),(0,-1,0),.093)
    pipe([(s*.986,-1.972,.586),(s*1.186,-2.091,.841),(s*1.256,-2.272,1.002)],.047,gun)
    rod((s*.917,-1.804,.819),(s*1.214,-2.284,1.021),.065,paint,10)
    flood((s*1.214,-2.484,1.031),(s*.089,-1,-.14),.171)
# Faceted connectors, cage, and hose couplers are separate geometries and
# follow their actual support. Keep folded claws clear of the window gasket.
group('PressureHull')
for s in (-1,1):
    for j in range(8):
        a=tau*j/8
        x=s*1.346
        y=-1.326+.561*sin(a)
        z=.413+.561*cos(a)
        rod((x-.009*s,y,z),(x+.012*s,y,z),.022,gun,6)
    # Two service caps with retaining bolts on each compensator.
    for y in (-.52,1.231):
        rod((s*1.49,y,.139),(s*1.49,y,.253),.123,gun,12)
        rod((s*1.49,y,.253),(s*1.49,y,.289),.116,brass,12)
        bolts((s*1.49,y,.292),(0,0,1),.078,5,.013,gun)
    for x in [-.077,0,.077]:
        n=Vector((s,-.39,.09)).normalized()
        p=Vector((s*1.811,-1.135+x,-.246))
        rod(p,p+n*.079,.031,silver,9)
        rod(p+n*.081,p+n*.097,.027,black,7)
    # Textures in relief, drain grates and pressure tank maintenance strips.
    for j in range(7):
        y=.317+j*.104
        rod((s*1.943,y,-.309),(s*1.979,y,-.309),.024,paint,7)
    box((s*1.959,.196,-.191),(.036,.701,.189),paint,.011)
    label('B-'+('P' if s<0 else 'S')+'   02',(s*1.983,.196,-.19),.114,white,(pi/2,0,s*pi/2))
    for y in (-1.183,-.938):
        x=s*1.194
        rod((x,y,.977),(x,y,1.122),.055,paint,9)
        rod((x,y,1.12),(x,y,1.166),.089,brass,9)
        rod((x,y,.686),(x,y,1.008),.046,gun,10)
    pipe([(s*1.19,-1.185,1.131),(s*1.179,-1.304,1.313),(s*.994,-1.132,1.344),(s*.876,-.947,1.257)],.021,black)
    ellipsoid((s*1.186,-.949,1.207),(.041,.039,.059),red if s<0 else green,10,5)
    # Protective tubular frame over the sensor bar: an open viewing aperture.
    pts=[]
    for j in range(14):
        a=pi*(.097+.801*j/13)
        pts.append((s*(1.241+.166*sin(a)),-1.381+.655*cos(a),.394+.676*sin(a)))
    pipe(pts,.022,gun,8)
    for j in (0,6,13):
        x,y,z=pts[j]
        rod((x,y,z),(x-.182*s,y,z-.079),.018,gun,7)
    # Swivel bearings and seals where both mechanical arms attach to the hull.
    p0=(s*1.107,-1.171,-.738)
    rod(p0,(s*1.191,-1.171,-.738),.211,gun,14)
    hoop((s*1.195,-1.171,-.738),(1,0,0),.164,.017,brass,18,5)
    bolts((s*1.202,-1.171,-.738),(s,0,0),.118,7,.022,silver)
    # Anti-collision bump stop and sacrificial yellow rail end cap.
    for y in (-1.91,1.67):
        box((s*1.235,y,-1.435),(.298,.256,.132),gold,.036)
        bolts((s*1.385,y,-1.435),(s,0,0),.041,4,.014,black)
    # Cooling slots and concentric fasteners around each thruster.
    for a in [0,pi/2,pi,3*pi/2]:
        rod((s*1.604+.449*cos(a),3.07,.237+.449*sin(a)),(s*1.604+.631*cos(a),3.07,.237+.631*sin(a)),.017,gun,6)
    bolts((s*1.604,3.084,.237),(0,1,0),.594,12,.019,silver)
    group('Elbow'+('Port' if s<0 else 'Starboard'))
    # An access plate sits tangent to the hydraulic ram. Four hose fittings
    # thread into this plate rather than dangling beside the cylinder.
    shield=box((s*1.595,-2.811,-.744),(.074,.482,.127),paint,.016)
    shield.rotation_euler[0]=-.32
    shield.rotation_euler[2]=-s*.144
    for k in range(4):
        v=Vector((s*1.627,-2.671,-.79))+Vector((-.0135*s,-.093,.031))*k
        rod(v,v+Vector((.026*s,0,0)),.023,brass,6)
    group('PressureHull')
for j in range(5):
    x=(j-2)*.196
    rod((x,-2.099,-1.062),(x,-2.358,-1.088),.034,black,8)
box((0,-2.364,-1.068),(1.08,.079,.11),yellow,.019)
# Identification and depth-gauge strips on the forward instrument mount.
label('XQ   /   02',(0,-2.597,-.653),.086,white)
for j in range(6):
    a=tau*j/6
    rod((.817*cos(a),-2.543,.393+.817*sin(a)),(.817*cos(a),-2.592,.393+.817*sin(a)),.022,gun,6)


export('XQ-02  /  Ocean research submersible','coast-sub')
