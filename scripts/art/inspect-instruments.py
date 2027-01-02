"""Sweep the original Blender bench assemblies and check the moving envelopes."""
import bpy,sys
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import pi, radians, isfinite
root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
folder=root/'test-results'/'shore'
def opened(file):
    bpy.ops.wm.open_mainfile(filepath=str(folder/('coast-'+file+'.blend')),load_ui=False)
    for ob in bpy.context.scene.objects:
        if ob.type=='MESH':
            assert ob.data.color_attributes.active_color
            assert all(isfinite(k) for v in ob.data.vertices for k in v.co)
    return bpy.data.objects
def evaluate():
    bpy.context.view_layer.update()
def volume(obj,accept=None):
    coords=[obj.matrix_world @ v.co for v in obj.data.vertices]
    faces=[tuple(p.vertices) for p in obj.data.polygons if not accept or accept(p)]
    assert faces
    return BVHTree.FromPolygons(coords,faces,epsilon=.00003)
problems={}
counts={}
def clearance(tag,a,b,i):
    overlap=a.overlap(b)
    counts[tag]=counts.get(tag,0)+1
    if overlap:problems.setdefault(tag,[]).append((i,len(overlap)))
objects=opened('studio')
worktop=objects['Benchtop']
assert max((worktop.matrix_world @ v.co).z for v in worktop.data.vertices)<.012
objects=opened('alternator')
evaluate()
housing=volume(objects['PressureHull'])
rotor=objects['Armature']
wheel=objects['Flywheel']
needle=objects['GaugeNeedle']
for i in range(72):
    rotor.rotation_euler.y=radians(i*5)
    needle.rotation_euler.y=-1.23+2.46*i/71
    evaluate()
    # The low-radius shaft passes through the bearing and contacts the brush.
    # The windings and the free wheel must clear all fixed geometry.
    turns=volume(rotor,lambda p:abs(p.center.z)>.09 and abs(p.center.y)<.215)
    clearance('coil',turns,housing,i)
    clearance('crank',volume(wheel,lambda p:abs(p.center.x)>.076 or abs(p.center.z)>.076),housing,i)
    clearance('meter',volume(needle,lambda p:p.center.z>.035),housing,i)
objects=opened('vessel')
evaluate()
hull=volume(objects['PressureHull'])
head=volume(objects['BathCover'])
stirrer=objects['Impeller']
for i in range(36):
    stirrer.rotation_euler.z=radians(10*i)
    evaluate()
    free=volume(stirrer)
    clearance('impeller-glass',free,hull,i)
    clearance('impeller-lid',free,head,i)
bench=volume(objects['OpticalStage'])
drum=objects['SpecimenDrum']
assert drum.parent==objects['OpticalStage']
for j in range(72):
    drum.rotation_euler.z=radians(5*j)
    evaluate()
    clearance('optical-drum',volume(drum),bench,j)
objects=opened('relief')
evaluate()
mount=volume(objects['PressureHull'])
spindle=objects['Rotor']
fin=objects['Vane']
flank=volume(objects['Relief'])
for i in range(37):
    spindle.rotation_euler.z=radians(-10*i)
    fin.rotation_euler.z=radians(5*i)
    evaluate()
    cups=volume(spindle)
    direction=volume(fin)
    clearance('vane-housing',direction,mount,i)
    clearance('cups-vane',cups,direction,i)
    clearance('cups-housing',cups,mount,i)
    clearance('vane-terrain',direction,flank,i)
objects=opened('microscope')
evaluate()
stand=objects['PressureHull']
optic=objects['Nosepiece']
table=objects['Stage']
dial=objects['FocusWheel']
fixed=volume(stand)
offset=table.location.z
for i in range(73):
    optic.rotation_euler.z=radians(5*i)
    # Worst case is the highest stage, including the glass and slide clips.
    table.location.z=offset+.0151
    evaluate()
    barrels=volume(optic,lambda p:p.center.z<-.023)
    clearance('objective-slide',barrels,volume(table),i)
    clearance('objective-stand',barrels,fixed,i)
for i in range(41):
    table.location.z=offset+(i/40-.5)*.0302
    dial.rotation_euler.x=(i/40-.5)*8.6
    evaluate()
    grip=volume(dial,lambda p:abs(p.center.x)>.168)
    clearance('focus-stage',grip,volume(table),i)
    clearance('focus-stand',grip,fixed,i)
objects=opened('buoy')
evaluate()
stanchion=volume(objects['PressureHull'])
cups=objects['WindCups']
fin=objects['Weathercock']
for i in range(72):
    cups.rotation_euler.z=radians(i*5)
    fin.rotation_euler.z=radians(-i*5)
    evaluate()
    rotor=volume(cups)
    vane=volume(fin)
    clearance('buoy-cup-housing',rotor,stanchion,i)
    clearance('buoy-vane-housing',vane,stanchion,i)
    clearance('buoy-vane-cup',vane,rotor,i)
print('checks',counts)
if problems:
    for name,steps in problems.items():print('requires inspection',name,len(steps),steps[:3])
    raise RuntimeError('Mechanical travel')
print('PASS · instrument travel')
