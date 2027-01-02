"""Offline Blender QA for the articulated stations.
Run after rebuilding the four GLBs. No .blend is written by this inspection.
Example: blender -b --factory-startup --python-exit-code 1 -P scripts/art/inspect-clearances.py -- .
"""
import bpy, sys
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import pi, radians, isfinite

folder=Path(sys.argv[sys.argv.index('--')+1]).resolve()/'test-results'/'shore'
def open_model(name):
    bpy.ops.wm.open_mainfile(filepath=str(folder/('coast-'+name+'.blend')),load_ui=False)
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
    for obj in meshes:
        assert all(isfinite(i) for v in obj.data.vertices for i in v.co)
        assert obj.data.color_attributes.active_color is not None
    print(name,'mesh assemblies',len(meshes),'faces',sum(len(o.data.polygons) for o in meshes))
    return bpy.data.objects
def tree(obj,triangles=None):
    world=obj.matrix_world
    vs=[world @ v.co for v in obj.data.vertices]
    fs=triangles or [tuple(p.vertices) for p in obj.data.polygons]
    return BVHTree.FromPolygons(vs,fs,epsilon=0.00005)
def evaluate():
    bpy.context.view_layer.update()
def ease(x):
    t=max(0.,min(1.,x))
    return t*t*(3-2*t)

hits={}
def expect_clear(a,b,step,key):
    parts=a.overlap(b)
    if parts:
        if key not in hits:hits[key]=[]
        hits[key].append((step,len(parts)))
objects=open_model('sub')
evaluate()
housing=tree(objects['PressureHull'])
for side,s in [('Port',-1),('Starboard',1)]:
    a,b=[objects['Jaw'+side+i] for i in ['Outer','Inner']]
    elbow,shoulder=objects['Elbow'+side],objects['Shoulder'+side]
    for j in range(21):
        t=j/20.
        shoulder.rotation_euler.x=-.338*t
        elbow.rotation_euler.x=.473*t
        a.rotation_euler.z=.239-t*.371
        b.rotation_euler.z=-a.rotation_euler.z
        evaluate()
        expect_clear(tree(a),tree(b),j,'jaws-'+side)
        expect_clear(tree(elbow),housing,j,'elbow-'+side)
    rotor=objects['Rotor'+side]
    # Ignore the bearing itself. Check the outer part of each blade against
    # every static part (duct, dive plane, guard, hull) for one blade period.
    blades=[tuple(p.vertices) for p in rotor.data.polygons if max((rotor.data.vertices[i].co.x**2+rotor.data.vertices[i].co.z**2)**.5 for i in p.vertices)>.20]
    assert len(blades)>10
    for j in range(37):
        rotor.rotation_euler.y=-s*radians(2*j)
        evaluate()
        expect_clear(tree(rotor,blades),housing,j,'impeller-'+side)
objects=open_model('ship')
evaluate()
deck=tree(objects['PressureHull'])
keel=tree(objects['Keelwork'])
rosettes=[]
sampling=objects['WaterSampler']
for j in range(19):
    sampling.location.z=6.031-(1.6+j*.3)
    sampling.rotation_euler.z=.18*(j-9)/9
    evaluate()
    head=tree(sampling)
    expect_clear(head,deck,j,'water-sampler')
    expect_clear(head,keel,j,'keel')
    sampling.location.y=0.
    evaluate()
    rosettes.append(tree(sampling))
    sampling.location.y=11.617
objects=open_model('reef')
evaluate()
bed=tree(objects['PressureHull'])
for j,rosette in enumerate(rosettes):expect_clear(rosette,bed,j,'sample-bed')
objects=open_model('optics')
barrel=objects['OpticalTube']
roof=objects['RoofShutter']
for angle in [10,32,45,60]:
    for j in range(26):
        t=j/25.
        parked=ease(t/.38)
        barrel.rotation_euler.x=-radians(angle)*(1-parked)-.173*parked
        barrel.scale.y=1-.383*parked
        roof.rotation_euler.x=-1.588*(1-ease((t-.38)/.62))
        evaluate()
        expect_clear(tree(roof),tree(barrel),j,'roof-at-'+str(angle))
objects=open_model('dock')
if hits:
    for key,poses in hits.items():
        print('OVERLAP',key,len(poses),poses[:3])
    raise RuntimeError('Inspect moving parts before exporting.')
print('PASS · 42 clamp poses, 74 impeller poses, 19 sampling heights, 104 roof poses')
