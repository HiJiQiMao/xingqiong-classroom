"""Additional specimen variants used in visual comparisons."""
from specimens import *


def candle(lit):
    wax=mat('Beeswax','ffe5bb',.035,.34,0,.17)
    lathe(0,0,0,[(0,0),(.38,0),(.41,.03),(.42,1.12),(.395,1.151),(.328,1.11),(.22,1.072),(0,1.065)],wax)
    for j in range(7):
        a=j*tau/7;h=u(.04,.207)
        ball((.381*cos(a),.381*sin(a),1.09-h*.57),(.061,.061,h*.93),wax)
    wire([(0,0,1.06),(.02,0,1.198),(-.008,0,1.264)],.021,rubber)
    if lit:
        glow=mat('Amber light','ff7805',0,.23,.08,.01,1.28)
        bpy.ops.object.light_add(type='POINT',location=(.0,-.1,1.36));l=bpy.context.object;l.data.color=(1,.4,.01);l.data.energy=12
        N=52; vertices=[]; faces=[]
        for j in range(47):
            t=j/46;r=.178*sin(pi*t**.63)*(1-t*.67)
            for k in range(N):vertices.append((r*cos(tau*k/N)+.086*t*t,r*sin(tau*k/N),1.174+t*.697))
            if j:
                for k in range(N):
                    a=N*(j-1)+k;b=N*(j-1)+(k+1)%N;faces.append((a,b,b+N,a+N))
        mesh('Flame',vertices,faces,glow,smooth=True)
        ball((.04,-.09,1.371),(.075,.074,.159),mat('Light','fff3b6',.0,.2,0,.03,1.21))


def corroded():
    strip(*metals['iron'])
    rust=mat('Oxide','ba4813',.13,.6);dark=mat('Hydrated oxide','6b210b',.17,.51)
    for j in range(3):
        start=Vector((-.824,.27*(j-1),.022*j));axis=Vector((1,.16*j-.188,.04*j)).normalized()
        for i in range(25):
            q=start+axis*(.287+.036*i+u(-.022,.022));a=u(0,2*pi)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=q+Vector((0,.047*cos(a),.047*sin(a))))
            obj=bpy.context.object;obj.scale=(u(.051,.124),u(.04,.06),u(.041,.075))
            for v in obj.data.vertices:v.co*=u(.62,1.19)
            finish(obj,rust if j+i%5 else dark)


def pellets():
    dish()
    milk=mat('Solid','fafbfe',0,.279)
    for j in range(86):
        a=j*2.3999;d=.706*sqrt(j/85);r=u(.065,.112)
        q=bead((d*cos(a),d*sin(a),.14+.295*(1-d/.72)+u(-.025,.03)),(1.18*r,.95*r,.685*r),milk,18)
        q.rotation_euler=Euler((u(-.6,.74),u(-.69,.6),a))


def concrete():
    body=mat('Hardened mortar','b7afa2',.02,.77)
    nodes=body.node_tree.nodes;links=body.node_tree.links
    n=nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=55;n.inputs['Detail'].default_value=7
    ramp=nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.27;ramp.color_ramp.elements[0].color=col('51565c');ramp.color_ramp.elements[1].position=.7;ramp.color_ramp.elements[1].color=col('ddd7c7')
    bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.043;bump.inputs['Strength'].default_value=.78
    links.new(n.outputs['Fac'],ramp.inputs['Fac']);links.new(ramp.outputs[0],nodes['Principled BSDF'].inputs['Base Color']);links.new(n.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs[0],nodes['Principled BSDF'].inputs['Normal'])
    box((0,0,.5),(1.25,1.19,1.01),body,.02)


def cell():
    for i in (-1,1):
        lathe(i*.577,0,0,[(0,0),(.41,0),(.441,.03),(.443,.95),(.426,.976),(.403,.966),(.402,.064),(0,.044)],pyrex)
        lathe(i*.577,0,0,[(0,.057),(.396,.057),(.396,.68),(.37,.665),(0,.665)],liquid)
        ring((i*.577,0,.97),.422,.018,blueglass)
        box((i*.64,-.067,.794),(.255,.086,1.134),copper if i==1 else graphite,.02)
        wire([(i*.64,-.066,1.321),(i*.64,-.066,1.584),(i*.185,-.066,1.584)],.025,red if i<0 else blue)
    box((0,-.066,1.584),(.393,.19,.26),navy)
    for s in (1,-1):
        box((s*.094,-.166,1.584),(.093,.012,.019),ivory,.004)
    box((-.094,-.166,1.584),(.019,.012,.094),ivory,.004)


def membrane():
    for s,m in [(-1,blue),(1,jade)]:
        box((s*.443,0,.633),(.795,1.095,1.208),overlay('Bath','86daff' if s<0 else '8fe9d6',.47,.1,.16),.051)
        box((s*.702,0,.804),(.082,.842,1.446),graphite,.018)
        for j in range(9):ball((s*.446,u(-.53,.25),u(.22,1.1)),.086,m)
    box((0,0,.79),(.073,1.206,1.569),gold,.018)
    for j in range(5):
        for i in range(5):cyl((-.051,-.49+i*.24,.19+j*.282),(.052,-.49+i*.24,.19+j*.282),.041,navy,.004,24)


if __name__=='__main__':
    key=sys.argv[-1]
    if key=='iron-rust':corroded();shoot('sample-'+key,(0,0,.324),(2.2,-7,4.75),2.33,456)
    elif key=='pellets':pellets();shoot('sample-'+key,(0,0,.145),(1.7,-8,5.56),2.37,496,.81)
    elif key in ('lit','unlit'):candle(key=='lit');shoot('sample-'+key,(0,0,.963),(1.5,-8,1.73),2.156,473)
    elif key=='concrete':concrete();shoot('sample-'+key,(0,0,.5),(4,-8,5.2),2.17,446)
    elif key=='cell':cell();shoot('sample-'+key,(0,0,.795),(2.05,-9,2.55),2.46,520)
    elif key=='membrane':membrane();shoot('sample-'+key,(0,0,.76),(5,-7,4.123),2.744,512)
    else:raise KeyError(key)
