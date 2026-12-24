"""Orthographic set pieces for the maths investigations. Run from the repo root
using bpy 4.5, Pillow and a scene (bank, bay, court). One scene per process.
The bank is exactly y=266 and the two beacons are at 30 and 150 degrees.
"""
from landforms import *
from PIL import ImageOps

random.seed(951)
limestone = mat('White stone','fffbec',.04,.5)
meadow = mat('Grass','b6d995',.02,.72)
sand = mat('Foreshore','f9dbac',.03,.65)
timber = mat('Jetty','ac6743',0,.57)
rails = mat('Matte brass','d39242',.67,.29)
marble = mat('Porcelain','fafaff',.16,.29)
glasswall = mat('Reflected sky','9ddbe6',.19,.34,.05,.39)
waterline = mat('Terrace pool','55c6d1',.16,.17,.13,.4)


def lights(center, delta):
    sc.render.resolution_x = 1800
    sc.render.resolution_y = 1040
    bpy.ops.object.camera_add(location=Vector(center)+Vector(delta))
    camera = sc.camera = bpy.context.object
    aim(camera, center)
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = 9
    lamp((-5, -3, 8), center, 4.4, 730, 'fff8ed', 6)
    lamp((3, 1, 6), center, 4, 310, 'e0f1ff', 3)
    lamp((-3, 3, 4), center, 3, 255, 'f1fffe', 5)
    bpy.ops.object.light_add(type='SUN', location=(-6, 6, 7))
    sun = bpy.context.object
    sun.data.angle = .11
    sun.data.energy = 1.72
    aim(sun, (0, 0, 0))


def export():
    for m, (v, f) in clouds.items():
        mesh('Scattered details',v,f,m)
    path=stage_dir/('math-'+scene+'.png')
    sc.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)
    image=Image.open(path).convert('RGBA')
    image=ImageEnhance.Color(image).enhance(1.14)
    image=ImageEnhance.Contrast(image).enhance(1.07)
    dest=destination/('math-'+scene+'.webp')
    image.save(dest,'WEBP',quality=95,alpha_quality=100,method=6)
    print('SET',scene,dest.stat().st_size,flush=True)


def jetty(x,y,k=1):
    for a in [-.075,.075]:
        box((x+a*k,y-k*.251,-.015),(.016*k,.55*k,.04),timber,.003)
    for j in range(18):
        box((x,y-k*j*.03,.01),(.191*k,.028*k,.022),[timber,rocks[2],rocks[3]][j%3],.002)
    for dx in [-.094,.094]:
        for dy in [.07,.32,.48]:disc((x+dx*k,y-k*dy,-.19),.018*k,.245,timber,.004,10)


def skiff(x,y,angle,paint):
    for i,(s,m) in enumerate([(1,paint),(.86,limestone),(.78,timber)]):
        pebble(x,y,.07,.002,.002,m)
        points=[(x+s*(.12*cos(j*tau/22)*cos(angle)-.046*sin(j*tau/22)*sin(angle)),
                 y+s*(.12*cos(j*tau/22)*sin(angle)+.046*sin(j*tau/22)*cos(angle))) for j in range(22)]
        plate('Canoe',points,.035+i*.008,.012,m,.003)
    for j in [-.04,.04]:
        seat=box((x+cos(angle)*j,y+sin(angle)*j,.08),(.024,.08,.01),limestone,.002)
        seat.rotation_euler.z=angle


def bank():
    lights((0,0,0),(0,0,12))
    box((0,1.45,-.11),(9.5,3.02,.18),meadow,.004)
    box((0,.006,-.02),(9.6,.13,.06),sand,.005)
    box((0,.174,-.018),(9.7,.081,.044),limestone,.002)
    for i in range(86):
        box((-4.55+i*.108,-.031,.016),(.106,.056,.018),[limestone,chalk,rocks[3],chalk][i%4],.003)
    for i in range(400):
        x=R(-4.67,4.67);y=R(.20,2.79)
        lane=abs(y-(2.46-.12*cos(x*1.5)))
        if lane<.14:continue
        canopy=max(0,(abs(x)-3.22)*1.2,y-1.86,.35-y)
        if canopy<.4 and random.random()>.085:continue
        tree(x,y,-.05,R(.136,.31)+.11*min(1,canopy),random.random()<.48)
    for j in range(4):
        path=[(x,2.46-.12*cos(x*1.5)+j*.021,-.014) for x in [i*.06-4.6 for i in range(160)]]
        wire(path,.023,limestone)
    for x,y,k in [(-4.03,.38,.5),(3.76,.78,.59),(4.13,1.03,.58),(-2.21,2.33,.53),(-1.96,2.3,.45)]:
        hut(x,y,-.017,k)
    for i in range(5000):
        x=R(-4.6,4.6);y=R(.24,2.41)
        if 2.42-y-.12*cos(1.5*x)<.04:continue
        cone(x,y,-.026,.008,R(.013,.034),random.choice([soil[1],soil[2],meadow,meadow,meadow]),4)
    for x,k in [(-4.15,1.34),(-3.78,.88),(3.49,1.18),(4.27,1.86)]:jetty(x,.054,k)
    skiff(3.715,-.38,1.47,red);skiff(-3.976,-.42,1.79,blue);skiff(3.94,-.65,.94,jade)
    export()


