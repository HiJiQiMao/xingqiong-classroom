"""Original miniature still lifes for English reading. Units are centimetre-like studio units.
Run python scripts/art/story.py STORY_NO PANEL_NO. ART selects a temporary PNG directory.
"""
from miniatures import *
from contextlib import contextmanager
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler
import json
I,K=map(int,sys.argv[-2:]);random.seed(324+I);dst=Path(os.getenv('ART','.'));dst.mkdir(exist_ok=True);key='page-%02d-%d'%(I,K)
root=Path('public/subjects/panels');root.mkdir(exist_ok=True,parents=True)
sc.view_settings.exposure=-.19;sc.render.threads=int(os.getenv('ART_THREADS',4));sc.cycles.max_bounces=6;sc.cycles.transmission_bounces=5;sc.cycles.sample_clamp_indirect=2.85
# Laminated paper, flock, pigmented resin and unglazed ceramics share the same lighting rig.
def soft(n,c):return mat(n,c,.024,.47,0,.11)
cream=soft('Rice paper','ffefce');sand=soft('Sand','ecba81');orange=soft('Tangerine','ff7924');tomato=soft('Vermilion','e43826');ochre=soft('Lemon','ffb913');lemon=soft('Petals','ffdf37');violet=soft('Violet','9374ea');blush=soft('Blush','f68b9b');rose=soft('Cherry','de3668');pale=soft('Pink porcelain','ffced4');chalk=soft('Chalk','fffaf4');mist=soft('Ice blue','badbff');aqua=soft('Mint','7fe5d4');turquoise=soft('Teal','00a98d');mustard=soft('Sun','ffb733');cobalt=soft('Blue','1a70e6');azureBlue=soft('Sea','63b9ff');marine=soft('Storm','283d6a');violetInk=soft('Lavender','7575a0');tangerine=soft('Basketball','ec6233');evergreen=soft('Fir','23726c');mint=soft('Bamboo','64b886');lime=soft('Grass','a5d85b');sienna=soft('Cedar','a65730');tea=soft('Walnut','633637');espresso=soft('Cocoa','43242b');eye=mat('Obsidian','171a27',.025,.155);bloom=mat('Nectar','ffa518',.2,.27);shine=mat('Lit window','ffbf46',0,.33,0,.11,1.1)
anchors=[]
def mark(name,meaning,position):anchors.append((name,meaning,Vector(position)))
@contextmanager
def place(x=0,y=0,z=0,scale=1,rz=0,rx=0,ry=0):
 o=bpy.data.objects.new('Assembly',None);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(rx,ry,rz);o.scale=(scale,scale,scale)
 start=set(sc.objects);n=len(anchors);yield o
 for ob in set(sc.objects)-start:
  if ob.parent is None:ob.parent=o
 for j in range(n,len(anchors)):
  name,zh,v=anchors[j];anchors[j]=name,zh,o.matrix_basis@v

def word(txt,p,sz,material=navy,angle=(pi/2,0,0),depth=.005):
 data=bpy.data.curves.new(txt,'FONT');data.align_x='CENTER';data.align_y='CENTER';data.body=txt;data.size=sz;data.extrude=depth;data.bevel_depth=.001;data.bevel_resolution=2
 o=bpy.data.objects.new('Caption',data);o.rotation_euler=angle;o.location=p;sc.collection.objects.link(o);return finish(o,material)
def leafShape(a,b,width,m):
 a,b=Vector(a),Vector(b);mid=(a+b)*.5;d=b-a;o=ball(mid,(width,width*.43,d.length*.52),m);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def bead(p,r,m,n=24):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=12,radius=1,location=p);o=bpy.context.object;o.scale=(r,r,r) if isinstance(r,(float,int)) else r;return finish(o,m)
def sprig(x,y,z,size):
 for i in range(6):
  a=i*tau/6;h=size*random.uniform(.39,.95);d=random.uniform(.29,.61)*size
  leafShape((x,y,z),(x+cos(a)*d,y+sin(a)*d,z+h),.123*size,[leaf,lime,moss,fern][i%4])
def pebble(x,y,z,r):
 bead((x,y,z),(.96*r,.8*r,.66*r),random.choice([cream,mist,snow,ivory,sand]))
def flooring(r,m,z=0,h=.19):
 disc((0,0,z),r,h,ivory,.052,96);disc((0,0,z+h-.081),r-.026,.143,m,.055,96)
def shutter(p,rad=.08):
 x,y,z=p;ball((x,y,z),rad,eye);bead((x-rad*.25,y-rad*.88,z+rad*.213),rad*.228,ivory)
