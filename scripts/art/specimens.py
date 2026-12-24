"""A library of original, isolated chemistry objects. Uses atelier.py.

    python scripts/art/specimens.py permanganate
    python scripts/art/specimens.py --list

The atlas is a visual key, never the source of a reading. Generic particles,
annotations and quantities are drawn live in the lesson on top of the optics.
"""
from atelier import *
from random import uniform as u, random as random_unit

porcelain=mat('White ceramic','e9f0fb',.16,.2)
brushed=mat('Brushed metal','9caaba',.84,.29)
pyrex=mat('Pyrex','c9f2ff',.025,.07,.982,.49)
blueglass=mat('Flint','8db9dc',.1,.152,.79,.46)
magma=mat('Warm light','ff9a18',.06,.24,0,.3,1.52)
graphene=mat('Carbon black','161d30',.31,.41)

# A specimen rack, lit consistently so metal, powder and transparent solutions read at a distance.
minerals={
 'permanganate':('3b134f','needle',.52), 'oxide-mix':('1e372e','crumb',.1),
 'marble':('ded7c2','stone',.012), 'cupric':('191d23','crumb',.17),
 'red-copper':('e67740','crumb',.68), 'sulfur':('f5cf27','stone',.07),
 'salt':('e0eef7','cubic',.02), 'soda':('e5edf1','crumb',.02),
 'bicarbonate':('f8f7f2','powder',0), 'pale-peroxide':('efe0a2','crumb',.07),
 'coal':('202b3a','stone',.3), 'clinker':('544c48','stone',.03),
 'nitrate':('d8ecf9','needle',.05), 'lime':('fbfbef','powder',.02),
 'rust':('bd4f24','crumb',.1), 'sulfate':('1789e1','cubic',.12),
}
metals={'zinc':('8b9fb7','chip'),'iron':('586473','nail'),'magnesium':('dce2ef','coil'),
 'copper':('ed8746','coil'),'sodium':('b3c3ce','block'),'alloy':('8d9cab','block')}
solutions={'water':'c7e9fa','clear':'e5f5ff','wine':'97165c','scarlet':'ef3f55','indigo':'4221b8','amethyst':'83289a',
 'straw':'eba432','copper-water':'017df3','ferrous':'94d3aa','ferric':'d77f0f','litmus':'7754d4',
 'alkaline':'1a7deb','milk':'ecf2f6','tea':'b26023','blue-gel':'168ce4','chloride':'c0edcf'}


def dish():
    lathe(0,0,0,[(0,0),(.74,0),(.82,.025),(.94,.093),(1.04,.196),(1.05,.233),(1.024,.257),(.98,.233),(.883,.125),(.73,.066),(0,.065)],pyrex)
    ring((0,0,.235),1.03,.024,blueglass)
    ring((0,0,.024),.795,.014,silver)


def crystals(tint,shape,metal):
    # A pile has a solid centre, larger euhedral crystals, fines and isolated fragments.
    dish()
    opaque=shape in ('stone','crumb','powder')
    main=mat('Grains',tint,metal,.55 if opaque else .28,0 if opaque else .12,.14)
    shade=mat('Grains in shadow',tuple(v*.71 for v in col(tint)[:3])+(1,),metal,.54 if opaque else .24)
    size={'stone':.186,'crumb':.046,'powder':.024,'needle':.054,'cubic':.068}[shape]
    if shape!='stone':
        bead((0,0,.079),(.69,.65,.375),main,28)
    vs=[];faces=[];M=[]
    count={'stone':34,'crumb':830,'powder':3150,'needle':450,'cubic':344}[shape]
    for j in range(count):
        a=j*2.39996;d=sqrt((j+.5)/count)*(.68 if shape=='stone' else .819)
        x=d*cos(a);y=d*sin(a);z=.087+.38*sqrt(max(0,1-(d/.699)**2))
        r=size*u(.46,1.23)*(1 if d<.69 else .51)
        if shape=='stone':z=.105+.27*max(0,1-d/.73)+u(-.05,.077)
        z=max(.08+r*.5,z+u(-r*.23,r*.34))
        if shape=='stone':
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(x,y,z))
            obj=bpy.context.object
            obj.scale=(r,r*u(.73,1.42),r*u(.74,1.15))
            for vertex in obj.data.vertices:vertex.co*=u(.82,1.13)
            finish(obj,main if j%3 else shade,.012,False)
            continue
        n={'crumb':5,'needle':4,'cubic':4,'powder':3}[shape]
        h=r*(2.85 if shape=='needle' else .74)
        transform=Euler((u(-1.1,1.12),u(-1.12,1.12),a)).to_matrix()
        origin=Vector((x,y,z));start=len(vs)
        for side in (-1,1):
            for k in range(n):
                q=tau*k/n
                s=r if shape in ('needle','cubic') else r*u(.6,1.15)
                vs.append(origin+transform@Vector((cos(q)*s,sin(q)*s,side*h)))
        faces.extend([tuple(start+i for i in reversed(range(n))),tuple(start+n+i for i in range(n))])
        for k in range(n):
            b=start+k;c=start+(k+1)%n;faces.append((b,c,c+n,b+n))
        M.extend([int(random_unit()<.23)]*(n+2))
    if vs:
        ob=mesh('Crystals',vs,faces,main,.003 if shape in ('needle','cubic') else 0)
        ob.data.materials.append(shade)
        for idx,face in zip(M,ob.data.polygons):face.material_index=idx


