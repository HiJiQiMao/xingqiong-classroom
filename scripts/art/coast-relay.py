"""Mezzanine rail carrier. Body and moving cassette share a zero at the track.
X runs along the rail, -Y faces out to sea. The actuator travels 0.52 m.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_parts import *

# The trolley rides just below the split guide rail.
cw=finish('Warehouse ivory','f8eddb',.26,.278)
cargo=finish('Safety orange carrier','ff6021',.225,.306)
teal=finish('Ocean sample blue','08727d',.312,.251)
polish=finish('Cooled sample steel','b5dce1',.67,.197)
box((0,0,-.172),(1.842,.737,.166),paint,.04)
box((0,0,-.272),(1.68,.697,.085),silver,.017)
box((0,0,-.369),(1.432,.608,.162),gun,.048)
for s in [-1,1]:
    box((0,s*.364,-.162),(1.762,.048,.091),gold,.015)
    box((0,s*.319,-.345),(.491,.061,.096),lamp,.018)
    for t in [-1,1]:
        x=s*.635
        y=t*.278
        # Bearing, tyre and concentric locking nut.
        lathe((x,0,-.051),(0,t,0),[(.172,.072),(.197,.127),(.306,.127),(.344,.074)],black,16)
        rod((x,.296*t,-.051),(x,.353*t,-.051),.081,silver,14)
        rod((x,.341*t,-.051),(x,.366*t,-.051),.043,gun,6)
        rod((x,y,-.271),(x,y,-.807),.062,gun,12)
        for h in [-.766,-.485]:
            rod((x,y,h),(x,y,h-.047),.076,brass,12)
# Two-stage lift. The polished rods remain within their outer tubes.
group('Cradle',(0,0,0))
for x in [-.635,.635]:
    for y in [-.278,.278]:
        rod((x,y,-.265),(x,y,-.891),.037,silver,10)
box((0,0,-.862),(1.701,.793,.109),black,.024)
box((0,0,-.922),(1.951,.881,.112),cargo,.036)
box((0,0,-1.684),(1.912,.84,.126),cargo,.029)
box((0,0,-1.775),(1.72,.715,.07),gun,.023)
box((0,0,-1.299),(1.584,.298,.75),black,.04)
# Thermal samples sit in separate reinforced sleeves. Readable from both
# directions through the glazing or from an inside inspection camera.
for s in [-1,1]:
    for x in [-.855,.855]:
        box((x,0,-1.292),(.155,.827,.714),cargo,.02)
        box((x,.409*s,-1.314),(.097,.02,.515),gold,.007)
        box((x,.427*s,-1.03),(.106,.025,.072),cw,.009)
        box((x,.432*s,-1.552),(.106,.033,.061),green,.008)
    for i in range(5):
        x=(i-2)*.308
        y=.177*s
        lathe((x,y,-1.639),(0,0,1),[(.0,.082),(.052,.137),(.468,.137),(.514,.111),(.574,.079)],polish,12)
        rod((x,y,-1.534),(x,y,-1.289),.139,teal if i%2 else white,12)
        rod((x,y,-1.303),(x,y,-1.271),.144,gun,12)
        rod((x,y,-1.145),(x,y,-1.037),.109,gold if i%2 else blue,12)
        rod((x,y,-1.044),(x,y,-.969),.072,black,10)
    box((0,s*.361,-1.544),(1.55,.058,.094),silver,.014)
    box((0,s*.361,-1.205),(1.55,.061,.055),paint,.017)
    box((0,s*.411,-1.345),(.726,.043,.267),paint,.018)
    label('O R B I T',(0,s*.435,-1.357),.138,cw,(pi/2,0,pi if s==1 else 0))
    for x in [-.594,.594]:
        box((x,s*.427,-.918),(.304,.044,.048),lamp,.009)
export('R-06 / refrigerated sample relay','coast-relay',eye=(2.78,-4.2,.61),focus=(0,0,-.926),lighting=.71)
