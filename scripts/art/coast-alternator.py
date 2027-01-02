import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
# Model frame +X east, +Y away from the visitor, Z up. The rotor axis is Y.
# B runs along +X, area normal is +X at zero, winding lies in YZ.
north=finish('Magnet / north','d9412f',.28,.288)
south=finish('Magnet / south','116294',.27,.271)
navy=finish('Frame / marine navy','1e4258',.34,.264)
enamel=finish('Enamel white','ede9da',.091,.416)
cu=finish('Lacquered copper winding','da7437',.713,.227)
mica=finish('Mica insulation','7b3b27',.239,.425)
wood=finish('Walnut crank','8d4822',.204,.357)
indicator=finish('Vermilion needle','e34b2d',.165,.361,.113)
wire=finish('Crimson lead','a9231b',.146,.449)
anodised=finish('Knurled aluminium','a5b5bc',.69,.245)
pewter=finish('Meter bezel','2b3541',.56,.29)
pin=finish('Ivory dial','eee6d2',.09,.42)
textink=finish('Instrument ink','0d1924',.02,.628)
filament=finish('Filament','ffe39e',.04,.23,1.1)
crystal=finish('Vacuum envelope','94e3fd',.17,.169)
stainless=finish('Tinned strip','8b9597',.64,.364)
cx=-.193;z0=.384
# Rounded timber case, isolated rubber feet, enamel top and trim.
for s in [-1,1]:
    for k in [-1,1]:
        x,y=s*.756,k*.309
        rod((x,y,.002),(x,y,.048),.056,black,16,.061)
        rod((x,y,.031),(x,y,.054),.062,gun,16)
        rod((x,y,.116),(x,y,.128),.016,silver,8)
        box((x,y,.128),(.022,.003,.002),black,0)
box((0,0,.071),(1.737,.828,.075),navy,.028)
box((0,0,.064),(1.741,.833,.022),gun,.01)
box((0,0,.107),(1.712,.809,.026),anodised,.012)
box((0,0,.12),(1.644,.746,.01),enamel,.004)
box((-.417,-.417,.088),(.705,.01,.058),paint,.004)
label('ORBIT   /   AC   01',(-.417,-.424,.087),.041,white)
for s in (-1,1):
    for j in range(6):
        box((s*(.791-j*.031),.386,.124),(.017,.02,.003),gun,.001)
# Twin laminated steel stators on a continuous return yoke.
box((cx,.042,.163),(.823,.307,.075),gun,.013)
for k in [-1,1]:
    x=cx+.339*k
    pole=north if k==-1 else south
    box((x,.022,.339),(.135,.321,.379),pole,.025)
    box((x-.065*k,.022,.396),(.088,.326,.221),pole,.017)
    box((x-.125*k,.022,.39),(.046,.342,.248),gun,.009)
    box((x-.143*k,.022,.39),(.017,.342,.243),anodised,.006)
    box((x,.022,.535),(.119,.32,.025),pole,.009)
    for j in range(4):
        box((x-.01*k,-.14,.298-.018*j),(.041,.007,.006),white,.001)
    # Detachable keyed magnetic cartridges. The colours and the two plaques
    # are swapped as a single virtual change of the magnetic field.
    for sign,level,metal in [(1,.479,anodised),(-1,.349,gun)]:
        for side in [-1,1]:
            rod((x+.046*side,-.137,level),(x+.046*side,-.144,level),.0067,metal,7)
            box((x+.046*side,-.144,level),(.008,.0019,.0015),black,0)
    group('PoleNorth' if k<0 else 'PoleSouth',(x,-.145,.414))
    label('N' if k<0 else 'S',(x,-.145,.414),.098,white)
    group('PressureHull')
    for j in range(10):
        box((x-.131*k,-.152,.281+j*.023),(.049,.008,.003),black,0)
    for y in [-.096,.144]:
        rod((x,y,.546),(x,y,.559),.019,silver,6)
        box((x,y,.559),(.021,.004,.002),gun,0)
    for j in range(3):
        box((x+k*.069,.01,.338+j*.031),(.012,.243,.021),pole,.003)
    # Insulating shoulder washers and four anchors.
    box((x,.022,.178),(.181,.381,.027),paint,.006)
    for px in [-.059,.059]:
        for py in [-.154,.154]:
            rod((x+px,.022+py,.189),(x+px,.022+py,.203),.015,anodised,6)
