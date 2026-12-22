"""Small geology collection. Cycles renders of procedural mineral grains, layered
sediments, gneissic banding, weathering and melt, without downloaded models."""
from atelier import *
from mathutils.noise import noise

item=sys.argv[-1]
random.seed(8001)
R=random.uniform

def mineral(name,stops,scale,distort=0,wave=False,emitting=False):
    material=mat(name,'787471',.052,.78,0,.04)
    nodes=material.node_tree.nodes
    links=material.node_tree.links
    surface=nodes.get('Principled BSDF')
    coord=nodes.new('ShaderNodeTexCoord').outputs['Object']
    signal=nodes.new('ShaderNodeTexWave' if wave else 'ShaderNodeTexNoise')
    if wave:signal.bands_direction='Z'
    else:signal.inputs['Roughness'].default_value=.62
    links.new(coord,signal.inputs['Vector'])
    signal.inputs['Scale'].default_value=scale
    signal.inputs['Distortion'].default_value=distort
    signal.inputs['Detail'].default_value=6.2
    if wave:signal.inputs['Detail Scale'].default_value=.37
    ramp=nodes.new('ShaderNodeValToRGB');colors=ramp.color_ramp;colors.interpolation='LINEAR'
    colors.elements.remove(colors.elements[1]);colors.elements[0].color=col(stops[0][1]);colors.elements[0].position=stops[0][0]
    for t,color in stops[1:]:colors.elements.new(t).color=col(color)
    links.new(signal.outputs['Fac'],ramp.inputs[0]);links.new(ramp.outputs[0],surface.inputs['Base Color'])
    grit=nodes.new('ShaderNodeTexNoise');grit.inputs['Scale'].default_value=87;grit.inputs['Detail'].default_value=4
    links.new(coord,grit.inputs['Vector'])
    bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.028;bump.inputs['Strength'].default_value=.63
    links.new(grit.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],surface.inputs['Normal'])
    if emitting:
        links.new(ramp.outputs[0],surface.inputs['Emission Color']);surface.inputs['Emission Strength'].default_value=2
    return material

def sample(p,r,m,variance=.12,roundness=.71):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1,location=p)
    ob=bpy.context.object;ob.data.materials.append(m)
    bias=Vector((R(1,11),R(1,11),R(1,11)))
    for vertex in ob.data.vertices:
        v=vertex.co.copy()
        radius=1+variance*sum(noise(v*2**j+bias,noise_basis='PERLIN_NEW')*2**(-.672*(j-1)) for j in range(1,7))
        v=Vector([a*(.014+abs(a))**(roundness-1) for a in v])*radius
        v.z=max(-.78,v.z)
        vertex.co=Vector([a*b for a,b in zip(v,r)])
    ob.rotation_euler=(0,R(-.12,.13),R(-.26,.21))
    return ob

if item=='granite':
    stone=mineral('Granite',[(.19,'2e2b24'),(.409,'3d3836'),(.437,'e9ebea'),(.49,'b9aaaa'),(.53,'c78268'),(.57,'c79487'),(.589,'f8dcc6'),(.623,'625554'),(.653,'20232b')],21,.13)
    sample((0,0,.58),(1.13,.884,.756),stone,.253,.76)
elif item=='sands':
    sediment=[mat('Broken grains',s,.017,.529,0,.05) for s in ['f4dea2','b78048','eccf9d','ba7052','ffeed0','634332','c49171']]
    for c in range(7):
        vertices=[];faces=[]
        for j in range(613):
            a=R(0,tau);u=R(0,1);h=.76*(1-u)**.83*R(.68,1.03)
            p=Vector((1.15*u*cos(a),.89*u*sin(a),h));r=R(.017,.067)
            start=len(vertices);offset=R(0,tau)
            for layer in range(2):
                for k in range(6):
                    b=offset+tau*k/6;w=r*R(.61,1.15)
                    vertices.append(tuple(p+Vector((w*cos(b),w*sin(b),r*(layer-.52)+r*R(-.16,.16)))))
            faces.extend([(start+k,start+(k+1)%6,start+(k+1)%6+6,start+6+k) for k in range(6)])
            faces.extend([tuple(start+j for j in range(5,-1,-1)),tuple(start+j for j in range(6,12))])
        mesh('Angular sediment',vertices,faces,sediment[c])
elif item=='sandstone':
    sandstone=mineral('Laminated sandstone',[(0,'a85328'),(.08,'bf6537'),(.26,'e79955'),(.32,'f2bea0'),(.38,'c47741'),(.77,'d18346'),(.9,'cd824a'),(1,'ecc283')],2.13,1.12,True)
    sample((0,0,.53),(1.118,.82,.71),sandstone,.116,.48)
elif item=='gneiss':
    gneiss=mineral('Gneiss',[(0,'1c2d36'),(.137,'374554'),(.19,'edd9bc'),(.352,'958e84'),(.56,'cbcdce'),(.732,'34353a'),(.948,'bbb2a3'),(1,'e1d9ca')],2.02,8.6,True)
    sample((0,0,.594),(1.136,.88,.758),gneiss,.157,.68)
elif item=='melt':
    melt=mineral('Melt',[(0,'5b1804'),(.323,'731306'),(.44,'f34104'),(.53,'ff8205'),(.572,'ffbc09'),(.698,'fff092'),(.81,'f24307')],3.65,.63,False,True)
    dark=mineral('Crust',[(.36,'4b2517'),(.52,'2c1f24'),(.575,'5e3024'),(.616,'b53412'),(.769,'ec4414')],6,.53)
    sample((0,0,.25),(1.061,.901,.344),melt,.141,1.09)
    for j in range(12):
        a=j*tau/12
        sample((.925*cos(a),.829*sin(a),.202),(.235,.226,R(.157,.34)),dark,.221,.721)
else:raise ValueError(item)
shoot('relief-'+item,(0,0,.511),(4,-12,7),3.346,585,.89,True,1.085,1.053)