def strip(tint,shape):
    m=mat('Element',tint,.94,.266,0,.26)
    if shape=='coil':
        N=278;coords=[]
        for j in range(N):
            r=.24+.506*(j/N);a=j/N*tau*3.15
            x=r*cos(a);y=r*sin(a)
            for z in [0,.49]:coords.append((x,y,z+.05*sin(.31*a)))
        body=mesh('Ribbon',coords,[(j*2,j*2+2,j*2+3,j*2+1) for j in range(N-1)],m,smooth=True)
        body.modifiers.new('Thickness','SOLIDIFY').thickness=.032
        bevel=body.modifiers.new('Edge glint','BEVEL');bevel.width=.008;bevel.segments=3
        for k in (0,1):wire([coords[j*2+k] for j in range(N)],.012,m)
    if shape=='chip':
        for k in range(43):
            r=.652*sqrt(k/42);a=k*2.39
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(r*cos(a),r*sin(a),.375-r*.39+u(-.08,.077)))
            obj=bpy.context.object;obj.scale=(u(.114,.226),u(.09,.15),u(.059,.145))
            obj.rotation_euler=Euler((u(0,1),u(0,1),a))
            for v in obj.data.vertices:v.co*=u(.74,1.18)
            finish(obj,m,.017,False)
    if shape=='nail':
        for j in range(3):
            start=Vector((-.824,.27*(j-1),.022*j));axis=Vector((1,.16*j-.188,.04*j)).normalized()
            cyl(start,start+axis*1.37,.071,m,.007)
            cyl(start-.02*axis,start+.038*axis,.143,m,.018)
            cyl(start+axis*1.362,start+axis*1.643,.073,m,0,20,.002)
            for k in range(5):cyl(start+axis*(.125+k*.03),start+axis*(.138+k*.03),.074,graphite,.002,24)
    if shape=='block':
        for x,y,z,s,angle in [(-.29,-.16,.345,.67,.24),(.35,.14,.28,.524,-.13),(.03,.21,.896,.492,-.33)]:
            o=box((x,y,z),(s,s,s),m,.034);o.rotation_euler[2]=angle


def solution(key):
    tint=solutions[key]
    base=mat('Sample',tint,.012,.114,.09 if key in ['blue-gel','milk'] else .61,.33)
    # A short analytical beaker. Graduation marks have no numbers as the volumes are illustrative.
    lathe(0,0,0,[(0,0),(.632,0),(.686,.032),(.716,.105),(.716,1.592),(.739,1.632),(.747,1.66),(.741,1.682),(.715,1.688),(.679,1.64),(.675,.111),(.603,.077),(0,.077)],pyrex)
    ring((0,0,1.658),.724,.021,blueglass)
    lathe(0,0,0,[(0,.08),(.606,.08),(.674,.117),(.674,1.039),(.651,1.002),(0,1.002)],base)
    for j in range(11):
        h=.243+j*.115
        wire([(.721*sin(.81-k*.02),-.721*cos(.81-k*.02),h) for k in range(21 if j%5==0 else 11)],.009,porcelain)
    for j in range(22):
        d=u(.32,.611);a=j*2.397;bead((d*cos(a),d*sin(a),u(.13,.968)),u(.008,.025),glass,14)
    if key in ('milk','blue-gel'):
        for j in range(26):
            d=u(.1,.54);a=j*2.397;bead((d*cos(a),d*sin(a),u(.14,.38)),u(.034,.115),porcelain if key=='milk' else ice,12)


if __name__=='__main__':
    key=sys.argv[-1]
    if key=='--list':print(','.join([*minerals,*metals,*solutions]));sys.exit(0)
    if key in minerals:
        crystals(*minerals[key]);shoot('sample-'+key,(0,0,.145),(1.7,-8,5.56),2.37,496,.81)
    elif key in metals:
        strip(*metals[key]);shoot('sample-'+key,(0,0,.324),(2.2,-7,4.75),2.33,456)
    elif key in solutions:
        solution(key);shoot('sample-'+key,(0,0,.838),(2.2,-9,2.7),2.165,456)
    else:raise KeyError(key)
