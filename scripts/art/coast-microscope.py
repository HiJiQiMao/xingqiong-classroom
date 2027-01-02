import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
# L01. The optical axis passes through (0,-.125). The slide carriage,
# coarse/fine focus and revolving objectives each have their own datum.
ivory=finish('Satin ivory enamel','e9ede9',.21,.249)
nickel=finish('Nickel objective','c6d0dc',.822,.168)
dark=finish('Anodised blue-black stage','13253a',.446,.284)
pearl=finish('Brushed aluminium','899cae',.682,.276)
focus=finish('Polymer knurl','203040',.088,.588)
iris=finish('Cold light iris','eeeeff',.06,.125,2.7)
slide=finish('Specimen slide','94deda',.022,.143)
optic=finish('Violet antireflection glass','24395a',.619,.065)
specimen=finish('Mounted film','a8bf4f',.119,.533)
cerulean=finish('Blue 40x','0071d8',.267,.237)
lemon=finish('Yellow 10x','ffc12f',.19,.26)
poppy=finish('Red 4x','e63c30',.193,.292)
matte=finish('Matte diffuser','f0f7fa',.073,.407)
zaxis=(0,0,1)
xaxis=(1,0,0)
cy=-.125
# A cast body with a continuous filleted profile. Each section defines
# its own footprint. Taper and setbacks are visible from every angle.
def cast(sections,material):
    verts=[];faces=[]
    for z,y,hw,hd,r in sections:
        for k,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
            for j in range(8):
                a=(k+j/7)*pi*.5
                verts.append(((hw-r)*sx+r*cos(a),y+(hd-r)*sy+r*sin(a),z))
    for j in range(len(sections)-1):
        for i in range(32):
            u=j*32+i;v=j*32+(i+1)%32
            faces.append((u,v,v+32,u+32))
    faces.extend([tuple(reversed(range(32))),tuple(range(len(verts)-32,len(verts)))])
    o=poly(verts,faces,material)
    for p in o.data.polygons[-2:]:p.use_smooth=False

def fluted(center,direction,a,b,r,n,material):
    # Extruded ridges form the grip, not a printed repeat pattern.
    u,v,d=frame(direction);p=Vector(center)
    verts=[];faces=[]
    for h in (a,b):
        for i in range(n*4):
            k=tau*i/(n*4)
            verts.append(tuple(p+d*h+(cos(k)*u+sin(k)*v)*r*(1. if i%4<2 else .95)))
    for i in range(n*4):
        j=(i+1)%(n*4)
        faces.append((i,j,j+4*n,i+4*n))
    poly(verts,faces,material,False)

for sign in (-1,1):
    for foot in (-1,1):
        p=(sign*.24,foot*.276,.002)
        lathe(p,zaxis,[(0,.029),(.004,.034),(.022,.035),(.027,.029)],black,18)
cast([(.019,0,.296,.348,.074),(.027,0,.316,.361,.073),(.037,0,.318,.362,.073),(.048,0,.317,.361,.073)],dark)
cast([(.045,0,.316,.36,.071),(.049,0,.324,.368,.074),(.066,0,.322,.367,.073),(.078,.006,.315,.357,.061),(.094,.021,.29,.327,.059),(.097,.022,.281,.32,.058)],ivory)
cast([(.097,.028,.249,.284,.068),(.101,.028,.232,.271,.071)],pearl)
box((0,-.367,.06),(.247,.009,.03),dark,.004)
label('ORBIT     /     OPTICS   L01',(0,-.373,.06),.0178,ivory)
for s in [-1,1]:
    for k in range(8):
        box((s*.249,-.269+k*.014,.098),(.033,.007,.003),dark,.001)
    rod((s*.253,-.3,.087),(s*.253,-.3,.096),.0083,nickel,12)
# LED base, phase ring, illumination selector and dimmer.
lathe((0,cy,.098),zaxis,[(0,.127),(.028,.119),(.033,.099),(.062,.095),(.073,.09)],dark,52)
hoop((0,cy,.128),zaxis,.107,.004,silver,44)
for j in range(3):hoop((0,cy,.139+.007*j),zaxis,.097,.0023,pearl,44)
rod((0,cy,.17),(0,cy,.174),.076,iris,44)
hoop((0,cy,.17),zaxis,.083,.0065,nickel,48)
for i in range(23):
    a=i*.127+.166
    x,y=.128*cos(a),cy-.128*sin(a)
    box((x,y,.103),(.007,.002,.001),dark,0,a*-1)