def curve(ps,r,m):
 d=bpy.data.curves.new('Path','CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=4;d.use_fill_caps=True;d.resolution_u=14;a=d.splines.new('BEZIER');a.bezier_points.add(len(ps)-1)
 for v,p in zip(a.bezier_points,ps):v.co=p;v.handle_left_type='AUTO';v.handle_right_type='AUTO'
 o=bpy.data.objects.new('Stroke',d);sc.collection.objects.link(o);return finish(o,m)
def flower(x,y,z,size,petal=chalk,tilt=.73,rot=0,center=ochre):
 with place(x,y,z,size,rot,tilt):
  for i in range(5):
   with place(0,0,0,1,i*tau/5):
    o=ball((0,.487,.04),(.39,.567,.127),petal);o.rotation_euler[0]=.237
    for j in [-1,0,1]:curve([(0,.27,.132),(.108*j,.466,.185),(.213*j,.68,.186)],.009,cream if petal!=cream else pale)
  ball((0,0,.15),(.325,.325,.21),center)
  for i in range(14):
   a=i*tau/14;r=.291 if i%2 else .182;h=.316 if i%2 else .367;bead((r*cos(a),r*sin(a),h),.058,bloom if i%3 else lemon,16)
def bee(x,y,z,s=1,rz=0,ry=.08):
 with place(x,y,z,s,rz,ry):
  ball((-.12,0,0),(.758,.54,.522),ochre)
  for X,R in [(-.54,.459),(-.213,.54),(.123,.523)]:ball((X,0,0),(.138,R,R*.989),espresso)
  ball((.54,0,.061),(.529,.525,.513),tea)
  for j in [-1,1]:
   shutter((.877,.353*j,.153),.099);ball((.874,.344*j,-.034),(.066,.084,.051),coral)
   curve([(.656,.2*j,.471),(.779,.262*j,.715),(.969,.287*j,.753)],.025,espresso);ball((.969,.287*j,.753),.069,espresso)
   with place(-.073,.091*j,.323,1,.081*j,-.519*j,-.599):
    ball((-.1,0,.43),(.322,.099,.554),mist);curve([(-.117,-.089*j,.028),(-.066,-.113*j,.54),(-.132,-.061*j,.826)],.012,chalk)
   for n in range(3):
    X=-.56+.395*n;curve([(X,.19*j,-.31),(X-.061,.314*j,-.551),(X+.063,.32*j,-.579)],.044,tea)
  curve([(1.017,-.104,-.092),(1.031,0,-.129),(1.017,.104,-.092)],.014,espresso)
  if K>0:
   for j in range(26):
    a=random.uniform(-.84,.18);b=random.uniform(-.97,.23);r=.56*sqrt(max(.1,1-((a+.12)/.81)**2));bead((a,-r*cos(b),r*sin(b)),random.uniform(.02,.063),random.choice([ochre,bloom,lemon]),12)
def apple(x,y,z,r):
 with place(x,y,z,r):
  lathe(0,0,0,[(0,-.75),(.31,-.824),(.55,-.766),(.849,-.378),(.978,.083),(.971,.431),(.887,.665),(.691,.824),(.45,.866),(.21,.727),(0,.58)],red)
  curve([(0,0,.65),(.04,0,.986),(.216,0,1.285)],.064,tea);leafShape((.14,0,1.189),(.957,.166,1.468),.241,leaf)
def orchard():
 curve([(-4,.37,.12),(-2.76,.27,.74),(-1.367,.23,.988),(.284,.31,.91),(1.794,.611,1.338),(3.83,1.056,1.555)],.149,sienna)
 for j in range(12):
  x=-3.47+j*.593;z=.78+.125*(x+1.539)+.392*sin(x*1.221+1);a=(x,.287,z);b=(x+random.uniform(-.91,.78),random.uniform(-1.719,1.415),z+random.uniform(-.754,.693));leafShape(a,b,.345,[fern,mint,moss,leaf][j%4])
 for x,y,z,r,a,m in [(-2.81,.228,1.492,.809,-.38,pale),(-1.728,-.375,1.151,.77,-.22,chalk),(-.17,-.615,1.014,1.075,.034,chalk),(1.564,-.127,1.396,.867,.468,pale),(2.896,.53,1.581,.846,.61,chalk),(-2.78,-.699,.565,.522,.618,chalk)]:
  if K==2 and x==1.564:continue
  flower(x,y,z,r,m,.546 if x>-.5 else .9,a)
 for j in range(7):
  x=random.uniform(-3.6,3.6);y=random.uniform(-1.1,1.3);z=random.uniform(.8,2.6);bead((x,y,z),random.uniform(.055,.123),pale)
 if K==0:
  bee(-.389,-.649,2.334,.884,-.294,.35);mark('bee','蜜蜂',(-.231,-.68,2.38));mark('flower','花朵',(1.524,-.29,1.581));mark('branch','树枝',(-3.493,.3,.519))
 elif K==1:
  bee(.286,-.666,2.967,1.066,-.286,.245);mark('pollen','花粉',(-.203,-1.169,2.878));mark('wing','翅膀',(-.492,-.91,3.969));mark('petal','花瓣',(.192,-1.186,1.124))
  for n in range(24):bead((random.uniform(-.541,1.1),random.uniform(-1.331,-.42),random.uniform(1.45,2.36)),random.uniform(.016,.049),ochre,12)
 else:
  apple(1.883,-.126,2.016,1.11);bee(-1.067,.019,2.916,.631,-.322,.138);mark('apple','苹果',(2.096,-.934,1.858));mark('leaf','叶子',(2.657,.054,3.491));mark('visitor','访客',(-.884,.007,2.961))
 return [((0,0,1.805),(3,-14,6.1),9.12),((.025,-.49,2.415),(1,-14,5),6.92),((.591,0,1.986),(3.1,-14,5.522),8.981)][K]

def finishPage(view):
 aimAt,point,span=view;w=int(os.getenv('PAGE_WIDTH',1404));height=round(w*520/900);render(key,w,height,aimAt,point,span,3.8)
 im=Image.open(dst/(key+'.png')).convert('RGB');im=im.point(lambda p:min(255,p*1.041+7));im=ImageEnhance.Color(im).enhance(1.169);im=ImageEnhance.Contrast(im).enhance(1.023)
 spots=[]
 for name,zh,p in anchors:
  pos=world_to_camera_view(sc,sc.camera,p);pt=[name,zh,round(900*pos.x),round(520*(1-pos.y))];spots.append(pt)
 print('SPOTS',key,spots);(dst/(key+'.json')).write_text(json.dumps(spots,ensure_ascii=False));im.save(dst/(key+'.webp'),quality=91,method=6)

def book(x,y,z,sz=1,m=cobalt,rz=0,tag=''):
 with place(x,y,z,sz,rz):
  box((0,0,.151),(1.841,1.33,.205),cream,.036)
  for h in [.04,.262]:box((0,0,h),(1.917,1.412,.073),m,.025)
  box((-.914,0,.143),(.149,1.405,.283),m,.052)
  for h in [.111,.146,.17,.203]:box((.047,-.669,h),(1.701,.011,.006),oat,0)
  if tag:word(tag,(.11,-.082,.305),.263,ivory,(0,0,0))

def pencil(x,y,z,s=1,rot=0):
 with place(x,y,z,s,rot):
  cyl((-1.281,0,0),(.974,0,0),.093,ochre,.007,6);cyl((.968,0,0),(1.288,0,0),.093,cream,.001,12,.021);cyl((1.288,0,0),(1.366,0,0),.026,navy,.002,12,.002);cyl((-1.332,0,0),(-1.168,0,0),.099,silver);cyl((-1.483,0,0),(-1.321,0,0),.091,blush,.025)

def pot(x,y,z,r=1,m=orange):
 with place(x,y,z,r):
  lathe(0,0,0,[(0,.017),(.675,.017),(.724,.051),(.955,1.007),(.981,1.055),(.988,1.207),(.967,1.243),(.857,1.242),(.848,1.181),(.813,1.061),(0,1.051)],m)
  ring((0,0,1.1),.977,.065,m);disc((0,0,1.062),.831,.079,tea);ring((0,0,.115),.72,.013,ivory)
  for j in range(42):
   a=j*2.367;d=random.uniform(.11,.768);bead((d*cos(a),d*sin(a),1.127),random.uniform(.031,.086),[tea,espresso,sienna][j%3],12)

def birthday():
 pot(1.307,.142,.02,1.23,coral)
 with place(-1.384,-.6,.011,1,.22):
  box((0,0,.061),(2.784,1.829,.109),pale,.043)
  for s in [-1,1]:wire([(1.369*s,.853,.121),(0,-.418,.121)],.012,rose)
  bead((0,-.358,.132),(.211,.209,.033),gold)
  if K==0:
   with place(-.092,.42,.134,1,-.193,-.179):
    box((0,0,.831),(2.504,.106,1.668),leaf,.027);box((0,.227,.831),(2.504,.103,1.668),mint,.022).rotation_euler.x=.231
    for n in range(21):bead((random.uniform(-1.155,1.121),-.056,random.uniform(.135,1.55)),(.016,.005,.008),moss,12)
    mark('card','贺卡',(.175,-.062,.969))
  else:
   pencil(.09,.125,.232,.908,-.24)
 with place(-2.249,-1.716,.039,1,.273):
  box((0,0,0),(1.531,.632,.067),ivory,.053);word('From June',(.086,0,.037),.222,marine,(0,0,0));ring((-.619,0,.04),.046,.013,gold)
 if K==0:
  mark('pot','花盆',(1.353,-.893,.918));mark('name','名字',(-2.086,-1.671,.099))
 if K==1:
  with place(1.224,.155,1.982,.947,-.295,-.33):
   box((0,0,0),(1.355,.108,1.68),leaf,.038);mark('seeds','种子',(-.208,-.127,.29))
   for j in range(9):bead((random.uniform(-.573,.546),-.058,random.uniform(-.49,.711)),(.066,.042,.106),oat)
  mark('soil','土壤',(1.674,-.441,1.483));mark('pencil','铅笔',(-1.391,-.589,.242))
 if K==2:
  for n,(x,y,h,r) in enumerate([(.278,-.338,2.672,.647),(1.189,.082,3.597,.748),(2.397,-.043,2.857,.599),(.987,-.618,2.28,.382)]):
   curve([(1.312,0,1.37),(1.287+(x-1.312)*.769,.061,h*.551+.796),(x,y,h)],.052,evergreen)
   for a in [-1,1]:leafShape(((1.312+x)*.5,0,h*.51+.672),(x+.631*a,.172*a,h*.61+.825),.275,leaf)
   flower(x,y,h,r,lemon,1.019,-.16+n*.236,orange)
  mark('flowers','花朵',(1.211,-.01,3.61));mark('stem','茎',(1.774,-.024,2.021));mark('envelope','信封',(-1.61,-.584,.142))
 return [((-.211,0,1.045),(4.43,-12,6.6),7.545),((.53,0,1.149),(3,-11,7.2),7.439),((.351,0,1.899),(3,-15,6.455),9.657)][K]

def elephant(x,y,z,s,rot,ears=1):
 with place(x,y,z,s,rot):
  grey=soft('Elephant grey','879ac0');face=soft('Elephant blue','9eb1cd');pink=soft('Inner ear','eca1ae')
  ball((-.195,0,1.131),(1.12,.815,.955),grey)
  for h in [-1,1]:
   for k in [-1,1]:
    X=-.174+h*.603;Y=.417*k;cyl((X,Y,.117),(X,Y,1.18),.294,grey,.103,44,.271);ball((X,Y,.148),(.304,.31,.142),grey)
    for j in range(3):bead((X+.129*(j-1),Y-.254,.131),(.073,.037,.077),cream)
  curve([(-1.152,.074,1.35),(-1.51,.132,.891),(-1.677,.081,.808)],.026,grey);ball((-1.69,.067,.784),(.099,.091,.146),violetInk)
  ball((.796,0,1.602),(.77,.765,.784),face)
  for j in [-1,1]:
   with place(.501,j*.528,1.704,1,-.156*j-ears*.41*j,j*.258):
    ball((0,.423*j,.061),(.23,.769,.787),face);ball((.131,.462*j,.085),(.131,.584,.594),pink)
   shutter((1.393,j*.466,1.739),.071);bead((1.401,j*.433,1.521),(.072,.099,.056),pale)
  for j in range(19):
   k=j/18;r=.226-.102*k;X=1.414+.362*sin(2.561*k)+.491*k**4;Z=1.597-1.101*sin(k*2.076);ball((X,-.054*k,Z),(r+.011,r,r+.021),face)
  for j in range(3):curve([(1.503+j*.081,-.209+j*.008,1.368-j*.12),(1.589+j*.068,-.156,1.368-j*.12),(1.669+j*.047,-.027,1.368-j*.12)],.011,grey)
  if s>.9:mark('ear','耳朵',(.411,-1.011,1.909));mark('trunk','象鼻',(1.827,-.054,.72))
  else:mark('calf','幼象',(.428,-.576,1.33))

def herd():
 with place(.058,.092,.014,1.0,.093) as base:flooring(3.54,sand);base.scale.y=.832
 bead((.748,-1.673,.246),(2.411,1.025,.079),ice,64)
 for j in range(4):
  ring((1.12,-1.814,.32),.211+j*.167,.011,mist).scale.y=.503
 for x,y,s in [(-2.475,1.142,1.25),(-2.695,.417,.791),(1.945,1.301,.91),(2.843,.401,.65),(-2.51,-1.162,.47)]:sprig(x,y,.251,s);pebble(x+.22,y-.31,.283,s*.324)
 elephant(-.964,.511,.267,1.249,-.846,.05 if K==0 else 1.06);elephant(1.506,-.354,.267,.755,-1.656,1.124 if K==2 else .16)
 return [((0,0,1.576),(4.8,-14,6.2),8.936),((-.636,.169,1.953),(6.479,-14,5.56),6.272),((.083,0,1.673),(4.53,-14,5.06),8.851)][K]

def planet(x,y,z,r):
 with place(x,y,z,r):
  ball((0,0,0),1,ice)
  for n in range(21):
   a=n*2.55;b=sin(n*1.7)*1.14
   with place(0,0,0,1,a,b):
    bead((.95,0,0),(.087,.232,.212),aqua,36);bead((.939,.239,.067),(.069,.133,.174),leaf,36)
  for b in [-1,1]:bead((0,0,.919*b),(.384,.372,.125),ivory,48)
  for n in range(6):
   with place(0,0,0,1,n*2.39,cos(n*.9)):bead((1.037,0,0),(.035,.282,.042),snow)
  with place(0,0,0,1,-.57,.136,.46):ring((0,0,0),1.347,.009,cobalt);ball((1.347,0,0),.058,ochre)
def probe(x,y,z,s=1,rz=0):
 with place(x,y,z,s,rz,-.32,-.24):
  for j in [-1,1]:
   cyl((j*.58,0,0),(j*2.82,0,0),.071,copper);box((1.89*j,0,0),(2,.111,1.211),silver,.048)
   for a in range(6):
    for b in range(4):box(((1.088+a*.32)*j,-.072,.439-.29*b),(.30,.051,.271),[blue,marine,blue][(a+b)%3],.014)
   cyl((j*.65,-.16,0),(j*.89,-.16,0),.153,gold)
  box((0,0,0),(1.3,1.16,1.21),ivory,.182);box((0,-.532,.01),(1.102,.23,.891),graphite,.129)
  for r,m,d in [(.362,copper,-.684),(.281,silver,-.746),(.227,navy,-.804),(.166,blue,-.822)]:cyl((0,-.57,0),(0,d,0),r,m,.02)
  bead((-.073,-.828,.07),.035,ivory)
  for n in range(4):bead((.481,-.645,-.264+n*.144),.043,cyan if n!=1 else warm)
  cyl((0,0,.547),(0,0,.939),.17,chrome)
  with place(0,0,.912,1,-.24,.37,-.371):
   lathe(0,0,0,[(0,0),(.294,.055),(.627,.215),(.79,.39),(.783,.45),(.571,.268),(.289,.159),(0,.111)],snow);ring((0,0,.418),.788,.036,silver);disc((0,0,.043),.034,.774,graphite);ball((0,0,.855),.105,orange)
  mark('spacecraft','航天器',(0,-.801,0));mark('solar panel','太阳能板',(2.02,-.073,0))
  if K==0:mark('antenna','天线',(-.301,-.241,1.55))
def contact():
 if K!=2:
  probe([.272,1.901][K],[0,.379][K],[1.893,1.862][K],[1.09,.811][K],-.251)
  if K==1:
   planet(-2.888,-.021,1.235,1.031);mark('Earth','地球',(-2.781,-.982,1.492))
   for j in range(3):curve([(-1.504+.357*j,.031,1.074),(-1.232+.36*j,.032,1.626),(-1.456+.353*j,.041,2.15)],.052,cobalt)
  for j in range(14):
   x=random.uniform(-4.2,4.2);y=random.uniform(.63,1.97);z=random.uniform(.15,3.41);bead((x,y,z),random.uniform(.026,.114),random.choice([silver,ice,mist,ochre]))
 else:
  with place(0,0,.072,1,.018):
   box((0,0,.051),(4.731,1.964,.185),silver,.091);box((0,.281,.782),(.611,.232,1.436),chrome,.067)
   with place(0,0,2.135,1,0,-.119):
    box((0,0,0),(5.833,.43,3.381),silver,.197);box((0,-.194,0),(5.541,.192,3.087),navy,.088);word('12:08',(0,-.3,-.909),.43,cyan);word('HELLO!',(0,-.3,.229),1.04,ivory)
    for i in range(36):box((-2.223+i*.127,-.297,1.07),(.041,.033,.096+.313*abs(sin(.72*i))**5),cyan,.013)
    mark('screen','屏幕',(-2,-.327,.657));mark('message','消息',(1.163,-.317,.237));mark('time','时间',(0,-.313,-.936))
  box((0,-1.261,.136),(4.816,1.104,.224),snow,.104)
  for a in range(15):
   for j in range(3):box((-2.191+a*.313,-1.542+j*.294,.281),(.265,.253,.076),cobalt if a==14 else mist,.035)
 return [((.021,0,1.997),(3.61,-14,5.415),8.661),((-.122,0,1.693),(1.321,-15,5.776),9.947),((0,0,1.922),(4.442,-14,5.725),8.562)][K]

def piano(x,y,z,r=1,angle=0):
 with place(x,y,z,r,angle):
  for j in [-1,1]:
   box((j*1.883,0,.757),(.217,1.252,1.514),marine,.051);box((j*1.89,0,.076),(.262,1.53,.143),gold,.038)
  box((0,.356,1.325),(4.035,.612,2.576),navy,.112);box((0,.311,2.616),(4.067,.754,.147),graphite,.045);box((0,.034,2.049),(3.871,.278,1.063),marine,.078)
  box((0,-.122,1.369),(4.082,1.443,.287),navy,.067);box((0,-.131,1.842),(3.699,.113,.086),gold,.021)
  word('A U R A',(0,-.113,2.273),.192,ochre)
  for i in range(21):
   px=(i-10)*.176;box((px,-.487,1.561),(.165,.763,.13),ivory,.014)
   if i%7 not in [2,6]:box((px+.086,-.319,1.679),(.102,.448,.113),navy,.014)
  for j in range(3):box((.235*(j-1),-.214,.263),(.14,.486,.077),gold,.029)
  if I==18:mark('keys','琴键',(.37,-.641,1.63));mark('piano','钢琴',(-1.507,-.172,2.116))
def note3(x,y,z,r,m,rz=0):
 with place(x,y,z,r,rz,ry=.147):
  for a in [-.419,.419]:
   disc((a,0,.096),.059,1.075,m,.015);ball((a-.169,0,.091),(.241,.116,.162),m)
  box((0,0,1.122),(.948,.147,.201),m,.05)
def drum(x,y,z,r,m,sticks=False):
 with place(x,y,z,r):
  disc((0,0,.12),1.145,1.154,m,.035);disc((0,0,1.236),1.114,.121,cream)
  for h in [.144,1.26]:
   disc((0,0,h-.102),1.18,.196,silver,.024);ring((0,0,h+.091),1.169,.021,gold)
  for a in range(12):
   with place(rz=tau*a/12):
    disc((1.173,0,.215),.032,.962,chrome)
    for h in [.267,1.077]:disc((1.173,0,h),.066,.153,navy)
  if sticks:
   for j in [-1,1]:
    a=(.676*j,.074,1.61);b=(1.444*j,-.355,2.993);cyl(a,b,.05,wood,.02,32,.071);ball(a,.107,oat)
   mark('drum','鼓',(.051,-1.151,.753));mark('drumstick','鼓槌',(-1.099,-.167,2.416))
def cymbal(x,y,s):
 disc((x,y,.037),.037,2.616*s,chrome);disc((x,y,.021),.49,.083,silver);cyl((x,y,2.36*s),(x,y,2.598*s),.917*s,gold,.027,80,.115*s);ball((x,y,2.648*s),.083,navy);mark('cymbal','镲',(x-.29,y-.19,2.531*s))
def band():
 drum(-.24,-.46,.023,1.011,tomato,True);cymbal(1.525,.576,1.014)
 if K!=1:
  drum(-2.328,.217,.047,.811,cobalt);drum(2.567,-.072,.033,.673,turquoise)
  for x,z,s,m in [(-2.92,2.31,.598,blue),(-1.396,3.083,.374,rose),(2.858,1.925,.556,orange)]:note3(x,0,z,s,m,.16)
  if K==2:
   for j in range(5):curve([(-3.181,1.086,1.504+.135*j),(-1.374,1.242,2.271+.135*j),(.63,.938,3.116+.135*j),(3.214,1.2,2.809+.135*j)],.012,azureBlue)
 return [((-.03,0,1.586),(4.1,-14,6.975),8.751),((.017,0,1.423),(1.167,-14,7.853),6.886),((0,0,1.823),(-3.424,-14,5.835),8.927)][K]
def drop(x,y,z,r):
 with place(x,y,z,r):lathe(0,0,0,[(0,-.798),(.455,-.659),(.717,-.282),(.738,.124),(.53,.573),(.302,.916),(.008,1.586)],ice)
def stop(x,y,z,r,angle=0):
 with place(x,y,z,r,angle):
  for i in [-1,1]:
   disc((1.866*i,.404,0),.083,2.841,marine);disc((1.866*i,.404,0),.181,.19,chrome);box((1.294*i,.105,.367),(.107,.573,.697),silver,.044)
  for j in range(4):box((0,-.202+j*.195,.744),(3.161,.173,.101),oat,.021)
  for j in range(3):box((0,.443,.946+.201*j),(3.16,.122,.157),wood,.03)
  box((0,.047,2.814),(4.345,1.825,.209),cobalt,.097);box((0,-.741,2.713),(4.041,.21,.091),cyan,.033)
  box((2.57,-.14,1.323),(.08,.08,2.613),silver,.022);cyl((2.57,-.301,2.609),(2.57,-.087,2.609),.412,cobalt,.037);word('BUS',(2.57,-.305,2.618),.256,ivory)
  if I==18:mark('roof','棚顶',(.889,.181,2.964));mark('bench','长椅',(-.611,-.046,.716))
def rain():
 if K==0:
  stop(-.424,0,.035,1.015);mark('raindrop','雨滴',(-1.375,-.458,3.54));drop(-1.375,-.458,3.54,.196)
  for i in range(29):
   x=random.uniform(-3.373,3.358);z=random.uniform(.422,4.114) if abs(x)>2.654 else random.uniform(3.197,4.215);drop(x,random.uniform(-.543,.627),z,random.uniform(.035,.116))
  for i in range(5):
   x=-2.843+i*1.363;y=random.uniform(-.413,-1.185);bead((x,y,.026),(.636,.421,.039),mist);ring((x,y,.074),.293,.018,ice)
 else:
  piano(-.519,.225,0,1.173);note3(1.432,0,2.891,.691,blue);note3(-2.486,-.02,3.157,.434,orange)
  if K==1:drop(2.472,-.754,1.209,.659);mark('drop','水滴',(2.482,-.853,1.296))
  else:
   with place(2.316,-1.526,.035,.97,.18,-.138):
    box((0,0,1.115),(1.934,.118,2.23),cream,.036);word('The Late Bus',(0,-.067,1.826),.256,marine);mark('title','曲名',(0,-.07,1.826))
    for i in range(5):box((0,-.069,.73+.136*i),(1.607,.011,.013),slate,0)
    for j in range(6):note3(-.613+.237*j,-.104,.79+.067*(j%4),.142,blue)
 return [((-.025,0,1.976),(4.21,-14,6.981),8.997),((-.273,0,1.867),(4.61,-14,6.186),8.248),((.212,0,1.716),(2.539,-14,5.852),9.014)][K]

def envelope(x,y,z,r,ang=.1,tilt=0,m=cream):
 with place(x,y,z,r,ang,tilt):
  box((0,0,.043),(2.71,1.676,.086),m,.036)
  wire([(-1.338,.817,.093),(0,-.286,.093),(1.338,.817,.093)],.016,wood)
  for j in [-1,1]:wire([(j*1.332,-.797,.091),(.276*j,-.102,.091)],.014,oat)
  disc((0,-.268,.094),.23,.043,tomato);ring((0,-.268,.139),.166,.021,coral)
def radio(x,y,z,r=1,rot=.049):
 with place(x,y,z,r,rot):
  for j in [-1,1]:box((j*1.321,0,.132),(.451,.669,.234),navy,.065)
  box((0,0,1.402),(3.711,1.481,2.437),cobalt,.286);box((0,-.679,1.399),(3.54,.285,2.273),ivory,.147)
  for rad,m,Y in [(.917,chrome,-.929),(.826,marine,-.958),(.719,navy,-.988)]:cyl((-.686,-.816,1.404),(-.686,Y,1.404),rad,m)
  for i in range(-6,7):
   b=sqrt(.672-(i*.122)**2);box((-.687,-.991,1.404+.122*i),(2*b,.044,.038),silver,.019)
  box((.913,-.846,1.924),(1.237,.113,.533),marine,.051)
  for i in range(22):box((.389+i*.05,-.906,1.937),(.012,.021,.23 if i%5==0 else .137),mist,.004)
  box((.834,-.927,1.924),(.037,.023,.413),orange,.009)
  for x in [.594,1.268]:
   cyl((x,-.811,1.019),(x,-1.048,1.019),.276,gold,.032);cyl((x,-1.046,1.019),(x,-1.069,1.019),.227,cream);box((x,-1.082,1.169),(.031,.014,.113),navy,.003)
  for j in [-1,1]:disc((j*1.239,0,2.489),.079,.569,silver)
  box((0,0,3.059),(2.637,.193,.185),navy,.085)
  if K==0:mark('radio','收音机',(-.632,-.989,1.443));mark('dial','调节旋钮',(1.198,-1.11,1.039))
  if K==1:mark('speaker','扬声器',(-.648,-.991,1.411))
def radioStory():
 if K!=2:
  radio(-.961,.36,.001,1.063,-.045)
  if K==0:
   envelope(1.903,-.829,.043,.962,.35,.058);mark('letter','信件',(1.926,-1.191,.153))
   for j in range(4):
    with place(1.789+.364*j,.733-.113*j,.1,1):disc((0,0,-.081),.133,.136,chrome,.021,6);ring((0,0,.061),.059,.016,graphite)
  else:
   with place(1.968,-.649,.121,.965,.186):
    book(0,0,.019,1.179,orange,0,'NOTES');pencil(.204,-.24,.463,.926,.281);mark('notebook','笔记本',(-.711,.18,.407))
   with place(1.561,.989,.227,1,-.165):
    cyl((-1.002,0,0),(.58,0,0),.081,chrome);cyl((.581,0,0),(1.956,0,0),.207,coral,.066);mark('tool','工具',(1.209,0,.113))
 else:
  radio(1.303,.681,.025,.878,-.271);book(-1.474,-.354,0,1.373,turquoise,.154,'DIARY');pencil(-.812,-1.323,.548,1.28,.273);envelope(1.674,-1.118,.025,.903,-.012);mark('diary','日记本',(-2.079,-.442,.434));mark('pencil','铅笔',(-.376,-1.249,.567));mark('reply','回信',(1.351,-1.267,.134))
 return [((-.132,0,1.286),(4.99,-14,6.97),9.138),((.143,0,1.438),(2.191,-13,8.526),8.764),((.103,0,1.198),(-3.213,-12,8.456),8.482)][K]

def bus(x,y,z,r,rot=0,m=ochre):
 with place(x,y,z,r,rot):
  box((0,0,1.107),(4.619,1.876,1.783),m,.282);box((0,0,1.236),(4.683,1.917,1.066),marine,.214);box((0,0,1.897),(4.569,1.842,.354),ivory,.169)
  for j in [-1,1]:
   for n in range(5):box((-1.718+n*.865,.962*j,1.332),(.757,.066,.615),azureBlue,.031)
   box((j*2.333,0,1.342),(.081,1.564,.654),azureBlue,.035)
   box((j*2.321,0,.455),(.112,1.732,.151),silver,.051)
   box((0,j*.944,.62),(4.388,.025,.071),ivory,.012)
   for k in [-1,1]:
    with place(1.457*j,k*.891,.415):
     for rad,rim,material in [(.431,.343,rubber),(.27,.356,silver),(.174,.398,navy),(.084,.407,chrome)]:cyl((0,-rim/2,0),(0,rim/2,0),rad,material,.022)
    cyl((j*2.254,k*.664,.657),(j*2.359,k*.664,.657),.118,shine if j>0 else tomato,.014)
  for j in range(2):box((1.066,-.977,1.012),(.584-j*.079,.095+j*.041,1.299-j*.098),navy if j==0 else ice,.041)
  box((1.066,-1.062,1.021),(.033,.026,1.242),navy,.007);box((2.375,0,1.523),(.024,.731,.225),navy,.01);word('08',(2.403,0,1.521),.195,chalk,(pi/2,0,pi/2))
  mark('bus','公交车',(-.578,-.961,1.226))
  if I==1:mark('wheel','车轮',(1.48,-1.101,.426))
def cameraProp(x,y,z,r,ang):
 with place(x,y,z,r,ang):
  box((0,0,.681),(2.196,.851,1.242),silver,.133);box((0,0,.662),(2.211,.861,.846),navy,.061)
  box((0,0,1.301),(.848,.677,.39),navy,.069);box((0,-.194,1.337),(.605,.341,.2),ivory,.031)
  for rad,y,m in [(.594,-.594,chrome),(.517,-.91,navy),(.461,-.932,graphite),(.395,-.948,blue),(.262,-.967,navy)]:cyl((0,-.391,.638),(0,y,.638),rad,m,.021)
  disc((.73,0,1.281),.163,.118,coral);bead((-.108,-.978,.761),.041,ivory);mark('camera','相机',(0,-.946,.641))
def pineLake():
 if K==0:
  bus(-.898,.097,.023,1.189,-.086)
  with place(2.551,.417,.034,1,.182):
   disc((0,0,0),.444,.086,slate);disc((0,0,.043),.073,3.244,chrome);box((0,0,2.71),(2.079,.169,.785),blue,.059);word('Pine Lake',(0,-.091,2.727),.361,ivory);mark('sign','标志牌',(-.788,-.102,2.455))
  conifer(-2.893,1.714,0,2.481);conifer(-1.916,1.643,0,1.92);mark('pine tree','松树',(-2.896,1.624,3.153))
  return ((.044,.1,1.575),(4.648,-16,6.157),9.344)
 with place(0,0,.023,1,.031) as base:flooring(3.62,mint);base.scale.y=.831
 for x,y,s in [(-2.682,1.042,1.622),(-1.886,1.548,1.88),(1.616,1.78,2.089),(2.536,1.017,1.235),(-3.152,.365,.878)]:conifer(x,y,.213,s)
 if K==2:
  bead((.389,-.124,.262),(2.559,1.934,.063),ice,64);mark('lake','湖泊',(.706,.077,.341));cameraProp(2.374,-1.584,.067,1.052,.032)
  for i in range(3):ring((.122,-.314,.33),.181+.161*i,.013,mist).scale.y=.713
  mark('trees','树木',(-1.881,1.54,1.856))
 else:
  for n in range(23):
   y=-2.637+.243*n;x=sin(1.277*y)*.567;bead((x,y,.264),(.571,.249,.047),oat,40)
  mark('path','小径',(-.451,-1.183,.313));mark('field','田野',(1.919,-.393,.294));mark('flower','花朵',(-1.349,-1.048,1.083))
 for i in range(11 if K==1 else 4):
  x,y=([(-1.349,-1.048),(1.261,-1.547),(-2.31,-1.451),(-2.474,-.037),(2.433,-.839),(-.917,.443),(1.687,.422),(-1.893,.658),(2.901,-.19),(-2.016,-.372),(1.043,-.471)] if K==1 else [(-2.713,-1.134),(-1.819,-1.149),(-2.353,-1.671),(-2.449,-.373)])[i];h=.876+.196*cos(i*2.17);disc((x,y,.238),.032,h-.217,moss);leafShape((x,y,.402),(x-.413,y-.113,.689),.115,lime);flower(x,y,h,.414 if not i else .296,chalk,.862,.247)
 return ((0,0,1.228),(3,-14,7.339),9.209)
def clockFace(x,y,z,r=1,h=6,m=30):
 with place(x,y,z,r,.172):
  for side in [-1,1]:
   cyl((.49*side,0,.597),(.718*side,0,.083),.093,navy);ball((.722*side,0,1.988),(.393,.329,.242),coral).rotation_euler[1]=.591*side
  cyl((0,.24,1.17),(0,-.283,1.17),1.048,coral,.107);cyl((0,-.296,1.17),(0,-.356,1.17),.919,cream,.036);ring((0,-.354,1.17),.903,.024,gold,'y')
  for n in range(12):
   a=n*tau/12;bead((sin(a)*.778,-.377,1.17+cos(a)*.778),.039,navy)
  for frac,L,R in [((h+m/60)/12,.478,.046),(m/60,.678,.032)]:
   a=tau*frac;cyl((0,-.418,1.17),(sin(a)*L,-.419,1.17+cos(a)*L),R,navy)
  ball((0,-.461,1.17),.073,blue);mark('clock','闹钟',(-.63,-.397,1.26))
def cat(x,y,z,r):
 with place(x,y,z,r,-.051):
  ball((0,0,.786),(.817,.743,.924),orange);ball((0,-.502,.718),(.524,.294,.687),cream)
  for j in [-1,1]:
   ball((.412*j,-.401,.175),(.305,.486,.179),cream);cyl((.616*j,-.086,2.167),(.752*j,-.119,2.988),.393,orange,.051,3,.037);cyl((.616*j,-.331,2.295),(.734*j,-.323,2.801),.184,blush,.02,3,.017)
  ball((0,0,1.853),(1.015,.793,.921),orange)
  for j in [-1,1]:
   shutter((.391*j,-.743,1.882),.118);ball((.167*j,-.731,1.617),(.228,.114,.168),cream)
   for i in range(3):curve([(.468*j,-.693,1.629-.073*i),(.782*j,-.712,1.681-.106*i),(1.193*j,-.728,1.739-.146*i)],.014,tea)
  bead((0,-.846,1.704),(.091,.086,.064),rose);curve([(-.431,.039,.289),(-1.128,-.103,.37),(-1.326,.183,.989),(-1.196,.112,1.212)],.141,orange);mark('cat','猫',(-.18,-.782,2.208))
def minutes():
 if K==0:
  cat(-1.683,.29,0,1.082);clockFace(1.564,.523,.027,1.151);pot(-.685,-1.356,.011,.599,ice);mark('bowl','食碗',(-.679,-1.876,.463))
  return ((-.132,0,1.37),(2.849,-14,5.928),8.375)
 if K==1:stop(-.696,.991,0,.982);mark('bus stop','公交站',(-1.843,1.074,2.776));clockFace(2.212,-.634,.037,.749,7,20)
 else:bus(-.391,1.394,.026,1.173,-.032,azureBlue)
 with place(-.559,-1.32,.026,1,.286):
  book(0,0,0,1.376,mint);box((0,0,.432),(2.511,1.807,.024),ivory,.012);pencil(-.4,-.902,.535,1.076,-.026)
  for i in range(9):ring((-1.219,-.762+.188*i,.288),.204,.026,graphite,'y')
  if K==1:mark('pencil','铅笔',(-.44,-.923,.541))
  else:
   disc((.596,.234,.449),.369,.041,ochre);curve([(-1.032,-.324,.463),(-.583,.112,.463),(.137,-.39,.463),(1.056,-.19,.463)],.036,cobalt);mark('picture','画',(.586,.234,.483))
 return ((.106,0,1.308),(4.282,-14,8.334),9.224)

def shelves(x,y,z,r=1,angle=0,empty=False):
 with place(x,y,z,r,angle):
  box((0,.458,1.5),(4.285,.081,2.986),wood,.031)
  for i in [-1,1]:box((2.116*i,.032,1.56),(.177,1.087,3.071),oat,.039)
  for j in range(4):
   h=.13+.969*j;box((0,0,h),(4.286,1.043,.125),oat,.037)
   if j>2 or empty:continue
   for k in range(16):
    if I==13 and K==1 and (j==2 or (j==1 and k>4)):continue
    X=-1.861+k*.248;H=random.uniform(.531,.839);D=random.uniform(.532,.721)
    with place(X,-.037,h+.059,1,random.uniform(-.025,.025)):
     box((0,0,H*.5),(.218,D,H),random.choice([leaf,mist,blush,marine,coral,cobalt,cream,ochre,aqua]),.032)
     for Z in [.086,H-.101]:box((0,-D*.5,Z),(.169,.011,.026),gold,.006)
   if I==13 and K>0:
    box((-.77,-.526,h),(.947,.053,.197),ivory,.014);word(['TRAVEL','NATURE','STORIES'][j],(-.77,-.557,h),.121,navy)
  if empty:mark('shelf','书架',(1.256,-.317,2.114))
  elif I==13 and K==1:mark('label','标签',(-.324,-.515,1.091));mark('books','书籍',(-1.611,-.412,1.636))
  else:mark('books','书籍',(-1.173,-.385,2.531))
def door(x,y,z,r,ang=0):
 with place(x,y,z,r,ang):
  for side in [-1,1]:box((side*.968,0,1.669),(.167,.32,3.325),mist,.041)
  box((0,0,3.33),(2.09,.314,.197),mist,.048);box((0,0,.074),(2.113,.508,.116),slate,.021)
  with place(-.91,0,.136,1,-.743 if I==0 and K==2 else 0):
   box((.909,0,1.53),(1.778,.23,3.062),cobalt,.066)
   for X in [.491,1.331]:box((X,-.119,.681),(.678,.052,1.105),blue,.023)
   cyl((.911,-.178,2.226),(.911,-.106,2.226),.524,ice);ring((.911,-.19,2.226),.529,.052,ivory,'y')
   cyl((1.506,-.251,1.412),(1.506,-.097,1.412),.074,chrome);ball((1.506,-.253,1.412),.122,gold)
   if I==0:mark('door','门',(.63,-.127,1.256))
def schoolMap(x,y,z,r,ang=0):
 with place(x,y,z,r,ang):
  box((0,0,.046),(3.144,2.443,.084),cream,.056)
  for i in range(8):box((-1.179+.327*i,0,.092),(.009,2.128,.006),sand,0)
  for i in range(6):box((0,-.921+.351*i,.094),(2.722,.009,.006),sand,0)
  for a,b,m in [(-.84,-.365,tangerine),(.376,.519,turquoise),(-.837,.556,ochre)]:box((a,b,.117),(.663,.472,.044),m,.014)
  wire([(0,-1.188,.119),(0,.056,.119),(1.106,.056,.119),(1.106,.75,.119)],.024,marine)
  if K==2:box((1.073,.616,.136),(.492,.489,.067),cobalt,.021);mark('square','方块',(1.096,.62,.169))
  else:mark('map','地图',(-.271,.12,.122))
def blueDoor():
 if K==0:
  with place(-1.53,.627,.046,1,.123):
   box((0,0,1.129),(3.099,1.996,2.258),cream,.12);box((0,0,2.258),(3.239,2.157,.245),orange,.069)
   for n in [-1,1]:
    for k in range(3):box((n*(.831+.231*k),-1,.891),(.189,.18,1.241),ice,.036)
   box((0,-1.029,.674),(1.128,.204,1.32),blue,.056);word('GYM',(0,-1.007,1.793),.498,marine);mark('gym','体育馆',(-.977,-1.182,1.598))
  for X in [.466,2.716]:box((X,.493,.793),(.326,.474,1.526),oat,.071)
  box((1.607,.479,1.635),(2.953,.478,.347),navy,.052);word('SCHOOL',(1.607,.228,1.652),.228,ivory);mark('gate','校门',(2.721,.163,1.202));schoolMap(.589,-1.693,.049,.856,.443)
 elif K==1:
  piano(-1.126,-.15,.007,.954,.034);door(1.633,1.203,.011,.936,-.268);note3(-1.971,-.131,2.773,.679,orange);mark('piano','钢琴',(-1.271,-.827,1.466));mark('note','音符',(-1.976,-.262,3.162))
 else:
  door(1.993,.631,.015,1.008,-.093);shelves(-1.23,.947,.016,.916,.197);schoolMap(-.261,-1.446,.041,1.011,.314);pencil(-1.991,-1.537,.233,.94,1.404)
 return [((0,-.194,.981),(3.414,-13,8.019),8.764),((-.031,0,1.651),(3.916,-14,5.493),8.831),((0,0,1.416),(4.346,-16,7.48),9.339)][K]
def library():
 shelves(-.616,.652,.028,1.053,.121,K==0)
 if K==0:
  for n in range(4):bead((-2.873+n*1.692,-.768+cos(n)*.495,.032),(.92,.39,.034),mist)
  mark('water','积水',(-2.926,-.473,.047))
  with place(.012,-1.222,0,1,.134):
   for j in [-1,1]:box((.98*j,0,.618),(.137,.272,1.225),silver,.045)
   box((0,0,.889),(2.583,.196,.767),coral,.048);word('CLOSED',(0,-.104,.908),.433,ivory);mark('closed','已关闭',(-.997,-.108,.738))
  for k in range(3):book(2.296,-.421,k*.334,1.114,[jade,ochre,turquoise][k],.299*cos(k))
 elif K==1:
  for j in range(3):book(1.986,-.597,.001+j*.359,1.217,[blue,amber,leaf][j],j*.15)
  pencil(.103,-1.373,.107,1.211,.215);mark('pencil','铅笔',(-.882,-1.604,.103))
 else:
  for i in range(3):book(1.649,-.627,.048+.394*i,1.319,[rose,turquoise,marine][i],.234-.106*i)
  mark('book','书本',(1.58,-1.488,.811))
  with place(1.641,-.612,1.227,.833,.187):
   hull=ball((0,0,.149),(1.255,.558,.373),tomato);box((0,0,.428),(1.999,.736,.152),chalk,.076);disc((0,0,.491),.036,1.767,tea)
   for j in [-1,1]:
    mesh=bpy.data.meshes.new('Sail');mesh.from_pydata([(.079*j,0,.637),(.079*j,0,2.061),(.949*j,0,.637)],[],[[0,1,2]]);o=bpy.data.objects.new('Fabric',mesh);sc.collection.objects.link(o);o.modifiers.new('cloth','SOLIDIFY').thickness=.057;finish(o,ochre if j==1 else chalk,.024)
   mark('boat','小船',(.302,-.08,1.276))
 return ((0,0,1.419),(3.91,-16,6.467),8.768)

def skyWindow(x,y,z,r,night):
 with place(x,y,z,r):
  box((0,0,1.803),(3.636,.216,3.471),silver,.082);box((0,-.102,1.803),(3.391,.084,3.274),marine if night else azureBlue,.039)
  for i in [-1,1]:
   box((1.726*i,-.193,1.803),(.094,.129,3.324),snow,.034);box((0,-.204,1.803+1.636*i),(3.54,.136,.094),snow,.026)
  box((0,-.331,.165),(3.983,.89,.286),ivory,.06)
  if night:
   ball((-.68,-.189,2.418),(.624,.147,.624),shine);ball((-.431,-.269,2.576),(.511,.123,.511),marine);mark('moon','月亮',(-1.015,-.303,2.069))
   for i in range(24):
    X=random.uniform(-1.577,1.57);Z=random.uniform(1.189,3.336)
    if X>-.023 or Z<1.673:bead((X,-.194,Z),random.uniform(.017,.046),ivory)
  else:
   ball((.946,-.203,2.526),(.442,.176,.442),lemon);mark('sun','太阳',(.951,-.352,2.52))
   for n in range(3):bead((-.589+.276*n,-.23,2.1),(.452,.143,.157+.157*(n==1)),chalk)
  for n in range(7):
   X=-1.351+n*.452;h=random.uniform(.396,1.053);box((X,-.224,.319+h/2),(.45,.122,h),[slate,mist,pine][n%3] if night else [cream,ivory,ice][n%3],.028)
   for j in [-1,1]:box((X+j*.094,-.29,.121+h),(.083,.016,.139),shine if night else ice,.006)
  box((0,-.359,1.811),(.093,.109,3.213),ivory,.014)
  if K==2 and night:mark('window','窗户',(.711,-.381,1.593))
def windows():
 if K!=1:skyWindow(-1.824,1.029,.011,.899 if K==2 else 1.064,True)
 if K!=0:skyWindow(1.824,1.029,.011,.899 if K==2 else 1.064,False)
 if K==0:
  book(1.446,-.492,.011,1.751,blue,.283);pencil(.728,-1.36,.659,1.485,.064);mark('pencil','铅笔',(.37,-1.416,.677));mark('sketchbook','速写本',(1.829,-.346,.541))
 if K==1:
  with place(-1.36,-.433,.086,1,.073):
   box((0,0,.876),(3.003,1.682,1.673),coral,.336);box((0,0,1.656),(2.688,1.398,.117),silver,.058);box((0,0,.097),(2.721,1.503,.151),navy,.062)
   for j in [-1,1]:
    box((0,.312*j,1.728),(2.385,.448,.069),graphite,.034);box((0,.312*j,1.916),(1.741,.294,1.266),wood,.136);box((0,.312*j,1.945),(1.554,.329,1.054),oat,.138);bead((0,.312*j,2.421),(.915,.164,.314),wood);bead((0,.312*j,2.405),(.822,.171,.224),oat)
   cyl((.846,-.812,.786),(.846,-.988,.786),.273,silver);word('A U R A',(-.434,-.853,.821),.25,ivory);mark('toast','吐司',(.06,-.414,2.347));mark('toaster','烤面包机',(-.803,-.844,1.278))
 return ((0,0,1.617),(3.401,-14,6.198),9.625 if K!=2 else 9.146)

def islandStory(x,y,z,r):
 with place(x,y,z,r,.174):
  flooring(2.51,ice);bead((-.412,.311,.241),(1.801,1.375,.472),oat,56)
  for j in range(5):pebble(.641+.15*j,.349-.277*j,.402,.31-j*.04)
  for i in range(9):
   f=i/8;disc((-.74+.239*f*f,.372,.566+f*1.816),.143-.041*f,.247,wood,.036)
  for j in range(10):
   a=tau*j/10;b=1.228+.216*cos(j*2.497);leafShape((-.493,.357,2.522),(-.493+b*cos(a),.357+b*sin(a),2.481+.531*cos(2.693*j)),.319,[moss,mint,lime,leaf][j%4])
  for j in [-1,1]:bead((-.416+.105*j,.157,2.361),.148,sienna)
  for n in range(3):
   for i in range(2):
    x=-1.421+1.721*i;y=-1.106-.235*n
    curve([(x,y,.295),(x+.425,y-.143,.421),(x+.839,y,.296),(x+1.27,y+.048,.392)],.055,snow if n!=1 else azureBlue)
  mark('island','小岛',(.206,-.316,.673));mark('waves','海浪',(.592,-1.448,.375))
  if K==1:mark('tree','树',(-.598,.218,2.191))
def phone(x,y,z,r,rz=.03,tilt=-.236):
 with place(x,y,z,r,rz,tilt):
  box((0,0,1.716),(1.833,.286,3.432),chrome,.136);box((0,-.119,1.716),(1.746,.165,3.34),navy,.082);box((0,-.189,1.706),(1.63,.042,3.162),blue,.019)
  box((0,-.222,3.173),(.476,.039,.09),navy,.021);bead((0,-.224,.286),(.268,.023,.026),ivory)
  for j in range(13):box((-.645+.107*j,-.221,1.661),(.041,.043,.123+.916*abs(sin(1.227*j)*sin(.259*j))),cyan,.019)
  mark('phone','手机',(-.491,-.221,1.107))
def waves():
 if K==0:
  phone(-1.763,-.145,.027,1.048,.301)
  for k in range(2):
   with place(.79+.815*k,-.129-.362*k,2.733-1.489*k,1,.183):
    m=[ivory,cobalt][k];box((0,0,0),(2.414,.597,1.264),m,.281);cyl((.613*(-1)**k,-.017,-.979),(.661*(-1)**k,0,-.392),.029,m,.033,4,.317)
    if k==0:word('Fun?',(0,-.31,.038),.626,blue);mark('question','问题',(-.949,-.302,.115))
    else:word('Yes.',(0,-.31,.036),.619,ivory);mark('answer','回答',(.864,-.335,-.057))
 elif K==1:islandStory(0,0,.023,1.389)
 else:islandStory(-1.032,.264,.018,1.126);phone(2.355,-1.891,.042,.926,-.352,-1.464)
 return [((.083,0,1.727),(3.226,-14,5.678),8.416),((0,0,1.729),(4.336,-16,7.474),10.97),((.101,0,1.193),(3.362,-14,7.636),9.621)][K]
def arco(x,y,z,r):
 with place(x,y,z,r):
  for i,m in enumerate([coral,orange,lemon,leaf,ice,indigo]):
   radius=1.551-i*.119;wire([(cos(j*pi/60)*radius,0,sin(j*pi/60)*radius) for j in range(61)],.061,m)
  mark('rainbow','彩虹',(0,0,1.273))
def cloud(x,y,z,r):
 with place(x,y,z,r,.174):
  for j in range(5):bead(((j-2)*.43,0,.093*sin(j)),(.602,.431,.476 if j!=2 else .704),snow,40)
def rainbow():
 with place(-.651,.346,.023,.97,.039) as base:flooring(3.239,mint);base.scale.y=.829
 for i,(x,y,r,h) in enumerate([(.387,.811,1.563,2.816),(-1.473,.762,1.841,3.928),(-2.927,.117,.783,1.514)]):
  cyl((x,y,.231),(x,y,h),r,slate if i!=1 else pine,.065,9,.043);cyl((x,y,h*.741),(x,y,h+.067),r*.303,snow,.037,9,.052)
 for i in range(6):conifer(-2.617+.347*i,-1.13+.251*cos(i),.239,.514+.4*sin(.813*i)**2)
 if K!=2:
  cloud(-1.884,-.561,2.239,1.109);cloud(.181,-.475,1.854,.882);cloud(-.319,.187,2.781,.688);mark('clouds','云层',(-1.809,-.957,2.242));mark('summit','山顶',(-1.512,.791,3.511))
  if K==0:
   ball((1.938,.657,2.889),.618,shine);mark('sunrise','日出',(1.925,.143,2.83))
  else:
   disc((1.657,-1.058,.109),.094,2.316,wood);box((1.657,-1.082,2.171),(2.114,.212,.851),ochre,.078);wire([(1.025,-1.196,2.171),(2.239,-1.196,2.171)],.053,navy);wire([(1.389,-1.196,2.477),(1.025,-1.196,2.171),(1.389,-1.196,1.866)],.057,navy);mark('sign','路标',(1.532,-1.221,2.23))
 else:
  arco(-1.304,-.876,.637,1.073);cloud(-2.932,-.889,.602,.417);cloud(.347,-1.081,.602,.41)
  with place(2.201,-.772,.091,1,.236,-.321):
   box((0,0,.986),(2.465,.116,1.967),cream,.048);box((.841,-.073,1.561),(.416,.044,.542),rose,.023);word('To you',(-.129,-.08,.982),.375,marine);mark('postcard','明信片',(.307,-.09,.517))
  pencil(1.648,-1.992,.121,1.334,.133);mark('pencil','铅笔',(1.756,-1.946,.147))
 return ((-.125,0,1.593 if K==2 else 1.768),(3.951,-15,5.564),9.945 if K==2 else 9.387)

def pod(x,y,z,r,rot=0):
 with place(x,y,z,r,0,.03,rot):
  curve([(0,0,0),(.092,0,-.392),(.063,0,-.922),(-.189,0,-1.191)],.131,leaf)
  for j in range(4):bead((.091-.042*(j-1)**2,-.058,-.173-.264*j),(.139,.119,.178),lime)
  curve([(-.191,0,-1.161),(-.279,0,-1.302),(-.414,0,-1.384)],.036,leaf)
def can(x,y,z,r):
 with place(x,y,z,r,.111):
  disc((0,0,.049),.781,1.214,ice,.079);ring((0,0,1.264),.716,.057,chrome);disc((0,0,1.247),.663,.041,marine);ring((0,0,.234),.775,.026,ivory)
  curve([(.639,0,.246),(1.242,0,.426),(1.379,0,1.122),(.708,0,1.14)],.082,ice)
  cyl((-.451,0,.379),(-1.486,0,1.604),.258,ice,.032,48,.129);cyl((-1.487,0,1.6),(-1.717,0,1.831),.146,gold,.022,48,.341);mark('watering can','洒水壶',(.221,-.786,.791))
def gardens():
 for k in range(5):
  for j in range(4):box((-2.223+j*1.424+.39*(k%2),.682,k*.402+.211),(1.397,.785,.389),[sand,cream,oat][(k+2*j)%3],.041)
 box((.119,.681,2.081),(6.319,.943,.107),cream,.021);mark('wall','矮墙',(2.209,.261,1.746))
 pot(-1.882,-.541,.024,1.079,tomato)
 pts=[]
 for j in range(17):
  u=j/16;x=-1.743+3.155*u**1.637;y=-.452+.947*u;z=1.266+2.267*sin(u*2.313);pts.append((x,y,z))
  if j%2:
   a=(-1)**(j//2);leafShape((x,y,z),(x+a*.811,y-.142,z+.511*a+.079),.287,moss if a==-1 else mint)
 curve(pts,.051,evergreen)
 for j in [6,12,15]:
  x,y,z=pts[j];pod(x,y-.112,z,.816,.316 if j!=15 else -.336)
 if K==0:mark('pot','花盆',(-1.87,-1.536,.717));mark('vine','藤蔓',(-1.231,-.281,2.538))
 if K==1:can(1.641,-.961,.032,1.135);mark('leaves','叶子',(-1.988,-.376,3.114))
 if K==2:
  with place(1.197,-1.018,.034,1,.211):
   lathe(0,0,0,[(0,.01),(.617,.01),(.785,.141),(1.179,.783),(1.073,.801),(.527,.159),(0,.129)],cream)
   for n in range(6):pod(-.561+.231*n,random.uniform(-.446,.211),.914,.693,1.163)
   mark('bowl','碗',(.336,-1.015,.572));mark('beans','豆子',(-.35,-.163,1.016))
 return ((0,0,1.713),(4.126,-16,6.468),9.053)
def seedPacket(x,y,z,r,n,rz=.061):
 with place(x,y,z,r,rz,-.228):
  box((0,0,1.1),(1.593,.134,2.201),cream,.052);box((0,-.037,1.948),(1.615,.137,.449),[leaf,cobalt,orange][n%3],.041);word('N° 0'+str(n),(0,-.108,1.943),.311,ivory)
  disc((0,-.077,.544),.023,.611,moss);leafShape((0,-.079,.761),(.503,-.086,1.267),.136,mint);leafShape((0,-.081,.979),(-.449,-.079,1.377),.177,leaf)
  for j in range(3):bead((-.181+.161*j,-.113,.389),(.116,.051,.162),[sienna,ochre,tea][j])
  if n==1:mark('packet','种子袋',(.416,-.081,.875))
def archive():
 if K==0:
  for j in range(3):seedPacket(-2.041+1.71*j,.517,.025,1.269,1+j,.101-.121*j)
  for i in range(12):bead((.211+random.uniform(-.82,.92),-1.029+random.uniform(-.38,.24),.113),(.147,.118,.101),[ochre,tea,sienna][i%3])
  mark('seeds','种子',(.194,-1.094,.117));mark('number','编号',(1.574,.974,2.454))
 elif K==1:
  seedPacket(-1.974,.119,.025,1.293,1,.242);book(.936,-.291,.017,1.967,leaf,.316);pencil(1.181,-1.406,.721,1.418,.239);mark('notebook','记录本',(.585,-.361,.618));mark('pencil','铅笔',(1.18,-1.414,.726))
 else:
  for n in range(2):
   X=-1.387+2.97*n;box((X,.041,.726),(2.731,2.314,1.464),oat,.066);box((X,-1.118,.822),(1.496,.186,.663),gold,.045);box((X,-1.214,.83),(1.334,.029,.485),chalk,.009);word(['HILLS','RIVERS'][n],(X,-1.236,.82),.291,marine)
   for j in range(4):seedPacket(X,-.667+.453*j,.669,1.277-j*.071,1+4*n+j,random.uniform(-.046,.046))
  mark('label','标签',(1.917,-1.239,.688));mark('box','盒子',(-2.454,-1.167,1.074))
 return ((0,0,1.363),(3.271,-14,7.755),8.771)

def pear(x,y,z,r,face=False):
 with place(x,y,z,r,.207):
  lathe(0,0,0,[(0,.031),(.462,.031),(.729,.186),(.883,.412),(.925,.746),(.798,1.103),(.525,1.471),(.411,1.852),(.274,2.023),(.124,2.079),(0,2.014)],lime)
  curve([(0,0,2.01),(.024,0,2.201),(.16,.012,2.484)],.064,tea);leafShape((.089,0,2.258),(.776,.113,2.519),.223,moss)
  if face:
   for j in [-1,1]:
    shutter((j*.322,-.779,.953),.103);bead((j*.48,-.792,.708),(.126,.029,.081),blush)
   curve([(-.221,-.901,.727),(.006,-.921,.574),(.229,-.897,.728)],.033,tea);mark('smile','笑容',(.231,-.918,.724))
  mark('pear','梨',(.169,-.44,1.534 if face else 1.049))
def pears():
 pear(-1.425,.229,.018,1.267,K==2)
 if K==2:
  pencil(1.462,-.993,.151,1.524,.482);mark('pencil','铅笔',(1.452,-.989,.17))
  for j in range(3):
   with place(1.864,.361,j*.423,1,.126*j):lathe(0,0,0,[(0,.04),(.66,.04),(.681,.171),(1.152,.524),(1.27,.913),(1.157,.917),(.969,.596),(.465,.179),(0,.154)],(aqua,mist,azureBlue)[j])
 else:
  for j in range(7):
   with place(.169+(j%3)*.936,-1.367+(j//3)*.632,.139,1,j*2.38,.124,.178):
    m=bpy.data.meshes.new('Ceramic');m.from_pydata([(-.432,-.193,0),(.153,-.357,.034),(.363,.091,0),(.299,.366,.101)],[],[[0,1,2,3]]);o=bpy.data.objects.new('Shard',m);sc.collection.objects.link(o);o.modifiers.new('Body','SOLIDIFY').thickness=.091;finish(o,[ice,cobalt,azureBlue][j%3],.027)
  mark('pieces','碎片',(1.183,-1.32,.143))
  if K==0:
   box((.726,.631,2.531),(3.656,.984,.182),oat,.043);mark('shelf','置物架',(-.39,.146,2.47))
   with place(1.281,.643,2.624,1):lathe(0,0,0,[(0,.04),(.435,.04),(.824,.386),(.891,.719),(.789,.717),(.641,.437),(.341,.162),(0,.126)],ivory)
  else:door(1.588,1.178,.041,.976,-.151);mark('door','门',(1.641,.939,1.824))
 return ((0,0,1.528),(4.156,-14,5.458),8.539)

def paper():
 if K==0:
  with place(0,0,.135,1,.14,-.18):
   box((0,0,1.666),(6.389,.371,3.292),oat,.143);box((0,-.194,1.673),(6.095,.074,3.034),wood,.041)
   for n,m in enumerate([ivory,mist,cream]):
    with place(-1.911+n*1.92,-.326,1.662,1,0,0,.137*cos(n*2.473)):
     box((0,0,0),(1.619,.074,2.119),m,.041);word(['SPORT','CLASS','ART'][n],(0,-.041,.499),.318,marine);cyl((0,-.05,.872),(0,-.18,.872),.089,tomato,.019)
     for j in range(5):box((-.081,-.049,.058-j*.174),(1.15-(.326 if j==4 else 0),.013,.023),slate,.004)
     if n==1:bead((.514,-.057,-.711),(.079,.019,.116),cobalt);mark('notice','通知',(-.031,-.051,.085))
     if n==0:mark('pin','图钉',(0,-.181,.864))
   mark('board','公告板',(2.847,-.239,1.586))
 elif K==1:
  with place(-1.423,-.079,.042,1,.251):
   box((0,0,.471),(3.58,2.479,.941),ice,.229);box((0,0,.947),(3.409,2.314,.147),ivory,.046);box((0,0,1.013),(3.237,2.169,.067),mist,.02)
   for j in range(84):
    X=random.uniform(-1.429,1.46);Y=random.uniform(-.896,.856);o=bead((X,Y,1.081),(.241,.139,.083),[snow,ivory,cream][j%3],12);o.rotation_euler[2]=j*2.27
   mark('pulp','纸浆',(.293,-.451,1.167))
  with place(1.81,.618,.038,1,-.093):
   box((0,0,.137),(2.651,1.933,.22),navy,.074);box((0,0,.579),(2.314,1.67,.631),oat,.062);box((0,0,.92),(2.211,1.539,.049),ivory,.018)
   for j in [-1,1]:disc((1.187*j,0,.151),.099,2.637,chrome)
   box((0,0,2.686),(2.727,.521,.251),navy,.068);box((0,0,1.44),(2.256,1.736,.313),silver,.059);disc((0,0,1.557),.111,1.612,graphite);cyl((-.827,0,3.076),(.827,0,3.076),.121,orange,.081)
   mark('press','压纸机',(-.041,-.866,1.418));mark('handle','把手',(.504,0,3.101))
 else:
  with place(-.977,.051,.052,1,.214):
   for i in range(9):box((0,0,i*.079),(4.203,3.121,.073),[ivory,cream,snow][i%3],.019).rotation_euler[2]=.071*cos(2.214*i)
   for i in range(57):bead((random.uniform(-1.961,1.976),random.uniform(-1.316,1.389),.681),(.066,.014,.009),sand,12).rotation_euler[2]=i*.864
   bead((.53,.03,.69),(.162,.241,.013),cobalt);mark('mark','痕迹',(.512,.067,.695));mark('paper','纸张',(-1.201,-.261,.699))
  with place(1.889,-.434,.134,1,.14,-.119):
   ring((0,0,.589),1.001,.111,gold);disc((0,0,.524),.931,.121,azure);cyl((.677,-.667,.583),(1.842,-1.936,.583),.147,navy,.063);mark('magnifying glass','放大镜',(.636,.733,.593))
 return [((0,0,1.747),(2.821,-14,4.583),8.332),((0,0,1.428),(3.73,-14,7.394),9.687),((0,0,.519),(3,-10,10.451),8.762)][K]

def baton(x,y,z,scale,angle=0,m=coral):
 with place(x,y,z,scale,.049,0,angle):
  cyl((-1.864,0,0),(1.864,0,0),.218,m,.062)
  for j in [-1,1]:
   for i in range(3):cyl(((1.403+i*.123)*j,0,0),((1.466+i*.123)*j,0,0),.223,ivory,.011)
   cyl((1.852*j,0,0),(1.872*j,0,0),.156,tea,.011)
  if m==coral:word('02',(0,-.219,.003),.277,ivory);mark('baton','接力棒',(-.603,-.219,0))
def medal(x,y,z,s=1):
 with place(x,y,z,s,.163):
  for j in [-1,1]:
   a=j*.778;box((a,0,1.142),(.554,.119,2.413),cobalt,.038).rotation_euler[1]=.553*j
   box((a-.074,-.061,1.142),(.064,.037,2.399),chalk,.013).rotation_euler[1]=.553*j
  ring((0,0,.106),.296,.081,chrome,'y');cyl((0,-.211,-.749),(0,.051,-.749),.989,silver,.079);ring((0,-.207,-.749),.827,.059,chrome,'y');word('2',(0,-.223,-.758),1.373,navy,depth=.04)
  mark('medal','奖牌',(-.623,-.277,-.876));mark('ribbon','绶带',(.942,-.058,1.443))
def relay():
 if K==2:
  medal(.806,.166,1.991,.993);baton(-1.131,-1.174,.326,1.197,-.017)
  return ((0,0,1.947),(3.791,-16,6.881),9.181)
 box((0,0,.053),(7.006,4.581,.11),tangerine,.052)
 for j in range(4):box((0,-2.169+1.448*j,.117),(6.921,.046,.017),ivory,.004)
 for j in range(3):word(str(j+1),(-2.842,1.456-j*1.447,.139),.79,ivory,(0,0,-pi/2))
 for k in [-1,1]:
  X=2.424*k;Y=1.143*k;box((X,Y,.217),(.937,.937,.179),orange,.065);cyl((X,Y,.247),(X,Y,1.408),.414,orange,.035,48,.073);cyl((X,Y,.654),(X,Y,.937),.305,ivory,.016,48,.223)
 baton(-.261,-.367,.914 if K==0 else 1.46,1.165,-.271)
 if K==0:
  baton(-.37,.612,.531,.999,.022,blue);mark('track','跑道',(1.598,-1.411,.117));mark('cone','锥形路标',(-2.425,-1.136,.692))
 else:
  for i in range(4):box((-.311+i*.086,-1.367,.136),(.019,1.344,.021),ivory,.005)
  mark('line','标线',(.161,-1.573,.139));mark('cone','锥形路标',(2.411,1.079,.809))
 return ((0,0,.916),(3.901,-15,8.497),9.844) if K==0 else ((.293,0,1.253),(-3.441,-15,5.749),8.861)

def traveler(x,y,z,r,grandpa):
 with place(x,y,z,r,-.219 if grandpa else .219):
  for side in [-1,1]:
   box((side*.214,0,.547),(.384,.436,.947),marine,.134);box((side*.214,-.119,.168),(.431,.725,.267),tea,.108)
  cyl((0,0,.818),(0,0,1.899),.596,cobalt if not grandpa else evergreen,.109,58,.382)
  for j in [-1,1]:
   top=(.379*j,0,1.672);bottom=(.673*j,-.293,1.081 if j==-1 or K==1 else 2.181);cyl(top,bottom,.153,mint if grandpa else azureBlue,.127);ball(bottom,.162,oat)
  ball((0,0,2.366),(.717,.616,.724),oat)
  for j in [-1,1]:
   shutter((j*.261,-.581,2.387),.061);ball((.347*j,-.523,2.232),(.094,.042,.061),blush);ball((j*.678,-.014,2.343),(.117,.136,.186),oat)
   if grandpa:ring((.251*j,-.623,2.363),.19,.013,navy,'y')
  if grandpa:wire([(-.068,-.637,2.378),(.068,-.637,2.378)],.017,navy)
  curve([(-.124,-.601,2.191),(0,-.611,2.139),(.128,-.601,2.191)],.017,tea)
  for i in range(11):
   a=i*tau/11;bead((.513*cos(a),.45*sin(a),2.823),(.208,.183,.187),snow if grandpa else espresso)
  ball((0,0,2.972),(.694,.629,.414),marine if grandpa else ochre);ring((0,0,2.858),.657,.103,marine if grandpa else ochre);ball((0,0,3.406),.153,cream)
  for i in range(2):ring((0,0,1.865+.099*i),.487,.138,tomato)
  for k in range(6):
   box((-.244+k*.074,-.639,.974),(.043,.061,.277),tomato,.021)
  box((-.06,-.575,1.466),(.457,.213,.842),tomato,.078).rotation_euler[1]=-.039
  for h in [1.141,1.257]:box((-.056,-.687,h),(.435,.019,.038),cream,.009)
  mark('scarf','围巾',(-.107,-.689,1.636))
  if grandpa and K==1:mark('glasses','眼镜',(.387,-.633,2.339))
  if not grandpa:mark('hat','帽子',(.068,-.396,3.142))
def stationStory():
 with place(-1.401,1.353,.233,1,.106):
  box((0,0,1.267),(5.676,2.033,2.199),ivory,.353);box((0,0,1.58),(5.712,2.08,1.214),marine,.271);box((0,0,.816),(5.663,2.095,.151),blue,.066)
  for j in range(5):box((-2.1+j*1.05,-1.043,1.629),(.826,.083,.729),shine,.038)
  box((2.833,0,1.569),(.113,1.621,.841),ice,.055)
  for j in [-1,1]:
   cyl((2.731,.641*j,.848),(2.919,.641*j,.848),.142,warm,.025)
   for i in range(2):cyl((2.09*j+.395*i,-.886,.252),(2.09*j+.395*i,-.607,.252),.249,navy,.024)
  if K==0:mark('train','火车',(-.195,-1.074,1.653))
 box((-.121,-.773,.195),(7.774,2.067,.384),slate,.118);box((-.112,.062,.411),(7.506,.181,.027),ochre,.011)
 traveler(1.681 if K!=1 else .517,-.681,.387,1.098 if K!=2 else .979,K!=2)
 with place(-.269 if K!=1 else -1.047,-.816,.41,1,.129):
  for j in [-1,1]:disc((j*.177,0,1.04),.037,1.028,silver);ball((.416*j,0,.078),.079,navy)
  box((0,0,2.042),(.489,.117,.134),navy,.049);box((0,0,.757),(1.128,.716,1.261),orange,.146)
  for n in range(4):box((-.366+n*.242,-.357,.786),(.071,.096,1.019),ochre,.029)
  if K!=0:mark('suitcase','行李箱',(-.189,-.371,.769))
 if K==0:mark('platform','站台',(-2.573,-1.428,.381))
 return [((0,0,1.958),(5.603,-16,6.32),10.688),((.265,0,2.324),(2,-14,5.978),8.219),((0,0,1.981),(5.346,-16,6.37),10.393)][K]

if __name__=='__main__':finishPage({8:orchard,2:birthday,3:herd,17:contact,6:band,18:rain,9:radioStory,5:pineLake,1:minutes,0:blueDoor,13:library,4:windows,10:waves,12:rainbow,14:gardens,15:archive,11:pears,16:paper,19:relay,7:stationStory}[I]())
