"""Studio for transparent teaching props. From repo root, use bpy 4.5 and Pillow."""
from pathlib import Path
import bpy
from mathutils import Euler, Matrix
from PIL import Image, ImageEnhance
from photo import *

stage_dir = Path(os.getenv('ART', 'test-results/atelier/negatives')).resolve()
stage_dir.mkdir(exist_ok=True, parents=True)
destination = Path(os.getenv('ART_OUT', 'public/covers'))
destination.mkdir(exist_ok=True, parents=True)
sc.render.film_transparent = True
sc.cycles.film_transparent_glass = True
sc.cycles.film_transparent_roughness = .14
sc.render.image_settings.color_mode = 'RGBA'
sc.render.threads = int(os.getenv('ART_THREADS', '5'))
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = .025
sc.cycles.samples = int(os.getenv('SAMPLES', '36'))
sc.cycles.seed = 37
sc.view_settings.exposure = .08


def overlay(name, color, alpha=.2, metallic=0, roughness=.3):
    material = mat(name, color, metallic, roughness)
    node = material.node_tree.nodes['Principled BSDF']
    node.inputs['Alpha'].default_value = alpha
    return material


def mesh(name, points, faces, material, rounding=0, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(points, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    sc.collection.objects.link(obj)
    return finish(obj, material, rounding, smooth)


def plate(name, points, z, height, material, rounding=.015):
    n = len(points)
    faces = [tuple(reversed(range(n))), tuple(range(n, 2*n))]
    faces += [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]
    return mesh(name, [(x,y,h) for h in (z,z+height) for x,y in points], faces, material, rounding)


def bead(p, r, material, segments=18):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=max(8,segments//2),radius=1,location=p)
    obj = bpy.context.object
    obj.scale = (r,r,r) if isinstance(r,(float,int)) else r
    return finish(obj,material)


def pivot(objects, center, angles):
    offset = Matrix.Translation(center)
    xf = offset @ Euler(angles).to_matrix().to_4x4() @ offset.inverted()
    bpy.context.view_layer.update()
    for obj in objects:
        obj.matrix_world = xf @ obj.matrix_world


def shoot(key, center, delta, width, resolution=700, ratio=1, crop=True, color=1.09, contrast=1.025):
    """Orthographic lens, neutral fill, warm edge and three black flags per side."""
    center = Vector(center)
    sc.render.resolution_x = resolution
    sc.render.resolution_y = round(resolution*ratio)
    bpy.ops.object.camera_add(location=center+Vector(delta))
    camera = sc.camera = bpy.context.object
    aim(camera,center)
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = width*max(1,ratio)
    lamp((-4,-5,7),center,4.5,510,'f6fbff',6)
    lamp((3,1,6),center,3.8,545,'ffffff',3)
    lamp((.4,5,2.6),center,6,430,'b3e0ff',1.6)
    lamp((4,-4,2),center,.9,135,'ffe7ce',5)
    for x in (-6,6):
        for n in range(3):
            obj=box((x,-3.5+n*3.3,2.5),(.1,[2.4,.82,1.1][n],9),rubber,0)
            obj.visible_camera = obj.visible_shadow = obj.visible_diffuse = obj.visible_transmission = False
    path = stage_dir / (key+'.png')
    sc.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    image = Image.open(path).convert('RGBA')
    bounds = image.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()
    if bounds is None or 0 in bounds[:2] or bounds[2]==image.width or bounds[3]==image.height:
        raise RuntimeError(f'Incomplete framing of {key} {bounds} in {image.size}')
    if crop:
        x,y,r,b=bounds
        image=image.crop((x-2,y-2,r+2,b+2))
    image=ImageEnhance.Color(image).enhance(color)
    image=ImageEnhance.Contrast(image).enhance(contrast)
    result=destination/(key+'.webp')
    image.save(result,'WEBP',quality=96,alpha_quality=100,method=6)
    print('EXPOSED',result,image.size,result.stat().st_size,flush=True)


def twisted_tube(name, path, radius, material, count=300, sides=24, stripes=()):
    """A continuous curve with a moving radial frame and optional fine longitudes."""
    points=[]
    for j in range(count):
        u=tau*j/count
        p=Vector(path(u))
        tangent=(Vector(path(u+.0001))-Vector(path(u-.0001))).normalized()
        first=tangent.cross(Vector((0,0,1))).normalized()
        second=tangent.cross(first)
        for k in range(sides):
            w=tau*k/sides
            points.append(p+radius*(first*cos(w)+second*sin(w)))
    def offset(j,k):return j%count*sides+k%sides
    faces=[(offset(j,k),offset(j,k+1),offset(j+1,k+1),offset(j+1,k)) for j in range(count) for k in range(sides)]
    body=mesh(name,points,faces,material,smooth=True)
    for index,wire_radius,wire_material in stripes:
        wire([points[offset(j,index)] for j in range(count)],wire_radius,wire_material,True)
    return body
