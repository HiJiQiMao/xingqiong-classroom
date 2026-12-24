"""Six pocket-size exhibits for the subject index. One subject per Blender process."""
from atelier import *

cobalt=mat('Cerulean','0858ed',.48,.20,0,.44)
plum=mat('Anodised periwinkle','7263f3',.42,.235,0,.48)
teal=mat('Enamel','06b7a1',.27,.23,0,.46)
orange=mat('Gloss','ff621a',.35,.24,0,.3)
pearl=mat('Pearl white','eaf0ff',.24,.23,0,.36)
sun=mat('Solar','ffb82e',.3,.255,0,.5)


def physics():
    # Three nested orthogonal gimbals, trunnions and a gold flywheel.
    for rank,(r,tint,axis) in enumerate([(1.36,cobalt,'y'),(1.08,ice,'x'),(.805,chrome,'z')]):
        ring((0,0,0),r,.098,tint,axis)
        if rank==0:
            for q in (-.073,.073):ring((0,q,0),r,.027,silver,axis)
            for j in range(32):
                a=tau*j/32
                cyl(((r-.047)*cos(a),-.092,(r-.047)*sin(a)),((r+(.058 if j%4==0 else .016))*cos(a),-.092,(r+(.058 if j%4==0 else .016))*sin(a)),.011 if j%4 else .018,ivory,.002,12)
        for s in (-1,1):
            v=Vector([(0,0,s),(0,s,0),(s,0,0)][rank])
            cyl(v*(r-.3),v*(r+.095),.085,graphite,.015,28)
            cyl(v*(r+.064),v*(r+.125),.118,gold,.022,32)
    disc((0,0,-.95),.072,1.90,chrome)
    for z in (-.809,.79):disc((0,0,z),.13,.084,rubber)
    lathe(0,0,0,[(0,-.31),(.16,-.31),(.19,-.19),(.59,-.18),(.67,-.125),(.67,.125),(.59,.18),(.18,.19),(.16,.31),(0,.31)],gold)
    ring((0,0,0),.674,.029,copper)
    for s in (-1,1):ring((0,0,s*.18),.52,.016,navy)
    pivot(list(sc.objects),(0,0,0),(.22,-.56,.54))
    shoot('exhibit-physics',(0,0,0),(.4,-8,1.25),3.43,620)


def chemistry():
    # Emerald glass, separate liquid meniscus, ceramic graduations and bubbles.
    flask=mat('Laboratory glass','b7efff',.025,.061,.97,.38)
    dye=mat('Malachite','009e91',0,.11,.49,.5)
    lathe(0,0,0,[(0,0),(.925,0),(1.014,.052),(1.049,.124),(1.026,.25),(.38,1.55),(.33,1.69),(.33,2.32),(.387,2.37),(.386,2.436),(.34,2.48),(.289,2.436),(.29,1.701),(.329,1.54),(.978,.229),(.974,.116),(.896,.078),(0,.078)],flask)
    lathe(0,0,0,[(0,.08),(.89,.08),(.961,.115),(.973,.209),(.595,.999),(.56,.975),(0,.975)],dye)
    ring((0,0,2.37),.344,.039,teal)
    ring((0,0,.155),1.002,.029,teal)
    for j in range(11):
        h=.3+j*.113
        r=1.026-.495*(h-.25)
        wire([(r*sin(.18+.015*k),-r*cos(.18+.015*k),h) for k in range(-10,22 if j%2==0 else 11)],.016,ivory)
    for j in range(26):
        z=random.uniform(.18,.94);r=random.uniform(.02,.82-.36*z);a=j*2.4
        bead((r*cos(a),r*sin(a),z),random.uniform(.013,.049),glass)
    for pos,r,m in [((.72,.22,1.48),.23,teal),((.95,.17,1.97),.103,ice),((-.86,.1,1.61),.127,glass),((-.72,-.09,2.01),.179,jade),((-.54,-.01,2.33),.066,blue)]:ball(pos,r,m)
    pivot(list(sc.objects),(0,0,1.2),(.04,.224,-.06))
    shoot('exhibit-chem',(0,0,1.2),(2,-10,3.2),3.125,615)


