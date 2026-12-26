import {esc} from '../offline.js'
import {stations} from '../physics3.js'
import {attachBoard,boardButton} from './board.js'
import {composeStage} from './capture.js'
import {icon} from './icons.js'
import {currentDialog,slideKey} from './source.js'
import {slideStore} from './slide-store.js'
import {slideEditor} from './slide-editor.js'
import './slides.css'

function paperStage(){
  const root=document.createElement('dialog');root.id='sq-paper';root.setAttribute('aria-label','教材选页')
  document.body.append(root)
  let board,active
  function close(){board?.dispose();board=null;active=null;if(root.open)root.close();root.replaceChildren()}
  root.oncancel=e=>{e.preventDefault();if(!board?.escape())close()}
  async function show(step,png){
    close();active=step
    if(!png)throw Error('教材选页已丢失，请重新选择这一页或导入课单备份')
    root.innerHTML=`<header>${icon('paper',24)}<h2>${esc(step.title)}</h2><button data-zoom="-" aria-label="缩小教材">${icon('minus')}</button><button data-zoom="+" aria-label="放大教材">${icon('add')}</button>${boardButton()}</header><main><div><img alt="教材选页" draggable="false"></div></main>`
    root.showModal();const img=root.querySelector('img'),plane=img.parentElement
    img.src=png;await img.decode();if(step!==active)return
    let zoom=1
    function fit(){
      const holder=plane.parentElement;if(!holder||active!==step)return
      const k=zoom*Math.min((holder.clientWidth-8)/img.naturalWidth,(holder.clientHeight-8)/img.naturalHeight)
      plane.style.width=img.naturalWidth*k+'px';plane.style.height=img.naturalHeight*k+'px'
    }
    fit();const resizer=new ResizeObserver(fit);resizer.observe(plane.parentElement)
    root.addEventListener('close',()=>resizer.disconnect(),{once:true})
    root.querySelector('header').onclick=e=>{const a=e.target.closest('button')?.dataset.zoom;if(a){zoom=Math.max(1,Math.min(4,zoom*(a==='+'?1.25:.8)));fit()}}
    board=attachBoard({root,target:plane,context:()=>({course:'slide-'+step.id,title:step.title,caption:'教材选页'}),snapshot:()=>composeStage(plane,[img],{background:'#fff'})})
    return root
  }
  return {show,close,root}
}

/** Only one step's player is mounted at a time. The transport joins its owning
 * dialog in the browser top layer, and never handles a nested quiz's keys. */