# Indexed scales on the pole shoes remain legible when the coil is viewed
# from a high angle. The fixed arrow indicates the zero of the winding.
for k in [-1,1]:
    x=cx+.339*k
    lathe((x,.022,.5475),(0,0,1),[(0,.043),(.004,.041),(.005,.039)],
          paint,28,False)
    hoop((x,.022,.552),(0,0,1),.038,.00195,anodised,28,5)
    group('PoleNorth' if k<0 else 'PoleSouth')
    label('N' if k<0 else 'S',(x,.022,.553),.052,white,(0,0,0))
    group('PressureHull')
    for j in [-1,1]:
        for i in range(3):
            y=.022+j*(.061+i*.008)
            box((x,y,.5478),(.051,.0019,.0012),anodised,.0001)
    for i in range(8):
        y=-.112+i*.039
        box((x-.097*k,y,.508),(.015,.007,.002),gun,.0003)
# Pillow blocks, bronze rotating slip rings and brushes are separated.
for y in [-.24,.327]:
    box((cx,y,.146),(.244,.093,.039),navy,.008)
    box((cx,y,.259),(.092,.061,.218),navy,.011)
    rod((cx,y-.039,z0),(cx,y+.039,z0),.071,navy,24)
    rod((cx,y-.044,z0),(cx,y+.044,z0),.047,anodised,22)
    rod((cx,y-.049,z0),(cx,y+.049,z0),.031,gun,20)
    for s in (-1,1):
        rod((cx+s*.094,y,.163),(cx+s*.094,y,.182),.018,silver,6)
        rod((cx+s*.098,y,.177),(cx+s*.04,y,z0-.023),.016,anodised,9)
for j in range(2):
    y=.232+j*.036
    x=cx-.09
    box((x,y,.232),(.038,.028,.191),black,.005)
    box((x-.037,y,.361),(.113,.02,.032),gun,.004)
    box((cx-.051,y,.378),(.015,.022,.029),black,.004)
    pipe([(x,y,.305),(x-.011,y,.339),(cx-.058,y,.373)],.012,brass,7)
    # Wiring lies on the bench below the meter, clear of moving parts.
    pipe([(x-.078,y,.346),(x-.134,y+.036,.296),(x-.17,y+.065,.172),(x-.093,.352+j*.017,.139),(.231,.337+j*.018,.142),(.402,.272+j*.023,.18)],.011,wire if j==0 else black,8)
# Armature and hand crank are separate groups to retain their own local pivots.
group('Armature',(cx,0,z0))
rod((cx,-.373,z0),(cx,.396,z0),.017,silver,20)
for j in range(2):
    y=.232+j*.036
    rod((cx,y-.013,z0),(cx,y+.013,z0),.045,brass,20)
    hoop((cx,y+.011,z0),(0,1,0),.044,.003,cu,20,5)
for s in [-1,1]:
    y=.019+s*.153
    box((cx,y,z0),(.076,.032,.308),mica,.008)
    rod((cx,y-.033,z0),(cx,y+.033,z0),.042,brass,16)
    for z in [z0+.113,z0-.113]:
        box((cx,y,z),(.106,.044,.031),paint,.004)
for s in [-1,1]:
    box((cx,.019,z0+.134*s),(.084,.291,.043),mica,.012)
# Successive turns of insulated copper are visible through both side gaps.
for j in range(11):
    x=cx+(j-5)*.0085
    pts=[]
    for sy,sz,begin in [(1,1,0),(-1,1,pi*.5),(-1,-1,pi),(1,-1,pi*1.5)]:
        for u in range(5):
            a=begin+pi*.5*u/4
            pts.append((x,.017+.145*sy+.022*cos(a),z0+.135*sz+.022*sin(a)))
    pts.append(pts[0])
    pipe(pts,.0041,cu,7)
for s in [-1,1]:
    for y in [-.084,.113]:
        box((cx,y,z0+.139*s),(.102,.017,.051),black,.004)
    pipe([(cx+.036*s,.173,z0+.139*s),(cx+.024*s,.197,z0+.077*s),(cx+.016*s,.231,z0+.021*s)],.0052,cu,7)
group('Flywheel',(cx,-.336,z0),'Armature')
hoop((cx,-.336,z0),(0,-1,0),.171,.017,anodised,52,8)
hoop((cx,-.336,z0),(0,-1,0),.153,.006,brass,48,6)
for i in range(5):
    a=i*tau/5
    p=(cx+.157*cos(a),-.336,z0+.157*sin(a))
    rod((cx,-.336,z0),p,.014,navy,10,.011)
    rod(p,(p[0],-.353,p[2]),.016,gun,8)
