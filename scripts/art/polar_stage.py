"""Coaxial optical stage. The specimen rides the inner graduated drum.
The exterior carriage stays fixed to the table and carries the zero index.
"""
from marine_parts import *

def build_stage():
    # Separate model space in the shared Blender master, both instruments rest
    # on the same bench plane. The browser centres the one being examined.
    q=1.76
    base=(q,0,0)
    axis=(0,0,1)
    case=finish('Ceramic case','e2e7e5',.21,.32)
    frame=finish('Anodised indigo','182d40',.48,.345)
    inset=finish('Blackened collet','0d161e',.31,.56)
    nickel=finish('Brushed scale','bac5c6',.66,.32)
    bronze=finish('Anodised brass','de9f50',.74,.264)
    cloth=finish('Light trap','090f14',.07,.84)
    frost=finish('Scale transfer','ecf3f4',.18,.394)
    cyan=finish('Graduation turquoise','74dcd9',.31,.275)
    amber=finish('Reference index','ffa73a',.19,.296,.35)
    def annulus(z,t,r,R,m,n=72,bev=.002):
        d=min(bev,t*.23,(R-r)*.238)
        lathe((q,0,z),axis,[(0,R-d),(d,R),(t-d,R),(t,R-d),(t,r+d),
              (t-d,r),(d,r),(0,r+d)],m,n,True,True)
    def at(r,a,z):return (q+sin(a)*r,-cos(a)*r,z)
    group('OpticalStage',base)
    for n in range(3):
        a=tau*(n/3+.5)
        x,y,z=at(.353,a,0)
        rod((x,y,.001),(x,y,.041),.066,black,24)
        rod((x,y,.032),(x,y,.053),.068,nickel,24)
        hoop((x,y,.032),axis,.062,.005,gun,24,5)
    lathe(base,axis,[(.043,.392),(.049,.421),(.062,.446),(.096,.451),(.117,.447),
        (.143,.428),(.147,.422)],case,80)
    for z,r in [(.062,.444),(.125,.442)]:hoop((q,0,z),axis,r,.004,nickel,80,5)
    annulus(.136,.041,.249,.441,frame)
    annulus(.172,.029,.352,.458,gun)
    annulus(.196,.025,.357,.462,frame)
    annulus(.221,.005,.36,.45,inset)
    annulus(.225,.0022,.391,.394,bronze,80,.0005)
    annulus(.221,.003,.45,.461,nickel,86,.0005)
    annulus(.225,.002,.36,.369,bronze,92,.0006)
    annulus(.176,.022,.231,.276,cloth)
    # The field port and its two index marks do not rotate with the crystal.
    for s in (-1,1):
        for a in [0,pi/2]:
            u=a if s==1 else a+pi
            p=at(.377,u,.23)
            tri=[at(.36,u,.229),at(.388,u-.026,.229),at(.388,u+.026,.229)]
            poly(tri,[(0,1,2)],amber if not u else cyan,False)
            box(at(.375,u,.229),(.0022,.032,.0013),amber if not u else cyan,0,u)
    for n in range(8):
        a=(n+.5)*tau/8
        x,y,z=at(.426,a,.225)
        rod((x,y,.225),(x,y,.23),.0108,nickel,14)
        rod((x,y,.23),(x,y,.2304),.006,inset,6)
        box((x,y,.2306),(.012,.0016,.0007),frame,0,a)
    # Radial retaining grooves, enamel index dashes, serial and illumination LEDs.
    for n in range(72):
        a=n*tau/72
        if abs(sin(a))>.15 and abs(cos(a))>.15:
            box(at(.446,a,.188),(.01,.01,.014),inset,.001,a)
    for s in (-1,1):
        label('POLAR     /     01' if s==1 else 'X Q    OPTICS',at(.415,pi if s==1 else 0,.227),.0215,frost,(0,0,0))
    for n in range(3):
        x,y,z=at(.417,pi/2+(n-1)*.047,.229)
        rod((x,y,.225),(x,y,.23),.0076,gun,12)
        rod((x,y,.23),(x,y,.231),.0056,cyan if n!=1 else amber,12)
    for n in range(7):
        a=1.5*pi+.03*(n-3)
        box(at(.417,a,.227),(.005,.025,.003),gun,.001,a)
    # Encoder on the side with brass shoulders and a machined grip.
    for x,r,l,m in [(.424,.073,.043,frame),(.462,.053,.027,bronze),(.49,.071,.108,frame),(.594,.064,.011,nickel),(.604,.047,.006,gun)]:
        rod((q+x,0,.103),(q+x+l,0,.103),r,m,32)
    for n in range(40):
        a=tau*n/40
        y=cos(a)*.071;z=.103+sin(a)*.071
        rod((q+.5,y,z),(q+.589,y,z),.0021,nickel,5)
    # Graduated dial on an annular bearing. Air gaps separate all rigid parts.
    group('SpecimenDrum',base,'OpticalStage')
    annulus(.201,.026,.235,.352,frame,88)
    annulus(.226,.005,.239,.349,inset,88,.001)
    annulus(.231,.003,.238,.25,nickel,76,.0006)
    annulus(.23,.003,.342,.351,bronze,88,.0006)
    annulus(.216,.011,.227,.235,black,76,.001)
    for j in range(180):
        a=-tau*j/180
        d=.027 if j%15==0 else .018 if j%5==0 else .011
        box(at(.337-d*.5,a,.232),(.0028 if j%5==0 else .0014,d,.0016),
            amber if j==0 else frost if j%5==0 else nickel,0,a)
        if j%15==0:
            label(str(2*j),at(.289,a,.232),.026,amber if j==0 else frost,(0,0,a))
    for j in range(4):
        a=tau*j/4
        box(at(.259,a,.233),(.006,.014,.0016),cyan,0,a)
    group('PressureHull')
