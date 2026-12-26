import { ink } from './daylight.js'
import { point, TAU, clamp } from './rigs/kit.js'

// Project the real anchor positions, suppress overlapping secondary labels, and
// keep a selected part legible through camera movement or a split comparison.
export function annotate(ctx,tags,camera,width,height,selected,teaching=false){
  const scale=Math.min(teaching?1.56:1.3,Math.max(teaching?.98:.8,Math.min(width/740,height/405)))
  const font=Math.max(teaching?14:11,14*scale),step=font+12,boxes=[]
  ctx.font=`600 ${font}px -apple-system, "PingFang SC","Microsoft YaHei",sans-serif`
  ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineCap='round'
  const order=selected>=0&&tags[selected]?[tags[selected],...tags.filter((_,i)=>i!==selected)]:tags
  for(const entry of order){
    const index=tags.indexOf(entry),focus=index===selected
    if(!entry.visible||!entry.text||(!focus&&width<520&&entry.category==='detail'))continue
    const p=entry.anchor.getWorldPosition(point()).project(camera),x=(p.x*.5+.5)*width,y=(.5-p.y*.5)*height
    if(x<0||x>width||y<0||y>height||Math.abs(p.z)>1)continue
    const [dx,dy]=entry.offset,unit=Math.min(width/10,height/6),text=String(entry.text)
    const w=Math.max(10,Math.min(width-14,ctx.measureText(text).width+font*1.4))
    const cx=clamp(x+dx*unit,w/2+6,width-w/2-6),base=clamp(y-dy*unit,step/2+5,height-step/2-5)
    for(let i=0;i<11;i++){
      const cy=base+Math.ceil(i/2)*(i%2?1:-1)*(step+5)
      if(cy<step/2+3||cy>height-step/2-3||boxes.some(b=>Math.abs(b.cx-cx)<(b.w+w)/2+6&&Math.abs(b.cy-cy)<step+4))continue
      boxes.push({cx,cy,w,h:step,x,y,text,index,focus,color:focus?'#0064e4':ink(entry.color)})
      break
    }
  }
  for(const {x,y,cx,cy,focus,color} of boxes){
    ctx.globalAlpha=selected>=0&&!focus?.47:1
    if(focus){
      const r=Math.max(17,scale*23),aura=ctx.createRadialGradient(x,y,0,x,y,r*1.55)
      aura.addColorStop(0,'#d2faff00');aura.addColorStop(.61,'#1f8bff42');aura.addColorStop(1,'#1f8bff00')
      ctx.fillStyle=aura;ctx.beginPath();ctx.arc(x,y,r*1.55,0,TAU);ctx.fill()
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.lineWidth=4;ctx.strokeStyle='#ffffffe6';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle=color;ctx.stroke()
    }
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(cx,cy);ctx.strokeStyle=focus?color:color+'a8';ctx.lineWidth=focus?2.3:1.2;ctx.stroke()
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,2.35*scale,0,TAU);ctx.fill()
  }
  for(const {cx,cy,w,text,focus,color} of boxes){
    ctx.globalAlpha=selected>=0&&!focus?.7:1
    ctx.beginPath();ctx.roundRect(cx-w/2,cy-step/2,w,step,9)
    ctx.shadowColor='#1c518b24';ctx.shadowBlur=9;ctx.shadowOffsetY=2;ctx.fillStyle=focus?color:'#fffffff2';ctx.fill()
    ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=1;ctx.strokeStyle=color+'38';ctx.stroke()
    ctx.fillStyle=focus?'white':color;ctx.fillText(text,cx,cy+.6,w-8)
  }
  ctx.globalAlpha=1
  return boxes
}