def island(u,v,r,depth=.12,wooded=True):
    x,y=(u-450)*.01,(260-v)*.01
    n=88
    def ringpts(rr):
        return [(x+rr*cos(tau*i/n)*rho[i],y+rr*sin(tau*i/n)*rho[i]*.87) for i in range(n)]
    rho=[1+.17*flake(3.16*cos(tau*i/n),3.16*sin(tau*i/n)) for i in range(n)]
    plate('Shallows',ringpts(r*1.12),-.08,.051,foam,.015)
    plate('Beach',ringpts(r),-.055,.07,sand,.01)
    plate('Bedrock',ringpts(r*.87),.009,depth,rocks[7],.021)
    if wooded:
        plate('Grass',ringpts(r*.8),depth-.003,.025,meadow,.012)
    for i in range(50):
        a=R(0,tau);rr=R(.76,1.16)*r
        pebble(x+rr*cos(a),y+.87*rr*sin(a),0,R(.034,.13)*r,R(.012,.087),random.choice(rocks[5:]+[chalk]))
    if wooded:
        for i in range(round(300*r*r)):
            a=R(0,tau);rr=R(.09,.76)*r
            tree(x+rr*cos(a),y+.87*rr*sin(a),depth,R(.095,.267),i%3==0)


def bay():
    lights((0,0,0),(0,0,11))
    for u,v,r in [(-5,265,.99),(71,346,.61),(126,402,.19),(223,28,.274),(287,3,.174),
                  (602,308,.279),(650,317,.341),(481,506,.376),(503,461,.167),(148,128,.40),(558,127,.395)]:
        island(u,v,r)
    jetty(-3.48,-.73,.65);skiff(-3.36,-.784,.98,red)
    for i in range(9):
        island(R(520,617),R(356,452),R(.046,.125),.046,False)
    export()


def court():
    # Water level at y=398. The coordinate grid is drawn later, at the exact scale of the jet.
    slope=.123
    target=(0,0,1.38*sqrt(1+slope*slope))
    lights(target,(0,-10,10*slope))
    box((0,2,-.19),(11,9,.32),limestone,.02)
    box((0,0,-.033),(11,3.76,.052),waterline,.018)
    for side in [-1,1]:
        box((0,side*1.93,.008),(11,.136,.114),marble,.012)
        box((0,side*1.864,.018),(11,.017,.061),rails,.009)
    for i in range(-11,12):
        box((i*.47,-2.56,-.013),(.467,1.13,.092),marble,.006)
    for side in (-1,1):
        # Curved pergola with a ribbed soffit.
        for i in range(13):
            x=side*(2.59+.188*i);h=1.79+.271*cos(2.46*x)
            box((x,3.63,1.04),(.176,.073,2.05),glasswall,.009)
            box((x,3.644,1.033),(.014,.151,2.028),marble,.003)
            box((x,3.16,h),(.197,1.59,.1),marble,.026)
            box((x,3.116,h-.068),(.059,1.48,.044),timber,.01)
            if i%4==0:disc((x,2.56,-.03),.068,h,marble,.011,28)
        for j in range(47):
            x=side*R(1.52,5.31);y=R(3.94,5.31)
            tree(x,y,-.077,R(1.28,2.6),False)
        for j in range(21):
            x=side*R(2.22,5.29);y=R(1.98,2.42)
            tree(x,y,-.06,R(.28,.77),False)
    box((0,3.86,.16),(10,.62,.4),marble,.05)
    for j in range(105):
        x=R(-5,5);y=R(3.68,4.24)
        pebble(x,y,.44,R(.086,.22),R(.12,.38),random.choice(leaves))
    for j in range(11):
        disc((-.88+.18*j,4.61,0),.068,1.65+cos(j*.63)*.28,marble,.023,24)
    export()


if __name__=='__main__':
    {'bank':bank,'bay':bay,'court':court}[scene]()
