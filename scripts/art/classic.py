"""Original Cycles stills for six investigation stations and three hands-on tasks."""
from subjects import *
from mathutils import Euler

def take(key,focus,eye,width):
    render('classic-'+key,1280,590,focus,eye,width,7.1)

def slab(x,y,w,d):
    for i in [-1,1]:
        for j in [-1,1]:disc((x+i*(w/2-.25),y+j*(d/2-.25),0),.147,.087,rubber)
    box((x,y,.157),(w,d,.235),graphite,.072);box((x,y,.233),(w-.014,d-.014,.166),silver,.051);box((x,y,.304),(w-.129,d-.139,.032),snow,.015)
    box((x-.302*w,y-d*.5-.004,.223),(.98,.011,.03),blue,.005)
    for i in [-1,1]:
        for j in [-1,1]:
            a=x+i*(w/2-.201);b=y+j*(d/2-.211);disc((a,b,.312),.065,.016,silver);disc((a,b,.328),.03,.003,navy,0,6)

def planets():
    center=Vector((-.926,0,1.753));m=mat('Earth globe','ffffff',.127,.427,0,.128)
    tree=m.node_tree;texture=tree.nodes.new('ShaderNodeTexImage');texture.image=bpy.data.images.load(os.path.abspath('public/assets/earth.jpg'))
    tree.links.new(texture.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color']);globe=ball(center,1.567,m);globe.rotation_euler=Euler((.025,-.26,-2.814))
    for radius in [2.13,3.782]:
        coords=[center+Vector((radius*cos(i*tau/200),radius*sin(i*tau/200),.192*radius*cos(i*tau/200))) for i in range(200)]
        wire(coords,.015 if radius>3 else .008,silver if radius>3 else ice,True)
    a=-.617;sat=center+Vector((3.782*cos(a),3.782*sin(a),.192*3.782*cos(a)))
    panel=mat('Silicon photovoltaic cells','134ed0',.4,.18)
    box(sat,(.737,.563,.604),gold,.035);box(sat+Vector((0,-.291,0)),(.639,.046,.517),silver,.035)
    for s in [-1,1]:
        X=sat.x+s*1.081;Y=sat.y;Z=sat.z
        cyl(sat,(X,Y,Z),.037,graphite);box((X,Y,Z),(.945,.074,.617),chrome,.009)
        for j in range(6):
            for k in [-1,1]:box((X+.15*(j-2.5),Y-.052,Z+k*.144),(.138,.025,.27),panel,.005)
    cyl(sat,sat+Vector((0,-.43,.019)),.18,navy);cyl(sat+Vector((0,-.412,.019)),sat+Vector((0,-.467,.019)),.155,ice);disc((sat.x,sat.y,sat.z+.301),.082,.154,silver);ball(sat+Vector((0,0,.463)),(.269,.269,.079),snow)
    take('planets',(.014,0,1.821),(4.91,-23.8,7.062),9.941)

def timekeeper():
    slab(0,0,5.17,1.936);pendulum(0,0,.322)
    for n in range(2):
        X=-2.012+n*.628;h=.672-n*.244;disc((X,-.398,.32),.271,h,gold);ring((X,-.398,.32+h*.851),.269,.021,graphite);ring((X,-.398,.32+h+.109),.118,.025,chrome,'y')
    for j in range(17):
        x=-1.04+.13*j;box((x,-.762,.333),(.014,.253 if j%4==0 else .127,.012),navy,0)
    take('pendulum',(.07,0,1.774),(6.355,-21.51,6.391),10.174)

def methane():
    center=Vector((.087,0,2.361));carbon=mat('Carbon','263e76',.47,.154)
    ball(center,.778,carbon);turn=Euler((.059,.224,.412)).to_matrix();tips=[];hydrogen=mat('White hydrogen','b9ceed',.609,.202)
    for dx,dy,dz in [(1,1,1),(1,-1,-1),(-1,1,-1),(-1,-1,1)]:
        ray=(turn@Vector((dx,dy,dz))).normalized();end=center+ray*1.959
        cyl(center,end,.137,silver);cyl(center+.719*ray,center+.892*ray,.177,blue);ball(end,.498,hydrogen);tips.append(end)
    for i,p in enumerate(tips):
        for q in tips[i+1:]:
            for j in range(13):cyl(p.lerp(q,j/13),p.lerp(q,(j+.47)/13),.013,ice,0,8)
    take('molecules',(.014,0,2.334),(1.318,-23,6.58),10.946)

def dilution():
    # The same quantity of solute, diluted by the water in the graduated cylinder.
    def beaker(x,y,r,h,fill,solution):
        lathe(x,y,0,[(0,0),(r-.07,0),(r,.078),(r,h-.082),(r+.047,h),(r+.053,h+.031),(r+.041,h+.062),(r-.021,h+.031),(r-.041,h-.072),(r-.04,.115),(r-.142,.071),(0,.071)],glass)
        lathe(x,y,0,[(0,.074),(r-.143,.074),(r-.043,.12),(r-.043,fill+.03),(r-.096,fill),(0,fill)],solution)
        for i in range(20):
            zz=.255+i*(h-.495)/19;width=.63 if i%5==0 else .274
            wire([(x+(r+.003)*sin(.075+j*width/27),y-(r+.003)*cos(.075+j*width/27),zz) for j in range(28)],.0095,ivory)
    beaker(-1.423,.09,.948,2.328,1.283,mat('Azure','0571ed',.044,.069,.712));beaker(1.234,.478,.479,3.559,2.993,liquid)
    disc((1.234,.478,0),.718,.117,chrome);ring((1.234,.478,.077),.705,.024,blue)
    flask(2.529,-.643,.001,.839)
    cyl((-.166,-1.022,.066),(2.931,-1.232,.066),.053,glass);ball((-.166,-1.022,.066),.057,glass)
    cyl((-.116,-1.025,.068),(-.937,-.973,.096),.101,blue);ring((-.111,-1.028,.065),.09,.018,chrome,'x')
    take('dilute',(.27,.08,1.706),(5.324,-22,6.535),11.449)

def throw(speed=False):
    slab(0,0,7.49,2.88)
    x=-3.251;disc((x,.311,.32),.31,.185,graphite);disc((x,.311,.477),.135,3.064,silver);disc((x,.311,3.478),.154,.144,blue)
    for j in range(14):box((x,.177,.698+j*.188),(.151 if not j%5 else .213,.024,.016),navy,0)
    box((-2.829,.164,3.103),(1.214,1.077,.404),navy,.071)
    box((-2.729,.132,3.198),(1.648,1.153,.188),blue,.065)
    for yy in [-.216,.389]:
        cyl((-3.417,yy,3.38),(-1.956,yy,3.38),.109,chrome);cyl((-2.364,yy,3.38),(-2.197,yy,3.38),.127,graphite)
    for j in range(44):
        X=-1.941+j*.116;box((X,-1.143,.324),(.018,.296 if j%5==0 else .146,.01),navy,0)
    for j in range(18):
        t=j/17;y=-.188;x=-1.893+4.694*t;z=3.381-2.798*t*t
        if j in [0,11,17]:ball((x,y,z),.218 if j in [11,17] else .172,gold)
        else:ball((x,y,z),.038,copper)
        if not speed:
            if j in [0,11,17]:ball((-1.893,.51,z),.219 if j in [11,17] else .16,blue)
            else:ball((-1.893,.51,z),.034,ice)
    if speed:
        for x in [-1.402,-.299]:
            for y in [-.771,.446]:
                box((x,y,1.937),(.157,.162,3.168),silver,.04);box((x,y,3.307),(.243,.277,.573),blue,.041)
            box((x,-.162,3.706),(.252,1.54,.153),graphite,.04)
        for r,m in [(.574,red),(.462,ivory),(.346,red),(.236,ivory),(.133,red)]:disc((2.802,-.188,.325+.02*(1-r)),r,.016,m,0)
    take('speed' if speed else 'projectile',(-.107,0,1.683),(4.8,-22,6.866) if speed else (-4.535,-23,6.21),11.016)

def bridge():
    slab(0,0,7.133,1.96)
    for sign in [-1,1]:
        y=sign*.292;box((0,y,1.548),(.474,.202,2.386),blue,.067);box((0,y,.427),(.994,.37,.163),graphite,.046)
        cyl((0,y,2.778),(0,1.74*y,2.778),.191,chrome)
    box((0,0,2.778),(6.498,.309,.418),silver,.036);cyl((0,-.577,2.778),(0,.577,2.778),.184,navy);cyl((0,-.637,2.778),(0,.609,2.778),.126,gold)
    for j in range(1,32):
        for s in [-1,1]:box((j*.1*s,-.157,2.896),(.014,.011,.169 if j%5==0 else .084),navy,0)
    for x,n,m in [(-1.569,3,gold),(2.351,2,blue)]:
        box((x,0,2.783),(.337,.462,.541),m,.047);ring((x,0,2.41),.119,.036,graphite,'y')
        cyl((x,0,2.321),(x,0,1.693),.031,graphite);disc((x,0,1.709),.133,.126,silver)
        for j in range(n):
            h=1.709-(j+1)*.307;disc((x,0,h),.459,.297,m,.036);ring((x,0,h+.062),.455,.016,chrome)
    take('lever',(0,0,1.556),(4.973,-21,5.501),9.574)

def optics():
    slab(0,0,6.797,2.019)
    z=2.194;radius=1.749;pts=[(radius*sin(i*pi/140-pi/2),z-radius*cos(i*pi/140-pi/2)) for i in range(141)]
    mesh=bpy.data.meshes.new('Acrylic block');n=len(pts);verts=[(x,y,h) for y in [-.197,.441] for x,h in pts];faces=[tuple(range(n)),tuple(reversed(range(n,n*2)))]
    for i in range(n):faces.append((i,i+n,(i+1)%n+n,(i+1)%n))
    mesh.from_pydata(verts,[],faces);body=bpy.data.objects.new('Semicircular prism',mesh);sc.collection.objects.link(body);finish(body,mat('Glass','76d2ff',.111,.095,.784),.027,False)
    box((0,.075,.396),(.813,.978,.158),graphite,.04)
    for sign in [-1,1]:
        box((sign*1.802,.127,1.207),(.164,.114,1.778),chrome,.025);box((sign*1.744,.09,2.136),(.258,.724,.138),blue,.035)
    for i in range(37):
        a=i*pi/36-pi/2;R=1.673
        cyl((R*sin(a),-.202,z-R*cos(a)),((R-(.181 if not i%3 else .087))*sin(a),-.203,z-(R-(.181 if not i%3 else .087))*cos(a)),.012,ivory,0,10)
    for j in range(22):
        h=.598+j*.142;cyl((0,-.283,h),(0,-.283,h+.062),.009,graphite,0,8)
    beam=mat('Laser','ff1e0a',.06,.22,0,.2,1.49)
    origin=Vector((0,-.286,z));a=radians(38);refracted=math.asin(1.5*sin(a));v=Vector((sin(a),0,cos(a)));u=Vector((sin(refracted),0,cos(refracted)))
    cyl(origin-v*1.918,origin,.035,beam);ball(origin,.072,beam);cyl(origin,origin+u*2.864,.04,beam)
    for k in [-1,1]:
        b=a if k<0 else refracted;wire([origin+Vector((k*.785*sin(b*i/50),-.006,k*.785*cos(b*i/50))) for i in range(51)],.023,gold)
    for r,q,m in [(2.095,1.837,graphite),(2.204,2.095,red)]:cyl(origin-r*v,origin-q*v,.153,m)
    take('bend',(0,0,1.509),(6.375,-21.123,4.716),9.514)

def voltage():
    slab(0,0,6.926,3.904)
    def text(p,txt,size,m,vert=True):
        font=bpy.data.curves.new('Markings','FONT');font.body=txt;font.size=size;font.align_x='CENTER';font.align_y='CENTER';font.extrude=.002
        obj=bpy.data.objects.new('Markings',font);sc.collection.objects.link(obj);obj.location=p
        if vert:obj.rotation_euler.x=pi/2
        finish(obj,m)
    box((-.273,.87,1.395),(4.238,1.563,2.154),silver,.124);box((-.273,.12,1.387),(4.164,.216,2.031),snow,.104)
    box((-.84,-.027,1.791),(2.432,.105,.914),navy,.061);text((-.889,-.086,1.794),'9.00 V',.646,cyan)
    X=1.061;Y=-.094;Z=1.732
    cyl((X,.004,Z),(X,-.223,Z),.434,graphite);cyl((X,-.211,Z),(X,-.28,Z),.384,chrome);cyl((X,-.28,Z),(X,-.295,Z),.337,blue);box((1.062,-.301,1.936),(.042,.006,.194),ivory,.003)
    for i in range(30):
        a=i*tau/30;x=X+.425*cos(a);z=Z+.425*sin(a);cyl((x,-.025,z),(x,-.189,z),.024,navy,.002,8)
    for j in range(9):box((1.849,.415+.117*j,1.458),(.015,.05,.796),navy,.006)
    for x,m in [(-1.811,red),(-1.198,rubber)]:
        cyl((x,.023,.857),(x,-.144,.857),.177,m);cyl((x,-.143,.857),(x,-.19,.857),.118,chrome)
    text((.14,-.007,.861),'0.60 A',.246,navy)
    for x,id,colors in [(-1.55,'10',[copper,rubber,rubber,gold]),(1.55,'5',[jade,rubber,gold,gold])]:
        y=-1.093;z=.899
        box((x,y,.402),(2.414,1.072,.163),snow,.052)
        for s in [-1,1]:
            disc((x+s*.998,y,.456),.117,.472,graphite);disc((x+s*.998,y,.887),.116,.124,chrome);cyl((x+s*.997,y,z),(x,y,z),.055,chrome)
        cyl((x-.708,y,z),(x+.708,y,z),.314,mat('Enamel','f3cc98',.23,.301),.08)
        for j,m in enumerate(colors):
            q=x+[-.468,-.232,-.017,.374][j];cyl((q,y,z),(q+.101,y,z),.318,m)
        text((x,y-.415,.488),id+' ohm',.143,navy,False)
    wire([(-1.811,-.171,.857),(-1.922,-.516,1.073),(-2.316,-.668,1.121),(-2.542,-.852,1.098),(-2.55,-1.093,.973)],.058,red)
    wire([(-.551,-1.093,.943),(-.373,-1.42,.803),(.041,-1.579,.712),(.402,-1.435,.792),(.551,-1.093,.941)],.06,blue)
    wire([(2.55,-1.093,.974),(2.814,-.639,1.132),(2.791,.022,.851),(2.268,.051,.562),(1.864,-.403,.419),(.081,-.51,.469),(-1.028,-.438,.493),(-1.198,-.19,.857)],.049,rubber)
    take('ohm',(-.028,0,1.211),(6.715,-22.856,8.267),10.309)

if __name__=='__main__':
    {'ohm':voltage,'bend':optics,'planets':planets,'pendulum':timekeeper,'molecules':methane,'dilute':dilution,'speed':lambda:throw(True),'projectile':throw,'lever':bridge}[sys.argv[-1]]()
