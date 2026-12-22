"""Classroom balance and a winding reel. The balance screen and the measured
sample are separate, so the displayed mass always follows the current specimen.
"""
from apparatus import *


def scale():
    for x in [-1.33,1.33]:
        for y in [-.899,.899]:
            cyl((x,y,0),(x,y,.105),.199,rubber,.027)
            cyl((x,y,.088),(x,y,.165),.149,steel,.021)
    box((0,0,.205),(3.221,2.4,.197),marine,.091)
    box((0,0,.427),(3.35,2.56,.529),pearl,.142)
    box((0,-1.239,.436),(3.052,.138,.413),cobalt,.064)
    box((-.32,-1.313,.439),(1.717,.076,.395),navy,.038)
    box((-.32,-1.348,.439),(1.531,.04,.304),display,.021)
    for i in range(3):
        x=.771+.247*i
        forward((x,-1.291,.438),.105,.045,steel)
        forward((x,-1.331,.438),.083,.022,orange if i==2 else pearl)
    for z,h,r,m in [(.697,.06,1.026,graphite),(.751,.079,.759,steel),(.822,.099,1.124,satin),(.919,.041,1.138,silver)]:
        cyl((0,.149,z),(0,.149,z+h),r,m,.014,128)
    for r in [.973,1.084]:ring((0,.149,.964),r,.011,steel)
    shoot('apparatus-scale',(0,0,.479),(0,-18,4.9),3.74,972,.535)


def reel():
    copper=mat('Enamel coated copper','c5612a',.72,.209)
    flare=mat('Lower windings','933717',.71,.38)
    cyl((-.64,0,0),(.64,0,0),.41,rubber,.032)
    cyl((-.603,0,0),(.603,0,0),.824,flare,.021,96)
    for i in range(38):
        x=-.595+1.19*(i+.5)/38
        ring((x,0,0),.836,.01563,copper,'x')
    for k in [-1,1]:
        for z0,z1,r,m in [(.60,.685,1.033,marine),(.678,.714,.976,cobalt),(.71,.732,.601,marine),(.722,.796,.276,steel),(.796,.809,.205,graphite)]:
            cyl((k*z0,0,0),(k*z1,0,0),r,m,.009,96)
        ring((k*.713,0,0),.939,.015,steel,'x')
        for i in range(8):
            a=i*tau/8
            cyl((k*.714,.757*sin(a),.757*cos(a)),(k*.732,.757*sin(a),.757*cos(a)),.069,navy,.007)
    shoot('apparatus-reel',(0,0,0),(6,-11,4.712),2.81,629,.927)


if __name__=='__main__':
    {'scale':scale,'reel':reel}[key]()
