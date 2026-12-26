import { containRect } from './ink.js'

// Capture the teaching plane only. HTML controls, roll sheets and private notes
// elsewhere in the document must never be baked into an image.
export function drawingSurface(width, height, scale=1) {
  const output=document.createElement('canvas')
  if (!(width>0 && height>0)) throw Error('画面尚未准备好')
  const ratio=Math.min(scale, 6144/Math.max(width,height), Math.sqrt(16_000_000/(width*height)))
  output.width=Math.max(1,Math.round(width*ratio));output.height=Math.max(1,Math.round(height*ratio))
  return output
}
export function canvasBlob(canvas) {
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('未能生成截图')), 'image/png'))
}
export function composeStage(target, sources, {background='#f4f8fd', scale, decor}={}) {
  const area=target.getBoundingClientRect()
  const layers=Array.from(sources).filter(item=>item && item.getClientRects().length && !item.hidden && getComputedStyle(item).visibility!=='hidden')
  if(!layers.length)throw Error('请等待课件画面加载完成')
  const ratio=scale || Math.max(window.devicePixelRatio||1, 1600/Math.max(area.width,area.height),
    ...layers.map(layer=>Math.min(3,(layer.naturalWidth||layer.width)/Math.max(1,layer.clientWidth))))
  const image=drawingSurface(area.width,area.height,ratio), g=image.getContext('2d')
  const sx=image.width/area.width, sy=image.height/area.height
  g.setTransform(sx,0,0,sy,0,0)
  g.fillStyle=background;g.fillRect(0,0,area.width,area.height)
  for(const layer of layers){
    const bounds=layer.getBoundingClientRect()
    if(!bounds.width||!bounds.height||!layer.width||!layer.height)continue
    const aspect=(layer.naturalWidth||layer.width)/(layer.naturalHeight||layer.height)
    const contain=getComputedStyle(layer).objectFit==='contain'
    const box=containRect(bounds.width,bounds.height,contain?aspect:null)
    g.save()
    // Preserve the crop if a zoomed teaching surface extends beyond its viewport.
    g.beginPath();g.rect(0,0,area.width,area.height);g.clip()
    g.drawImage(layer,bounds.left-area.left+box.x,bounds.top-area.top+box.y,box.width,box.height)
    g.restore()
  }
  if(decor)decor(g, area)
  g.resetTransform()
  return image
}

// The PDF reader uses normalized SVG paths. Replay just those paths, rather than
// serializing DOM or waiting on SVG images and cross-origin browser permissions.
export function drawPaperInk(g, sheet, area) {
  for(const path of sheet.querySelectorAll('#scribble path')) {
    const shape=path.getAttribute('d')
    if(!shape)continue
    const traced=new Path2D()
    traced.addPath(new Path2D(shape),new DOMMatrix().scale(area.width/1000,area.height/1000))
    g.save()
    g.strokeStyle=path.getAttribute('stroke')
    g.globalAlpha=Number(path.getAttribute('stroke-opacity')||1)
    g.lineWidth=Number(path.getAttribute('stroke-width')||3)
    g.lineCap=g.lineJoin='round';g.stroke(traced);g.restore()
  }
}

// Each practical has a 960×510 local SVG overlay and an optional WebGL scene.
// Serialize that trusted diagram only. Keep opacity rules for WebGL replacement
// parts, otherwise the original 2D model would cover the 3D one in the note.
export async function practicalImage(target, stage) {
  const svg=target.querySelector('svg.pa-art'),web=target.querySelector('canvas.pa-webgl')
  if(!svg)throw Error('请先打开实验器材')
  const bounds=svg.getBoundingClientRect(),area=target.getBoundingClientRect()
  stage?.redraw?.()
  const image=web ? composeStage(target,[web]) : drawingSurface(area.width,area.height,2)
  const g=image.getContext('2d')
  if(!web){g.fillStyle='#eff6ff';g.fillRect(0,0,image.width,image.height)}
  const clone=svg.cloneNode(true), live=svg.querySelectorAll('*'), copy=clone.querySelectorAll('*')
  clone.setAttribute('width','1920');clone.setAttribute('height','1020')
  for(let i=0;i<live.length;i++){
    const style=getComputedStyle(live[i])
    if(style.opacity!=='1')copy[i].setAttribute('opacity',style.opacity)
    if(style.display==='none')copy[i].setAttribute('display','none')
    if(live[i].tagName==='text')copy[i].setAttribute('fill',style.fill)
  }
  const flat=new Image();flat.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone))
  await flat.decode()
  const rect=containRect(bounds.width,bounds.height,960/510)
  g.setTransform(image.width/area.width,0,0,image.height/area.height,0,0)
  g.drawImage(flat,bounds.left-area.left+rect.x,bounds.top-area.top+rect.y,rect.width,rect.height)
  g.resetTransform();return image
}
