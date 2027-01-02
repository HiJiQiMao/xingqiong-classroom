"""Meridian mount and repeatable gallery console for the XQ globe.
Z=0 is the finished lobby floor.  The moving Earth and illuminated screens
are drawn by the offline viewer.  The final .blend includes a reference
globe so clearances are visible while editing the castings.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *

up=(0,0,1)
origin=(0,0,0)
ink=finish('Graphite castings','172f40',.49,.299)
zinc=finish('Zinc trim','9caeb1',.813,.263)
dark=finish('Blackened bronze','54402d',.78,.37)
inlay=finish('Ivory enamel','e8e4d8',.197,.314)
burn=finish('Phosphor scale','deb270',.742,.249)
guide=finish('Path light atlas','ffdaa2',.11,.28,1.29)
navy=finish('Cable shroud','142531',.203,.586)
screen=finish('Touch panel','133449',.416,.129)
# The steps, plinth, shadow gaps, two recessed lamps and a scalloped radiator.
def neck(points,m,n=96,closed=False):
    lathe(origin,up,points,m,n,True,closed)
neck([(.001,2.86),(.033,2.918),(.148,2.918),(.17,2.878)],ink)
neck([(.151,2.923),(.162,2.929),(.182,2.895),(.198,2.857)],zinc)
neck([(.184,2.809),(.228,2.809)],guide)
neck([(.214,2.811),(.236,2.873),(.29,2.873),(.347,2.742),(.347,2.116)],inlay)
neck([(.3475,2.588),(.349,2.586),(.349,2.491),(.3475,2.49)],burn,96,True)
neck([(.347,2.201),(.387,2.199),(.431,2.13),(.711,2.074),(.766,2.144)],ink)
neck([(.451,2.16),(.476,2.162)],burn)
for j in range(64):
    a=j*tau/64
    if min(j,64-j)<6:continue
    x,y=2.108*sin(a),-2.108*cos(a)
    box((x,y,.584),(.052,.084,.232),gun,.007,a)
neck([(.716,2.165),(.75,2.211)],guide)
neck([(.748,2.197),(.771,2.233),(.829,2.233),(.857,2.183)],zinc)
neck([(.846,2.09),(.887,2.059)],navy)
for r in [1.775,1.839,2.035]:
    hoop((0,0,.887),up,r,.007,burn,90,5)
for j in range(24):
    a=j*tau/24
    rod((1.947*sin(a),1.947*cos(a),.887),(1.947*sin(a),1.947*cos(a),.899),.0198,zinc,6)
# An engraved bezel for the runtime Chinese name plate.
box((0,-2.041,.592),(2.069,.232,.334),ink,.043)
box((0,-2.16,.592),(2.011,.012,.302),burn,.005)
box((0,-2.171,.592),(1.986,.014,.283),navy,.005)
for side in (-1,1):
    for z in (.497,.682):rod((side*.942,-2.181,z),(side*.942,-2.19,z),.012,zinc,6)
# 23.44 degree spindle. A side-reading circular meridian, with five-degree
# graduations and two real roller yokes under its lower arc.
centre=Vector((0,0,3.605))
axis=(0,1,0)
theta=23.44*pi/180
def at(angle,r,y=0):
    return (sin(angle)*r,y,centre.z+cos(angle)*r)
lathe(centre,axis,[(-.077,2.564),(-.086,2.577),(-.086,2.678),(-.068,2.694),(.068,2.694),(.086,2.678),(.086,2.577),(.077,2.564)],burn,128,True,True)
for y in [-.032,.032]:hoop((0,y,centre.z),axis,2.693,.0068,dark,112,5)
for j in range(72):
    a=theta+j*tau/72
    major=j%3==0
    rod(at(a,2.58,-.086),at(a,2.663 if major else 2.621,-.086),.009 if major else .005,dark,5)
for k in (-1,1):
    a=theta if k==1 else theta+pi
    n=(sin(a),0,cos(a))
    lathe(at(a,2.366),n,[(0,.105),(.025,.133),(.056,.133),(.068,.076),(.219,.076)],dark,24)
    rod(at(a,2.45),at(a,2.522),.093,burn,22)
    rod(at(a,2.647),at(a,2.718),.113,dark,24)
    rod(at(a,2.718),at(a,2.766),.082,burn,12)
    # Four legs carry the hoop. The inner faces stay outside the 2.36 m globe.
    angle=pi-k*.643
    c=Vector(at(angle,2.796))
    for sign in (-1,1):
        foot=(k*1.51,sign*.696,.901)
        box(foot,(.438,.391,.108),ink,.03)
        box((k*1.51,sign*.696,.965),(.35,.311,.049),burn,.014)
        for q in (-1,1):
            rod((foot[0]+q*.14,foot[1],.983),(foot[0]+q*.14,foot[1],1.008),.024,zinc,6)
        rod((k*1.51,sign*.696,.958),(c.x,sign*.15,c.z),.076,ink,14,.102)
        rod((k*1.51,sign*.696,.947),(k*1.57,sign*.506,1.094),.088,burn,14)
        rod((c.x,sign*.095,c.z),(c.x,sign*.203,c.z),.137,zinc,18)
        rod((c.x,sign*.204,c.z),(c.x,sign*.24,c.z),.061,ink,8)
    rod((c.x,-.101,c.z),(c.x,.101,c.z),.102,black,18)
# A single machined interactive kiosk. The renderer shares its vertex buffers
# across all four displays. The front is -Y in Blender, +Z in the browser.
from mathutils import Euler
origin2=Vector((4.9,4.26,0))
group('AtlasConsole',origin2)
def cabinet(x,y,z,w,d,h,m,fillet=.017):
    return box(origin2+Vector((x,y,z)),(w,d,h),m,fillet)
def pin(x,y,z,r,m):
    rod(origin2+Vector((x,y,z)),origin2+Vector((x,y-.015,z)),r,m,10)
cabinet(0,0,.061,2.55,.763,.12,ink,.043)
cabinet(0,0,.178,2.387,.712,.172,zinc,.027)
cabinet(0,0,.605,2.491,.754,.845,inlay,.057)
cabinet(0,-.376,.526,2.356,.034,.485,ink,.012)
for sign in (-1,1):
    cabinet(sign*.795,-.396,.524,.571,.024,.42,navy,.009)
    for j in range(6):cabinet(sign*.795,-.412,.377+j*.057,.469,.017,.017,zinc,.004)
    for j in range(3):pin(sign*(.328+j*.052),-.406,.695,.011,guide if j==0 else brass)
    cabinet(sign*.824,.177,1.452,.116,.166,1.084,ink,.018)
    cabinet(sign*.824,.093,1.393,.063,.022,.552,zinc,.008)
    cabinet(sign*1.186,.21,.747,.034,.038,.332,zinc,.008)
cabinet(0,0,1.016,2.562,.813,.088,burn,.019)
cabinet(0,-.038,1.082,2.671,.972,.091,navy,.035)
cabinet(0,-.516,1.066,2.47,.026,.017,guide,.005)
cabinet(0,.171,2.029,2.754,.154,1.483,ink,.069)
cabinet(0,.076,2.029,2.657,.066,1.394,zinc,.018)
cabinet(0,.036,2.029,2.631,.032,1.374,navy,.014)
cabinet(0,.018,2.029,2.538,.021,1.277,screen,.009)
cabinet(0,-.23,1.147,1.526,.388,.077,zinc,.019)
cabinet(0,-.23,1.19,1.462,.343,.023,screen,.008)
for j in range(7):
    cabinet(-.596+j*.2,-.23,1.203,.174,.258,.007,ink,.002)
    cabinet(-.596+j*.2,-.33,1.208,.117,.01,.004,burn,.001)
for sign in (-1,1):
    for z,r,h,m in [(1.114,.145,.033,black),(1.14,.121,.025,burn),(1.165,.098,.06,ink),(1.225,.078,.011,zinc)]:
        loc=origin2+Vector((sign*1,-.237,z))
        rod(loc,loc+Vector((0,0,h)),r,m,16)
    cabinet(sign,-.285,1.237,.011,.065,.004,navy,.001)
    pin(sign*1.231,-.008,1.368,.014,guide)
from solar_bench import add_solar_bench
add_solar_bench()
from rotunda_bay import build_bay
build_bay()
export('Meridian gallery  /  instrument chassis','coast-atlas',eye=(.62,-13.32,3.29),focus=(0,0,3.195),lighting=1.25)
# Editor preview only. The browser already owns a high resolution day map
# and uses the same globe for all four solar-declination positions.
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=52,radius=2.34,location=centre)
sphere=bpy.context.object
sphere.name='Reference Earth (runtime surface)'
sphere.rotation_euler[1]=theta
for p in sphere.data.polygons:p.use_smooth=True
earth=finish('Globe enamel','2f78a6',.053,.448)
img=root/'public'/'compact'/'earth.webp'
if img.exists():
    nodes=earth.node_tree.nodes
    earthmap=nodes.new('ShaderNodeTexImage')
    earthmap.image=bpy.data.images.load(str(img))
    earthmap.image.pack()
    earth.node_tree.links.new(earthmap.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
sphere.data.materials.append(earth)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'coast-atlas.blend'),compress=True)