rod((cx,-.317,z0),(cx,-.378,z0),.047,gun,24,.038)
rod((cx,-.377,z0),(cx,-.399,z0),.028,brass,6)
rod((cx+.157,-.332,z0),(cx+.157,-.496,z0),.014,silver,12)
lathe((cx+.157,-.418,z0),(0,-1,0),[(-.042,.023),(-.034,.032),(-.022,.031),(.044,.026),(.073,.032),(.086,.031),(.093,.023)],wood,18)
rod((cx+.157,-.509,z0),(cx+.157,-.52,z0),.021,brass,12)
group('PressureHull')
# A centre-zero, mechanically linked millivoltmeter with engraved tick marks.
x=.539;y=-.038;zc=.364
box((x,.021,.145),(.476,.527,.04),navy,.011)
box((x,.046,.32),(.432,.317,.36),navy,.037)
rod((x,-.101,zc),(x,-.187,zc),.227,pewter,56)
hoop((x,-.19,zc),(0,-1,0),.214,.014,anodised,54,7)
rod((x,-.188,zc),(x,-.2,zc),.201,pin,56)
center=(x,-.211,.316)
for j in range(-12,13):
    a=j*pi/31
    length=.027 if j%4==0 else .014
    r=.18
    rod((x+(r-length)*sin(a),-.204,.316+(r-length)*cos(a)),(x+r*sin(a),-.204,.316+r*cos(a)),.0023 if j%4==0 else .00129,indicator if abs(j)>10 else textink,6)
for k in [-1,0,1]:
    a=k*12*pi/31
    label(['-','0','+'][k+1],(x+.127*sin(a),-.205,.318+.127*cos(a)),.046,textink)
label('E  /  Emax',(x,-.205,.248),.025,textink)
label('INDUCTION',(x,-.205,.207),.016,textink)
for s in [-1,1]:
    label('0.5',(x+s*.072,-.206,.421),.021,textink)
    for j in range(2):
        yy=.311+j*.081
        px=x+s*.169
        rod((px,-.201,yy),(px,-.207,yy),.009,gun,9)
        box((px,-.208,yy),(.013,.002,.002),white,0)
rod((x,-.203,.316),(x,-.229,.316),.021,gun,14)
rod((x,-.226,.316),(x,-.233,.316),.011,brass,14)
group('GaugeNeedle',center)
rod((x,-.211,.291),(x,-.211,.341),.0046,indicator,8)
rod((x,-.211,.341),(x,-.211,.489),.0046,indicator,8,.0027)
group('PressureHull')
# Incandescent pilot lamp. Its real filament follows the loaded generator.
x=-.742;y=-.164
box((x,y,.158),(.15,.174,.069),enamel,.016)
rod((x,y,.184),(x,y,.233),.058,paint,20)
for j in range(4):hoop((x,y,.232+.009*j),(0,0,1),.044,.005,brass,22,5)
rod((x,y,.223),(x,y,.27),.043,gun,16)
for k in [-1,1]:rod((x+k*.011,y,.267),(x+k*.029,y,.36),.0025,silver,7)
coil=[(x+.058*(j/65-.5),y+.0041*sin(j*1.4),.36+.004*cos(j*1.4)) for j in range(66)]
pipe(coil,.00147,filament,5)
lathe((x,y,.265),(0,0,1),[(0,.041),(.027,.049),(.053,.077),(.09,.088),(.114,.086),(.139,.075),(.158,.059),(.172,.036),(.18,.007)],crystal,32)
# Guarded load switch is far from the hand crank.
x=.519;y=-.311
for s in [-1,1]:
    rod((x+s*.146,y,.122),(x+s*.146,y,.169),.027,gun,12)
    rod((x+s*.146,y,.152),(x+s*.146,y,.181),.027,wire if s==-1 else black,14)
    rod((x+s*.146,y,.178),(x+s*.146,y,.187),.017,brass,10)
box((x,y,.144),(.122,.112,.043),pewter,.011)
group('LoadSwitch',(x,y,.158))
rod((x,y,.158),(x,y,.221),.009,silver,12)
rod((x,y,.198),(x,y,.248),.019,orange,13)
group('PressureHull')
for s in [-1,1]:
    px=.519+s*.146;col=wire if s<0 else black
    # Return lines run horizontally under the crank axis in a recessed channel.
    pipe([(px,y,.183),(px+s*.035,-.339,.204),(px+s*.068,-.368,.156),(px+s*.118,-.373,.139),(.169+s*.052,-.386,.137+.019*s),(-.603,-.392,.139+.016*s),(-.741+s*.052,-.324,.137),(-.741+s*.049,-.226,.16)],.0079,col,8)
export('P01  /  Demonstration alternator','coast-alternator',eye=(1.151,-2.935,1.18),focus=(0,0,.304),lighting=.59)
