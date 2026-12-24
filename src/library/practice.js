// Keep both players alive while the teacher switches between a lesson and an exercise.
// The child has no access to the main document, local storage or network resources.
import './practice.css'
let panel,frame,trigger,request,timer,ready=false
const scope='orbit-activities'
const post=payload=>frame.contentWindow.postMessage({scope,...payload},'*')
function activatePractice(){
 // Give the sandbox focus before its first message tries to focus the return button.
 // This also lets the child keep keyboard focus when opened again from a lesson.
 frame.focus({preventScroll:true})
 post(request)
}
function dismiss(){
 if(!panel?.open)return
 clearTimeout(timer);if(ready)post({action:'suspend'})
 panel.close();document.documentElement.classList.remove('orbit-practising')
 if(trigger?.isConnected)trigger.focus({preventScroll:true})
 trigger=request=null
}
function createPanel(){
 panel=document.createElement('dialog');panel.id='orbit-practice';panel.setAttribute('aria-label','互动拓展')
 panel.innerHTML=`<aside role="status"><strong>正在打开互动拓展…</strong><button type="button">返回课堂</button></aside><iframe name="orbit-activities" title="互动拓展课堂" sandbox="allow-scripts"></iframe>`
 document.body.append(panel);frame=panel.querySelector('iframe')
 panel.querySelector('button').onclick=dismiss
 panel.oncancel=e=>{e.preventDefault();dismiss()}
 window.addEventListener('message',e=>{
  if(e.source!==frame.contentWindow||e.data?.scope!==scope)return
  if(e.data.action==='ready'){ready=true;if(panel.open)activatePractice();return}
  if(e.data.action==='leave')return dismiss()
  if(e.data.action==='showing'&&panel.open){clearTimeout(timer);panel.querySelector('aside').hidden=true}
 })
}
export function showPractice(course,label='返回桌面'){
 if(panel?.open)return
 if(!panel)createPanel()
 trigger=document.activeElement
 request={action:'open',group:course?.group,number:course?.index,label}
 const wait=panel.querySelector('aside');wait.hidden=false;wait.querySelector('strong').textContent='正在打开互动拓展…'
 wait.querySelector('button').textContent=label
 const fail=()=>{wait.querySelector('strong').textContent='互动拓展未能打开，请检查离线包是否完整。'}
 document.documentElement.classList.add('orbit-practising');panel.showModal()
 if(!ready){
  try{
   if(import.meta.env.MODE === 'pages' && !window.OrbitPracticePage && window.OrbitLoadResource){
    const opening=request
    window.OrbitLoadResource('practice').then(()=>{
     if(opening!==request||!panel.open)return
     frame.srcdoc=window.OrbitPracticePage
     timer=setTimeout(fail,6500)
    },error=>{
     if(opening===request)wait.querySelector('strong').textContent=error.message
    })
    return
   }
   const page=window.OrbitPracticePage
   if(typeof page!=='string'||!page.includes('id="exit-practice"'))return fail()
   if(!frame.hasAttribute('srcdoc'))frame.srcdoc=page
  }catch{return fail()}
 }else activatePractice()
 timer=setTimeout(fail,6500)
}
