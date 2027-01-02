"""Read-only geometry tests. Entry point: node scripts/art/inspect-gallery.mjs /path/to/blender."""
import bpy,json,sys,math
from pathlib import Path
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
folder=Path(sys.argv[sys.argv.index('--')+1])
data=json.loads((folder/'atlas-inspection.json').read_text(encoding='utf-8'))
def open_file(model):
    bpy.ops.wm.open_mainfile(filepath=str(folder/('coast-'+model+'.blend')),load_ui=False)
    return bpy.data.objects
def collision(obj,matrix,epsilon=.00001):
    verts=[matrix@v.co for v in obj.data.vertices]
    assert all(math.isfinite(n) for p in verts for n in p)
    assert obj.data.color_attributes.active_color is not None
    return BVHTree.FromPolygons(verts,[tuple(poly.vertices) for poly in obj.data.polygons],epsilon=epsilon)
def clearance(shape,point):
    return shape.find_nearest(Vector(point))[3]
obj=open_file('landing')['PressureHull']
origin=9.92+9.5*(39.15-9.92)/15
landing=collision(obj,obj.matrix_world)
rescue=[v.co for v in obj.data.vertices if v.co.z>.035]
walk=min(abs(p.x) for p in rescue)
assert walk>1.61,walk
doorGap=99
p=data['portal']
for x,y,z,latch in data['passage']:
    assert clearance(landing,(x,origin-z,y-3.5))>.9
    if abs(z-p['z'])<.37:
        doorGap=min(doorGap,p['rest']+p['stroke']*latch-p['stile']-p['rail']/2-abs(x))
assert doorGap>1.8
print('walk',len(data['passage']),'min aisle width %.3f m, half opening %.3f m'%(walk*2,doorGap))
objects=open_file('atlas')
base=objects['PressureHull']
shell=collision(base,base.matrix_world)
centre=Vector((0,0,3.605))
radius=clearance(shell,centre)
print('globe-to-hardware spacing %.4f m'%(radius-2.34))
assert radius>=2.36
console=objects['AtlasConsole']
units={}
for desk in data['desks']:
    x,z,yaw=desk['x'],desk['z'],desk['yaw']
    matrix=Matrix.Translation((x,-z-.91,0)) @ Matrix.Rotation(yaw,4,'Z') @ Matrix.Diagonal(Vector((.831 if desk['near'] else 1.,1,1,1)))
    kiosk=collision(console,matrix)
    for name,that in units.items():
        assert not kiosk.overlap(that),(desk['id'],name)
    assert not kiosk.overlap(shell),desk['id']
    assert clearance(kiosk,centre)>2.73
    units[desk['id']]=kiosk
units['meridian']=shell
stand,rod=objects['SolarBench'],objects['Gnomon200']
x,y,z=data['site']
frame=Matrix.Translation((x,-z-.91,y-3.49))
assert abs(rod.location.z-1.082)<.00001
assert abs(max(v.co.z for v in rod.data.vertices)-.20)<.00001
bench=collision(stand,frame,0.0)
# A flat lathed ceramic cap has vertices only on its perimeter. Probe the
# measuring surface from the spindle out to the graduations.
for dr in [0,.05,.20,.40,.55]:
    surface=bench.ray_cast(frame@Vector((dr,0,1.4)),Vector((0,0,-1)))[0]
    assert surface is not None and abs(surface.z-1.081)<.00001,surface
