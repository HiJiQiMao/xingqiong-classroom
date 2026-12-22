"""Orthographic miniatures with alpha for the manipulatives in the offline canvas."""
from photo import *
from math import atan2
from pathlib import Path
from PIL import Image,ImageEnhance
moss=mat('Forest','037b68',.15,.31);leaf=mat('Pine','40be9d',.1,.34);fern=mat('Fern','87db99',.1,.27);wood=mat('Ash','c57941',0,.47);oat=mat('Maple','ffcc84',.07,.36);amber=mat('Amber','ff970e',.14,.23,0,.33,.09);coral=mat('Coral','fa4720',.17,.25);warm=mat('Glow','ffb13e',.15,.21,0,.28,2);slate=mat('Slate','567597',.32,.4);pine=mat('Spruce','0b4e61',.16,.39)
def output(key,frame,focus,delta=(5,-9,4),size=600,aspect=1):
 sc.render.resolution_x=size;sc.render.resolution_y=round(size*aspect);sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
 bpy.ops.object.camera_add(location=Vector(focus)+Vector(delta));camera=sc.camera=bpy.context.object;aim(camera,focus);camera.data.type='ORTHO';camera.data.ortho_scale=frame
 lamp((-4,-5,8),focus,5,665,'edfcff',7);lamp((4,2,6),focus,3,770);lamp((0,5,3),focus,5,490,'b5dcff',2);lamp((5,-4,2),focus,1,175,'ffebcc',5)
 for x in [-7,7]:
  for i in range(3):
   o=box((x,-2+i*4,3),(.1,1.55 if i==0 else .86,9),rubber,0);o.visible_camera=False;o.visible_shadow=False;o.visible_diffuse=False;o.visible_transmission=False
 path=Path(os.environ.get('ART','.'))/(key+'.png');sc.render.filepath=str(path);bpy.ops.render.render(write_still=True)
 im=Image.open(path);alpha=im.getchannel('A');bb=alpha.point(lambda a:255 if a>16 else 0).getbbox()
 if 0 in bb[:2] or bb[2]==im.width or bb[3]==im.height:print('REVIEW CROP',key,bb,im.size)
 im=im.crop(bb);im=ImageEnhance.Color(im).enhance(1.23);im=ImageEnhance.Contrast(im).enhance(1.045)
 im.save('public/covers/mini-'+key+'.webp','WEBP',quality=95,method=6)
def conifer(x,y,z,s):
 disc((x,y,z),.064*s,.84*s,wood)
 for i,m in enumerate([pine,moss,leaf]):cyl((x,y,z+s*(.19+.305*i)),(x,y,z+s*(.95+i*.254)),s*(.443-.067*i),m,.033,12,.018)
def island(r):
 disc((0,0,-.19),r*.93,.19,snow,.064);disc((0,0,-.18),r,.15,leaf,.06);disc((0,0,-.28),.91*r,.14,slate,.043)
 for j in range(19):
  a=2*pi*j/19+.03;z=random.uniform(.07,.211)*r/2;ball((r*.94*cos(a),r*.94*sin(a),-.094),(z*1.23,z,z*.89),[snow,slate,slate,leaf,slate,silver][j%6])
def beacon():
 island(1.05);disc((0,0,-.03),.766,.13,ivory);disc((0,0,.079),.61,.17,slate)
 for i,m in enumerate([ivory,coral,ivory,coral,ivory]):
  h=.245+i*.429;r=.535-i*.045;cyl((0,0,h),(0,0,h+.429),r,m,.006,72,r-.045)
 disc((0,0,2.35),.394,.09,navy);disc((0,0,2.43),.601,.104,navy);disc((0,0,2.52),.55,.047,snow);disc((0,0,2.54),.32,.09,red);disc((0,0,2.631),.28,.46,warm);disc((0,0,3.07),.38,.091,rubber);cyl((0,0,3.15),(0,0,3.49),.474,coral,.012,64,.065);disc((0,0,3.44),.021,.245,navy);ball((0,0,3.72),.071,gold)
 for j in range(12):
  a=tau*j/12;disc((.55*cos(a),.55*sin(a),2.56),.016,.21,navy,.004)
  if j%2==0:disc((.285*cos(a),.285*sin(a),2.58),.018,.508,navy,.003)
 for h in [2.66,2.772]:ring((0,0,h),.55,.018,navy)
 for h in [1.299,2.153]:
  a=.658-h*.122;box((0,-a+.05,h),(.18,.099,.255),navy,.032);box((0,-a+.013,h),(.11,.049,.175),warm,.018)
 box((0,-.51,.464),(.256,.115,.416),navy,.04);box((0,-.556,.464),(.195,.05,.35),oat,.028)
 conifer(-.71,.081,.0,.795);conifer(.662,.0,.0,.448)
 output('tower',5.02,(0,0,1.69),(4,-11,3.8),485)
