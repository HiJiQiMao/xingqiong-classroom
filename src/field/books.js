import {storyKeys} from './courses.js'

// Image-local coordinates on the same 900 x 520 page as the original
// illustrations. Words are keys, so reordering a panel cannot reassign a cue.
export const picturePoints={
 12:[
  {clouds:[431,254],summit:[751,62],sunrise:[86,91]},
  {clouds:[327,238],summit:[745,56],sign:[716,238]},
  {rainbow:[174,203],postcard:[525,403],pencil:[743,380]}],
 5:[
  {bus:[232,307],sign:[616,229],'pine tree':[767,118]},
  {path:[381,351],field:[144,242],flower:[684,418]},
  {lake:[313,279],camera:[693,322],trees:[680,137]}],
 14:[
  {wall:[673,337],pot:[140,408],vine:[371,86]},
  {wall:[264,401],'watering can':[752,357],leaves:[286,224]},
  {wall:[489,454],bowl:[299,304],beans:[646,309]}],
 8:[
  {bee:[404,157],flower:[751,292],branch:[130,409]},
  {pollen:[462,227],wing:[230,82],petal:[370,437]},
  {apple:[626,281],leaf:[429,89],visitor:[218,244]}],
 3:[
  {ear:[570,166],trunk:[410,310],calf:[205,312]},
  {ear:[445,122],trunk:[287,319],calf:[692,310]},
  {ear:[172,95],trunk:[275,193],calf:[604,235]}],
 17:[
  {spacecraft:[394,310],'solar panel':[719,328],antenna:[403,103]},
  {spacecraft:[133,164],'solar panel':[224,379],Earth:[734,234]},
  {screen:[120,113],message:[341,207],time:[767,329]}]
}
export async function photoAlbum(index,original,resolve){
 const key=storyKeys[index],points=picturePoints[index]
 if(!key||!original.pages)return original
 const photos=await Promise.all(original.pages.map(async(page,p)=>{
  const image=await resolve('field-'+key+(p+1))
  if(!image||!page.spots.every(([word])=>points[p][word]))return null
  return {image,audio:page.audio,spots:page.spots.map(([word,meaning])=>[word,meaning,...points[p][word]])}
 }))
 // A missing image never takes a working spoken book offline.
 return photos.every(Boolean)?{pages:photos.slice(),photos,illustrations:original.pages}:original
}

export function storyLens(live,pages){
 const lens=document.createElement('button')
 lens.type='button';lens.className='field-lens';lens.dataset.story='dismiss'
 lens.setAttribute('aria-label','关闭细节镜头');lens.hidden=true
 const lensCanvas=document.createElement('canvas')
 lensCanvas.width=lensCanvas.height=480
 lens.append(lensCanvas);live.append(lens)
 function show(part,i){
  const {spots,image}=pages[part],[word,,x,y]=spots[i]
  const g=lensCanvas.getContext('2d')
  const w=image.naturalWidth,h=image.naturalHeight,s=Math.min(w,h)*(word==='Earth'?.116:.30)
  const sx=Math.max(0,Math.min(w-s,x/900*w-s/2)),sy=Math.max(0,Math.min(h-s,y/520*h-s/2))
  g.drawImage(image,sx,sy,s,s,0,0,480,480)
  lens.classList.toggle('at-right',x<450)
  lens.classList.toggle('at-bottom',y<260)
  lens.hidden=false
 }
 function close(){const open=!lens.hidden;lens.hidden=true;return open}
 return {show,close}
}