for name,other in units.items():assert not bench.overlap(other),name
socket=objects['GnomonSocket']
assert socket.parent==stand and abs(socket.location.z-1.082)<.00001
units['socket']=collision(socket,frame@socket.matrix_local)
sleeve=objects['GnomonSleeve']
assert sleeve.parent==stand and rod.parent==stand
assert abs(sleeve.location.z-1.082)<.00001
# 41 independent poses, every 2.5 mm through the working range. The
# forward movement of the needle is twice that of the intermediate tube.
travel=[]
for j in range(41):
    offset=.10*j/40
    stroke=Matrix.Translation((0,0,-offset))
    half=Matrix.Translation((0,0,-offset*.5))
    tip=collision(rod,frame@stroke@rod.matrix_local)
    guide=collision(sleeve,frame@half@sleeve.matrix_local)
    for part,name in [(tip,'needle'),(guide,'sleeve')]:
        assert not bench.overlap(part),('base contact',name,j)
        assert not units['socket'].overlap(part),('socket contact',name,j)
    assert not tip.overlap(guide),('sleeve contact',j)
    # A 61-micron tip needs a zero-expansion BVH for distance queries.
    # Retain the tolerance on the separate sleeve collision surfaces above.
    calibrated=collision(rod,frame@stroke@rod.matrix_local,0.0)
    measured=calibrated.ray_cast(frame@Vector((.000016,0,1.6)),Vector((0,0,-1)))[0]
    assert measured is not None and abs(measured.z-1.082-(.20-offset))<.00001,(j,measured)
    travel.append(measured.z)
print('telescoping rod',len(travel),'poses %.1f to %.1f mm, clear travel'%((travel[0]-1.082)*1000,(travel[-1]-1.082)*1000))
units['sleeve']=collision(sleeve,frame@sleeve.matrix_local)
units['gnomon']=collision(rod,frame@rod.matrix_local)
units['instrument']=bench
# The renderer repeats one sector around the hall. Check the same sixteen
# model matrices and the fixed transom, including the retracting door leaves.
portal=collision(objects['AtriumPortal'],objects['AtriumPortal'].matrix_local)
units['portal']=portal
bay=objects['AtriumBay']
for j in range(16):
    transform=Matrix.Translation((0,-.91,0)) @ Matrix.Rotation(math.tau*(j+.5)/16,4,'Z')
    segment=collision(bay,transform)
    for name in ['instrument','meridian','power','chem','earth','life']:
        assert not segment.overlap(units[name]),('balcony',j,name)
    units['gallery'+str(j)]=segment
for x,y,z,latch in data['passage']:
    eye=Vector((x,-z-.91,y-3.49))
    assert clearance(portal,eye)>.88,(eye,'transom')
    assert min(clearance(units['gallery'+str(j)],eye) for j in [0,15])>.86,(eye,'column')
def prism(centre,dims):
    at=Vector(centre)
    v=[at+Vector((sx*dims[0]/2,sy*dims[1]/2,sz*dims[2]/2)) for sz in [-1,1] for sy in [-1,1] for sx in [-1,1]]
    f=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,4,6,2)]
    return BVHTree.FromPolygons(v,f,epsilon=.00001)
for j in range(101):
    dx=p['rest']+p['stroke']*j/100
    assert dx-p['stile']-p['rail']/2>.0009
    for side in [-1,1]:
        leaf=prism((side*dx,-p['z']-.91,p['y']-3.49),(2*p['stile']+p['rail'],.15,2*p['cap']+.099))
        handle=prism((side*(dx-.842),-p['z']-.91-.094,p['y']-3.49-.26),(.05,.075,.82))
        for part in [leaf,handle]:
            for name in ['portal','gallery0','gallery15']:
                assert not units[name].overlap(part),(name,j,side)
print('PASS 16 gallery bays, 202 sliding door positions with separate handles')
print('gnomon',len(data['instrument']),'viewing angles, height 200 mm, gap above ceramic 1 mm')
data['itineraries'].append({'from':'dial','to':'dial','aspect':'free','samples':data['instrument']})
smallest=99;count=0
for path in data['itineraries']:
    for x,y,z in path['samples']:
        count+=1
        pt=Vector((x,-z-.91,y-3.49))
        gap=min((pt-centre).length-2.387,*(clearance(shape,pt) for shape in units.values()))
        if gap<smallest:smallest=gap
        assert gap>.12,(path['from'],path['to'],path['aspect'],round(gap,4))
print('PASS',len(data['desks']),'consoles,',count,'camera points, minimum distance %.3f m'%smallest)