export function teachingSlides({read,save,prefix,seed,desktop,studio,practical,desk,plan,assistant,notify,launchClassic,openActivity,closeActivity,focusActivity}){
  const {byId,lesson}=desktop.hub
  const store=slideStore({read,save,byId,prefix,seed}),paper=paperStage()
  const bar=document.createElement('nav');bar.id='sq-slides';bar.setAttribute('aria-label','串讲翻页')
  let builder,showing=null,index=-1,revision=0,moving=false,picking=false,handle=0,hideNotice=0
  const editor=()=>builder??=slideEditor({store,byId,legacy:plan.editor,book:chooseBook,start})
  const getTitle=s=>s.kind==='paper'?s.title:s.kind==='station'?stations[s.id].name:s.kind==='activity'?byId.get(s.id).practice.title:byId.get(s.id)?.title||'动手实验'
  const front=()=>showing&&(showing===document.body?!currentDialog()&&!desktop.isOpen():currentDialog()===showing)
  const draft=()=>store.draft
  function mount(){
    const head=document.querySelector('#desktop10[data-page=plans] .v11-pagehead')
    if(!head)return
    const banner=document.createElement('div');banner.className='sd-entry'
    banner.innerHTML=`<div>${icon('addStep',27)}<span><b>串讲课单</b><small></small></span></div><div><button type="button" data-sequence="resume">${icon('play')}继续授课</button><button type="button" data-sequence="open">编排串讲 ${icon('next')}</button></div>`
    banner.onclick=e=>{
      const action=e.target.closest('button')?.dataset.sequence
      if(action==='open')editor().show()
      if(action==='resume')start(resume())
    }
    head.after(banner);updateBanner()
  }
  const resume=()=>{const value=read('teaching-cursor-2',null);return value?.title===draft().title&&Number.isInteger(value.index)&&draft().steps[value.index]?value.index:0}
  function updateBanner(){
    const banner=document.querySelector('#desktop10 .sd-entry');if(!banner)return
    const count=draft().steps.length
    banner.querySelector('[data-sequence=resume]').hidden=!count
    banner.querySelector('small').textContent=count?`${draft().title}　·　第 ${resume()+1} / ${count} 步`:'把教材页、3D 实验、互动拓展、绘本和猜想题排成一节课。'
  }
  function inform(text){
    const el=currentDialog()||document.body
    if(el===document.body)return notify(text)
    let node=el.querySelector('.sd-notice')
    if(!node){node=document.createElement('div');node.className='sd-notice';node.setAttribute('role','status');el.append(node)}
    clearTimeout(hideNotice);node.textContent=text;node.hidden=false;hideNotice=setTimeout(()=>node.remove(),3500)
  }
  async function add(step,quiet=false){
    try{
      await store.append(step);updateBanner()
      if(!quiet)inform(store.temporary()?'已加入，本机只能暂存，请导出课单':`已加入串讲 · 第 ${draft().steps.length} 步`)
    }catch(err){if(quiet)throw err;inform(err.message)}
  }
  function chooseBook(){
    picking=true;desk.book()
    const folio=document.getElementById('folio')
    folio.addEventListener('close',()=>{
      if(!picking)return
      picking=false
      if(desktop.isOpen()&&desktop.page()==='plans'&&!currentDialog())editor().show()
    },{once:true})
  }
  function clearPlayer(){
    cancelAnimationFrame(handle);bar.remove();showing=null
    assistant().cancel();closeActivity();paper.close();desktop.hub.stopLesson()
    if(practical.visible())practical.close()
    if(studio.visible())studio.close('desktop')
    desk.close()
    if(!desktop.isOpen())desktop.open('plans')
  }
  function stop(back=true){
    if(index<0)return
    const last=index;index=-1;revision++;moving=false
    bar.remove();showing=null;cancelAnimationFrame(handle)
    if(back){clearPlayer();if(desktop.page()!=='plans')desktop.open('plans');editor().show();document.querySelector(`#sq-deck [data-order="${last}"]`)?.scrollIntoView({block:'nearest'})}
    updateBanner()
  }
  function fitTurns(){
    cancelAnimationFrame(handle)
    if(!showing||!bar.isConnected)return
    handle=requestAnimationFrame(()=>{
      if(!showing||!bar.isConnected||bar.classList.contains('sd-collapsed'))return
      const boxes=[...showing.querySelectorAll('button,input,select,[role=slider]')]
        .filter(b=>!bar.contains(b)&&!b.closest('dialog:not([open]),[hidden]'))
        .map(b=>b.getBoundingClientRect()).filter(b=>b.width&&b.height&&b.bottom>0&&b.top<innerHeight)
      for(const k of ['prev','next']){
        const btn=bar.querySelector(`[data-turn=${k}]`),r=btn.getBoundingClientRect()
        const avoid=boxes.filter(b=>b.left<r.right+4&&b.right>r.left-4)
        const preferred=innerHeight*(innerWidth<=760?.56:.67)
        let best=preferred,minimum=Infinity
        for(let y=Math.round(.12*innerHeight);y+r.height<innerHeight-12;y+=4){
          const overlap=avoid.reduce((v,b)=>v+Math.max(0,Math.min(b.bottom+6,y+r.height)-Math.max(b.top-6,y)),0)
          const cost=overlap*100+Math.abs(y-preferred)
          if(cost<minimum){minimum=cost;best=y}
        }
        bar.style.setProperty('--sd-'+k,best+'px')
      }
    })
  }
  const resize=new ResizeObserver(fitTurns)
  resize.observe(bar)
  document.addEventListener('orbit-stage',fitTurns)
  function place(root){
    if(!root||!root.isConnected||root.tagName==='DIALOG'&&!root.open)throw Error('课堂已经关闭')
    const n=draft().steps.length
    showing=root;bar.dataset.step=String(index);bar.classList.remove('sd-collapsed')
    bar.innerHTML=`<button type="button" data-turn="prev" ${index?'':'disabled'} aria-label="串讲上一步" title="上一步 (PageUp)">${icon('earlier',30)}</button><div><button type="button" data-turn="fold" aria-label="收起翻页键" title="收起翻页键">${icon('up',17)}<b>${index+1} / ${n}</b></button><button type="button" data-turn="end" aria-label="退出串讲" title="回到串讲课单">${icon('close',20)}</button></div><button type="button" data-turn="next" aria-label="${index+1===n?'完成串讲':'串讲下一步'}" title="${index+1===n?'回到课单':esc(getTitle(draft().steps[index+1]))} (PageDown)">${icon(index+1===n?'ok':'later',30)}</button>`
    root.append(bar);fitTurns()
    save('teaching-cursor-2',{title:draft().title,index});updateBanner()
  }
  async function start(which=0){
    if(moving||which<0)return
    if(which>=draft().steps.length)return stop()
    const token=++revision;moving=true;index=which
    clearPlayer()
    const step=draft().steps[index]
    let root
    try{
      if(step.kind==='lesson')root=await lesson.present(byId.get(step.id),step)
      if(step.kind==='classic'){launchClassic(step.id,step.index);root=document.body}
      if(step.kind==='station'){
        root=studio.present(step)
        if(!root){launchClassic(step.id,stations[step.id].focus);root=document.body;notify('当前设备无法启动三维实验，已切换到配套课件')}
      }
      if(step.kind==='hands')root=practical.present(step.id)
      if(step.kind==='paper'){
        const image=await store.image(step.id);if(token!==revision)return
        root=await paper.show(step,image)
      }
      if(step.kind==='activity'){
        openActivity(byId.get(step.id),'退出串讲')
        root=await focusActivity(step.id)
      }
      if(token!==revision)return
      place(root);assistant().attach()
      if(step.predict&&root!==document.body)assistant().beginQuestion(step.question)
    }catch(err){
      if(token===revision){stop();inform(err?.message||'请重新选择教学步骤')}
    }finally{if(token===revision)moving=false}
  }
  function turn(direction){if(!moving&&index>=0&&!assistant().busy&&front())start(index+direction)}
  bar.onclick=e=>{
    const button=e.target.closest('button');if(!button)return
    e.stopPropagation();const k=button.dataset.turn
    if(k==='end')return stop()
    if(k==='fold'){
      const closed=bar.classList.toggle('sd-collapsed');button.setAttribute('aria-label',button.title=closed?'展开翻页键':'收起翻页键');fitTurns();return
    }
    turn(k==='prev'?-1:1)
  }
  window.addEventListener('keydown',e=>{
    if(index<0||assistant().busy)return
    const dir=slideKey(e)
    if(!dir||!front())return
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)turn(dir)
  },true)
  document.addEventListener('orbit-turn',e=>{if([-1,1].includes(e.detail)&&showing?.id==='orbit-practice')turn(e.detail)})
  document.addEventListener('orbit-add-page',e=>add(e.detail))
  document.addEventListener('orbit-nav',()=>{
    if(!moving&&showing===document.body&&desktop.isOpen())stop(false)
    if(picking&&desktop.page()!=='plans')picking=false
    mount()
  })
  document.addEventListener('close',e=>{
    if(e.target.id==='sq-deck')updateBanner()
    if(!moving&&e.target===showing&&!e.target.open){
      // A native player exit returns to the lesson plan. Explicit navigation
      // off this page always wins over the delayed dialog close event.
      if(desktop.isOpen()&&desktop.page()==='plans'&&!currentDialog())stop()
      else stop(false)
    }
  },true)
  document.addEventListener('orbit-edit-deck',()=>editor().show())
  mount()
  return {add,start,show:()=>editor().show(),stop,get live(){return index>=0},get length(){return draft().steps.length}}
}
