"""Transparent stills for the home page. One subject per Blender 4.5 process.

The three wide stills show the story or apparatus behind each quick start.
Smaller instruments show the specific question at the start of each chapter.
Run from the project root. See scripts/art/README.md for examples.
"""
from atelier import *
from itertools import product, combinations

sky = mat('Ocean enamel', '2179f0', .35, .20, 0, .5)
peach = mat('Coral anodised', 'ff5728', .27, .24, 0, .45)
sun = mat('Golden lacquer', 'ffbb22', .23, .22, 0, .42)
azure_glass = overlay('Clear aqua', '43bafe', .24, .1, .12)
peacock = mat('Peacock', '0095a8', .34, .21, 0, .5)
flash = mat('Satin aluminium', 'dfe9f7', .66, .22)
port = mat('Camera', '084591', .32, .09, 0, .68)


def take(name, center, eye, frame, aspect=1, pixels=560):
    shoot('desk-' + name, center, eye, frame,
          int(os.getenv('DESK_SIZE', str(pixels))), aspect)


def compare():
    """Equal arrows and different loads on two low-friction tracks."""
    for lane, weight in enumerate([1, 4]):
        y = 1.02 * (2 * lane - 1)
        tint = [sky, peach][lane]
        x = [.575, -.62][lane]
        for yy in [y-.41, y+.41]:
            box((0, yy, .06), (4.75,.17,.12), graphite, .034)
            box((0, yy, .15), (4.78,.12,.082), flash, .022)
        for end in [-2.21,2.21]:
            box((end,y,0),(.23,1.27,.26),navy,.07)
            for h in [-.49,.49]:
                disc((end,y+h,.125),.071,.027,silver,.01,12)
        for j in [-1,1]:
            for k in [-1,1]:
                X, Y = x + .52*j, y + .41*k
                cyl((X,Y-.075,.41),(X,Y+.075,.41),.23,rubber,.025)
                cyl((X,Y-.087,.41),(X,Y+.087,.41),.169,flash,.012)
                cyl((X,Y-.098,.41),(X,Y+.098,.41),.105,navy,.013)
                cyl((X,Y-.12,.41),(X,Y+.12,.41),.053,gold,.009,8)
        box((x,y,.69),(1.7,1.05,.35),tint,.094)
        box((x,y-.523,.725),(1.21,.01,.034),snow,.007)
        box((x,y,.902),(1.47,.909,.116),snow,.043)
        for j in [-1,1]:
            box((x+.868*j,y,.666),(.081,.853,.203),navy,.031)
        for j in range(weight):
            z=.964+j*.155
            disc((x,y,z),.395,.148,gold,.019)
            ring((x,y,z+.052),.392,.013,copper)
            disc((x,y,z+.15),.114,.012,navy,.004)
        disc((x,y,.967),.061,.155*weight+.083,flash)
        arrow = Vector((x+.16,y,1.15+.155*weight))
        cyl(arrow,arrow+Vector((.87,0,0)),.044,red)
        cyl(arrow+Vector((.84,0,0)),arrow+Vector((1.18,0,0)),.147,red,.009,50,.003)
    take('compare',(0,0,.98),(5,-10,6.5),6.32,.79,728)


def predict():
    from optical_bench import sub
    sub(expose=False)
    pivot(list(sc.objects), (0,0,0), (.16,-.22,-.44))
    bubble = mat('Water bubble','b2edff',.09,.09,.65,.54)
    for x,y,z,r in [(-1.96,-.3,.69,.14),(-2.32,.01,.92,.076),(-2.26,.22,1.44,.212),
                    (1.5,-.69,1.4,.102),(1.24,-.59,1.67,.066),(1.53,-.36,1.98,.15),
                    (2.05,-.17,-.75,.10),(1.76,-.23,-.95,.057)]:
        ball((x,y,z),r,bubble)
        bead((x-.33*r,y-.70*r,z+.56*r),r*.2,ivory)
    take('predict',(-.1,0,.39),(2,-13,3),5.74,.83,732)


def read():
    # Reuse the exact bee and blossom sculptures from A Dusty Visitor.
    from unittest.mock import patch
    with patch.object(sys,'argv',['story.py','8','1']):
        import story
    story.bee(-.11,0,.573,.92,-.59,.07)
    story.flower(.71,-.232,-.438,.688,story.chalk,tilt=.77,rot=-.17)
    story.flower(-.398,.053,-.567,.413,story.pale,tilt=1,rot=.08)
    for x,y,z,r in [(-1.16,0,.26,.065),(-1.32,.1,.42,.095),(1.187,.03,.355,.055),(.998,0,.228,.046)]:
        bead((x,y,z),r,sun)
    take('read',(-.02,0,.41),(2,-13,2.66),3.38,.92,722)


def sine():
    p=Vector((-.83,0,0))
    ring(p,.87,.075,sky,'x')
    ring(p,.975,.019,silver,'x')
    for j in range(24):
        a=tau*j/24
        v=Vector((0,cos(a),sin(a)))
        cyl(p+.90*v,p+(1.07 if j%3==0 else .975)*v,.02 if j%3==0 else .011,navy,0,12)
    cyl(p,p+Vector((2.53,0,0)),.023,silver)
    first=p+Vector((0,0,.87))
    cyl(p,first,.047,copper)
    ball(p,.124,gold)
    ball(first,.144,sun)
    def point(t):return p+Vector((.4+t*2.09,0,.87*cos(t*tau)))
    wire([point(t/159) for t in range(160)],.075,indigo)
    cyl(first,point(0),.026,gold)
    for i in range(13):
        v=point(i/12)
        if abs(v.z)>.05:cyl((v.x,0,0),v,.013,ice,.001,16)
        if i%3==0:ball(v,.096,sun)
    take('sine',(.16,0,.03),(7,-10,4.4),3.53)


