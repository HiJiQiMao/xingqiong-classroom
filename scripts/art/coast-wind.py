"""Serviceable model of a small teaching turbine on a tubular jacket.
Blender -Y is the upwind side. The generator and the swept rotor have
separate bearings, with the spinner 19.5 metres above the surface.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *
u=(0,0,1)
enamel=finish('White gelcoat','faf9ef',.15,.336)
base=finish('Service yellow','ffba26',.23,.36)
band=finish('Safety vermilion','ec4924',.19,.373)
cool=finish('Jacket protection','194156',.42,.455)
mat=finish('Cast nacelle','c3d1d1',.31,.244)
vent=finish('Intake shielding','485e65',.57,.372)
# Sloped transition piece, point of access, fenders and gallery.
lathe((0,0,0),u,[(-4,1.228),(-.47,1.19),(.415,1.141)],cool,28)
lathe((0,0,0),u,[(.415,1.141),(1.51,1.114),(2.99,.999),(3.5,.884)],base,28)
for h in [.576,1.423,2.942,3.32]:
    hoop((0,0,h),u,1.154-h*.047,.044,brass if h<2 else base,24,6)
rod((0,0,3.21),(0,0,3.352),1.746,gun,32)
rod((0,0,3.326),(0,0,3.448),1.779,base,32)
for i in range(14):
    a=tau*i/14
    x,y=sin(a),cos(a)
    rod((1.679*x,1.679*y,3.342),(1.679*x,1.679*y,4.434),.035,base,8)
    if i%2==0:
        rod((1.036*x,1.036*y,2.419),(1.608*x,1.608*y,3.229),.054,base,8)
for h in [3.948,4.434]:hoop((0,0,h),u,1.681,.034,base,28,5)
for side in [-1,1]:
    rod((side*.294,-1.247,-.86),(side*.294,-1.247,3.608),.036,silver,8)
    rod((side*.734,-1.21,-.88),(side*.734,-1.21,2.478),.156,black,10)
for k in range(17):
    h=k*.248-.782
    rod((-.294,-1.25,h),(.294,-1.25,h),.024,white,7)
lathe((0,0,0),u,[(3.4,.91),(3.788,.863),(8,.75),(18.84,.516),(19.2,.489)],enamel,32)
for h in [3.816,9.14,14.6,18.374]:
    r=.874-.022*(h-3.816)
    rod((0,0,h),(0,0,h+.052),r,mat,28)
box((0,-.819,4.605),(.72,.139,1.961),silver,.077)
box((0,-.909,4.586),(.68,.041,1.887),enamel,.035)
box((.245,-.946,4.635),(.123,.049,.051),paint,.02)
for z in (6.359,6.684):
    rod((0,0,z),(0,0,z+.157),.808,band,28,.801)
group('Nacelle',(0,0,19.5))
rod((0,0,18.519),(0,0,19.509),.552,mat,24)
rod((0,0,18.68),(0,0,18.88),.546,vent,24)
box((0,.497,19.5),(1.346,3.219,1.215),enamel,.284)
box((0,1.005,20.114),(1.023,1.836,.231),mat,.089)
box((0,1.876,19.51),(1.416,.169,1.046),band,.077)
box((0,2.093,19.529),(.997,.067,.837),vent,.025)
for i in range(6):
    box((0,2.146,19.226+i*.116),(.98,.065,.047),mat,.012)
for side in [-1,1]:
    box((.674*side,.642,19.57),(.032,1.61,.391),cool,.016)
    label('X Q   /   WIND',(.693*side,.612,19.566),.171,enamel,(pi/2,0,side*pi/2))
    rod((.386*side,1.687,20.11),(.386*side,1.687,20.534),.034,gun,8)
    ellipsoid((.386*side,1.687,20.559),(.072,.072,.085),red,10,6)
lathe((0,-.92,19.5),(0,-1,0),[(0,.562),(.347,.608),(.421,.457),(.59,.446)],vent,24)
group('Blades',(0,-1.546,19.5),'Nacelle')
lathe((0,-1.546,19.5),(0,-1,0),[(-.228,.532),(-.017,.675),(.284,.643),(.622,.523),(.914,.271),(1.047,.055)],enamel,26)
rod((0,-2.478,19.5),(0,-2.609,19.5),.24,band,16,.051)
# Root sleeve -> twisted airfoil -> swept, narrow tip. Cross-section
# thickness decreases independently of the chord. No flat billboards.
sections=[(.422,.221,.223,0,.36),(.844,.216,.216,.02,.36),(1.138,.227,.193,.02,.34),(1.502,.364,.133,.056,.33),(2.382,.483,.104,.163,.304),(3.644,.417,.085,.187,.231),(5.796,.346,.066,.126,.16),(8.241,.256,.052,.04,.112),(9.112,.219,.046,-.022,.085),(9.531,.198,.036,-.058,.082),(10.338,.163,.026,-.121,.067),(10.746,.112,.02,-.203,.051),(10.927,.029,.01,-.255,.039)]
for k in range(3):
    a=tau*k/3+.157
    radial=Vector((sin(a),0,cos(a)))
    tangent=Vector((cos(a),0,-sin(a)))
    center=Vector((0,-1.546,19.5))
    for i,(s1,s2) in enumerate(zip(sections,sections[1:])):
        verts=[];faces=[]
        for r,chord,thickness,offset,pitch in [s1,s2]:
            for j in range(14):
                p=j*tau/14
                x=cos(p)*chord
                y=sin(p)*thickness*(1-.38*cos(p))
                verts.append(tuple(center+radial*r+tangent*(offset+x*cos(pitch)-y*sin(pitch))+Vector((0,x*sin(pitch)+y*cos(pitch)-.021*r,0))))
        for j in range(14):
            n=(j+1)%14
            faces.append((j,n,n+14,14+j))
        if i==len(sections)-2:faces.append(tuple(range(14,28)))
        poly(verts,faces,band if i in [8,10] else enamel)
    rod(center+radial*.671,center+radial*.768,.237,mat,14)
export('Offshore station / wind turbine','coast-wind',eye=(18.9,-75.1,16.982),focus=(0,0,14.68),lighting=5.46)