lathe((.177,-.221,.1),zaxis,[(0,.031),(.007,.034),(.013,.028),(.037,.029),(.042,.023)],dark,28)
fluted((.177,-.221,.1),zaxis,.014,.036,.031,24,black)
box((.177,-.237,.142),(.003,.012,.001),white,0)
rod((-.167,-.226,.1),(-.167,-.226,.112),.022,black,28)
rod((-.167,-.226,.112),(-.167,-.226,.115),.014,green,24)
# Rear yoke and enclosed linear guide.
cast([(.098,.201,.149,.137,.046),(.132,.214,.138,.132,.045),(.215,.233,.118,.128,.04),(.347,.268,.103,.103,.041),
      (.504,.261,.097,.089,.037),(.584,.237,.093,.086,.031),(.668,.188,.09,.093,.033),(.707,.119,.089,.122,.034),
      (.751,.063,.104,.158,.045),(.779,.062,.104,.148,.042),(.791,.062,.091,.138,.04)],ivory)
box((0,.14,.384),(.134,.056,.272),pearl,.012)
for s in (-1,1):
    box((s*.041,.108,.384),(.016,.012,.251),dark,.003)
    box((s*.041,.099,.384),(.009,.008,.245),silver,.003)
for j in range(25):
    box((0,.11,.281+j*.0085),(.032,.007,.004),black,.001)
# Shaft and end stops stay fixed, focus dials rotate on the X axis.
for s in [-1,1]:
    p=(0,.232,.26)
    lathe(p,(s,0,0),[(.092,.091),(.113,.095),(.136,.092),(.142,.084)],dark,44)
    rod((.14*s,.232,.26),(.19*s,.232,.26),.046,gun,28)
    box((s*.122,.142,.26),(.012,.035,.005),orange,.002)
group('FocusWheel',(0,.232,.26))
for s in [-1,1]:
    d=(s,0,0)
    lathe(p,d,[(.149,.086),(.156,.094),(.212,.094),(.222,.084),(.222,.054),(.225,.053)],black,56)
    fluted(p,d,.159,.201,.098,55,focus)
    lathe(p,d,[(.203,.095),(.214,.094),(.219,.091)],pearl,56)
    lathe(p,d,[(.219,.048),(.236,.046),(.271,.045),(.275,.041)],dark,40)
    fluted(p,d,.237,.269,.048,34,focus)
    hoop((.275*s,.232,.26),d,.036,.0021,nickel,32)
    rod((.275*s,.232,.26),(.278*s,.232,.26),.031,paint,32)
    for j in range(40):
        a=tau*j/40
        c=(s*.216,.232+.091*cos(a),.26+.091*sin(a))
        rod(c,(s*.217,.232+.086*cos(a),.26+.086*sin(a)),.0016 if j%5 else .0027,black,5)
    box((s*.279,.25,.26),(.002,.014,.003),white,.001)
group('PressureHull')
# Trinocular head and two folding eye tubes.
lathe((0,-.037,.617),zaxis,[(0,.103),(.012,.119),(.025,.12),(.034,.109)],dark,48)
lathe((0,-.037,.649),zaxis,[(0,.118),(.021,.133),(.096,.133),(.142,.116),(.158,.092)],ivory,48)
hoop((0,-.037,.675),zaxis,.134,.0032,pearl,46)
hoop((0,-.037,.75),zaxis,.132,.0052,paint,46)
box((0,-.159,.726),(.153,.036,.068),dark,.014)
label('ORBIT',(0,-.179,.726),.031,ivory)
lathe((0,-.011,.792),zaxis,[(0,.062),(.014,.064),(.101,.054),(.126,.058),(.14,.053)],dark,36)
hoop((0,-.011,.892),zaxis,.054,.004,silver,36)
rod((0,-.011,.931),(0,-.011,.937),.052,black,36)
box((0,-.115,.797),(.238,.139,.091),ivory,.041)
group('Eyepieces',(0,-.138,.807))
for side in [-1,1]:
    d=Vector((side*.084,-.73,.679)).normalized()
    p=Vector((side*.069,-.138,.807))
    lathe(p,d,[(-.017,.058),(.022,.064),(.063,.058),(.068,.052),(.144,.052),(.153,.047)],pearl,38)
    rod(p+.076*d,p+.148*d,.054,dark,38)
    lathe(p,d,[(.147,.05),(.154,.058),(.171,.058),(.175,.05),(.206,.051),(.213,.059),(.234,.058),(.241,.053),(.24,.044),(.226,.044)],black,42)
    fluted(p,d,.154,.171,.06,38,focus)
    hoop(p+.148*d,d,.054,.0038,nickel,36)
    hoop(p+.2*d,d,.052,.0023,ivory,38)
    lathe(p,d,[(.225,.039),(.23,.038),(.235,.029),(.238,.019),(.239,.002)],optic,38)
    # Engraved index on the diopter ring.
    rod(p+.185*d+Vector((0,-.036,-.036)),p+.195*d+Vector((0,-.036,-.036)),.0023,matte,6)