def biology():
    # Paired rails and paired bases, polished like a teaching model.
    chains=[[],[]]
    for j in range(20):
        theta=j*tau/10.5+.53
        h=.152*(j-9.5)
        for i in range(2):
            a=theta+i*pi;v=Vector((cos(a),sin(a),0))
            q=Vector((0,0,h));node=q+.583*v
            chains[i].append(node)
            bead(node,.112,[teal,cobalt][i],28)
            cyl(q+v*.022,q+v*.561,.056,[(sun,plum),(ice,orange)][j%2][i],.024,24)
    for j,points in enumerate(chains):
        cv=bpy.data.curves.new('Spine','CURVE');cv.dimensions='3D';cv.bevel_depth=.067;cv.bevel_resolution=5
        path=cv.splines.new('BEZIER');path.bezier_points.add(len(points)-1)
        for node,coord in zip(path.bezier_points,points):node.co=coord;node.handle_left_type=node.handle_right_type='AUTO'
        item=bpy.data.objects.new('Spine',cv);sc.collection.objects.link(item);finish(item,[teal,blue][j])
    pivot(list(sc.objects),(0,0,0),(.35,.815,-.05))
    shoot('exhibit-bio',(0,0,0),(0,-10,0),3.47,632)


def mathematics():
    # A closed trefoil drawn with four fine isoparametric curves on the tube.
    def trefoil(u):
        return ((sin(u)+2*sin(2*u))*.46,(cos(u)-2*cos(2*u))*.46,-sin(3*u)*.43)
    twisted_tube('Trefoil',trefoil,.254,plum,400,56,[(i,.008 if i%7 else .012,pearl if i%7 else gold) for i in (0,3,6,14,17,20,28,31,34,42,45,48)])
    for j in range(3):
        a=tau*j/3+pi/3
        ball(trefoil(a),.295,gold)
    pivot(list(sc.objects),(0,0,0),(.12,0,-.38))
    shoot('exhibit-math',(0,.08,0),(1,-4,11),3.8,656)


def geology():
    # A little section of an alpine valley, with a meandering stream cut through it.
    from mathutils.noise import noise
    colors=['35415b','8e6145','c6905c','e2b775','548e52','459753','50af65','92c573','527f77','879899','c3cacc','f2f6ff']
    strata=[mat('Stratum',hex_code,.04,.68) for hex_code in colors]
    water=mat('Glacial water','1cbee1',.19,.165,.13,.41)
    pine=mat('Spruce','076156',.07,.38); spruce=mat('Spruce tips','309d66',.05,.39)
    valley=lambda y:.21*sin(4.2*y)-.17*y+.12
    def height(x,y):
        d=abs(x-valley(y))
        ground=.027+.112*d+.06*sin(5*x+2*y)
        rock=0
        for u,v,high,slope in [(-.53,.43,1.55,1.84),(-.88,.22,.94,1.14),(.49,.73,1.2,1.42),(.87,.26,.94,1.54),(-.7,-.59,.56,1.33)]:
            rock=max(rock,high-slope*sqrt((x-u)**2+(y-v)**2))
        f=sum(noise(Vector((3*x*2**j,3*y*2**j,5.13)))*.16/2**j for j in range(4))
        bank=min(1,max(0,(d-.08)*3))
        return -.096+min(1,max(0,(d-.05)*13))*(.19+max(ground,rock+f)*bank)
    n=64
    grid=[(i/n*2-1,j/n*2-1) for j in range(n+1) for i in range(n+1)]
    coords=[(x,y,height(x,y)) for x,y in grid]
    faces=[]
    for j in range(n):
        for i in range(n):
            a=i+j*(n+1);b=a+1;d=a+n+1;c=d+1
            faces.extend([(a,b,d),(b,c,d)] if (i+j)%2 else [(a,b,c),(a,c,d)])
    item=mesh('Valley',coords,faces,None)
    for m in strata:item.data.materials.append(m)
    for face in item.data.polygons:
        z=face.center.z+.028*random.random()
        face.material_index=11 if z>1.24 or z>.94 and face.normal.z>.65 else 10 if z>1.06 else 9 if z>.79 else 8 if z>.55 else 7 if z>.43 else 6 if z>.19 else 5
    border=list(range(n))+[k*(n+1)+n for k in range(n)]+list(range((n+1)**2-1,n*(n+1),-1))+[k*(n+1) for k in range(n,0,-1)]
    def band(i,k):
        x,y,z=coords[border[k]]
        return x,y, z if i==4 else -.74+.16*i+.046*sin(x*3-y*6+.3*i)
    for i in range(4):
        ringlength=len(border)
        mesh('Bedrock',[band(i+j,k) for j in (0,1) for k in range(ringlength)],[(k,(k+1)%ringlength,(k+1)%ringlength+ringlength,ringlength+k) for k in range(ringlength)],strata[i])
    # Limit the lake surface to the cut channel to avoid a coplanar sheet across the rock face.
    banks=[(-1+2*q/n) for q in range(n+1)]
    mesh('River',[(valley(v)+s*.117,v,0) for v in banks for s in (-1,1)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],water)
    for v in [-1,1]:
        mesh('River cut',[(valley(v)+s*.117,v,h) for h in (0,-.102) for s in (-1,1)],[(0,1,3,2)],water)
    box((0,0,-.784),(2.01,2.01,.032),graphite,.012)
    for idx in range(62):
        x=random.uniform(-.94,.95);y=random.uniform(-.94,.95);z=height(x,y)
        if not .13<z<.47:continue
        size=random.uniform(.066,.143)
        cyl((x,y,z-.046),(x,y,z+size*1.9),size*.62,pine,.002,9,.002)
        cyl((x,y,z+size*.75),(x,y,z+size*2.2),size*.485,spruce,.002,9,.001)
    shoot('exhibit-geo',(0,0,.36),(4.3,-8.4,4.65),3.58,672)


