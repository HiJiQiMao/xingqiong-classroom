"""Shared hard-surface Blender primitives and articulation-preserving GLB export."""
import bpy
import math
import sys
from collections import defaultdict
from mathutils import Vector, Matrix
from math import sin, cos, pi, tau
from pathlib import Path

root = Path(sys.argv[sys.argv.index('--')+1]).resolve()
out = root / "test-results" / "shore"
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1.0
scene.render.engine='BLENDER_EEVEE'
scene.render.resolution_x=1600
scene.render.resolution_y=1000
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.film_transparent=True
scene.world=bpy.data.worlds.new('Fjord softbox')
if bpy.app.version<(5,0,0):scene.world.use_nodes=True
world=scene.world.node_tree.nodes.get('Background')
world.inputs['Color'].default_value=(.52,.67,.83,1)
world.inputs['Strength'].default_value=.44
scene.view_settings.view_transform='AgX'
def rgb(value):
    return tuple(((int(value[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def finish(name,tint,metal=.18,rough=.35,strength=0):
    m=bpy.data.materials.new(name)
    if bpy.app.version<(5,0,0):m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    color=rgb(tint)
    p.inputs['Base Color'].default_value=color
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if strength:
        p.inputs['Emission Color'].default_value=color
        p.inputs['Emission Strength'].default_value=strength
    m.diffuse_color=color;m.metallic=metal;m.roughness=rough
    return m
yellow=finish('Deep sea yellow','f5ac18',.32,.266)
gold=finish('Golden leading edges','ffca31',.39,.26)
orange=finish('Emergency vermilion','f24f21',.22,.33)
black=finish('Rubber seals','121d29',.14,.61)
paint=finish('Blue black frame','233649',.46,.31)
gun=finish('Valves and bearings','465660',.77,.276)
silver=finish('Brushed titanium','bdc7ce',.85,.223)
white=finish('Ceramic white','e0e5df',.32,.29)
glass=finish('Pressure port optical glass','174565',.66,.091)
blue=finish('Hydraulic blue','175fa0',.45,.37)
brass=finish('Phosphor bronze','c78f46',.74,.29)
red=finish('Beacon red','ef4829',.13,.23,1.32)
green=finish('Navigation green','21ebb7',.09,.24,1.24)
lamp=finish('Forward lamps','e8f8ff',.03,.19,4.4)
pivots={'PressureHull':(None,(0,0,0))}
assemblies=defaultdict(list)
active='PressureHull'
def group(key,p=(0,0,0),parent='PressureHull'):
    global active
    active=key
    if key not in pivots:pivots[key]=parent,Vector(p)
def add(mesh,m,smooth=True):
    o=bpy.data.objects.new(m.name,mesh)
    scene.collection.objects.link(o)
    mesh.materials.append(m)
    for f in mesh.polygons:f.use_smooth=smooth
    assemblies[active].append(o)
    return o
def poly(verts,faces,m,smooth=True):
    mesh=bpy.data.meshes.new('Component')
    mesh.from_pydata(verts,[],faces);mesh.update()
    return add(mesh,m,smooth)
def box(p,size,m,b=.025,ang=0):
    x,y,z=[v/2 for v in size]
    o=poly([(a*x,v*y,c*z) for c in (-1,1) for v in (-1,1) for a in (-1,1)],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],m,False)
    o.location=p;o.rotation_euler[2]=ang
    if b:
        mod=o.modifiers.new('Machined bevel','BEVEL')
        mod.width=min(b,min(x,y,z)*.84);mod.segments=2 if b>.043 else 1
        mod.harden_normals=True
        mod=o.modifiers.new('Weighted finish','WEIGHTED_NORMAL')
        mod.keep_sharp=True
    return o
def frame(direction):
    v=Vector(direction).normalized()
    axis=Vector((0,0,1)) if abs(v.z)<.9 else Vector((1,0,0))
    u=axis.cross(v).normalized()
    return u,v.cross(u),v
def lathe(center,direction,profile,m,n=24,smooth=True,closed=False):
    origin=Vector(center);u,v,axis=frame(direction);verts=[];faces=[]
    for height,r in profile:
        for i in range(n):
            angle=tau*i/n
            verts.append(tuple(origin+axis*height+(u*cos(angle)+v*sin(angle))*r))
    for j in range(len(profile) if closed else len(profile)-1):
        k=(j+1)%len(profile)
        for i in range(n):
            t=(i+1)%n;faces.append((j*n+i,j*n+t,k*n+t,k*n+i))
    if not closed:faces.extend([tuple(reversed(range(n))),tuple(range((len(profile)-1)*n,len(profile)*n))])
    o=poly(verts,faces,m,smooth)
    if not closed:
        o.data.polygons[-1].use_smooth=False
        o.data.polygons[-2].use_smooth=False
    return o
def rod(a,b,r,m,n=12,top=None):
    d=Vector(b)-Vector(a)
    return lathe(a,d,[(0,r),(d.length,r if top is None else top)],m,n,n>7)
def pipe(points,r,m,n=8):
    # Build a continuous tube using a parallel-transported tangent frame.
    pts=[Vector(p) for p in points];verts=[];faces=[];x=None
    for j,p in enumerate(pts):
        d=(pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]).normalized()
        if x is None:x=frame(d)[0]
        else:x=(x-d*x.dot(d)).normalized()
        y=d.cross(x)
        for i in range(n):
            a=tau*i/n
            verts.append(tuple(p+r*(x*cos(a)+y*sin(a))))
            if j:
                z=(i+1)%n
                faces.append(((j-1)*n+i,(j-1)*n+z,j*n+z,j*n+i))
    return poly(verts,faces,m)
def hoop(p,axis,r,w,m,n=32,k=7):
    return lathe(p,axis,[(w*sin(tau*i/k),r+w*cos(tau*i/k)) for i in range(k)],m,n,True,True)
def ellipsoid(p,s,m,n=24,h=12):
    x,y,z=s
    o=lathe((0,0,0),(0,0,1),[(sin(pi*(j/h-.5)),max(.001,cos(pi*(j/h-.5)))) for j in range(h+1)],m,n)
    o.location=p;o.scale=x,y,z
    return o
def bolts(p,d,r,qty,size=.023,m=silver):
    u,v,n=frame(d);p=Vector(p)
    for i in range(qty):
        pt=p+r*(u*cos(tau*i/qty)+v*sin(tau*i/qty))
        rod(pt,pt+n*size*.74,size,m,6)
def port(p,d,r):
    pt=Vector(p);a=Vector(d).normalized()
    rod(pt,pt+.081*a,r*1.19,paint,32)
    hoop(pt+.083*a,d,r*1.054,r*.089,silver,36)
    hoop(pt+.093*a,d,r*.935,r*.066,black,36)
    lathe(pt+.095*a,d,[(0,.91*r),(.08*r,.75*r),(.126*r,.39*r),(.139*r,.035*r)],glass,36)
    bolts(pt+.081*a,d,r*1.125,12,r*.052)
def flood(p,d,r):
    p=Vector(p);n=Vector(d).normalized()
    rod(p-.235*n,p-.086*n,r*.73,paint)
    for j in range(4):rod(p-(.176-.026*j)*n,p-(.164-.026*j)*n,r*.945,gun,16)
    rod(p-.087*n,p,r,black,20)
    hoop(p,n,r*.888,r*.127,silver,20,5)
    rod(p,p+.015*n,r*.686,lamp,18)
def label(text,p,size,m,rot=(pi/2,0,0)):
    curve=bpy.data.curves.new(text,'FONT')
    curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER';curve.size=size;curve.extrude=.0013;curve.resolution_u=3
    o=bpy.data.objects.new(text,curve);o.location=p;o.rotation_euler=rot
    scene.collection.objects.link(o);curve.materials.append(m)
    assemblies[active].append(o)

def export(title,slug,eye=(-9.82,-12.656,5.29),focus=(0,0,.27),lighting=1):
    # Freeze bevels and normals, merge by articulation and keep local pivots intact.
    scene.view_layers[0].update()
    deps=bpy.context.evaluated_depsgraph_get()
    objects={}
    for key,parts in assemblies.items():
        parent,pivot=pivots[key];pivot=Vector(pivot)
        baked=[]
        for obj in parts:
            geo=bpy.data.meshes.new_from_object(obj.evaluated_get(deps),depsgraph=deps)
            geo.transform(Matrix.Translation(-pivot) @ obj.matrix_world)
            inst=bpy.data.objects.new('Baked',geo)
            scene.collection.objects.link(inst);baked.append(inst)
        for obj in parts:bpy.data.objects.remove(obj,do_unlink=True)
        bpy.ops.object.select_all(action='DESELECT')
        for obj in baked:obj.select_set(True)
        bpy.context.view_layer.objects.active=baked[0]
        if len(baked)>1:bpy.ops.object.join()
        obj=baked[0]
        obj.name=key;obj.data.name=key+' Geometry'
        if parent:
            obj.parent=objects[parent]
            obj.location=pivot-Vector(pivots[parent][1])
        else:obj.location=pivot
        objects[key]=obj
    if 'RoofShutter' in objects:
        objects['RoofShutter'].rotation_euler.x=-1.588
        objects['OpticalTube'].rotation_euler.x=-math.radians(35)
    bpy.context.view_layer.update()
    from ambient_bake import bake
    bake(objects,.65 if slug=='coast-ship' else .442)
    bpy.ops.object.select_all(action='SELECT')
    scene['model']=title
    scene['purpose']='Original classroom visualization; not a buildable engineering specification.'
    print('MODEL',len(objects),'moving assemblies',sum(len(o.data.polygons) for o in objects.values()),'polygons')
    bpy.ops.export_scene.gltf(filepath=str(root/'public'/'covers'/(slug+'.glb')),export_format='GLB',export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_texcoords=False,export_tangents=False,export_normals=True,export_vertex_color='ACTIVE',export_materials='EXPORT')
    def aim(o,pos,target=(0,0,.27)):
        o.location=pos
        o.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    for i,(loc,intensity,color,size) in enumerate([((-5.1,-6.81,8.1),1810,(1,.853,.68),5.9),((6.8,-3.2,3.5),969,(.67,.83,1),3.21),((1.75,6.24,5.176),1740,(.54,.87,1),3.46)]):
        data=bpy.data.lights.new('Softbox '+str(i),'AREA');data.energy=intensity*lighting**2;data.color=color;data.shape='DISK';data.size=size*lighting
        obj=bpy.data.objects.new(data.name,data);scene.collection.objects.link(obj);aim(obj,Vector(loc)*lighting,focus)
    data=bpy.data.cameras.new('Three-quarter view');cam=bpy.data.objects.new('Camera',data)
    scene.collection.objects.link(cam);aim(cam,eye,focus);scene.camera=cam;data.lens=55
    bpy.ops.object.select_all(action='DESELECT')
    objects['PressureHull'].select_set(True)
    bpy.context.view_layer.objects.active=objects['PressureHull']
    scene.render.filepath=str(out/(slug+'.png'))
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(slug+'.blend')),compress=True)
    if '--render' in sys.argv:
        scene.render.engine='CYCLES'
        scene.cycles.samples=8;scene.cycles.use_denoising=True
        scene.render.resolution_percentage=64
        bpy.ops.render.render(write_still=True)
