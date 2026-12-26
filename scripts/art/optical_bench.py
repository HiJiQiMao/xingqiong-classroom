"""Original illustrations of equipment. k=eye stays uncropped so that the
ray tracing overlay uses the same lens plane as the anatomical section."""
from apparatus import *


def eye():
    vanilla=mat('Sclera','f3e4d2',.02,.32)
    blood=mat('Choroid','943d26',.03,.31)
    iris=mat('Iris','0e6b78',.14,.24)
    pupil=mat('Margin','13182d',.1,.3)
    retina=mat('Retina','f5a052',.025,.36)
    redvein=mat('Vessel','ad3224',0,.37)
    jelly=mat('Vitreous','effaff',.01,.263,.38)
    lens=mat('Lens','83ddef',.05,.127,.39)
    sheath=mat('Optic nerve','ef9a55',.012,.38)
    # The front plane is y = 0. Leave a window near the cornea.
    def arc(r,a,b,y,m,d,count=130):
        wire([(r*cos(a+(b-a)*i/count),y,r*sin(a+(b-a)*i/count)) for i in range(count+1)],d,m)
    for r,k,m,w in [(.967,.73,vanilla,.054),(.902,.748,blood,.029),(.859,.91,retina,.022)]:
        arc(r,-pi+k,pi-k,0,m,w)
    ball((-.024,.14,0),(.892,.114,.872),jelly)
    for s in [-1,1]:
        for j in range(53):
            a=s*(.12+2.104*j/53);r=.867+random.random()*.019
            cyl(((r-.012)*cos(a),-.014,(r-.012)*sin(a)),((r+.014)*cos(a),-.014,(r+.014)*sin(a)),.0038,sheath,.002,8)
        for i in range(10):
            p=[(-.74-.022*cos(i*.44),-.013,.622*s),(-.677+i*.014,-.023,s*(.477+.029*sin(i))),(-.661+i*.011,-.05,.373*s)]
            wire(p,.0051,vanilla)
        muscle=ball((-.684,0,s*.591),(.147,.057,.081),blood);muscle.rotation_euler[1]=-s*.637
        for j in range(7):
            ball((-.685+j*.019,-.046,s*(.511+j*.014)),(.023,.041,.046),blood)
        band=ball((-.84,-.043,s*.433),(.047,.05,.206),iris);band.rotation_euler[1]=-.439*s
        ball((-.914,-.059,.251*s),(.038,.047,.05),pupil)
        wire([(-.72,-.012,.678*s),(-.816,-.022,.546*s),(-.918,-.022,.266*s)],.017,iris)
        # Draw several thin branches along the posterior wall.
        for j in range(4):
            a=.18+j*.365;arc(.803+j*.006,s*(a-.134),s*(a+.179),-.016,redvein,.0058,32)
            for k in range(3):
                v=a-.07+.076*k
                wire([(.81*cos(v),-.017,s*.81*sin(v)),(.776*cos(v+.052),-.012,s*.776*sin(v+.052)),(.759*cos(v+.098),-.012,s*.759*sin(v+.098))],.0038,redvein)
    # Cutaway anterior cavity, cornea and crystalline lens.
    arc(.812,pi-.899,pi+.899,.001,mat('Cornea','79cddd',0,.15,.29),.029)
    wire([(-.332+.812*cos(pi-.899+1.798*i/120),-.022,.812*sin(pi-.899+1.798*i/120)) for i in range(121)],.027,lens)
    ball((-.917,.105,0),(.227,.086,.455),jelly)
    ball((-.629,-.061,0),(.171,.119,.41),lens)
    ball((-.635,-.083,0),(.12,.107,.311),jelly)
    for j in range(9):
        a=-pi/2+.15+j*.007
        wire([(-.629+(.171-j*.0046)*cos(a+(pi-.3)*q/67),-.122,.39*sin(a+(pi-.3)*q/67)) for q in range(68)],.0026,snow)
    # Optic nerve exits below the visual axis.
    start=(.858,.08,-.296);end=(1.389,.07,-.532)
    cyl(start,end,.124,vanilla,.035,64,.102)
    for j in range(-4,5):
        wire([(.849+.058*i,-.016,-.302-.028*i+.017*j+.006*sin(j+.57*i)) for i in range(10)],.009,sheath if j%2 else retina)
    shoot('apparatus-eye',(.12,0,0),(0,-12,0),2.788,970,.79,False,1.04,1.019)


