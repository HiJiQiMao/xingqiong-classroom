"""Original 21 metre multi-purpose coastal research vessel for the classroom."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *

# The port and starboard chines are lofted along changing sections of the
# bow, bulbous forefoot, waterline and sheer. Deck railings follow the sheer.
navy=finish('Ocean navy','16314b',.358,.326)
antifoul=finish('Anti-fouling','993a2d',.236,.63)
hull=finish('Hull white','ece8dd',.231,.387)
teal=finish('Deck topcoat','467076',.224,.541)
zinc=finish('Zinc','84959c',.62,.407)
tube=finish('Weathered tubing','c7d1d0',.566,.336)
smoke=finish('Solar bridge glass','184263',.586,.132)
ribs=[(-10.64,.024,3.647),(-10.026,.664,3.541),(-9.231,1.252,3.382),(-8.33,1.801,3.211),(-7.216,2.237,3.042),(-6.118,2.514,2.844),(-4.641,2.79,2.537),(-2.37,2.917,2.323),(-.786,2.959,2.231),(2.456,2.989,2.143),(5.72,2.988,2.113),(8.94,2.847,2.119),(9.935,2.636,2.156)]
def rib(i,s):
    y,w,h=ribs[i]
    rake=max(0,(-y-2.57)/8.07)**2
    return [(s*w*scale,y+dy*rake,z) for z,scale,dy in [
        (-1.612,.34,2.541),(-1.293,.73,1.516),(-.426,.921,1.287),(.296,.963,1.145),
        (.343,.977,1.109),(1.256,.989,.74),(1.352,.992,.682),
        (h-.247,1,.119),(h-.186,1.006,.088),(h,1,0)]]
paints=[antifoul,antifoul,antifoul,hull,navy,hull,navy,orange,hull]
def surface_patch(a,b,c,d,m,reverse=False):
    return poly([a,b,c,d],[(0,3,2,1) if reverse else (0,1,2,3)],m,False)
for i in range(len(ribs)-1):
    y,w,h=ribs[i];y1,w1,h1=ribs[i+1]
    for s in (-1,1):
        a=rib(i,s);e=rib(i+1,s)
        for j,m in enumerate(paints):surface_patch(a[j],e[j],e[j+1],a[j+1],m,s<0)
        for z,r in [(.055,.068),(.306,.019),(.568,.018),(.861,.033)]:
            rod((s*w,y,h+z),(s*w1,y1,h1+z),r,hull if z>.09 else zinc,7)
        n=math.ceil((y1-y)/1.26)
        for k in range(n):
            u=k/n;px=s*(w+u*(w1-w));py=y+u*(y1-y);pz=h+(h1-h)*u
            rod((px,py,pz),(px,py,pz+.876),.03,hull,7)
    surface_patch((-w,y,h),(w,y,h),(w1,y1,h1),(-w1,y1,h1),teal)
    bottom=rib(i,-1)[0],rib(i+1,-1)[0],rib(i+1,1)[0],rib(i,1)[0]
    surface_patch(*bottom,navy)
for idx,rev in [(0,False),(len(ribs)-1,True)]:
    left=rib(idx,-1);right=rib(idx,1)
    for j,m in enumerate(paints):
        surface_patch(left[j],right[j],right[j+1],left[j+1],m,rev)
for s in (-1,1):
    for j in range(6):
        y=-2.412+j*1.134
        port((s*2.917,y,1.771),(s,0,0),.147)
    for j in range(4):
        y=2.711+j*1.798
        box((s*2.968,y,1.74),(.049,1.086,.246),black,.048)
        box((s*2.986,y,1.79),(.057,.961,.072),zinc,.022)
    for y in [-2.871,.54,4.52,7.773]:
        x=s*3.077
        rod((s*2.864,y+.286,2.718),(x,y,1.882),.021,black,6)
        rod((x,y,.713),(x,y,1.882),.174,black,12)
        for z in [.78,1.804]:rod((x,y,z),(x,y,z+.065),.187,zinc)
    for y in [4.682,7.535,8.827]:
        for d in (-1,1):rod((s*2.411,y+.133*d,2.126),(s*2.411,y+.133*d,2.315),.102,gun,10)
        box((s*2.411,y,2.304),(.189,.494,.078),gun)
    for j in range(7):
        # Graduated draught marks above the copper-red waterline.
        box((s*2.931,6.272,.532+.087*j),(.031,.13 if j%2 else .24,.027),white,.003)
    plate=box((s*2.437,-6.31,2.341),(.13,2.419,.566),navy,.024,-s*.251)
    label('O R B I T    0 1',(s*2.514,-6.321,2.352),.254,white,(pi/2,0,s*(pi/2-.251)))
    # Large closed fairlead on the bow.
    hoop((s*1.79,-8.115,2.69),(s,-.352,0),.181,.052,zinc,16,6)
    rod((s*1.614,-8.078,2.696),(s*1.812,-8.108,2.696),.18,black)
    pipe([(s*1.831,-8.107,2.514),(s*1.847,-8.107,2.197),(s*1.866,-8.107,1.793)],.045,black)
    box((s*1.821,-8.115,1.914),(.235,.711,.143),gun,.029)
    # Rails protecting the work deck.
    for j in range(6):rod((s*(j*.507),9.927,2.184),(s*(j*.507),9.927,3.016),.027,hull,7)
for h in (2.512,2.781,3.018):rod((-2.654,9.939,h),(2.654,9.939,h),.026,hull,7)
label('O R B I T     R E S E A R C H',(0,9.965,1.667),.289,white,(pi/2,0,pi))
# Bow winch, capstans and hydraulic mooring system.
for s in (-1,1):
    for y in (-7.141,-6.318):
        x=s*.947
        rod((x,y,2.986),(x,y,3.354),.184,gun)
        rod((x,y,3.29),(x,y,3.39),.239,zinc)
    pipe([(s*1.4,-7.491,3.21),(s*1.222,-8.01,3.311),(s*.689,-8.597,3.394)],.029,black)
box((0,-8.123,3.337),(1.496,1.117,.246),hull)
rod((-.817,-8.112,3.809),(.817,-8.112,3.809),.311,zinc,20)
for i in range(12):hoop((i*.081-.432,-8.112,3.813),(1,0,0),.311,.033,black,12,5)
for s in (-1,1):box((s*.663,-8.103,3.69),(.119,.817,.785),navy)
rod((0,-9.463,3.417),(0,-9.463,5.086),.04,hull,8)
rod((-.578,-9.463,4.686),(.578,-9.463,4.686),.026,zinc,7)
ellipsoid((0,-9.463,5.13),(.077,.077,.088),lamp,8,5)
# Three distinct decks and a slant-window bridge.
for xsize,ysize,y,z,h in [(4.841,8.477,-.745,3.231,2.047),(4.364,6.251,-1.453,5.238,1.957),(4.723,3.942,-2.024,7.045,1.701)]:
    left=y-ysize/2
    box((0,y,z),(xsize,ysize,h),hull,.152)
    box((0,y,z+h/2-.031),(xsize+.359,ysize+.423,.196),tube,.077)
    box((0,y,z+h/2+.089),(xsize+.247,ysize+.303,.046),teal)
    if z>6:box((0,y,z+.19),(xsize+.049,ysize+.064,.91),navy,.115)
    for s in (-1,1):
        for j in range(6 if z<6 else 4):
            d=(ysize-.561)/(6 if z<6 else 4)
            py=left+.286+d*(j+.5)
            if z<6 and j==4:
                box((s*xsize/2,py,z-.023),(.119,.941,1.714),tube,.047)
                box((s*(xsize/2+.06),py,z-.024),(.061,.811,1.611),hull,.021)
                port((s*(xsize/2+.092),py,z+.338),(s,0,0),.176)
                box((s*(xsize/2+.106),py-.242,z-.256),(.078,.133,.061),gun,.011)
                continue
            x=xsize/2+.037
            width=d*(.63 if z<6 else .891)
            height=.613 if z<6 else .744
            win=box((s*x,py,z+.194),(.109,width+.084,height+.077),paint,.052)
            panel=box((s*(x+.064),py,z+.191),(.032,width,height),smoke,.011)
            if z>6:win.rotation_euler[1]=panel.rotation_euler[1]=s*.126
        if z<6:
            x=s*(xsize/2+.249)
            for py in [left+.238+j*(ysize-.476)/6 for j in range(7)]:rod((x,py,z-.991),(x,py,z-.139),.023,white,6)
            for pz in [z-.78,z-.484,z-.119]:rod((x,left,pz),(x,y+ysize/2,pz),.025,tube,6)
    for j in range(6):
        x=(j-2.5)*.719
        hh=.789 if z>6 else .611
        bezel=box((x,left-.038,z+.178),(.697,.112,hh+.114),paint,.041)
        pane=box((x,left-.111,z+.181),(.598,.047,hh),smoke,.017)
        if z>6:
            bezel.rotation_euler[0]=pane.rotation_euler[0]=.165
            rod((x-.262,left-.196,z+.517),(x+.091,left-.12,z-.103),.016,black,6)
label('ORBIT     /     01',(0,-4.103,6.559),.268,navy)
# Safety equipment, emergency lockers and paired cylindrical life-raft canisters.
for s in (-1,1):
    for y in (-3.417,.55,2.763):
        p=(s*2.584,y,3.141)
        hoop(p,(1,0,0),.317,.078,orange,24,7)
        for j in range(4):
            a=j*pi/2
            rod((s*2.59,y+.319*cos(a)-.047*sin(a),3.133+.319*sin(a)+.047*cos(a)),(s*2.59,y+.319*cos(a)+.046*sin(a),3.133+.319*sin(a)-.046*cos(a)),.081,white,8)
    for y in (1.279,2.661):
        rod((s*1.866,y-.518,4.694),(s*1.866,y+.518,4.694),.366,white,16)
        for py in [y-.523,y+.523]:ellipsoid((s*1.866,py,4.694),(.364,.151,.363),hull,14,6)
        for py in [y-.34,y+.34]:hoop((s*1.866,py,4.694),(0,1,0),.359,.026,paint,16,5)
    box((s*1.775,3.583,3.04),(.91,.467,1.611),orange,.062)
    for z in (2.515,3.491):box((s*1.775,3.831,z),(.817,.034,.113),white,.013)
    rod((s*1.912,-3.356,7.912),(s*1.912,-3.356,8.299),.056,zinc)
    ellipsoid((s*1.91,-3.357,8.394),(.119,.119,.163),red if s<0 else green,10,6)
# Twin exhaust chimneys and ventilation louvers.
for s in (-1,1):
    box((s*.927,1.715,5.728),(1.295,1.284,3.14),hull,.12)
    box((s*.927,1.716,6.793),(1.306,1.291,.49),orange,.067)
    box((s*.927,1.716,7.16),(1.304,1.306,.271),navy,.033)
    for j in range(7):box((s*1.578,1.716,5.531+j*.104),(.066,.981,.059),gun,.017)
    for y in (1.444,1.987):rod((s*.903,y,7.29),(s*.903,y,7.749),.22,paint,12)
# Mast: dedicated rotating objects for the radar and wind sensor.
for s in (-1,1):
    rod((s*.852,-1.459,7.995),(s*.119,-1.004,11.918),.067,zinc,10,.036)
    rod((s*.84,-1.49,8.114),(s*.144,-1.981,10.729),.036,tube)
    rod((s*.138,-1.161,11.568),(s*2.341,-2.79,8.002),.012,paint,6)
    rod((s*.11,-1.143,11.654),(s*2.238,-.239,7.996),.012,paint,6)
    rod((s*2.05,-.378,7.998),(s*2.05,-.378,9.103),.044,tube)
    ellipsoid((s*2.05,-.378,9.165),(.118,.118,.147),white,12,6)
    rod((s*1.506,-2.355,8.04),(s*1.506,-2.355,8.58),.201,zinc)
    ellipsoid((s*1.506,-2.355,8.75),(.43,.43,.485),hull)
    box((s*2.429,-2.914,7.908),(.668,.597,.147),white)
    flood((s*2.522,-3.288,8.123),(s*.474,-1,-.322),.167)
rod((0,-1.1,8.005),(0,-1.1,13.132),.111,hull,12,.034)
ellipsoid((0,-1.1,13.159),(.056,.056,.102),red,10,6)
for h,w in [(8.873,1.43),(9.84,1.905),(10.764,1.153),(11.891,.882)]:
    rod((-w,-1.111,h),(w,-1.111,h),.046,tube,8)
    for s in (-1,1):
        rod((s*w,-1.111,h),(s*w,-1.111,h+.84),.024,paint,6)
        rod((s*w*.814,-1.111,h),(s*.069,-1.095,h-.431),.026,tube,7)
box((0,-1.963,10.51),(.46,2.101,.135),tube)
rod((0,-2.759,10.467),(0,-2.759,10.908),.143,navy)
group('SweepRadar',(0,-2.759,10.947))
box((0,-2.759,11.032),(2.977,.266,.223),hull,.04)
box((0,-2.756,10.916),(.477,.36,.294),tube,.028)
for s in (-1,1):box((s*1.352,-2.762,11.027),(.066,.281,.228),orange,.01)
group('PressureHull')


# A rigid-hull rescue boat in its own cradle on the aft deck.
for y in (4.636,6.446):
    box((-1.216,y,2.39),(2.039,.116,.609),tube)
    for s in (-1,1):box((-1.216+s*.893,y,2.682),(.139,.213,.677),navy)
ellipsoid((-1.216,5.616,2.799),(1.041,2.212,.483),orange,24,12)
for s in (-1,1):
    pipe([(-1.216+s*.787,7.461,3.181),(-1.216+s*.918,6.925,3.199),(-1.216+s*.918,4.889,3.19),(-1.216+s*.541,3.811,3.287),(-1.216,3.577,3.298)],.172,orange,10)
box((-1.216,5.612,3.283),(1.618,2.373,.237),hull,.096)
box((-1.216,5.092,3.618),(.839,.752,.661),orange,.082)
box((-1.216,5.068,3.923),(.726,.638,.318),smoke,.082)
box((-1.216,7.481,3.142),(.608,.558,.874),navy,.109)
# Spooling drum, control station, and folding starboard deck crane.
box((1.588,4.793,2.487),(1.692,1.356,.68),navy,.054)
rod((1.58,4.781,2.821),(1.58,4.781,3.214),.59,yellow,20)
rod((1.58,4.781,3.225),(1.58,4.781,4.036),.459,gold,20)
rod((1.58,4.79,3.77),(1.423,6.369,5.388),.236,yellow,8)
rod((1.434,6.356,5.399),(1.613,7.631,3.74),.156,gold,8)
rod((1.729,5.086,3.661),(1.706,5.979,4.733),.073,gun)
rod((1.719,5.981,4.733),(1.568,6.409,5.26),.046,silver)
for y,z in [(6.35,5.346),(7.61,3.76)]:
    rod((1.203,y,z),(1.834,y,z),.169,yellow)
    rod((1.197,y,z),(1.863,y,z),.081,gun)
box((.054,8.187,2.361),(2.24,1.543,.371),navy)
for s in (-1,1):box((s*.884,8.172,2.899),(.17,.884,1.079),gold)
rod((-.957,8.131,2.987),(.957,8.131,2.987),.469,gun,24)
for j in range(17):hoop((-.72+.089*j,8.131,2.987),(1,0,0),.477,.043,black,15,5)
# A-frame and stern sheave are aligned with the CTD deployment axis.
for s in (-1,1):
    box((s*2.206,8.913,2.332),(.721,1.438,.351),paint)
    rod((s*2.189,8.771,2.504),(s*1.949,11.62,6.663),.146,yellow,10)
    rod((s*2.276,8.313,2.452),(s*2.172,9.4,5.34),.106,gold,10)
    rod((s*2.172,9.4,5.329),(s*2.002,11.464,6.543),.091,silver,8)
    rod((s*1.914,11.621,6.749),(s*1.211,11.643,6.374),.089,yellow,8)
    rod((s*2.222,11.621,6.694),(s*1.861,11.621,6.694),.221,gun)
box((0,11.618,6.696),(4.202,.326,.411),yellow,.041)
rod((0,8.158,3.462),(0,11.438,6.736),.026,black,7)
for x in (-.22,.22):rod((x,11.611,6.639),(x,11.611,6.034),.066,gun)
rod((-.25,11.614,6.15),(.25,11.614,6.15),.204,gun,16)
group('SampleLine',(0,11.617,6.031))
rod((0,11.617,6.031),(0,11.617,5.031),.026,black,8)
# The instrument origin is the top shackle rather than the mesh centroid.
group('WaterSampler',(0,11.617,4.432))
rod((0,11.617,4.432),(0,11.617,4.229),.06,gun,10)
for j in range(8):
    a=(j+.5)*tau/8;x=.54*sin(a);y=11.617+.54*cos(a)
    if j%2==0:rod((0,11.617,4.269),(x,y,3.896),.029,gun,7)
    rod((x,y,3.91),(x,y,2.48),.026,tube,8)
    a=j*tau/8
    xx=.371*sin(a);yy=11.617+.371*cos(a)
    # Flow-through chamber. The inlet and outlet seats are exactly a metre
    # apart. All sleeve profiles are annular, including the blue straps.
    def sleeve(z0,z1,ri,ro,m,n=20):
        lathe((xx,yy,0),(0,0,1),[(z0,ro-.003),(z0+.004,ro),(z1-.004,ro),
            (z1,ro-.003),(z1,ri),(z0,ri)],m,n,True,True)
    sleeve(2.691,3.689,.092,.112,hull)
    for z in (2.69,3.627):sleeve(z,z+.063,.11,.124,orange)
    for z in (2.69,3.674):sleeve(z,z+.016,.084,.114,gun)
    for z in (2.867,3.392):sleeve(z,z+.056,.111,.1165,blue,16)
    for z in (2.789,3.465):hoop((xx,yy,z),(0,0,1),.114,.013,paint,12,5)
for z in (3.913,3.659,2.664,2.512):hoop((0,11.617,z),(0,0,1),.547,.033,yellow,24,6)
rod((0,11.617,2.487),(0,11.617,3.774),.176,navy)
group('PressureHull')
# Stainless service ladder, gangway, capstan brakes, bridge deadlights.
group('PressureHull')
for s in (-1,1):
    # Safety mesh across the bow, windscreen defroster trim, and wiper pivots.
    for j in range(4):
        y=-5.81+j*.928
        x=(2.55+j*.103)*s
        rod((x,y,3.003),(x,y,3.673-.107*j),.019,tube,6)
    for y in (1.78,2.414):
        pipe([(2.426*s,y,2.296),(2.644*s,y,2.416),(2.644*s,y,4.226),(2.513*s,y,4.633),(2.422*s,y,4.864)],.029,zinc)
    for j in range(7):
        rod((s*2.65,1.794,2.413+j*.292),(s*2.65,2.409,2.413+j*.292),.025,tube,6)
    for y in (-3.46,-2.34,-1.166,-.181):
        rod((s*2.451,y,7.727),(s*2.714,y,7.697),.024,zinc,6)
        rod((s*2.707,y,7.715),(s*2.707,y,7.948),.017,tube,6)
    rod((s*2.712,-3.461,7.73),(s*2.712,-.18,7.73),.033,gun,7)
    rod((s*2.712,-3.461,7.94),(s*2.712,-.18,7.94),.031,tube,7)
    box((s*.716,-1.29,8.158),(1.27,1.47,.278),tube,.04)
    for j in range(9):box((s*.716,-1.834+.13*j,8.309),(1.013,.058,.051),gun,.013)
    # Davit pins, black lines and cradle to prevent the A-frame appearing unsupported.
    a=(s*2.195,8.638,2.628)
    rod((a[0]-.234,a[1],a[2]),(a[0]+.234,a[1],a[2]),.151,zinc,14)
    bolts((a[0]+s*.242,a[1],a[2]),(s,0,0),.103,5,.023,black)
    pipe([(s*2.218,8.638,2.69),(s*2.311,8.499,3.052),(s*2.353,8.877,4.009),(s*2.123,9.815,5.788),(s*1.96,11.168,6.379)],.042,paint)
    for j in range(5):
        at=(s*(2.156-.061*j),9.297+.426*j,3.263+.656*j)
        rod((at[0]-.146,at[1],at[2]),(at[0]+.146,at[1],at[2]),.026,gun,7)
    for y in (4.74,6.79):
        rod((s*2.761,y,2.193),(s*2.761,y,3.577),.038,tube,8)
        ellipsoid((s*2.761,y,3.64),(.079,.079,.11),lamp,9,5)
    # Fenders on the moored side are tied to the top rail.
    for y in (-2.871,.54,4.52,7.773):
        rod((s*2.992,y-.212,2.867),(s*3.077,y,1.926),.019,paint,6)
        hoop((s*3.077,y,1.964),(1,0,0),.072,.018,zinc,9,5)
    rod((s*2.207,10.367,4.787),(s*2.227,10.431,4.881),.119,gun,12)
    # Oil-free guide rollers at the bearing ends.
    hoop((s*2.13,11.617,6.68),(1,0,0),.161,.036,brass,13,5)
    # Stern service chain and life ring with retaining lines.
    hoop((s*1.621,9.99,2.608),(0,1,0),.276,.074,orange,24,7)
    hoop((s*1.621,9.993,2.608),(0,1,0),.376,.011,silver,24,5)
    for k in range(4):
        a=k*pi/2
        rod((s*1.621+.275*cos(a)-.053*sin(a),10.007,2.608+.275*sin(a)+.053*cos(a)),(s*1.621+.275*cos(a)+.053*sin(a),10.007,2.608+.275*sin(a)-.053*cos(a)),.076,hull,8)
    # Lower splash strip and weld beads at the stern, inboard of the water line.
    box((s*1.287,9.94,1.108),(2.563,.017,.019),tube,.005)
for j in range(6):
    x=(j-2.5)*.719
    rod((x-.03,-4.13,7.642),(x-.169,-4.211,7.297),.022,black,7)
    rod((x-.266,-4.244,7.366),(x+.161,-4.209,7.074),.016,gun,6)
    box((x,-4.164,7.626),(.117,.081,.074),silver,.012)
    box((x,-4.171,6.846),(.636,.028,.02),zinc,.008)
for j in range(8):
    x=.907+j*.129
    rod((x,8.692,2.203),(x,9.387,2.203),.036,gun,6)
# Extra sleeves and gears on the sample mooring winch.
pipe([(-.448,8.654,2.557),(-.446,9.401,2.737),(-.394,9.932,3.752),(-.282,10.997,5.448),(-.13,11.36,6.074)],.027,black)
for j in range(6):
    x=-.671+j*.273
    box((x,11.802,6.692),(.141,.052,.356),black,.01,.0)
label('A-01',(.854,11.814,6.711),.196,navy,(pi/2,0,pi))
group('WaterSampler')
for j in range(8):
    a=j*tau/8;x=.371*sin(a);y=11.617+.371*cos(a)
    # Bearings for both plunger rods, coaxial with the actual bores.
    for z in (2.546,3.805):
        lathe((x,y,z),(0,0,1),[(0,.033),(.005,.043),(.023,.043),
              (.029,.033),(.029,.017),(0,.017)],paint,14,True,True)
        hoop((x,y,z+.014),(0,0,1),.043,.0035,brass,14,4)
    # Cap springs, bottle IDs, vents and the water proof signal line are
    # modelled in the coordinates of the moving sampling array.
    u,v=sin(a),cos(a)
    for zz in (2.762,3.553):
        hoop((x,y,zz),(0,0,1),.113,.008,tube,14,4)
    for z,end in [(2.561,2.735),(3.82,3.643)]:
        rear=Vector((x-.132*u,y-.132*v,z))
        rod((x-.036*u,y-.036*v,z),rear,.009,zinc,7)
        rod(rear,(rear.x,rear.y,end),.009,tube,7)
        rod((rear.x,rear.y,end),(x-.112*u,y-.112*v,end),.012,gun,8)
    for k in (-1,1):
        px,py=x+.068*u+k*.089*v,y+.068*v-k*.089*u
        rod((px,py,2.719),(px,py,3.698),.009,tube,6)
        rod((px,py,3.569),(px,py,3.614),.016,gun,6)
    box((x+.111*u,y+.111*v,3.217),(.137,.014,.164),navy,.006,-a)
    label(str(j+1).zfill(2),(x+.123*u,y+.123*v,3.213),.081,white,(pi/2,0,pi-a))
    for j0 in range(5):
        span=.055 if j0%2==0 else .026
        box((x+.11*u-.031*v,y+.11*v+.031*u,2.978+.023*j0),(span,.011,.006),zinc,.002,-a)
    nozzle=Vector((x+.086*u,y+.086*v,2.738))
    rod(nozzle,nozzle+Vector((.047*u,.047*v,0)),.019,gun,9)
    rod(nozzle+Vector((.047*u,.047*v,.003)),nozzle+Vector((.047*u,.047*v,-.072)),.014,brass,7)
    rod((x+.117*u,y+.117*v,2.748),(x+.117*u,y+.117*v,2.813),.009,black,7)
    box((x+.117*u,y+.117*v,2.819),(.064,.023,.014),orange,.005,-a)
    rod((x-.052*u,y-.052*v,3.824),(x*.29,11.617+(y-11.617)*.29,3.989),.012,paint,6)
rod((0,11.617,3.724),(0,11.617,4.159),.105,gun,14)
hoop((0,11.617,4.267),(1,0,0),.118,.024,brass,18,6)
for j in range(8):
    a=tau*j/8
    u,v=sin(a),cos(a)
    gx,gy=sin(a+pi/8),cos(a+pi/8)
    for z in [2.544,3.611,3.864]:
        rod((.54*gx,11.617+.54*gy,z-.046),(.54*gx,11.617+.54*gy,z+.046),.038,zinc,9)
    pipe([(.066*u,11.617+.066*v,4.06),(.239*u,11.617+.239*v,4.023),(.327*u,11.617+.327*v,3.957),(.339*u,11.617+.339*v,3.825)],.009,black,6)
    rod((.167*gx,11.617+.167*gy,2.51),(.546*gx,11.617+.546*gy,2.51),.022,tube,6)
# Ganged release, independent per numbered bottle. Rest position is open.
# Grouping the 16 seal heads keeps a single dynamic WebGL vertex buffer.
# The .064 m stroke runs parallel to the bore. No hinge can hit another jar.
group('BottleValves',(0,11.617,4.432),'WaterSampler')
for j in range(8):
    a=tau*j/8;u,v=sin(a),cos(a)
    x=.371*u;y=11.617+.371*v
    for side,seat in [(1,3.69),(-1,2.69)]:
        p=(x,y,seat+side*.064);axis=(0,0,side)
        lathe(p,axis,[(.00045,.091),(.003,.098),(.009,.098),
            (.012,.089)],black,20)
        lathe(p,axis,[(.009,.101),(.012,.107),(.022,.107),
            (.027,.096),(.03,.071),(.034,.047)],yellow,20)
        lathe(p,axis,[(.033,.036),(.037,.033),(.04,.014),
            (.141,.013)],tube,12)
        hoop((x,y,p[2]+side*.026),axis,.082,.004,zinc,16,4)
        for bolt in range(4):
            b=tau*(bolt+.5)/4
            px,py=x+.063*sin(b),y+.063*cos(b)
            rod((px,py,p[2]+side*.028),(px,py,p[2]+side*.035),.0075,brass,6)
# Stationary propulsion gear is visible from below. The vessel is moored.
# Keep moving parts well inboard of the vertical sampling line at y=11.617.
group('Keelwork')
for s in [-1,1]:
    x=1.328*s
    rod((x,7.821,-1.04),(x,9.924,-1.186),.189,antifoul,18,.147)
    rod((x,9.88,-1.186),(x,10.389,-1.186),.106,zinc,18)
    rod((x,10.162,-1.186),(x,10.378,-1.186),.149,brass,20,.056)
    hoop((x,10.127,-1.186),(0,1,0),.678,.037,zinc,34,6)
    for n in range(4):
        t=n*tau/4+.39
        verts=[]
        for r,k,bend in [(.081,.563,.0),(.231,.481,.148),(.417,.374,.367),(.561,.219,.436),(.617,.074,.481)]:
            for f in [-1,1]:
                a=t+s*bend+f*k
                verts.append((x+r*cos(a),10.213+f*s*.074-r*.019,-1.186+r*sin(a)))
        blade=poly(verts,[(0,2,3,1),(2,4,5,3),(4,6,7,5),(6,8,9,7)],brass)
        blade.modifiers.new('Bronze section','SOLIDIFY').thickness=.019
    for n in range(3):
        a=n*tau/3+.42
        rod((x,9.968,-1.186),(x+.683*cos(a),10.087,-1.186+.683*sin(a)),.031,zinc,7)
    rod((x,9.93,-.239),(x,10.134,-.528),.053,antifoul,10)
    rod((x,9.95,-.299),(x,10.473,-.611),.081,antifoul,12)
    rod((x,10.467,-.594),(x,10.467,-1.594),.069,zinc,10)
    box((x,10.497,-1.228),(.067,.232,1.049),antifoul,.026,-s*.124)
    box((s*2.094,9.966,-.377),(.369,.073,.128),zinc,.014)
    for k in [-1,1]:
        rod((s*2.094+.122*k,9.996,-.377),(s*2.094+.122*k,10.027,-.377),.024,gun,6)
    for i in range(6):
        box((s*(.216+i*.078),9.957,-.635),(.037,.05,.273),gun,.011)
for z in (-.228,-.92):
    rod((-1.916,9.943,z),(1.916,9.943,z),.017,antifoul,7)
group('PressureHull')


export('ORBIT 01  /  Coastal research vessel','coast-ship',eye=(28.63,-37.513,16.41),focus=(0,0,4.67),lighting=2.741)
