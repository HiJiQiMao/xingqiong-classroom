import { onSheetClose } from './dialog-life.js'
import {stationDisplay} from './podium/station-display.js'
import { solve, fixed, stations } from './physics3.js'

// An experiment script is a list of conditions and prompts. No ink or private answers are copied.
export function snapshot(s, question='') {
  return { v:{...s.v}, reference:s.reference||null, pose:{...s.pose}, guide:s.guide, question }
}
export function sequenceEditor({frame, popup, read, save, get, show, describe, apply}) {
  const record=frame.querySelector('.recording')
  const player=frame.querySelector('[data-lab=sequence]')
  let recording=false, last='', pending=null, timer, list=[], key, rig
  const store=()=>save(key,list)
  function badge() {
    record.hidden=!recording
    record.textContent=`结束录制 · ${list.length}`
    player.setAttribute('aria-pressed',String(recording))
  }
  function commit() {
    clearTimeout(timer)
    if(!pending) return
    if(list.length<30) list.push(pending)
    pending=null
    if(list.length>=30) recording=false
    store()
    badge()
  }
  function capture() {
    if(!recording) return
    const s=get()
    const mark=JSON.stringify([s.v,s.reference,s.guide])
    if(mark===last) return
    last=mark
    pending=snapshot(s)
    clearTimeout(timer)
    timer=setTimeout(commit,300)
  }
  function finish() {
    commit()
    recording=false
    badge()
  }
  function open(id) {
    finish()
    rig=id
    key='v6-sequence-'+id
    list=read(key,[]).slice(0,30)
    show('实验编排 · '+stations[rig].name,`<div class="sequencer">
      <div class="seqCurrent"><div><small>当前条件</small><strong></strong></div><button data-edit="append">加入这一步</button></div>
      <p>保存一组条件后，回到实验调整参数，再加入下一步。录制时，停顿 0.3 秒会保存一组新条件。每个装置最多保存 30 步。</p>
      <div class="seqList"></div><div class="seqFoot"><span></span><button data-edit="record">录制调参</button><button data-edit="watch">按顺序演示</button></div></div>`)
    const box=popup.querySelector('.sequencer')
    box.querySelector('.seqCurrent strong').textContent=describe(get().v)+(get().reference?'　B 星 '+get().reference+' km':'')
    function draw() {
      box.querySelector('.seqFoot span').textContent=`${list.length} / 30 步 · 本机保存`
      box.querySelectorAll('[data-edit=append],[data-edit=record]').forEach(b=>b.disabled=list.length>=30)
      box.querySelector('[data-edit=watch]').disabled=!list.length
      const pane=box.querySelector('.seqList')
      pane.replaceChildren()
      list.forEach((row,i)=>{
        const item=document.createElement('div')
        item.dataset.step=i
        item.innerHTML=`<b>${i+1}</b><div><strong></strong><input aria-label="第 ${i+1} 步提问" maxlength="100" placeholder="在这里写下要问学生的问题（选填）"></div>
          <div class="seqButtons"><button data-edit="use">还原</button><button data-edit="up" aria-label="上移" ${i?'':'disabled'}>↑</button><button data-edit="down" aria-label="下移" ${i===list.length-1?'disabled':''}>↓</button><button data-edit="drop" aria-label="移除这一步">×</button></div>`
        item.querySelector('strong').textContent=describe(row.v)+(row.reference?'　B 星 '+row.reference+' km':'')
        item.querySelector('input').value=row.question
        item.querySelector('input').oninput=e=>{row.question=e.target.value;store()}
        pane.append(item)
      })
    }
    draw()
    box.onclick=e=>{
      const action=e.target.closest('[data-edit]')?.dataset.edit
      if(!action) return
      const i=Number(e.target.closest('[data-step]')?.dataset.step)
      if(action==='record'){
        last=''
        recording=true
        capture()
        commit()
        popup.close()
        return
      }
      if(action==='watch') return watch()
      if(action==='use') {
        popup.close()
        apply(snapshot(list[i]))
        return
      }
      if(action==='append' && list.length<30) list.push(snapshot(get()))
      if(action==='drop') list.splice(i,1)
      if(action==='up'||action==='down') {
        const n=i+(action==='up'?-1:1)
        if(list[n]) [list[i],list[n]]=[list[n],list[i]]
      }
      store()
      draw()
      if(action==='append') box.querySelector('.seqList>div:last-child input')?.focus()
    }
  }
  function watch() {
    show('分步回放 · '+stations[rig].name,`<div class="seqWatch paperScene"><h3></h3><div class="rigScreen"></div><p></p><div class="seqFoot"><button data-w="edit">返回编排</button><button data-w="prev">上一步</button><button data-w="run">运行这一步</button><button data-w="next">下一步</button></div></div>`)
    const box=popup.querySelector('.seqWatch'), q=s=>box.querySelector(s)
    let engine
    try {engine=stationDisplay(q('.rigScreen'),()=>{},()=>{})} catch {
      q('p').textContent='设备无法再创建三维预览，关闭回放后可在编排里单独还原每一步。'
      q('.seqFoot').hidden=true
      return
    }
    let i=0, req=0, progress=0, previous=0, r
    const run=q('[data-w=run]')
    function stop() {
      cancelAnimationFrame(req)
      req=previous=0
      run.textContent=progress===1?'重新演示':progress?'继续':'运行这一步'
    }
    const dispose = onSheetClose(popup, box, () => {
      stop()
      engine.dispose()
    })
    function select(j) {
      progress=0
      stop()
      i=j
      const row=list[i]
      r=solve(rig,row.v)
      q('h3').textContent=`${i+1} / ${list.length}　${row.question || stations[rig].heading}`
      q('p').textContent=describe(row.v)+(row.reference?'　B 星 '+row.reference+' km':'')
      q('[data-w=prev]').disabled=i===0
      q('[data-w=next]').disabled=i===list.length-1
      engine.build(rig,row.v,{...row.pose},0,row.guide,row.reference)
    }
    function advance(t) {
      if(!box.isConnected||!popup.open) return stop()
      progress=Math.min(1,progress+(previous?Math.min(100,t-previous):0)/1000/r.duration)
      previous=t
      engine.render(progress)
      if(progress<1) req=requestAnimationFrame(advance)
      else {
        stop()
        const d=stations[rig]
        q('p').textContent=`${d.label} ${fixed(r.a,3)} ${d.unit}　·　${d.other} ${fixed(r.b,3)} ${d.otherUnit}`
      }
    }
    box.onclick=e=>{
      switch(e.target.dataset.w){
        case 'edit': dispose();open(rig);break
        case 'prev':select(i-1);break
        case 'next':select(i+1);break
        case 'run':
          if(req) return stop()
          if(progress===1) select(i)
          run.textContent='暂停'
          req=requestAnimationFrame(advance)
      }
    }
    select(0)
  }
  return {open,capture,finish,commit}
}
