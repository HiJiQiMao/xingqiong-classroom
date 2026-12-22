"""Calibrated motion equipment for the whiteboard. The rings and the clock
retain a square optical axis. Moving parts and readings are added at run time.
Usage: python scripts/art/mechanics.py ticker | timer | dial | bob
"""
from apparatus import *


def ticker():
    # Low voltage timer, insulated contacts and spring steel striking arm.
    box((0,0,.171),(3.26,1.99,.37),marine,.133)
    box((0,0,.379),(3.25,1.991,.097),satin,.046)
    for x in [-1.334,1.334]:
        for y in [-.775,.775]:
            disc((x,y,-.046),.166,.18,rubber,.042)
            disc((x,y,.435),.072,.025,silver,.008)
            box((x,y,.451),(.085,.01,.005),graphite,0)
    box((1.07,-.081,.49),(1.94,.73,.047),ivory,.011)
    for x in [.74,1.396]:
        for y in [-.449,.291]:box((x,y,.53),(.118,.071,.183),satin,.014)
        box((x,-.08,.639),(.114,.769,.061),satin,.01)
    box((-.81,0,.882),(1.13,1.34,.862),teal,.089)
    for y in [-.686,.686]:
        box((-.813,y,.876),(1.098,.072,.882),navy,.054)
        for x in [-1.232,-.42]:
            for z in [.609,1.159]:bolt(x,y-.046,z,.048)
    for j in range(26):
        y=.603-j*.0483
        ring((-.811,y,.872),.525,.028,honey,'y')
    for y in [-.45,.454]:
        box((-.85,y,1.402),(1.248,.137,.209),graphite,.022)
        disc((-1.179,y,1.528),.08,.057,silver,.01,16)
    box((-.209,0,1.488),(1.966,.264,.055),silver,.018)
    box((-.598,0,1.612),(.403,.362,.194),marine,.031)
    disc((-.598,0,1.754),.124,.149,honey,.02)
    disc((.636,0,.977),.031,.984,steel,.008)
    disc((.636,0,1.534),.111,.082,honey,.012)
    for x,k in [(-1.023,red),(-.449,graphite)]:
        for z,r,h,m in [(.427,.122,.06,steel),(.508,.109,.118,k),(.611,.068,.105,honey),(.666,.096,.106,k)]:
            disc((x,-.846,z),r,h,m,.01,24)
    for y in [-.3,.455]:
        box((.372,y,.767),(.176,.114,.699),steel,.025)
    box((.372,.073,1.105),(.21,.92,.131),satin,.021)
    forward((.375,-.391,.907),.195,.116,marine);forward((.375,-.481,.907),.115,.086,silver)
    bolt(.375,-.575,.907,.072)
    shoot('apparatus-ticker',(.03,0,.84),(3.7,-10.2,5.02),4.94,666,.708)


def timer():
    # Polished steel bezel, crown and a rubberised edge. No baked hands.
    forward((0,.187,0),1,.42,marine,.112,144)
    forward((0,-.019,0),1.003,.139,silver,.045,144)
    forward((0,-.166,0),.982,.093,satin,.048,144)
    ring((0,-.243,0),.902,.049,silver,'y');forward((0,-.258,0),.869,.04,graphite,.02,144)
    forward((0,-.292,0),.852,.035,ivory,.007,144)
    for j in range(120):
        a=j*tau/120;k=0 if j%10==0 else 1 if j%2==0 else 2;w,h=[(.021,.098),(.014,.057),(.007,.032)][k]
        d=.832-h/2;q=box((d*sin(a),-.328,d*cos(a)),(w,.011,h),orange if j==0 else marine,.002)
        q.rotation_euler[1]=a
    for z,w,h,m in [(1,.133,.142,steel),(1.11,.075,.108,honey),(1.21,.167,.145,marine),(1.274,.148,.025,orange)]:
        disc((0,0,z),w,h,m,.02)
    ring((0,.02,1.128),.257,.03,satin,'y')
    for j in [-1,1]:
        a=.703*j
        for z,w,h,m in [(1,.085,.128,steel),(1.097,.116,.097,orange if j==1 else teal)]:
            cyl(((z-h/2)*sin(a),0,(z-h/2)*cos(a)),((z+h/2)*sin(a),0,(z+h/2)*cos(a)),w,m,.015)
    shoot('apparatus-timer',(0,0,0),(0,-10,0),2.189,603,1.31,False)


def dial():
    forward((0,.45,0),1.67,.6,marine,.109,176)
    for r,y,m,d in [(1.678,.18,silver,.109),(1.676,.035,silver,.156),(1.629,-.106,satin,.112),(1.548,-.183,navy,.058),(1.48,-.235,marine,.052)]:
        forward((0,y,0),r,d,m,.018,184)
    for j in range(120):
        a=tau*j/120;k=0 if j%10==0 else 1 if j%5==0 else 2;w,h=[(.037,.118),(.021,.088),(.009,.061)][k]
        d=1.527-h/2;u=box((d*sin(a),-.298,d*cos(a)),(w,.025,h),honey if k==0 else ivory,.003);u.rotation_euler[1]=a
    for r in [.26,.52,.78,1.04,1.3]:ring((0,-.29,0),r,.004,steel,'y')
    for j in range(8):
        a=j*tau/8;bolt(1.585*sin(a),-.206,1.585*cos(a),.034)
    forward((0,-.273,0),.182,.08,steel);forward((0,-.319,0),.156,.152,honey);forward((0,-.432,0),.096,.058,steel)
    shoot('apparatus-dial',(0,0,0),(0,-9,0),3.52,824,1,False)


def bob():
    brass=mat('Burnished brass','df962b',.86,.185)
    ball((0,0,0),(1,1,1),brass)
    ring((0,0,0),.994,.011,honey,'z')
    for z,r,h,m in [(.963,.197,.101,silver),(1.036,.124,.128,steel),(1.128,.188,.089,honey)]:disc((0,0,z),r,h,m,.017)
    ring((0,0,1.261),.112,.035,steel,'y')
    shoot('apparatus-bob',(0,0,0),(0,-9,0),2.137,231,1.36,False)


if __name__=='__main__':
    {'ticker':ticker,'timer':timer,'dial':dial,'bob':bob}[key]()
