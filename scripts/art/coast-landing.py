"""XQ pier rescue point. Local Z=0 is the top of the timber walkway.
The walkway travels down -Y to the coast, with a 3.7 m clear aisle.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
enamel=finish('Marine enamel','e0e6df',.183,.286)
az=finish('Patrol blue','11445a',.317,.344)
strap=finish('Silver signal tape','f4efce',.319,.369)
orange2=finish('Buoyant foam','ed532a',.092,.473)
rope=finish('Dry braided flax','cfb878',.006,.84)
teak=finish('Oiled teak','976843',.035,.45)
jade=finish('Safety sea green','0c736d',.224,.341)
zinc=finish('Satin stainless','9faeb0',.836,.249)
led=finish('Path light','f5cf8d',.146,.24,1.36)
char=finish('Non-slip rubber','22313c',.042,.71)
# The rescue point is offset into an open rail bay. Its board turns 34 degrees
# towards visitors. The buoy is a single segmented ring with retroreflective
# strips, line keepers and curved perimeter rope.
ax,ay=-2.286,0
angle=.806
def point(x,y,z):
    return (ax+x*cos(angle)-y*sin(angle),ay+x*sin(angle)+y*cos(angle),z)
def plate(x,y,z,w,d,h,material,fillet=.008):
    return box(point(x,y,z),(w,d,h),material,fillet,angle)
def segment(a,b,r,m,n=8):
    return rod(point(*a),point(*b),r,m,n)
for x in [-.283,.283]:
    segment((x,.044,0),(x,.044,1.472),.03,zinc,12)
    plate(x,.044,.021,.146,.178,.04,az,.014)
    for k in [-1,1]:
        segment((x+.046*k,.044,.04),(x+.046*k,.044,.055),.013,zinc,6)
    plate(x,.045,1.477,.058,.06,.071,black,.008)
plate(0,.0,1.021,.774,.063,1.044,enamel,.023)
plate(0,-.036,1.032,.737,.021,1.004,az,.011)
plate(0,-.049,1.428,.697,.009,.139,jade,.004)
label('RESCUE',point(0,-.057,1.431),.077,enamel,(pi/2,0,angle))
plate(0,-.069,.542,.45,.112,.072,gun,.011)
for k in [-1,1]:
    plate(k*.219,-.123,.627,.052,.178,.109,zinc,.019)
    segment((k*.22,-.207,.581),(k*.22,-.207,.763),.019,orange,9)
    for z in [.59,1.485]:
        segment((k*.321,-.048,z),(k*.321,-.061,z),.014,zinc,7)
def arc(a,b,r,t,m,n):
    verts=[];faces=[]
    for j in range(n+1):
        ang=a+(b-a)*j/n
        for k in range(10):
            u=k*tau/10
            radius=r+cos(u)*t
            verts.append(point(radius*cos(ang),-.134+sin(u)*t,.974+radius*sin(ang)))
            if j:
                f=(j-1)*10+k;g=(j-1)*10+(k+1)%10
                faces.append((f,g,g+10,f+10))
    poly(verts,faces,m,True)
arc(0,tau,.267,.075,orange2,60)
for k in range(4):
    a=k*pi/2+pi/4
    arc(a-.132,a+.132,.267,.0778,strap,6)
    arc(a-.142,a-.119,.267,.0785,char,2)
    arc(a+.119,a+.142,.267,.0785,char,2)
    pts=[]
    for j in range(17):
        u=j/16;t=a+pi*.5*u
        r=.339+.045*sin(pi*u)**2
        pts.append(point(r*cos(t),-.144-.041*sin(pi*u),.974+r*sin(t)-.009*sin(pi*u)))
    pipe(pts,.0118,rope,7)
    segment((.315*cos(a),-.145,.974+.315*sin(a)),(.352*cos(a),-.145,.974+.352*sin(a)),.019,strap)
# A real left-handed coil on two cleats with three tied-off turns.
for k in [-1,1]:
    segment((k*.12,0,.419),(k*.12,-.101,.419),.017,zinc)
    segment((k*.12,-.101,.419),(k*.12,-.101,.463),.017,zinc)
for j in range(5):
    pts=[]
    for k in range(26):
        t=tau*k/25
        pts.append(point((.154+.007*j)*cos(t),-.08-.012*j,.265+(.138+.011*j)*sin(t)))
    pipe(pts,.0096,rope,5)
# Low starboard workbench, two tubular support frames with slatted seat.
for y in [-.591,.591]:
    for x in [2.052,2.43]:
        box((x,y,.038),(.131,.139,.073),gun,.012)
        rod((x,y,.052),(x,y,.446),.031,zinc,10)
        bolts((x,y,.074),(0,0,1),.048,4,.009,black)
    rod((2.052,y,.399),(2.43,y,.399),.028,zinc,10)
    pipe([(2.42,y,.262),(2.465,y,.451),(2.525,y,.726),(2.542,y,.843)],.024,zinc)
for j in range(5):
    box((2.043+j*.091,.0,.45),(.084,1.492,.037),teak,.012)
    for k in [-1,1]:rod((2.043+j*.091,k*.593,.461),(2.043+j*.091,k*.593,.472),.009,gun,6)
for j in range(2):
    slat=box((2.444+.024*j,0,.659+j*.112),(.042,1.493,.099),teak,.01)
    slat.rotation_euler.y=.201
# Double bollards and fenders on the outside channel.
for s in [-1,1]:
    x=s*2.69
    box((x,.577,.017),(.223,.517,.032),gun,.009)
    for k in [-1,1]:
        y=.577+k*.14
        rod((x,y,.029),(x,y,.193),.062,az,12,.073)
        rod((x,y,.188),(x,y,.23),.09,zinc,14)
        rod((x,y,.083),(x,y,.115),.072,strap,14)
    box((x,.577,.168),(.067,.52,.059),az,.012)
    box((s*2.853,.81,-.463),(.14,.51,.881),zinc,.024)
    lathe((s*2.963,.81,-1.26),(0,0,1),[(-.803,.094),(-.729,.167),(.736,.167),(.833,.128)],char,16)
    for z in [-1.883,-1.21,-.543]:hoop((s*2.963,.81,z),(0,0,1),.168,.021,gun,16,5)
    for j in range(4):
        hoop((s*2.963,.81,-.886-.106*j),(0,0,1),.168,.016,gold,18,5)
    for k in [-1,1]:
        pipe([(x,.577+k*.12,.164),(s*2.904,.683+k*.173,.02),(s*2.995,.81+k*.127,-.332),(s*2.971,.81,-.549)],.017,rope,6)
# Recessed deck channels and non-slip striped transition strip in the next bay.
for s in [-1,1]:
    x=s*2.321
    box((x,1.864,.003),(.192,1.927,.006),char,.002)
    for k in [-1,1]:
        box((x+.09*k,1.864,.009),(.012,1.93,.011),zinc,.0015)
    for j in range(29):
        y=.937+j*.066
        box((x,y,.009),(.169,.046,.012),gun,.003)
        box((x-.064*s,y,.016),(.018,.036,.004),strap,.001)
    # A twin casting holds the two thin light pipes at ankle height.
    for j in range(2):
        x0=s*(2.431+.069*j)
        box((x0,2.997,.008),(.044,.277,.015),az,.004)
        box((x0,3.004,.021),(.027,.199,.012),led,.003)
for k in [-1,1]:
    box((k*1.139,-2.236,.004),(2.266,.126,.008),zinc,.002)
    for v in [-.036,.0,.036]:
        box((k*1.139,-2.236+v,.009),(2.263,.016,.002),char,.001)
    for j in range(8):
        x0=k*(.08+j*.3)
        rod((x0,-2.216,.007),(x0,-2.216,.012),.012,gun,6)
export('Landing pier  /  rescue equipment','coast-landing',eye=(-.44,-4.251,1.593),focus=(ax,-.151,.926),lighting=1.1)