# Three objectives, any one detents over the illuminator with 120° travel.
group('Nosepiece',(0,-.037,.586))
lathe((0,-.037,.586),zaxis,[(-.025,.129),(-.014,.144),(.011,.144),(.019,.129),(.025,.094),(.03,.092)],dark,61)
fluted((0,-.037,.586),zaxis,-.012,.01,.147,66,focus)
hoop((0,-.037,.604),zaxis,.127,.003,nickel,48)
for i,(power,length,band) in enumerate([(4,.105,poppy),(10,.124,lemon),(40,.149,cerulean)]):
    a=-i*tau/3
    x=.088*sin(a);y=-.037-.088*cos(a);p=Vector((x,y,.565))
    d=(0,0,-1)
    lathe(p,d,[(0,.037),(.006,.042),(.019,.042),(.024,.039),(.036,.036),(length-.036,.036),(length-.029,.03),(length-.009,.027),(length-.003,.019),(length,.018)],nickel,40)
    hoop(p+Vector((0,0,-.008)),zaxis,.042,.0027,black,36)
    hoop(p+Vector((0,0,-.023)),zaxis,.039,.002,black,36)
    lathe(p,d,[(length-.054,.0377),(length-.04,.0377)],band,40)
    rod((x,y,.565-length),(x,y,.563-length),.0145,optic,28)
    hoop((x,y,.566-length),zaxis,.017,.0017,black,28)
    label(str(power)+'x',(x+.0356*sin(a),y-.0356*cos(a),.523),.013,black,(pi/2,0,a))
    rod((.036*sin(a),-.037-.036*cos(a),.559),(.036*sin(a),-.037-.036*cos(a),.564),.0051,pearl,8)

# Four-part apertured stage, translating on the focus guide.
group('Stage',(0,cy,.347))
box((0,.076,.326),(.148,.045,.079),gun,.009)
for side in [-1,1]:
    box((side*.173,cy,.343),(.185,.385,.038),dark,.007)
    box((0,cy+.136*side,.343),(.163,.113,.038),dark,.005)
    box((side*.263,cy,.342),(.012,.343,.027),pearl,.003)
lathe((0,cy,.329),zaxis,[(-.062,.062),(-.052,.079),(-.036,.082),(-.004,.084),(.024,.078),(.027,.063),(.018,.056),(-.024,.056),(-.044,.047),(-.062,.047)],black,36,True,True)
hoop((0,cy,.292),zaxis,.08,.0042,pearl,44)
rod((0,cy,.343),(0,cy,.35),.052,iris,42)
rod((.067,cy,.302),(.17,cy-.089,.302),.004,pearl,9)
rod((.152,cy-.073,.302),(.188,cy-.104,.302),.009,dark,12)
box((0,.006,.367),(.469,.041,.014),pearl,.002)
box((0,.02,.377),(.439,.005,.006),dark,.001)
for i in range(55):
    box(((i-27)*.0074,.001,.3755),(.0017,.018 if i%5==2 else .009,.001),dark,0)
box((-.18,.01,.38),(.064,.035,.009),paint,.003)
box((-.18,.005,.386),(.002,.019,.001),orange,0)
for side in [-1,1]:
    box((side*.211,-.066,.38),(.014,.14,.014),silver,.005)
    box((side*.191,-.136,.38),(.049,.013,.014),silver,.004)
    rod((side*.21,.001,.376),(side*.21,.001,.392),.012,black,11)
    rod((side*.21,.001,.392),(side*.21,.001,.395),.008,nickel,8)
    box((side*.21,.001,.396),(.012,.002,.001),dark,0)
    rod((side*.208,cy+.133,.323),(side*.208,cy+.133,.256),.025,dark,30)
    fluted((side*.208,cy+.133,.26),zaxis,.003,.04,.0265,25,black)
box((0,cy,.367),(.387,.134,.008),slide,.001)
box((0,cy,.373),(.118,.098,.003),slide,.0008)
box((.155,cy,.373),(.07,.129,.003),ivory,.0008)
label('L01',(.155,cy,.376),.024,dark,(0,0,pi/2))
ellipsoid((0,cy,.371),(.038,.031,.002),specimen,21,6)
export('L01 / Objective turret and focusing microscope','coast-microscope',eye=(1.722,-2.316,1.192),focus=(0,0,.482),lighting=.68)
