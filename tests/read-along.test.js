import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {wordGap,sentences,readMode} from '../src/library/word-gap.js'
import {englishSpeech} from '../src/library/english-speech.js'
import {teachingStep} from '../src/podium/slides.js'

test('遮词 · 20 本绘本的 60 幕都能精确还原原句，保留大写和标点',()=>{
 let n=0
 runInNewContext(readFileSync('public/subjects/core/english.js','utf8'),{window:{OrbitSubject:(_,rows)=>{
  for(const row of rows)for(const [en,,word]of row[11].lines){
    const pieces=sentences(en),gaps=pieces.filter(s=>wordGap(s,word))
    assert.ok(gaps.length>0,word+' · '+en)
    for(const line of gaps){const parts=wordGap(line,word);assert.equal(parts.join(''),line);assert.equal(parts[1].toLowerCase(),word.toLowerCase())}
    n++
  }
 }}})
 assert.equal(n,60);assert.equal(wordGap('A small sign','all'),null);assert.deepEqual(wordGap('“Next to us.”','next to'),['“','Next to',' us.”'])
})
test('遮词 · 串讲只保存绘本教学方式，忽略未知状态与非英语课',()=>{
 const byId=new Map([['english-1',{group:'english'}],['bio-1',{group:'bio'}]])
 for(const id of byId.keys())for(const readingMode of ['read','gap','invalid',false,[],1,null]){
  const step=teachingStep({kind:'lesson',id,readingMode},byId)
  assert.equal(step.readingMode,id==='english-1'&&readMode(readingMode)||undefined)
 }
})
test('离线包 · 录音缺失、网络可用且系统只有远端语音时也不传出文字',()=>{
 const log=[],sent=[];let voices=[{name:'remote',lang:'en-US',localService:false}]
 const host={navigator:{onLine:true},speechSynthesis:{getVoices:()=>voices,speak:u=>sent.push(u),cancel(){}},SpeechSynthesisUtterance:class{}}
 const voice=englishSpeech(host,(state,job,reason)=>log.push(state+' '+reason),{localOnly:true})
 voice.speak('word',.93,null,[]);assert.deepEqual(sent,[]);assert.equal(log.at(-1),'failed local');assert.ok(!log.includes('offer '))
 voices.push({name:'local',lang:'en',localService:true});voice.speak('word',.93);assert.equal(sent[0].voice.name,'local');sent[0].onerror({error:'network'});assert.equal(sent.length,1)
})
