"""ORBIT S-09. Survey launch and its steerable mast, with the waterline at Z=0.
Blender -Y faces forward and maps to the coast's +Z after glTF conversion.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *

hull=finish('Ocean navy launch','083853',.34,.289)
edge=finish('Hull white / stern','f3f1e0',.18,.276)
deck=finish('Deck topcoat','7b9697',.39,.51)
amber=finish('Rescue / signal','ff671e',.16,.29)
rubber=finish('Launch fender','1d2632',.075,.65)
pane=finish('Launch bridge glass','153c52',.49,.09)
tint=finish('Sun visor','1b2638',.2,.163)
copper=finish('Copper tape','c84021',.36,.457)
ice=finish('Wing lights','caeeff',.08,.12,2.6)
up=(0,0,1)
# A series of measured sections, from the flat transom to the stem. The
# topsides are split at the chine, boot stripe, flare and rubbing strake.
frames=[(-3.88,1.214,.89),(-3.4,1.333,.9),(-2.4,1.382,.917),(-1.4,1.4,.948),(-.3,1.416,.989),(.68,1.411,1.031),(1.51,1.337,1.081),(2.37,1.175,1.142),(3.01,.946,1.212),(3.59,.661,1.276),(3.99,.369,1.325),(4.29,.06,1.371)]
def beam(z,f,y,ext=0):
    return [(w*f+ext,-p,z+h*y) for p,w,h in frames]
def band(rows,m,smooth=False):
    n=len(rows[0])
    points=[q for r in rows for q in r]
    faces=[]
    for j in range(len(rows)-1):
        for k in range(n-1):
            f=j*n+k
            faces.append((f,f+n,f+n+1,f+1))
    poly(points,faces,m,smooth)
for s in [-1,1]:
    def belt(m,*lines):
        strips=[beam(z,f*s,h,s*off) for z,f,h,off in lines]
        band(strips if s>0 else list(reversed(strips)),m,True)
    belt(copper,(-.54,.19,0,0),(-.227,.82,0,0),(.09,.94,0,0))
    belt(edge,(.09,.94,0,0),(.15,.954,0,0))
    belt(hull,(.15,.954,0,0),(.21,.97,0,0),(.0,1,.68,0))
    belt(amber,(.0,1,.68,0),(.0,1,.85,0))
    belt(edge,(.0,1,.85,0),(.0,.998,1,0))
    pipe(beam(0,.998*s,.934),.096,rubber,12)
    pipe(beam(0,1*s,.67),.022,white,8)
    pipe(beam(0,.963*s,1),.039,edge)
    for p in [-3.24,-1.96,0,1.51]:
        x=s*(1.28 if p<1.5 else 1.185)
        rod((x,-p,.945),(x,-p,1.157),.045,silver)
        rod((x,-p-.101,1.156),(x,-p+.101,1.156),.036,silver)
    for r in [1,2,3]:
        x,y,z=frames[r][1]*s,-frames[r][0],frames[r][2]
        rod((x*.893,y,z-.137),(x*1.015,y,z-.181),.094,rubber,18)
        hoop((x*1.015,y,z-.181),(1,0,0),.076,.011,silver,16)
    rail=[(s*w*.876,-p,h+.515) for p,w,h in frames[6:]]
    pipe(rail,.022,silver)
    for i,(x,y,z) in enumerate(rail):
        if i%2==0 or i==len(rail)-1:rod((x,y,z-.54),(x,y,z),.022,silver,8)
    for i in range(4):
        y=1.3+i*.812
        rod((s*1.197,y,.868),(s*1.197,y,1.581),.021,silver,9)
    pipe([(s*1.197,1.3+i*.812,1.581) for i in range(4)],.021,silver,9)
    for i in [0,1]:
        box((s*1.165,1.763+.803*i,1.263),(.152,.57,.313),amber,.052)
        for t in [-1,1]:box((s*1.165,1.763+.803*i+.19*t,1.263),(.157,.081,.319),white,.024)
band([beam(0,1,1),beam(0,-1,1)],deck)
box((0,3.864,.295),(2.425,.058,1.191),hull,.021)
box((0,3.901,.754),(2.429,.022,.152),amber,.01)
box((0,-4.28,.645),(.121,.076,1.464),tint,.019)
# Faceted cabin. Continuous frames return over the raked windshield.
def rings(x,y,dy,z,notch):
    return [(-x+notch,y-dy,z),(x-notch,y-dy,z),(x,y-dy+notch,z),(x,y+dy-notch,z),(x-notch,y+dy,z),(-x+notch,y+dy,z),(-x,y+dy-notch,z),(-x,y-dy+notch,z)]
def frustum(lo,hi,m):
    fs=[tuple(reversed(range(8))),tuple(range(8,16))]
    for i in range(8):
        j=(i+1)%8;fs.append((i,j,j+8,i+8))
    poly(lo+hi,fs,m,False)
frustum(rings(1.063,-.335,1.814,.883,.304),rings(1.01,-.266,1.74,1.584,.271),edge)
frustum(rings(1.027,-.283,1.756,1.397,.273),rings(1.02,-.266,1.746,1.547,.269),amber)
lo=rings(1.014,-.257,1.73,1.578,.274)
hi=rings(.923,-.11,1.573,2.434,.291)
frustum(lo,hi,pane)
for q,e in zip(lo,hi):rod(q,e,.048,white,8)
for j in range(8):
    rod(lo[j],lo[(j+1)%8],.045,paint,8)
    rod(hi[j],hi[(j+1)%8],.043,paint,8)
for s in [-1,1]:
    for k in [-1.04,-.274,.359,.89]:
        rod((s*1.016,k,1.584),(s*.928,k+.084,2.424),.038,white,8)
    rod((s*.258,-1.993,1.58),(s*.236,-1.69,2.45),.03,edge,8)
    rod((s*.456,-2.005,1.592),(s*.374,-1.832,2.106),.018,black,8)
    rod((s*.374,-1.844,2.106),(s*.341,-1.732,2.365),.018,black,8)
    box((s*1.058,-.714,1.18),(.023,1.75,.285),hull,.009)
    label('S-09', (s*1.075,-.714,1.188),.243,edge,(pi/2,0,pi*s/2))
    box((s*.986,1.989,1.014),(.312,.422,.176),paint)
    rod((s*.982,1.99,1.076),(s*.982,1.99,1.594),.068,silver)
    rod((s*.982,1.99,1.583),(s*.982,3.453,1.443),.036,orange)
    box((s*.558,3.976,.444),(.634,.551,.81),rubber,.121)
    box((s*.558,4.044,.714),(.633,.491,.121),white,.038)
    box((s*.558,4.035,.129),(.276,.417,.762),black,.061)
frustum(rings(1.092,-.16,1.776,2.4,.312),rings(1.09,-.16,1.757,2.495,.312),tint)
frustum(rings(1.091,-.16,1.766,2.482,.301),rings(1.04,-.16,1.71,2.61,.3),amber)
box((0,.173,2.64),(1.826,1.922,.058),edge)
for i in range(2):
    box((-.391+.782*i,-.047,2.679),(.758,1.242,.062),glass)
    for k in range(5):box((-.391+.782*i,-.51+k*.235,2.714),(.757,.013,.009),gun,0)
box((0,2.566,1.21),(1.237,1.459,.534),white,.047)
box((0,2.566,1.468),(1.298,1.5,.09),amber)
for s in (-1,1):
    for g in [-.477,.477]:
        box((g,2.566,1.533),(.057,1.5,.043),gun,.008)
    # Float recovery cradle and antenna supports.
    rod((s*.591,.764,2.643),(s*.185,.741,3.563),.058,white,10)
    rod((s*.933,-.361,2.612),(s*.929,-.361,3.158),.019,black,7)
    rod((s*.939,-.997,2.575),(s*.939,-.997,2.694),.095,green if s>0 else red,12)
    rod((s*.68,-1.784,2.56),(s*.68,-1.929,2.56),.066,ice,12)
    hoop((s*1.061,.676,1.802),(1,0,0),.253,.066,orange)
    for d in [-1,1]:
        for k in [-1,1]:
            a=(s*1.064,.676+.178*d,1.802+.178*k)
            rod((a[0],a[1]-.032*k,a[2]+.032*d),(a[0],a[1]+.032*k,a[2]-.032*d),.07,edge,8)
rod((0,.752,2.699),(0,.752,3.745),.086,white,12,.052)
rod((-.68,.752,3.389),(.68,.752,3.389),.032,white,12)
rod((0,.752,3.724),(0,.752,3.862),.093,amber,10)
rod((-.59,.752,3.41),(-.59,.752,4.105),.014,paint,8)
ellipsoid((.59,.752,3.489),(.106,.106,.145),white,16,8)
group('SurveyScanner',(0,.752,3.886))
box((0,.752,3.878),(1.215,.214,.131),white,.039)
box((0,.752,3.958),(1.053,.179,.031),tint,.014)
export('S-09 / Coastal survey launch','coast-launch',eye=(8.65,-12.63,5.821),focus=(0,0,1.08),lighting=1.29)
