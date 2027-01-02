"""Check that the 16 valve heads move through the complete stroke without
hitting the frame or a neighbour. All coordinates here are Blender metres.
"""
from pathlib import Path
import bpy,sys
from math import pi,sin,cos,atan2,hypot
from mathutils import Vector
from mathutils.bvhtree import BVHTree
folder=Path(sys.argv[sys.argv.index('--')+1]).resolve()/'test-results'/'shore'
bpy.ops.wm.open_mainfile(filepath=str(folder/'coast-ship.blend'),load_ui=False)
bpy.context.view_layer.update()
rack=bpy.data.objects['WaterSampler']
valve=bpy.data.objects['BottleValves']
assert valve.parent==rack and valve.location.length<.00001
def tree(obj):
    return BVHTree.FromPolygons([obj.matrix_world@v.co for v in obj.data.vertices],
        [tuple(p.vertices) for p in obj.data.polygons],epsilon=.00002)
frame=tree(rack)
positions=[valve.matrix_world@v.co for v in valve.data.vertices]
def part(p):
    x,y,z=p
    i=round(atan2(x,y-11.617)*4/pi)%8
    return 2*i+(1 if z>3.19 else 0)
groups=[[] for _ in range(16)]
for p in valve.data.polygons:
    ids={part(positions[i]) for i in p.vertices}
    assert len(ids)==1, 'a valve head is assigned to two bottles'
    groups[ids.pop()].append(tuple(p.vertices))
assert min(map(len,groups))>50
errors=[]
for k,faces in enumerate(groups):
    ids=sorted({i for face in faces for i in face})
    index={key:i for i,key in enumerate(ids)}
    faces=[tuple(index[i] for i in face) for face in faces]
    points=[positions[i] for i in ids]
    sign=1 if k%2 else -1
    x=.371*sin(pi*(k//2)/4)
    y=11.617+.371*cos(pi*(k//2)/4)
    assert max(hypot(p.x-x,p.y-y) for p in points)<.108
    stop=3.19+sign*.5
    assert abs(min((p.z-stop)*sign for p in points)-.06445)<.00002,'incorrect seat position'
    for j in range(33):
        delta=Vector((0,0,-.002*j*sign))
        sweep=BVHTree.FromPolygons([p+delta for p in points],faces,epsilon=.00002)
        hits=frame.overlap(sweep)
        if hits:
            f=rack.data.polygons[hits[0][0]]
            pos=rack.matrix_world@f.center
            errors.append((k,j,len(hits),rack.material_slots[f.material_index].name,tuple(round(v,4) for v in pos)))
if errors:
    print('INTERSECTIONS',len(errors),errors[:5],errors[-2:])
    raise ValueError('valve stroke obstructed')
print('PASS · 8 open bores, 16 valves × 33 positions = 528 swept assemblies')
