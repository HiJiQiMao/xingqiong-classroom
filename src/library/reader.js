import {pictureSequence} from '../field/sequence.js'
import {storyLens} from '../field/books.js'
import {createElement,Images,ScanEye,ScanSearch,AudioLines,Eye,EyeOff,Check,RotateCcw,Volume2,Lightbulb,ChevronRight,BookmarkCheck} from 'lucide'
import {esc} from '../offline.js'
import './reader.css'
const icon=(symbol,size=17)=>createElement(symbol,{width:size,height:size,'stroke-width':1.85,'aria-hidden':true}).outerHTML
import {sentences} from './word-gap.js'
import {readAlong} from '../podium/read-along.js'
export {sentences}
export function pictureBook(dialog,row,pages,record,save,say,quiet,translation,book={}){
 const q=s=>dialog.querySelector(s),live=q('.l12-live')
 const {lines}=row[11],follow=readAlong(dialog,lines,say,translation)
 let silent=false,part=-1,word=-1,hidden=false,round=null,reveal=false,feedback=''
 dialog.classList.add('reader12')
 q('.l12-kind').outerHTML='<div class="r12-label"></div>'
 q('.l12-stage-tools').append(q('.l12-exit'))
 q('.l12-lang-title').after(Object.assign(document.createElement('div'),{className:'r12-tools'}))
 const tools=q('.r12-tools')
 tools.innerHTML=`<button data-story="toggle" aria-label="显示或隐藏点读位置" title="显示或隐藏点读位置" aria-pressed="false">${icon(Eye)}</button><button data-story="find">${icon(ScanSearch)}<span>${silent?'看词找物':'听音找物'}</span></button>`
 live.insertAdjacentHTML('beforeend','<div class="r12-points"></div>')
 const scene=q('.r12-points'),lens=storyLens(live,pages)
 let photo=!!book.photos&&book.photos[0]===pages[0],closeup=photo
 tools.insertAdjacentHTML('afterbegin',`<button type="button" data-story="lens" title="点读时放大细节" aria-label="点读时放大细节" aria-pressed="${closeup}">${icon(ScanEye)}</button>`)
 if(book.photos)tools.insertAdjacentHTML('afterbegin',`<button type="button" data-story="photo" title="切换实景与插画" aria-pressed="${photo}" aria-label="实景绘本">${icon(Images)}<span>${photo?'实景':'插画'}</span></button>`)
 q('.l12-summary').insertAdjacentHTML('beforeend','<div class="r12-feedback" role="status" aria-live="polite"></div>')
 const bar=q('.r12-feedback')
 q('.l12-parts').setAttribute('aria-label','图画分镜')
 q('.l12-parts').querySelectorAll('button').forEach((button,i)=>{
  const image=pages[i].image.cloneNode();image.alt='';button.replaceChildren(image);button.insertAdjacentHTML('beforeend',`<span>0${i+1}</span><b>${['开篇','发展','结尾'][i]}</b>`)
 })
 const sequence=pictureSequence({dialog,tools,title:row[1],lines,pages,say,quiet,
  complete(){record.sequenceDone=true;save()},
  prepare(){lens.close();if(round)find(true);follow.escape()}
 })
 const visited=()=>record.pictures?.[part]||[]
 const box=()=>{
  const w=Math.min(live.clientWidth,live.clientHeight*900/520)
  scene.style.width=w+'px';scene.style.height=w*520/900+'px'
  live.style.setProperty('--page-width',scene.style.width);live.style.setProperty('--page-height',scene.style.height)
 }
 const playing=()=>round&&round.length>0
 const get=i=>pages[part].spots[i]
 function describe(){
  q('.r12-label').textContent=`0${part+1} / 03`
  q('[data-story=toggle]').setAttribute('aria-pressed',String(hidden));q('[data-story=toggle]').disabled=!!round
  q('[data-story=toggle]').innerHTML=icon(hidden?EyeOff:Eye)
  q('[data-story=find]').innerHTML=round?`${icon(ChevronRight)}<span>结束练习</span>`:`${icon(ScanSearch)}<span>${silent?'看词找物':'听音找物'}</span>`
  q('[data-story=find]').setAttribute('aria-pressed',String(!!round))
  scene.hidden=hidden
  for(const b of scene.querySelectorAll('button')){
   const i=+b.dataset.spot
   b.classList.toggle('r12-distant',photo&&get(i)[0]==='Earth')
   b.setAttribute('aria-pressed',String(i===word));b.setAttribute('aria-label',round?`物件 ${i+1}`:`点读 ${get(i)[0]}`)
   b.dataset.found=String(round?!round.includes(i):visited().includes(i))
  }
  let message=''
  if(playing()){
   message=silent?`<strong lang="en">${esc(get(round[0])[0])}</strong><span>${esc(feedback)}</span><small>${4-round.length} / 3</small>`:`<button data-story="again">${icon(Volume2)}再听</button><strong lang="en">${reveal?esc(get(round[0])[0]):'找一找'}</strong><span>${esc(feedback)}</span><button data-story="hint">${icon(Lightbulb)}${reveal?'藏词':'看词'}</button><small>${4-round.length} / 3</small>`
  }else if(round){
   message=`${icon(BookmarkCheck)}<strong>已找到全部物件</strong><button data-story="find">${icon(RotateCcw)}再练一次</button>`
  }else{
   message=word>=0?`<button data-spot="${word}">${icon(Volume2)}<strong lang="en">${esc(get(word)[0])}</strong><span>${esc(get(word)[1])}</span></button>`:`${icon(AudioLines,19)}<span>${hidden?'点读位置已隐藏':silent?'点图中蓝点，看词义':'点图中蓝点，听单词'}</span>`
   message+=`<small>${visited().length} / 3</small>`
  }
  bar.innerHTML=message;follow.sync(part,!!round)
 }
 function sync(angle){
  const k=Math.round(angle*2);box();if(k===part){follow.sync(part,!!round);return}
  lens.close();part=k;word=-1;round=null;feedback='';reveal=false
  scene.innerHTML=pages[k].spots.map(([, ,x,y],i)=>`<button type="button" data-spot="${i}" style="left:${x/9}%;top:${y*100/520}%"><i>${icon(Check,12)}</i></button>`).join('')
  live.querySelector('canvas').setAttribute('aria-label',lines[k][1]);describe()
 }
 function hear(){if(playing()&&!silent)say(get(round[0])[0])}
 function find(inTools){
  lens.close();quiet()
  if(playing()||round&&inTools){round=null;word=-1;describe();return}
  round=[0,1,2];for(let n=2;n>0;n--){const j=Math.floor(Math.random()*(n+1));[round[n],round[j]]=[round[j],round[n]]}
  hidden=false;word=-1;feedback='';reveal=false;describe();hear()
 }
 function select(i,replay){
  if(playing()&&i!==round[0]){feedback='再试一次';describe();hear();return}
  if(round&&!round.length)return
  const seen=[...new Set([...visited(),i])];record.pictures={...record.pictures,[part]:seen}
  if(playing()){
   round.shift();reveal=false;word=-1;feedback='答对了'
   if(round.length)hear();else{quiet();record.listening={...record.listening,[part]:true}}
  }else{word=i;if(closeup)lens.show(part,i);if(!silent||replay)say(get(i)[0])}
  describe();save()
 }
 function click(button){
  if(follow.click(button))return true
  const data=button.dataset
  if(data.spot!=null){select(+data.spot,bar.contains(button));return true}
  if(data.sentence!=null){say(sentences(lines[part][0])[+data.sentence],button);return true}
  if(!data.story)return false
  if(data.story==='sequence'){sequence.open();return true}
  if(data.story==='dismiss')lens.close()
  if(data.story==='lens'){
   closeup=!closeup;button.setAttribute('aria-pressed',String(closeup))
   if(closeup&&word>=0)lens.show(part,word);else lens.close()
  }
  if(data.story==='photo'&&book.photos){
   lens.close();photo=!photo;button.setAttribute('aria-pressed',String(photo))
   button.querySelector('span').textContent=photo?'实景':'插画'
   const frames=photo?book.photos:book.illustrations
   for(let i=0;i<3;i++)pages[i]=frames[i]
   q('.l12-parts').querySelectorAll('img').forEach((img,i)=>{img.src=frames[i].image.src})
   const k=part
   scene.querySelectorAll('[data-spot]').forEach((b,i)=>{
    const [,,x,y]=frames[k].spots[i];b.style.left=x/9+'%';b.style.top=y*100/520+'%'
   })
   describe()
   if(closeup&&word>=0)lens.show(k,word)
   return false
  }
  if(data.story==='again')hear()
  if(data.story==='hint'){reveal=!reveal;describe()}
  if(data.story==='toggle'){lens.close();hidden=!hidden;word=-1;describe()}
  if(data.story==='find'){find(tools.contains(button))}
  if(data.story==='word')say(lines[part][2])
  return true
 }
 function escape(){
  if(lens.close())return true
  if(round){find(true);tools.querySelector('[data-story=find]').focus({preventScroll:true});return true}
  return follow.escape()
 }
 function prepare(){sequence.close();lens.close();if(round)find(true)}
 return {sync,click,follow,escape,prepare,get picture(){return book.photos?(photo?'photo':'illustration'):null},dispose:sequence.close,setSilent(value){
  if(silent===value)return
  silent=value;sequence.setSilent(value);describe()
 }}
}