def cabin():
 island(2.24)
 for x,y,s in [(-1.44,.82,1.72),(-1.41,-.42,1.14),(.68,1.22,1.8),(1.61,.5,1.24),(1.5,-.586,.84)]:conifer(x,y,0,s)
 box((0,0,.106),(2.21,1.941,.24),wood,.046);box((0,0,.83),(1.943,1.691,1.32),oat,.023);o=box((0,0,1.45),(1.367,1.674,1.367),oat,.018);o.rotation_euler[1]=pi/4
 for j in range(10):
  for s in [-1,1]:box((.97*s,-.721+j*.155,.825),(.037,.06,1.18),wood,.01)
 for s in [-1,1]:
  o=box((.57*s,0,1.899),(1.69,2.026,.127),blue,.03);o.rotation_euler[1]=s*pi/4
  for j in range(10):
   o=box((.57*s,-.95+j*.213,1.962),(1.663,.023,.086),ice,.008);o.rotation_euler[1]=s*pi/4
  for j in [-1,1]:
   st=(s*.535,-.88,.942);box(st,(.485,.075,.577),wood,.012);box((st[0],-.93,.942),(.399,.05,.49),warm,.005);box((st[0],-.982,.942),(.046,.065,.52),ivory,.009);box((st[0],-.982,.942),(.41,.053,.037),ivory,.009)
 box((.55,.3,2.13),(.286,.331,.91),slate,.021);box((.55,.3,2.57),(.37,.412,.091),navy,.021)
 box((0,-.88,.681),(.408,.141,.966),navy,.016);box((0,-.951,.682),(.325,.037,.864),blue,.018);ball((.107,-1,.709),.037,gold);cyl((0,-.85,1.72),(0,-.936,1.72),.202,navy);cyl((0,-.936,1.72),(0,-.953,1.72),.153,warm)
 for j in range(3):box((0,-1.088-.31*j,.091-j*.038),(.81,.242,.082),oat,.02)
 output('cabin',5.6,(0,0,1.02),(5,-10,4))
def hull(levels,m):
 verts=[];faces=[];n=36
 for h,x,y,d in levels:
  for j in range(n):
   a=j*tau/n;verts.append((d+x*cos(a),y*(1-cos(a)*.32)*sin(a),h))
 for j in range(len(levels)-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;faces.append((a,b,b+n,a+n))
 faces+=[tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))]
 data=bpy.data.meshes.new('Hull');data.from_pydata(verts,[],faces);o=bpy.data.objects.new('Keel',data);sc.collection.objects.link(o);return finish(o,m,.023)
def boat():
 hull([(0,1.42,.358,-.1),(.36,1.76,.517,0),(.42,1.789,.532,0)],blue);hull([(.412,1.77,.532,0),(.56,1.84,.591,0)],ivory);hull([(.564,1.675,.53,0),(.596,1.723,.53,0)],oat)
 box((-.25,0,.724),(1.198,.807,.336),ivory,.064);box((-.232,0,.926),(1.001,.702,.322),navy,.07);box((-.23,0,1.109),(1.109,.854,.113),snow,.03);disc((-.299,0,1.147),.042,1.05,slate);box((-.38,0,1.391),(.474,.06,.18),coral,.028);wire([(-1.323,-.405,.578),(-1.323,-.405,.824),(-.899,-.46,.824),(-.87,-.46,.576)],.018,silver)
 for j in [-.56,-.261,.06]:box((j,-.355,.942),(.043,.035,.32),ivory,.006)
 for j in [-1.02,-.41,.264,.91]:ring((j,-.516,.454),.18,.048,coral,'y')
 output('boat',4.322,(0,0,1),(-5,-9,4),505)
