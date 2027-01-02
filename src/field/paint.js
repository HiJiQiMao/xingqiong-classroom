import {bound} from './state.js'

export const ocean='#87f2ff',sun='#ffe294',mint='#86f6cf',ink='rgba(6,25,43,.82)'
export const TAU=2*Math.PI
export function line(g,points,color='#fff',width=1.5,dash=[]){
 if(points.length<2)return
 g.beginPath();g.moveTo(...points[0])
 for(let k=1;k<points.length;k++)g.lineTo(...points[k])
 g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.setLineDash(dash);g.stroke()
 if(dash.length)g.setLineDash([])
}
export function disc(g,x,y,r,fill,stroke,width=1){
 g.beginPath();g.arc(x,y,r,0,TAU)
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
}
export function pin(g,x,y,r=6,shade=sun){
 disc(g,x,y,r*2,shade+'32','#ffffffa3',1.25)
 disc(g,x,y,r+1,shade,'#14344b',1.8)
}
export function arrow(g,a,b,color,width=2.4){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),s=width*3.75
 const tip=da=>[b[0]-s*Math.cos(angle+da),b[1]-s*Math.sin(angle+da)]
 line(g,[a,b],color,width)
 g.fillStyle=color;g.beginPath();g.moveTo(...tip(-.49));g.lineTo(...b);g.lineTo(...tip(.49));g.closePath();g.fill()
}
export function rounded(g,x,y,w,h,r,fill,stroke){
 g.beginPath();g.roundRect(x,y,w,h,r)
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}
}
export function font(g,size=15,weight=600){
 g.font=weight+' '+size+'px "Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif'
 g.textBaseline='middle';g.textAlign='center'
}
export function text(g,label,x,y,size=14,color='#fff',weight=600){
 font(g,size,weight);g.fillStyle=color;g.fillText(label,x,y+.3)
}
export function tag(s,label,x,y,color='#fff',size=s.fs,back=ink){
 const {g,w,h}=s
 font(g,size)
 const bw=g.measureText(label).width+size*1.5,bh=size*1.99
 x=bound(x,bw/2+6,w-bw/2-6);y=bound(y,bh/2+5,h-bh/2-5)
 rounded(g,x-bw*.5,y-bh*.5,bw,bh,bh*.4,back,'#ffffff40')
 text(g,label,x,y,size,color)
 return [x,y]
}
export function note(s,label,point,dx,dy,color='#fff'){
 const {g,w,h,fs}=s,x=bound(point[0]+dx,fs*2,w-fs*2),y=bound(point[1]+dy,fs*1.2,h-fs*1.2)
 line(g,[point,[x-dx*.28,y],[x,y]],'#07243f73',3.7)
 line(g,[point,[x-dx*.28,y],[x,y]],color,1.3)
 disc(g,...point,3.2,color,'#183848',1.1)
 tag(s,label,x,y,color)
}
export function base(s,photo,blur=0){
 const {g,box:b}=s
 g.save()
 if(blur>0.1)g.filter='blur('+blur*s.px+'px)'
 g.drawImage(photo,b.left,b.top,b.width,b.height);g.restore()
}
export function plot(s,{title,fn,v=s.t,marks,shade=ocean,side='left',footer=''}){
 const {g,w,h,fs}=s
 const ww=Math.min(Math.max(w*.275,180),w*.49,335),hh=Math.min(h*.47,ww*.72)
 if(hh<78)return
 const left=side==='right'?w-ww-16:16,top=(h-hh)*.54
 const x=left+fs*1.2,y=top+fs*2.45,a=ww-2.4*fs,b=hh-4.5*fs
 rounded(g,left,top,ww,hh,15,'#071e32da','#ffffff4d')
 text(g,title,left+ww/2,top+1.19*fs,fs,'#fff')
 if(b<10)return
 for(let i=0;i<=2;i++)line(g,[[x,y+i*b/2],[x+a,y+i*b/2]],'#ffffff4d',.85,[3,4])
 const points=Array.from({length:121},(_,i)=>[x+a*i/120,y+b-b*fn(i/120)])
 const u=x+a*v,z=y+b-b*fn(v)
 line(g,points,shade,2.5);line(g,[[u,y],[u,y+b]],'#ffffffcd',1.25,[4,3]);pin(g,u,z,4.3,shade)
 for(const [label,m] of marks)text(g,label,x+m*a,y+b+fs,Math.max(11,fs*.8),'#cfe4fa',500)
 if(footer&&h>325)tag(s,footer,left+ww/2,top+hh+fs*1.4,shade,fs*.87)
 s.chart={x,y,a,b}
}
export function lighting(s){
 const {g,w,h}=s
 const shade=g.createLinearGradient(0,0,0,h)
 shade.addColorStop(0,'rgba(0,12,23,.38)');shade.addColorStop(.196,'rgba(0,10,22,0)');shade.addColorStop(.78,'rgba(0,10,22,0)');shade.addColorStop(1,'rgba(0,10,22,.45)')
 g.fillStyle=shade;g.fillRect(0,0,w,h)
}
