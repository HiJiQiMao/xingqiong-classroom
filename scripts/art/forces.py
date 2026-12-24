"""Original lab specimens for force diagrams and the force table. All dynamic
readings and vector overlays are drawn by the lesson, in an orthographic view.
"""
from apparatus import *


def timber():
    oak=mat('Sanded beech','b57b3c',.012,.472,0,.094)
    tree=oak.node_tree;nodes=tree.nodes;link=tree.links.new
    def connect(a,port,b,k):link(a.outputs[port],b.inputs[k])
    coord=nodes.new('ShaderNodeTexCoord');xyz=nodes.new('ShaderNodeVectorMath');xyz.operation='MULTIPLY';xyz.inputs[1].default_value=(.67,8.1,16.2)
    connect(coord,'Generated',xyz,0)
    fine=nodes.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=4.7;fine.inputs['Detail'].default_value=4.1;fine.inputs['Roughness'].default_value=.6
    connect(xyz,0,fine,'Vector')
    ramp=nodes.new('ShaderNodeValToRGB');gradient=ramp.color_ramp;gradient.elements[0].position=.15;gradient.elements[0].color=col('95502b')
    gradient.elements[1].position=.85;gradient.elements[1].color=col('ffce89')
    for v,k in [(.274,'af642a'),(.306,'7e4224'),(.411,'b8773d'),(.692,'eaaa66')]:gradient.elements.new(v).color=col(k)
    connect(fine,'Fac',ramp,0);connect(ramp,0,nodes['Principled BSDF'],'Base Color')
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.12;bump.inputs['Distance'].default_value=.008
    connect(fine,'Fac',bump,'Height');connect(bump,'Normal',nodes['Principled BSDF'],'Normal')
    box((0,0,.718),(2.93,1.79,1.36),oak,.087)
    for h in [.058,1.356]:box((0,0,h),(2.948,1.804,.107),oak,.041)
    cyl((1.44,0,.718),(1.582,0,.718),.139,steel,.024)
    cyl((1.531,0,.718),(1.723,0,.718),.066,honey,.014)
    ring((1.837,0,.718),.139,.034,gold,'y')
    for x in [-1.214,1.214]:bolt(x,-.905,1.18,.054)
    shoot('apparatus-timber',(.155,0,.723),(2.3,-18,2.512),4.233,632,.528)


def magnet():
    # Horseshoe, cut from a single U-profile with exposed pole tips.
    left,right=[],[]
    n=60
    for j in range(n+1):
        a=pi*j/n;x=cos(a);z=sin(a)
        left.extend([(1.441*x,y,1.441*z) for y in [-.323,.323]])
        right.extend([(.844*x,y,.844*z) for y in [-.323,.323]])
    v=left+right;faces=[];shift=len(left)
    for j in range(n):
        k=j*2
        faces.extend([[k,k+1,k+3,k+2],[k+shift,k+2+shift,k+3+shift,k+1+shift],[k,k+2,k+2+shift,k+shift],[k+1,k+1+shift,k+3+shift,k+3]])
    for k in [0,2*n]:faces.append([k,k+1,k+1+shift,k+shift])
    obj=mesh('Bent return yoke',v,faces,steel,.019)
    for s,m in [(-1,red),(1,cobalt)]:
        x=s*1.143
        box((x,0,-.607),(.599,.645,1.226),m,.047)
        box((x,0,-1.308),(.612,.651,.224),silver,.037)
        box((x,0,-.116),(.603,.648,.049),graphite,.018)
    shoot('apparatus-magnet',(0,0,.014),(.67,-12,-.953),3.241,532,1.04)


def grip():
    # Rubber sleeve with braided rope attached on the right.
    for x,h,m in [(-.443,.176,satin),(-.241,.285,navy),(.043,.224,graphite)]:
        cyl((x,0,0),(x+h,0,0),.203,m,.021)
    for i in range(15):
        x=-1.512+i*.077
        cyl((x,0,0),(x+.073,0,0),.232+.041*sin(i*pi/15),rubber,.018)
    for x in [-1.562,-.433]:cyl((x,0,0),(x+.071,0,0),.293,cobalt,.018)
    for x in [-1.587,-.346]:cyl((x,0,0),(x+.036,0,0),.249,steel,.008)
    cyl((.149,0,0),(.301,0,0),.156,honey,.009)
    for j in range(4):
        ds=[k/184 for k in range(185)]
        wire([(.28+f*1.59,.056*sin(f*tau*5+j*pi/2),.056*cos(f*tau*5+j*pi/2)) for f in ds],.047,honey if j%2 else wood)
    shoot('apparatus-grip',(.18,0,0),(.3,-13,.689),3.828,684,.274)


if __name__=='__main__':
    {'timber':timber,'magnet':magnet,'grip':grip}[key]()