def diver():
 # A hanging trim, with articulated back leg, regulator, hose, full mask and open fins.
 ball((0,0,0),(.91,.399,.377),navy);ball((.297,0,.01),(.643,.416,.405),blue)
 for x,r in [(-.49,.318),(-.18,.38),(.496,.399)]:ring((x,0,0),r,.05,rubber,'x')
 for side in [-1,1]:
  top=(-.53,side*.204,-.015);knee=(-1.27,side*.265,.12+side*.135);foot=(-1.891,side*.25,.39+side*.365);t=Vector(foot)-Vector(knee)
  for a,b,u,r in [(top,knee,.208,.14),(knee,foot,.15,.085)]:
   cyl(a,b,u,navy,.021,44,r);ball(b,r,rubber);cyl(Vector(a).lerp(Vector(b),.68),Vector(a).lerp(Vector(b),.79),u*.86,ice,.003,40,u*.813)
  toe=Vector(foot)+Vector((-.2,0,-.08));cyl(foot,toe,.123,rubber);endpoint=toe+Vector((-.71,side*.13,.25*side));cyl(toe,endpoint,.097,amber,.021,6,.145).scale.y=.403
  for s in [-1,1]:cyl(toe+Vector((0,s*.093,0)),endpoint+Vector((0,s*.143,0)),.025,gold)
  shoulder=(.41,side*.321,.03);elbow=(.722+side*.186,side*.43,-.484);hand=(1.268+side*.107,side*.368,-.552)
  ball(shoulder,.223,blue);cyl(shoulder,elbow,.172,blue,.046,56,.149);ball(elbow,.152,navy);cyl(elbow,hand,.145,navy,.04,56,.093);ball(hand,(.187,.103,.094),rubber);cyl(Vector(elbow).lerp(Vector(hand),.75),Vector(elbow).lerp(Vector(hand),.889),.129,amber)
 cyl((-.621,0,.424),(.454,0,.424),.22,amber,.081);cyl((.379,0,.424),(.693,0,.424),.075,silver);ring((.297,0,.424),.221,.038,navy,'x');ring((-.413,0,.424),.221,.038,navy,'x')
 ball((.98,0,.11),(.399,.349,.388),rubber);ball((1.09,-.12,.164),(.349,.294,.296),ivory);ball((1.233,-.218,.154),(.285,.225,.231),graphite);ball((1.255,-.237,.165),(.276,.227,.209),blue);ball((1.316,-.314,.198),(.217,.166,.141),ice);ball((1.395,-.365,.24),(.093,.083,.048),snow)
 ball((1.341,-.089,-.098),.141,graphite);cyl((1.363,-.084,-.096),(1.493,-.099,-.096),.102,amber)
 wire([(1.327,-.175,-.112),(1.289,-.358,-.127),(1.21,-.473,-.142),(1.062,-.511,-.098),(.939,-.518,.033),(.79,-.479,.291),(.671,-.376,.453),(.622,-.175,.49),(.62,0,.447)],.037,navy)
 output('diver',5.327,(-.547,0,.094),(2.3,-9,1.5),756,.482)
