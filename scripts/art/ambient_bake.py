"""Bake restrained local contact shade with Blender's BVH.

Use rest-pose vertex data rather than a screen-space darkening filter. Most of
the result stays fixed to its part, including while the propellers and arms
are moving. Animated objects use separate acceleration structures.
"""
import math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from array import array
from math import pi, cos, sin, sqrt

def bake(parts, falloff=.46):
    up=Vector((0.,0.,1.));across=Vector((1.,0.,0.))
    samples=22
    rays=[]
    for j in range(samples):
        angle=2.39996322973*j
        r=sqrt((j+.53)/samples)
        rays.append((r*cos(angle),r*sin(angle),sqrt(1-r*r)))
    count=0
    for obj in parts.values():
        mesh=obj.data
        if not len(mesh.vertices):continue
        mesh.update()
        # Limit the shading distance on small hinges, so they remain readable
        # at sunset. Short contact rays are more important than global darkening.
        radius=min(falloff,max(.071,.33*max(obj.dimensions)))
        distances=BVHTree.FromPolygons([v.co for v in mesh.vertices],[tuple(f.vertices) for f in mesh.polygons],epsilon=.00005)
        values=[]
        neighbors=[[] for v in mesh.vertices]
        for edge in mesh.edges:
            i,j=edge.vertices
            neighbors[i].append(j)
            neighbors[j].append(i)
        for v in mesh.vertices:
            normal=v.normal
            if normal.length_squared<.5:
                values.append(.88)
                continue
            u=(up if abs(normal.z)<.87 else across).cross(normal).normalized()
            y=normal.cross(u)
            origin=v.co+normal*.0031
            cover=0.
            for a,b,c in rays:
                dist=distances.ray_cast(origin,u*a+y*b+normal*c,radius)[3]
                if dist is not None:
                    cover+=(1-dist/radius)**1.43
            values.append(max(.31,1.-cover/samples*.99))
        for _ in range(2):
            blurred=[]
            for i,around in enumerate(neighbors):
                center=values[i]
                close=[values[j] for j in around if (mesh.vertices[i].co-mesh.vertices[j].co).length_squared<radius*radius*.43]
                blurred.append(.53*center+.47*sum(close)/len(close) if close else center)
            values=blurred
        channel=mesh.color_attributes.new(name="Cavity",type='BYTE_COLOR',domain='POINT')
        mesh.color_attributes.active_color=channel
        mesh.color_attributes.render_color_index=0
        rgba=array('f')
        for value in values:
            # Warm titanium and paint pick up a little cold skylight in recesses.
            rgba.extend((value**1.14,value**1.04,value,1.))
        channel.data.foreach_set('color',rgba)
        count+=len(values)
    print("Baked cavity",count,"vertices",samples,"hemisphere directions")