def section():
    # x+y+z=0 intersects the twelve edges of [-1,1]^3 in a regular hexagon.
    vertices=list(product((-1,1),repeat=3))
    for a,b in combinations(vertices,2):
        if sum(x!=y for x,y in zip(a,b))==1:
            cyl(a,b,.039,peacock)
    for v in vertices:ball(v,.075,chrome)
    box((0,0,0),(1.971,1.971,1.971),overlay('Glass walls','4cdfd6',.115,.06,.1),.035)
    cut=[(1,-1,0),(1,0,-1),(0,1,-1),(-1,1,0),(-1,0,1),(0,-1,1)]
    mesh('Cross-section',cut,[tuple(range(6))],overlay('Turquoise plane','21c4bc',.85,.27,.2))
    wire(cut,.035,sun,True)
    for p in cut:ball(p,.071,peach)
    take('section',(0,0,0),(9,3.1,5.6),3.95)


def flight():
    for x in [-1.18,1.18]:
        box((x,0,-.145),(.24,.729,.19),navy,.06)
    box((0,0,0),(3.09,.871,.14),flash,.042)
    box((0,0,.082),(3.045,.816,.065),sky,.018)
    for j in range(23):
        box((-1.418+j*.128,-.306,.118),(.016,.18 if j%5==0 else .09,.01),ivory,.003)
    disc((-1.203,.1,.10),.192,.161,graphite)
    disc((-1.203,.1,.18),.078,2.067,silver)
    disc((-1.203,.1,2.175),.139,.149,navy)
    box((-.923,.04,2.226),(.832,.493,.197),sky,.052)
    box((-.795,.03,2.337),(.148,.563,.091),gold,.026)
    def point(t,launch):return (-.354+1.688*t*launch,0,2.24-1.95*t*t)
    for launch,tint in [(False,sky),(True,peach)]:
        for j in range(1,21):
            if not launch and j<7:continue
            bead(point(j/20,launch),.043 if j%4==0 else .029,tint)
        ball(point(.664,launch),.178,tint)
        ring(point(.664,launch),.179,.008,chrome)
    ball(point(0,True),.114,gold)
    take('flight',(0,0,1.104),(3.7,-11,3.6),3.74)


def reaction():
    bowl = overlay('Graduated glass','87ceee',.13,.11,.085)
    solution=overlay('Copper sulphate','028fef',.32,.12,.11)
    lathe(0,0,0,[(0,0),(.85,0),(.926,.032),(.96,.139),(.96,2.27),(.93,2.27),(.93,.16),(.83,.107),(0,.107)],bowl)
    ring((0,0,2.27),.96,.041,azure)
    ring((0,0,.077),.925,.034,ice)
    disc((0,0,.12),.925,1.32,solution,.055)
    ring((0,0,1.44),.914,.022,ice)
    for n in range(10):
        theta=-1.984
        arc=[(.967*cos(theta+j*.037),.967*sin(theta+j*.037),.387+n*.181) for j in range(10 if n%2 else 5)]
        wire(arc,.016,ivory if n<6 else peacock)
    plate=box((.17,.02,1.52),(.676,.132,2.61),flash,.057)
    plate.rotation_euler[1]=.30
    patina = mat('Deposited copper','d95828',.39,.31)
    for j in range(163):
        x=random.uniform(-.29,.29);z=random.uniform(-1.24,-.17)
        pt=Vector((x,-.066,z));pt.rotate(plate.rotation_euler)
        bead(plate.location+pt,random.uniform(.047,.115),[copper,patina][j%2],12)
    take('reaction',(0,0,1.33),(2.2,-12,4.92),3.43)


def satellite():
    # A foil-wrapped bus, a parabolic dish and two arrays of silicon cells.
    panel=mat('Photovoltaic','10449d',.37,.25,0,.53)
    foil=mat('Polyimide','ed9b20',.67,.25)
    box((0,0,0),(.786,.87,.89),foil,.043)
    for s in [-1,1]:
        box((0,s*.461,0),(.91,.104,.982),flash,.03)
        X=1.19*s
        cyl((0,0,0),(X,0,0),.046,graphite)
        box((X,0,0),(1.157,.097,.853),silver,.024)
        for j in range(5):
            for k in range(3):
                x=X+.217*(j-2);z=(k-1)*.268
                box((x,-.07,z),(.207,.041,.251),panel,.009)
                for u in [-.054,.054]:box((x+u,-.093,z),(.007,.009,.242),ice,.002)
    cyl((0,-.466,0),(0,-.653,0),.312,navy)
    cyl((0,-.63,0),(0,-.704,0),.259,chrome)
    ball((0,-.697,0),(.2,.044,.2),port)
    disc((0,0,.45),.072,.307,graphite)
    lathe(0,0,.707,[(0,-.04),(.21,-.01),(.353,.077),(.34,.108),(.194,.054),(0,.023)],snow)
    disc((0,0,.723),.021,.238,flash);ball((0,0,.96),.045,sun)
    pivot(list(sc.objects),(0,0,0),(.061,-.54,.253))
    orbit=[(1.56*cos(a),1.4*sin(a),.58*cos(a)-.12) for a in [tau*i/160 for i in range(160)]]
    wire(orbit,.014,ice,True)
    for j in (11,65,139):bead(orbit[j],.044,sun)
    take('satellite',(0,0,.085),(2.4,-10,3.61),4.28)


if __name__=='__main__':
    scenes=(compare,predict,read,sine,section,flight,reaction,satellite)
    {f.__name__:f for f in scenes}[sys.argv[-1]]()