def bicycle():
 for x in [-1.356,1.356]:
  y,z=0,.921;ring((x,0,z),.868,.067,rubber,'y');ring((x,0,z),.804,.027,slate,'y');ring((x,0,z),.856,.012,snow,'y')
  for i in range(22):
   a=i*tau/22;cyl((x,.04*(-1)**i,z),(x+.801*cos(a),0,z+.801*sin(a)),.008,silver,.0,8)
  cyl((x,-.149,z),(x,.15,z),.111,graphite)
  wire([(x+.978*cos(a*.012),0,z+.978*sin(a*.012)) for a in range(41 if x<0 else 65,203 if x<0 else 192)],.048,snow)
 crank=(-.274,0,.751);seat=(-.533,0,1.891);head=(.96,0,1.891);front=(1.356,0,.921);rear=(-1.356,0,.921)
 for a,b,r,m in [(rear,seat,.049,ice),(rear,crank,.058,blue),(crank,seat,.088,blue),(seat,head,.075,blue),(crank,(1.052,0,1.648),.119,blue),(head,front,.083,navy),(seat,(-.63,0,2.316),.061,slate),(head,(.838,0,2.246),.057,silver),((.838,0,2.246),(1.055,0,2.306),.042,slate)]:cyl(a,b,r,m);ball(a,r,m);ball(b,r,m)
 cyl((1.055,-.461,2.306),(1.055,.461,2.306),.042,silver)
 for s in [-1,1]:
  cyl((1.055,.306*s,2.306),(1.055,.54*s,2.306),.064,rubber);cyl((-.274,.128*s,.751),(-.457 if s==1 else -.091,.148*s,.751+.306*s),.039,slate);box((-.457 if s==1 else -.091,.26*s,.751+.31*s),(.186,.276,.073),amber)
 ball((-.639,0,2.306),(.336,.153,.085),navy);ring((-.274,-.114,.751),.221,.037,silver,'y');cyl((-.274,-.115,.751),(-.274,-.04,.751),.198,navy)
 wire([(-1.375,-.119,1.02),(-.257,-.119,.97)],.023,rubber);wire([(-1.36,-.119,.821),(-.258,-.119,.538)],.023,rubber)
 output('bike',5.81,(0,0,1.222),(4,-10,2.747),736,.69)
def house():
 box((0,0,.102),(3.8,2.56,.19),slate,.09);box((0,0,.212),(3.71,2.51,.177),fern,.09)
 for s in [-1,1]:
  box((0,s*.68,.365),(3.33,.823,.19),wood);box((0,s*.68,.47),(3.18,.72,.091),rubber)
  for j in range(7):
   x=-1.3+j*.439;z=random.uniform(.806,1.25);disc((x,s*.68,.448),.033,z-.448,moss)
   for a in range(6):
    k=a*1.91;o=ball((x+cos(k)*.12,s*.68+sin(k)*.12,z-.326+a*.073),(.222,.112,.077),[fern,moss,leaf][a%3]);o.rotation_euler=(0,-.54,k)
   ball((x,s*.68,z+.088),.109,[amber,red][j%2])
 for s in [-1,1]:
  for x in [-1.794,1.794]:cyl((x,s*1.196,.209),(x,s*1.196,1.59),.051,ivory)
  for z in [.288,1.52]:cyl((-1.794,1.196*s,z),(1.794,1.196*s,z),.042,snow)
  box((0,s*1.19,.905),(3.561,.017,1.276),glass,.002)
  o=box((0,s*.598,1.916),(3.558,1.431,.019),azure,.002);o.rotation_euler[0]=-.58*s
  for j in range(6):
   x=-1.8+.72*j;wire([(x,s*1.21,.211),(x,s*1.21,1.549),(x,0,2.32)],.041,snow)
 cyl((-1.82,0,2.32),(1.82,0,2.32),.069,silver)
 for j in range(2):
  wire([(1.794,-.39,.21),(1.794,-.39,1.53),(1.794,.39,1.53),(1.794,.39,.21)],.043,blue)
 output('greenhouse',5.291,(0,0,1.13),(6,-9,4),656,.86)
def tile(name,m):
 box((0,0,0),(1,1,.234),m,.083);box((0,0,.1),(.934,.934,.06),m,.027);output(name,1.124,(0,0,0),(.001,-.003,9),218)
if __name__=='__main__':
 key=sys.argv[-1];tiles={'blue':blue,'green':jade,'gold':amber,'purple':indigo}
 if key in tiles:tile(key,tiles[key])
 else:{'tower':beacon,'cabin':cabin,'boat':boat,'diver':diver,'bike':bicycle,'greenhouse':house}[key]()