def english():
    linen=mat('Book cloth','d53e28',.04,.49);cover=mat('Book foil','fb653a',.25,.34)
    paper=mat('Cotton paper','ffefd3',0,.49);whitepaper=mat('Vellum','fff9ef',.02,.32)
    text_ink=mat('Ink','677fa6',.05,.52)
    # Bound pages. Each leaf is ruled along the spine and curves toward the fore edge.
    def xy(j,s,u,y):
        return s*(.018+1.26*u),y,.15+.032*j+(.116+.032*j)*sin(pi*.84*u)+u*.026*j
    for s in (-1,1):
        box((s*.69,0,.1),(1.382,1.94,.14),linen,.058)
        box((s*.683,0,.161),(1.302,1.86,.083),cover,.035)
        for j in range(8):
            points=[xy(j,s,i/48,y) for i in range(49) for y in (-.88,.88)]
            faces=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(48)]
            leaf=mesh('Page',points,faces,whitepaper if j==7 else paper,smooth=True)
            thick=leaf.modifiers.new('Paper','SOLIDIFY');thick.thickness=.026
        for row in range(10):
            start=6 if row!=0 else 13;end=42 if row!=9 else 29
            line=[Vector(xy(7,s,i/48,.602-row*.134))+Vector((0,0,.035)) for i in range(start,end)]
            wire(line,.012 if row!=0 else .035,text_ink if row else cobalt)
    cyl((0,-.955,.146),(0,.95,.146),.131,cover,.015)
    ring((0,-.931,.141),.132,.022,gold,'y')
    # A stitched crimson marker.
    plate('Bookmark',[(-.462,-1.14),(-.392,-1.04),(-.31,-1.14),(-.31,-.796),(-.462,-.796)],.739,.017,red,.005)
    # A folded paper aeroplane leaving the book.
    tip=Vector((.32,.91,1.83));x=Vector((.922,-.317,.22));y=Vector((.305,.92,.238))
    for s,m in [(-1,ice),(1,cobalt)]:
        wing=mesh('Folded wing',[tip,tip-1.08*y+x*s*.69,tip-.94*y+.08*s*x,tip-1.084*y-Vector((0,0,.285))],[(0,1,2),(0,2,3)],m)
        wing.modifiers.new('Card','SOLIDIFY').thickness=.024
    def arc(a):return (.32-.29*a-.56*sin(a*pi),-.07+.12*a-.27*sin(pi*a),1.62-.84*a)
    for j in range(7):wire([arc(j/7+k/85) for k in range(7)],.018,gold)
    shoot('exhibit-english',(0,0,.85),(4.8,-10,6.98),3.83,684)


if __name__=='__main__':
    {'physics':physics,'chem':chemistry,'bio':biology,'math':mathematics,'geo':geology,'english':english}[sys.argv[-1]]()
