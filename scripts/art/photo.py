"""Native Cycles illustrations for the high-key science workspace. Coordinates are in studio units."""
import bpy,math,random,os,sys
from mathutils import Vector
from math import sin,cos,radians,pi,sqrt,tau
random.seed(12)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=int(os.getenv('SAMPLES',20));sc.cycles.use_denoising=True;sc.cycles.max_bounces=10;sc.cycles.transmission_bounces=8;sc.cycles.transparent_max_bounces=8;sc.cycles.sample_clamp_indirect=4
sc.render.threads_mode='FIXED';sc.render.threads=5
sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.render.film_transparent=False
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.2
world=sc.world=bpy.data.worlds.new('Daylight');world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.77,.86,1,1);world.node_tree.nodes['Background'].inputs[1].default_value=.56

def col(s):
 if type(s)!=str:return s
 return tuple((int(s[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1.,)
def mat(name,c,metal=0,rough=.32,transparent=0,coat=.25,glow=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;nd=m.node_tree.nodes['Principled BSDF']
 for k,v in {'Base Color':col(c),'Roughness':rough,'Metallic':metal,'Coat Weight':coat,'Coat Roughness':.1,'Transmission Weight':transparent,'IOR':1.46,'Emission Color':col(c),'Emission Strength':glow}.items():nd.inputs[k].default_value=v
 return m
silver=mat('Titanium','c9d3e3',.93,.22);chrome=mat('Mirror','eef2f9',.98,.105);blue=mat('Ultramarine','0063e9',.38,.2);ice=mat('Ice','32b1fb',.43,.24);navy=mat('Black enamel','0c1c32',.44,.21);rubber=mat('Rubber','1f3044',.05,.49);gold=mat('Brass','ffaf3e',.93,.17);copper=mat('Copper','ff7b28',.89,.175);graphite=mat('Gunmetal','596578',.94,.24);snow=mat('Porcelain','eaf2fe',.16,.225);ivory=mat('Ceramic','ffffff',.05,.28);glass=mat('Quartz','e4faff',0,.063,1);liquid=mat('Liquid','21cffa',.01,.11,.76);azure=mat('Borosilicate','88e4ff',.1,.063,.9);cyan=mat('LED','2bdafa',0,.21,0,.35,2.4);white=mat('Floor','e3efff',.045,.51,0,.04,.48);indigo=mat('Iris','5e4be9',.4,.17);red=mat('Carmine','ee342e',.29,.17);jade=mat('Teal','06b094',.22,.19)
def finish(o,m,bevel=0,smooth=True):
 if m:o.data.materials.append(m)
 if smooth and o.type=='MESH':
  for p in o.data.polygons:p.use_smooth=True
 if bevel:
  mod=o.modifiers.new('Edge fillet','BEVEL');mod.width=bevel;mod.segments=4;mod.harden_normals=True
  n=o.modifiers.new('Normals','WEIGHTED_NORMAL');n.keep_sharp=True
 return o
def box(p,size,m,b=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,m,b,False)
def ball(p,r,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=56,ring_count=32,radius=1,location=p);o=bpy.context.object;o.scale=(r,r,r) if isinstance(r,(float,int)) else r;return finish(o,m)
def cyl(a,b,r,m,edge=.009,n=64,r2=None):
 a,b=Vector(a),Vector(b);d=b-a
 bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)*.5);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return finish(o,m,edge)
def disc(p,r,h,m,edge=.012,n=80):return cyl(p,Vector(p)+Vector((0,0,h)),r,m,edge,n)
def ring(p,r,w,m,axis='z'):
 bpy.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=16,major_radius=r,minor_radius=w,location=p,rotation=(pi/2 if axis=='y' else 0,pi/2 if axis=='x' else 0,0));return finish(bpy.context.object,m)
def wire(pts,r,m,closed=False):
 curve=bpy.data.curves.new('wire','CURVE');curve.dimensions='3D';curve.bevel_depth=r;curve.bevel_resolution=4;curve.use_fill_caps=True
 path=curve.splines.new('POLY');path.points.add(len(pts)-1)
 for v,p in zip(path.points,pts):v.co=(*p,1)
 path.use_cyclic_u=closed;o=bpy.data.objects.new('wire',curve);sc.collection.objects.link(o);return finish(o,m)
def lathe(x,y,z,silhouette,m):
 n=100;v=[(x+r*cos(i*tau/n),y+r*sin(i*tau/n),z+h) for r,h in silhouette for i in range(n)];f=[]
 for j in range(len(silhouette)-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
 data=bpy.data.meshes.new('Body');data.from_pydata(v,[],f);o=bpy.data.objects.new('Body',data);sc.collection.objects.link(o);return finish(o,m)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(p,aimAt,size,power,c='ffffff',width=None):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=power;o.data.color=col(c)[:3];o.data.size=size;o.data.shape='RECTANGLE';o.data.size_y=width or size;aim(o,aimAt)
def render(name,w,h,target=(0,0,1.8),loc=(6,-19,6.5),frame=10,fstop=4):
 sc.render.resolution_x=w;sc.render.resolution_y=h
 bpy.ops.object.camera_add(location=loc);camera=sc.camera=bpy.context.object;aim(camera,target)
 dist=(Vector(loc)-Vector(target)).length;camera.data.lens=dist*36/frame;camera.data.dof.use_dof=True;camera.data.dof.focus_distance=dist;camera.data.dof.aperture_fstop=fstop
 bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.008));finish(bpy.context.object,white)
 lamp((-4,-4,7),target,5,740,'eff7ff',7);lamp((4,2,7),target,4,950,'ffffff');lamp((-1,6,4),target,6,550,'b5dcff',2);lamp((5,-4,3),target,1,180,'ffeade',5)
 for x in [-8,8]:
  for i in range(3):
   o=box((x,-2+i*4,3),(.1,1.55 if i==0 else .86,9),rubber,0);o.visible_camera=False;o.visible_shadow=False;o.visible_diffuse=False;o.visible_transmission=False
 sc.render.filepath=os.path.join(os.environ['ART'],name+'.png');bpy.ops.render.render(write_still=True)