def laser():
    for a,b,r,m in [(-1.084,-.913,.324,rubber),(-.97,.563,.359,marine),(.512,.633,.367,honey),(.618,.916,.312,navy),(.912,1.012,.282,steel),(1.01,1.075,.242,navy),(1.074,1.094,.139,red)]:
        cyl((a,0,0),(b,0,0),r,m,.02)
    for j in range(8):
        ring((.074+j*.049,0,0),.358,.019,satin,'x')
    for j in range(16):
        a=tau*j/16;cyl((.648,.312*sin(a),.312*cos(a)),(.899,.312*sin(a),.312*cos(a)),.018,graphite,.007,12)
    box((-.467,0,.347),(.48,.281,.052),satin,.026)
    box((-.464,0,.392),(.333,.225,.066),orange,.032)
    forward((-.519,-.328,0),.128,.052,silver);forward((-.519,-.377,0),.086,.016,cyan)
    shoot('apparatus-laser',(0,0,0),(.774,-13,.781),2.393,602,.51)


def weight():
    lathe(0,0,0,[(0,.031),(.616,.031),(.68,.05),(.71,.093),(.71,.892),(.687,.961),(.633,.977),(.224,.977),(.193,1.017),(.193,1.163),(.39,1.163),(.417,1.205),(.417,1.384),(.364,1.417),(.01,1.417)],gold)
    for z in [.131,.849]:ring((0,0,z),.702,.016,honey)
    for j in range(42):
        a=tau*j/42;disc((.416*sin(a),.416*cos(a),1.214),.012,.147,honey,.002,10)
    shoot('apparatus-weight',(0,0,.711),(0,-13,2.66),1.774,436,1.12)


def sub(expose=True):
    yellow=mat('Research yellow','ffab15',.13,.24)
    # Pressure hull, observation band and a separate rear thruster cage.
    ball((.01,0,0),(2.129,.776,.766),yellow)
    for x in [-1.19,1.08]:
        ring((x,0,0),.769*sqrt(1-((x-.01)/2.129)**2),.041,steel,'x')
    for j,x in enumerate([-.69,.02,.726,1.319]):
        y=-.735*sqrt(1-(x/2.129)**2);r=.174 if j==3 else .213
        forward((x,y+.133,.054),r+.064,.208,navy,.025);forward((x,y-.073,.054),r+.022,.06,satin,.014)
        ball((x,y-.126,.054),(r,.083,r),display)
        for k in range(8):
            a=k*pi/4;forward((x+(r+.029)*sin(a),y-.131,.054+(r+.029)*cos(a)),.014,.017,steel,.003,12)
    box((-.252,0,.791),(.983,.713,.887),yellow,.183)
    box((-.245,0,1.198),(.875,.696,.142),navy,.053)
    for i in range(2):
        x=-.466+i*.353;h=1.551+i*.262
        disc((x,0,1.156),.081,h-1.156,steel,.012);cyl((x-.04,0,h),(x+.263,0,h),.106,navy,.019)
        cyl((x+.192,0,h),(x+.301,0,h),.117,silver,.008)
    cyl((-2.251,0,0),(-1.93,0,0),.147,steel,.023)
    ring((-2.189,0,0),.56,.067,marine,'x')
    for j in range(5):
        a=j*tau/5;blade=ball((-2.21,.317*sin(a),.317*cos(a)),(.079,.155,.247),gold);blade.rotation_euler[0]=-a
    o=box((-1.626,0,.252),(.452,.16,.966),marine,.072);o.rotation_euler[1]=-.312
    for s in [-1,1]:
        o=box((-1.61,s*.59,-.056),(.615,.933,.141),navy,.063);o.rotation_euler[2]=s*.377
        box((0,s*.481,-.774),(2.65,.096,.117),steel,.039)
        for x in [-.91,.961]:box((x,s*.481,-.557),(.131,.094,.44),navy,.029)
    if expose:shoot('apparatus-sub',(-.059,0,.438),(4,-20,2.376),5.169,814,.659)


if __name__=='__main__':
    {'eye':eye,'laser':laser,'weight':weight,'sub':sub}[key]()
