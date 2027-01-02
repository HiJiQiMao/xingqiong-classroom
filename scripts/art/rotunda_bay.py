"""A radial gallery bay and weather canopy for the XQ central hall.

All dimensions are in metres. The gallery shares the datum of the meridian
instrument. Runtime repeats the bay every 22.5 degrees. No screen-space trim.
"""
from marine_parts import *

def build_bay():
    base=Vector((0,-.91,0))
    up=(0,0,1)
    steel=finish('Zinc gallery joints','53626d',.638,.302)
    satin=finish('Satin alloy ribs','b2bcb9',.545,.331)
    chalk=finish('Warm stone casting','ddd9cb',.097,.413)
    blue=finish('Blue-black enamel','1e303e',.336,.31)
    reveal=finish('Recessed gaskets','142031',.062,.562)
    copper=finish('Phosphor bronze nosing','b68951',.689,.296)
    pale=finish('White oak laminated','cda57b',.036,.614)
    deep=finish('Heartwood oak','b9936d',.038,.599)
    lamp=finish('Atrium lights','fff0cc',.09,.283,1.29)
    opal=finish('Edge lamps','ecfdff',.04,.28,1.03)
    group('AtriumBay',base)
    def loc(x,r,h):
        return base+Vector((x,-r,h))
    def offset(a,r,h):
        return loc(sin(a)*r,cos(a)*r,h)
    def batten(a,start,end,z,w,h,m,bev=0):
        box(offset(a,(start+end)/2,z),(w,end-start,h),m,bev,a)
    def arc(a,b,r0,r1,z0,z1,m,n=5):
        # Four faces, two end caps, sharp perimeter edges.
        verts=[];faces=[]
        for i in range(n+1):
            ang=a+(b-a)*i/n
            for r,h in [(r0,z0),(r1,z0),(r1,z1),(r0,z1)]:
                verts.append(tuple(offset(ang,r,h)))
            if i>0:
                j=(i-1)*4
                for k in range(4):faces.append((j+k,j+4+k,j+4+(k+1)%4,j+(k+1)%4))
        faces.extend([(3,2,1,0),tuple(range(n*4,n*4+4))])
        poly(verts,faces,m,False)
    angle=pi/16
    # Full-height column, floor reveal and packers below the mezzanine.
    # A single family of stepped spun profiles fits the 8.22 m grid.
    c=loc(0,8.22,0)
    def spin(profile,mat,sides=18):
        lathe(c,up,profile,mat,sides,True)
    spin([(.001,.228),(.012,.24),(.026,.239),(.032,.218),(.117,.215),(.146,.191)],steel)
    spin([(.132,.192),(.156,.179),(.175,.164),(2.963,.164),(2.987,.177),(3.035,.218)],chalk)
    spin([(.154,.18),(.169,.182),(.184,.166)],copper)
    spin([(.24,.163),(.241,.165),(.25,.166),(.252,.163)],satin)
    spin([(2.972,.172),(2.979,.19),(3.014,.19),(3.076,.323),(3.126,.345),(3.179,.337)],steel)
    spin([(3.006,.19),(3.026,.222)],copper)
    # A recessed oak ceiling with dark expansion joints, a brushed inner lip
    # and a continuous cut-off light below the edge of the upper gallery.
    arc(-angle,angle,6.788,9.883,3.144,3.202,blue,6)
    arc(-angle,angle,6.721,6.814,3.12,3.263,satin,6)
    arc(-angle,angle,6.686,6.725,3.178,3.198,copper,6)
    arc(-angle,angle,6.748,6.82,3.096,3.12,blue,6)
    arc(-angle,angle,6.818,6.921,3.116,3.146,lamp,6)
    for j in range(-9,10):
        a=j*angle/9.5
        material=deep if (j+9)%5 in (1,3) else pale
        if abs(j)<3:
            batten(a,6.961,7.827,3.119,.121,.059,material)
            batten(a,8.611,9.494,3.119,.129,.059,material)
        else:
            batten(a,6.961,9.494,3.119,.121,.059,material)
    # Black reveal on both edges of the slab's inner face.
    for r,y,z in [(6.742,3.218,3.659),(9.554,6.587,7.24)]:
        arc(-angle,angle,r-.012,r+.081,y,y+.048,blue,6)
        arc(-angle,angle,r-.013,r+.074,z-.044,z+.023,satin,6)
    arc(-angle,angle,6.726,6.76,3.275,3.295,copper,6)
    # Two service luminaires land between structural ribs.
    for k in (-1,1):
        a=k*angle*.558
        box(offset(a,8.16,3.066),(.186,1.669,.071),blue,.013,a)
        box(offset(a,8.16,3.037),(.116,1.54,.021),lamp,.006,a)
        for q in (-1,1):
            p=offset(a,8.16+.796*q,3.029)
            rod(p,p+Vector((0,0,-.009)),.019,satin,6)
        # Clevises on the upper floor balustrade.
        a=k*angle*.735
        box(offset(a,6.875,3.775),(.095,.126,.246),steel,.009,a)
        box(offset(a,6.875,4.225),(.056,.061,.953),satin,.006,a)
    # Entry canopy, a stainless grated threshold and the fixed sensor heads.
    group('AtriumPortal',base)
    def panel(x,z,y,w,d,h,m,edge=.008):
        box(loc(x,z,y),(w,d,h),m,edge)
    panel(0,10.716,3.27,5.96,1.383,.173,steel,.031)
    panel(0,10.97,3.386,5.953,1.24,.061,satin,.019)
    panel(0,11.51,3.443,5.196,.163,.57,blue,.04)
    panel(0,11.593,3.698,5.072,.026,.018,copper,.004)
    panel(0,11.593,3.201,5.068,.026,.018,copper,.004)
    for x in [2.474,-2.474]:
        for h in [3.276,3.607]:
            rod(loc(x,11.587,h),loc(x,11.607,h),.022,satin,8)
    panel(0,11.324,3.174,5.54,.042,.025,lamp)
    panel(0,10.525,3.17,4.086,.197,.032,reveal)
    # Low profile Doppler sensor and paired status lights.
    panel(0,10.648,3.142,.553,.183,.118,steel,.035)
    panel(0,10.712,3.126,.423,.106,.084,reveal,.032)
    panel(0,10.766,3.129,.047,.004,.012,opal,.001)
    for k in [-1,1]:
        panel(k*2.184,10.443,1.604,.209,.296,3.16,satin,.027)
        panel(k*2.184,10.443,.195,.251,.329,.382,steel,.027)
        panel(k*2.184,10.603,1.785,.121,.041,2.737,blue,.012)
        panel(k*2.184,10.625,1.81,.019,.009,2.623,lamp,.003)
        panel(k*2.184,10.627,1.216,.141,.053,.281,steel,.016)
        panel(k*2.184,10.652,1.233,.099,.009,.194,reveal,.005)
        # Triangular tie-back, with an eye at each end.
        for x in [k*2.503,k*2.872]:
            a=loc(x,10.12,3.707);b=loc(x,11.224,3.424)
            rod(a,b,.024,satin,8)
            ellipsoid(a,(.043,.046,.044),steel,8,5)
            ellipsoid(b,(.048,.046,.046),steel,8,5)
            panel(x,10.067,3.673,.126,.131,.184,steel)
        panel(k*2.825,10.81,3.177,.043,1.014,.023,opal)
    panel(0,10.24,.018,4.132,.581,.014,satin,.004)
    for i in range(6):
        panel(0,10.04+i*.083,.026,4.047,.028,.003,reveal,.0009)
    # A single lamp reed is shared by both gaskets. The moving glass and
    # aluminium frames are controlled by the runtime airlock mechanism.
