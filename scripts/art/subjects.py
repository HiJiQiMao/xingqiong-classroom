from photo import *

def plinth(x,y,r,h):
 disc((x,y,0),r-.06,.065,graphite);disc((x,y,.052),r,.03,chrome);disc((x,y,.08),r,h-.08,snow,.035);ring((x,y,h-.067),r-.005,.008,ice)
def flask(x,y,z,k=1):
 def wall(a,m):lathe(x,y,z,[(r*k,t*k) for r,t in a],m)
 wall([(0,0),(.71,0),(.78,.04),(.793,.105),(.769,.19),(.29,1.29),(.233,1.43),(.233,1.97),(.266,2),(.269,2.033),(.232,2.048),(.208,2.027),(.201,1.42),(.25,1.28),(.746,.142),(.73,.088),(.68,.057),(0,.057)],glass)
 wall([(0,.06),(.68,.06),(.728,.091),(.742,.142),(.456,.805),(.434,.795),(0,.79)],liquid)
 for i in range(11):
  a=.29+.083*i;r=(.769-(a-.19)*.435)*k
  wire([(x+r*sin(j*.014),y-r*cos(j*.014),z+a*k) for j in range(-6,35 if i%5==0 else 19)],.009*k,ivory)
 for i in range(27):
  ball((x+random.uniform(-.36,.36)*k,y+random.uniform(-.32,.32)*k,z+random.uniform(.14,.75)*k),random.uniform(.009,.026)*k,glass)
def molecule(p=(0,0,0),k=.9):
 C=Vector(p);ball(C,.502*k,blue)
 for j,q in enumerate([(.82,-.91,.82),(-1.13,-.68,-.4),(-.59,1,1.05),(.89,.93,-.83)]):
  end=C+Vector(q)*k
  cyl(C,end,.081*k,chrome);ball(end,.346*k,[gold,ice,snow,ice][j])
def pendulum(x,y,z):
 for s in [-1,1]:
  px=x+1.28*s;box((px,y,z+.112),(.52,.95,.224),blue,.068);disc((px,y,z+.183),.169,.21,graphite);disc((px,y,z+.35),.105,2.86,silver);disc((px,y,z+3.07),.145,.31,graphite);ring((px,y,z+3.345),.15,.022,gold)
 cyl((x-1.54,y,z+3.225),(x+1.54,y,z+3.225),.1,chrome)
 box((x,y,z+3.225),(.47,.53,.39),gold,.068);cyl((x,y,z+3.225),(x,y-.39,z+3.225),.119,graphite)
 A=(x,y-.36,z+3.18);B=(x+.67,y-.36,z+.78);cyl(A,B,.018,graphite);ball(B,.449,gold);ring(B,.447,.012,copper);disc((B[0]-.117,B[1],B[2]+.378),.103,.138,copper)
 for i in range(23):
  a=-.32+.027*i;ball((x+sin(a)*2.49,y-.36,z+3.18-cos(a)*2.49),.022 if i%5 else .038,ice)
def sine():
 x=-2.32;z=1.92;r=1.32
 ring((x,0,z),r,.083,blue,'x');ring((x,0,z),r+.12,.018,ice,'x')
 for j in range(32):
  a=j*tau/32;cyl((x,r*cos(a),z+r*sin(a)),(x,(r+.14)*cos(a),z+(r+.14)*sin(a)),.015,silver,0,16)
 a=.98;P=(x,r*cos(a),z+r*sin(a));Q=(x+.895*a,0,z+r*sin(a))
 cyl((x,0,z),P,.036,gold);cyl((x,0,z),(x+6.12,0,z),.022,silver);ball((x,0,z),.121,gold);ball(P,.158,gold);cyl(P,Q,.023,gold);ball(Q,.181,gold);cyl((Q[0],0,z),Q,.02,chrome)
 for i in range(6):
  wire([(x+.895*a,0,z+r*sin(a)) for a in [tau*(i+j/100)/6 for j in range(101)]],.1,[ice,ice,blue,blue,indigo,indigo][i])
 for i in range(1,13):
  X=x+.895*tau*i/12;h=r*sin(tau*i/12);ball((X,0,z),.045,silver)
  if abs(h)>.02:cyl((X,0,z),(X,0,z+h),.009,ice,0,10)
 render('sine',1300,700,(.53,0,1.82),(-10,-16,8),8.35)
if __name__=='__main__':
 key=sys.argv[-1]
 if key=='bench':
  plinth(-1.8,.44,2.03,.42);pendulum(-1.8,.44,.42);plinth(1.21,1.25,1.3,.73);molecule((1.12,1.25,2.47),1.04);flask(.63,-.86,0,1.12);flask(2.22,-.51,0,.72);ball((-3.4,-1.2,.42),.42,blue);ball((-2.64,-1.3,.18),.18,chrome)
  render('bench',1728,900,(-.37,.02,1.86),(5,-18,6.4),10.25)
 if key=='sine':sine()
