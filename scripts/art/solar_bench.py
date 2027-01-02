"""Cast brass gnomon, enamel levelling table and graduated bronze limb.
The zero of each casting is the atrium floor, +Y toward true north. Lengths
are in metres. The readable enamel and its sundial projection are drawn by
the offline renderer at z=1.082 m from this same ray origin.
"""
from marine_parts import *

def add_solar_bench():
    centre=Vector((0,-5.14,0))
    up=(0,0,1)
    group('SolarBench',centre)
    iron=finish('Midnight enamel','193244',.47,.284)
    rim=finish('Honey brass','cc9652',.788,.255)
    bright=finish('Polished gold band','f1c788',.695,.207)
    nickel=finish('Brushed instrument nickel','b8c4c6',.71,.331)
    wafer=finish('Ceramic tablet','e8dbc5',.053,.523)
    def p(x,y,z):return centre+Vector((x,y,z))
    def spin(profile,mat,n=64,loop=False):lathe(centre,up,profile,mat,n,True,loop)
    def radius(a,r,z):return p(r*sin(a),r*cos(a),z)
    # Levelling plinth, alternating recessed rings, ribs and a spun bell.
    spin([(0,.37),(.009,.392),(.052,.392),(.066,.364),(.077,.301),(.102,.24)],iron)
    spin([(.024,.394),(.034,.396),(.044,.393)],rim)
    spin([(.088,.26),(.111,.23),(.135,.174),(.147,.157),(.771,.157),(.815,.258),(.84,.285)],iron)
    for j in range(18):
        a=tau*j/18
        rod(radius(a,.157,.172),radius(a,.157,.755),.007,nickel,6)
    for z in [.153,.766]:spin([(z-.01,.164),(z,.174),(z+.008,.174),(z+.014,.162)],rim)
    spin([(.815,.252),(.862,.422),(.889,.561),(.903,.608),(.938,.608),(.946,.581)],nickel)
    spin([(.89,.579),(.896,.609),(.906,.61)],iron)
    # Three independent jack screws with engraved thumbwheels, locknuts
    # and a standoff between the pedestal and the floating circular plate.
    for j in range(3):
        a=tau*j/3+pi
        u,v=.496*sin(a),.496*cos(a)
        for z,t,r,m,n in [(.943,.997,.029,nickel,12),(.951,.964,.051,iron,6),(.964,.979,.064,rim,28),(.978,.994,.038,iron,12)]:
            rod(p(u,v,z),p(u,v,t),r,m,n)
        for k in range(18):
            x=u+.063*cos(k*tau/18);y=v+.063*sin(k*tau/18)
            rod(p(x,y,.966),p(x,y,.978),.0021,bright,4)
    spin([(.992,.551),(.997,.608),(1.004,.648),(1.021,.67),(1.057,.67),(1.066,.663),(1.071,.63)],iron,96)
    spin([(1.009,.656),(1.014,.672),(1.024,.673),(1.029,.67)],rim,96)
    spin([(1.047,.671),(1.051,.672),(1.055,.671)],nickel,96)
    spin([(1.064,.653),(1.072,.662),(1.081,.659),(1.085,.649),(1.085,.587),(1.08,.574),(1.064,.574)],rim,112,True)
    spin([(1.068,.578),(1.081,.578)],wafer,96)
    for r in [.583,.647]:hoop(p(0,0,1.085),up,r,.002,bright,104,5)
    for j in range(120):
        a=j*tau/120
        major=j%5==0
        rod(radius(a,.59,1.085),radius(a,.632 if major else .611,1.085),.003 if major else .0016,iron,4)
        if j%15==0:
            rod(radius(a,.639,1.085),radius(a,.639,1.089),.006,nickel,6)
    # Twin telescopic sleeves. The scene stores the fully extended, engraved
    # 200 mm scale. All three pieces share the same datum on the enamel. Both
    # bores are open so the sleeves genuinely nest, without scaling the metal.
    def tube_mm(profile,m,closed=True,n=32):
        spin([(1.082+z*.001,r*.001) for z,r in profile],m,n,closed)
    def stripe(z,r,m):
        tube_mm([(z-.72,r-.28),(z-.72,r),(z+.72,r),(z+.72,r-.28)],m,True,24)
    group('GnomonSocket',p(0,0,1.082),'SolarBench')
    tube_mm([(-1,20),(1,22),(3,22),(6,19),(8,14),(9,12)],iron,False)
    tube_mm([(1.2,21.95),(1.6,22.2),(2.1,22.2),(2.4,21.95)],bright)
    # Fixed guide. Its 9 mm bore accepts the retracted middle sleeve.
    tube_mm([(8.8,11.6),(12,11.6),(14,10.9),(69,10.9),(71,12.5),(72,13.4),
             (77.8,13.4),(79.4,12),(80,11.3),(80,9.4),(79.5,9),(8.8,9)],rim)
    for z in (20,30,40,50,60,70):stripe(z,11.21 if z<70 else 12.2,iron)
    for k in range(20):
        x=.0134*cos(k*tau/20);y=.0134*sin(k*tau/20)
        rod(p(x,y,1.1543),p(x,y,1.1594),.00065,bright,5)
    group('GnomonSleeve',p(0,0,1.082),'SolarBench')
    # At full extension 12 mm remain captive. The collars are always above
    # their respective sockets throughout the 50 mm stroke.
    tube_mm([(68,7.8),(69,8.45),(80,8.45),(81,8.19),(122,8.19),(123,8.48),
             (131,8.48),(132,9.4),(133,9.4),(134,8.4),(134,6.72),(133.5,6.35),(68,6.35)],nickel)
    for z in (90,100,110,120,130):stripe(z,8.57 if z==130 else 8.42,iron)
    group('Gnomon200',p(0,0,1.082),'SolarBench')
    tube_mm([(119,5.4),(120,5.92),(134,5.92),(135,5.63),(184.4,5.63),
             (185,6.94),(187,6.94),(188.2,5.71),(200,.061)],bright,False)
    for z in (140,150,160,170,180):stripe(z,5.91,iron)
    # Directional witness mark for the local north reference.
    group('SolarBench')
    box(p(0,.617,1.089),(.018,.046,.007),red,.002)
