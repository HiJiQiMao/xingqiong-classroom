import { attachBoard } from './board.js'
import { drawingSurface } from './capture.js'

// The opaque-origin frame sends only the visible exercise rectangle and an
// explicit PNG response. It never receives DOM, storage or file privileges.
export function practiceHost(panel, frame, post) {
  const surface=document.createElement('div')
  surface.className='pd-frame-plane';surface.hidden=true;panel.append(surface)
  let lesson,board,ticket=0,pending,immersive=false
  function cancel(){
    if(!pending)return
    clearTimeout(pending.timer);pending.reject(new Error('画面已切换，请重试'));pending=null
  }
  async function snapshot(){
    cancel()
    const blob=await new Promise((resolve,reject)=>{
      pending={resolve,reject,ticket:++ticket,timer:setTimeout(cancel,6000)}
      post({action:'capture',ticket})
    })
    const bitmap=await createImageBitmap(blob)
    try{
      const canvas=drawingSurface(bitmap.width,bitmap.height)
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
      return canvas
    }finally{bitmap.close()}
  }
  function reset(){
    cancel();board?.dispose();board=null;lesson=null;immersive=false;delete panel.dataset.immersive;surface.hidden=true
  }
  function message(data){
    const {action,rect,blob}=data
    if(!panel.open)return
    if(action==='home')return reset()
    if(action==='lesson'){
      reset()
      if(!['math','chem','english','geoPlus'].includes(data.group)||!Number.isInteger(data.number)||data.number<0||data.number>=147)return
      const title=String(data.title||'互动拓展').slice(0,120)
      lesson={course:`practice-${data.group}-${data.number}`,title,caption:'互动拓展',group:data.group,index:data.number,
        question:String(data.question||'').slice(0,280),options:Array.isArray(data.options)?data.options.slice(0,4).map(x=>String(x).slice(0,180)):[],
        explanation:String(data.explanation||'').slice(0,500)}
      board=attachBoard({root:panel,target:surface,context:()=>lesson,prepare:()=>post({action:'pause'}),snapshot,
        onMode:(_,enabled)=>post({action:'inking',enabled})})
      return
    }
    if(!board)return
    if(action==='bounds'&&Array.isArray(rect)&&rect.length===4&&rect.every(Number.isFinite)){
      const [x,y,w,h]=rect
      if(w<1||h<1||w>frame.clientWidth*8||h>frame.clientHeight*12){surface.hidden=true;return}
      Object.assign(surface.style,{left:`${x}px`,top:`${y}px`,width:`${w}px`,height:`${h}px`})
      immersive=!!data.immersive;panel.dataset.immersive=String(immersive);surface.hidden=false
    }else if(action==='board'&&!surface.hidden){
      if(board.active)board.close();else board.open()
    }else if(action==='escape')board.escape()
    else if(action==='capture'&&pending&&data.ticket===pending.ticket&&blob instanceof Blob&&blob.type==='image/png'&&blob.size<=36*1024*1024){
      clearTimeout(pending.timer);pending.resolve(blob);pending=null
    }
  }
  return {message,reset,closeBoard:()=>board?.close(false),escape(){
    if(board?.escape())return true
    if(immersive){post({action:'teach',enabled:false});return true}
    return false
  },get current(){return lesson},get immersive(){return immersive}}
}
