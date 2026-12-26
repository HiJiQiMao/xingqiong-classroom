// Render the selected crop from the original diagram in its own backing store. Only the
// circular crop gets a second pass, and only while the teacher has the tool turned on.
export function magnifier(surface,button,paint){
 const layer=document.createElement('div'),glass=document.createElement('canvas'),mark=document.createElement('i')
 layer.className='l12-magnifier';layer.tabIndex=0;layer.hidden=glass.hidden=true
 layer.setAttribute('role','group');layer.setAttribute('aria-label','局部放大镜。移动鼠标、触摸拖动或按方向键移动，按 Esc 退出。')
 mark.setAttribute('aria-hidden','true');glass.setAttribute('aria-hidden','true');layer.append(glass,mark);surface.after(layer)
 let g
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 let x=450,y=260,width=0,height=0,size=0,s=1,left=0,top=0,handle=null,pointer=null,side=1,zoom=2.25
 function layout(){
  width=surface.clientWidth;height=surface.clientHeight;s=Math.min(width/900,height/520)
  if(s<=0)return
  left=width/2-450*s;top=height/2-260*s
  size=Math.max(40,Math.min(305,Math.round(width*.352),Math.round(height*.67),width-12,height-12))
  glass.style.width=glass.style.height=size+'px'
  // At least two device pixels per pixel on the slide, including on 1x projectors.
  const res=Math.ceil(size*Math.max(2,window.devicePixelRatio||1))
  if(glass.width!==res)glass.width=glass.height=res
 }
 function refresh(reflow=false){
  if(layer.hidden)return
  if(reflow)layout()
  if(s<=0)return
  const X=left+x*s,Y=top+y*s,pad=8
  // The finger stays next to the glass. Flip sides only after the pointer crosses the middle.
  const band=Math.min(38,.08*width)
  if(X>width/2+band)side=-1
  else if(X<width/2-band)side=1
  const cx=clamp(X+side*(size*.61+22),size/2+pad,width-size/2-pad)
  const cy=clamp(Y-(pointer!=null?size*.26:0),size/2+pad,height-size/2-pad)
  glass.style.transform=`translate3d(${Math.round(cx-size/2)}px,${Math.round(cy-size/2)}px,0)`
  mark.style.transform=`translate3d(${X}px,${Y}px,0)`
  g??=glass.getContext('2d',{alpha:false})
  paint(g,{x,y,scale:glass.width/size*s*zoom})
 }
 function move(e){
  if(pointer!=null&&pointer!==e.pointerId||e.type==='pointermove'&&e.pointerType!=='mouse'&&pointer==null)return
  const r=layer.getBoundingClientRect();if(!r.width||!r.height||s<=0)return
  x=clamp(((e.clientX-r.left)*width/r.width-left)/s,0,900);y=clamp(((e.clientY-r.top)*height/r.height-top)/s,0,520)
  if(handle===null)handle=requestAnimationFrame(()=>{handle=null;refresh()})
 }
 layer.onpointerdown=e=>{if(pointer!=null||e.button!==0)return;e.preventDefault();layer.focus({preventScroll:true});pointer=e.pointerId;layer.setPointerCapture(pointer);move(e)}
 layer.onpointermove=move
 layer.onpointerup=layer.onpointercancel=layer.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null}
 function magnify(next){
  zoom=clamp(next,1.35,5);layer.setAttribute('aria-label',`局部放大镜 ${zoom.toFixed(1)} 倍。滚轮或加减键调倍率，方向键移动，Esc 退出。`);refresh()
 }
 layer.onwheel=e=>{e.preventDefault();e.stopPropagation();magnify(zoom*Math.exp(-e.deltaY*.0016))}
 layer.onkeydown=e=>{
  if(['+','=','-'].includes(e.key)){e.preventDefault();e.stopPropagation();magnify(zoom*(e.key==='-'?1/1.15:1.15));return}
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],Home:[0,0]}[e.key]
  if(!d)return
  e.stopPropagation();e.preventDefault();const step=e.shiftKey?60:12
  x=e.key==='Home'?450:clamp(x+d[0]*step,0,900);y=e.key==='Home'?260:clamp(y+d[1]*step,0,520);refresh()
 }
 function close(focus=true){
  if(layer.hidden)return
  if(pointer!=null&&layer.hasPointerCapture(pointer))layer.releasePointerCapture(pointer)
  pointer=null;if(handle!==null)cancelAnimationFrame(handle);handle=null;layer.hidden=glass.hidden=true;surface.inert=false
  glass.width=glass.height=1;button.setAttribute('aria-pressed','false');button.querySelector('span').textContent='局部放大'
  if(focus)button.focus({preventScroll:true})
 }
 function toggle(){
  if(!layer.hidden)return close()
  surface.inert=true;layer.hidden=glass.hidden=false;button.setAttribute('aria-pressed','true');button.querySelector('span').textContent='退出放大'
  layout();magnify(width<620?2.65:2.18);layer.focus({preventScroll:true})
 }
 return {toggle,close,refresh,get active(){return !layer.hidden}}
}
