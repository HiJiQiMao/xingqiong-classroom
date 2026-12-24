import test from 'node:test'
import assert from 'node:assert/strict'
import {englishVoices,englishSpeech} from '../src/library/english-speech.js'

const chinese = {name:'中文',lang:'zh-CN',localService:true}
const remote = {name:'Online',lang:'en-US',localService:false}
const local = {name:'British',lang:'en_GB',localService:true}
function setup(voices, online=true) {
 const calls=[], events=[]
 const engine = Object.assign(new EventTarget(), {
  voices, getVoices(){return this.voices}, cancel(){this.stops++}, stops:0,
  speak(u){calls.push(u)}
 })
 const host={navigator:{onLine:online},speechSynthesis:engine,
  SpeechSynthesisUtterance:class{constructor(text){this.text=text}}}
 const reader=englishSpeech(host,(state,job,reason)=>events.push([state,job.text,reason]))
 return {reader,engine,host,calls,events,last:()=>events.at(-1)}
}
test('英语朗读优先本地，保留具体口音与慢速，排除非英语和错误标签',()=>{
 assert.deepEqual(englishVoices([chinese,remote,local,{lang:'eng',localService:true}]),[local,remote])
 const {reader,calls,last}=setup([chinese,remote,local],false)
 reader.speak('leaf',.72)
 const [u]=calls
 assert.equal(u.voice,local);assert.equal(u.lang,'en-GB');assert.equal(u.rate,.72)
 u.onstart();assert.equal(last()[0],'playing')
 u.onend();assert.equal(last()[0],'done');assert.equal(reader.active,null)
})
test('只有在线语音时明确选择，拒绝不发送，同一页同意一次即可，刷新后重新选择',()=>{
 const {reader,calls,last}=setup([remote,chinese])
 reader.speak('first',.93);assert.equal(last()[0],'offer');assert.equal(calls.length,0)
 reader.decide(false);assert.equal(last()[0],'silent');assert.equal(calls.length,0)
 reader.speak('second',.93);reader.decide(true)
 assert.equal(calls[0].text,'second');calls[0].onend()
 reader.speak('third',.72);assert.equal(calls[1].voice,remote);reader.stop()
 const fresh=setup([remote]);fresh.reader.speak('new page',.93)
 assert.equal(fresh.last()[0],'offer');fresh.reader.stop()
})
test('断网不调用在线语音，选择期间掉线可重试，离线不影响本地语音',()=>{
 const {reader,calls,last,host}=setup([remote],false)
 reader.speak('offline',.93);assert.equal(last()[2],'offline')
 host.navigator.onLine=true;reader.speak('word',.93)
 host.navigator.onLine=false;reader.decide(true);assert.equal(last()[2],'offline')
 assert.equal(calls.length,0)
 host.navigator.onLine=true;reader.speak('retry',.93)
 assert.equal(calls.length,1);reader.stop()
})
test('语音异步就绪，只读最新请求，停止后迟到的事件不再播放',()=>{
 const {reader,calls,engine}=setup([])
 reader.speak('cancel',.93);reader.stop()
 engine.voices=[local];engine.dispatchEvent(new Event('voiceschanged'));assert.equal(calls.length,0)
 engine.voices=[chinese];reader.speak('first',.93);reader.speak('second',.93)
 engine.voices=[remote,local];engine.dispatchEvent(new Event('voiceschanged'))
 assert.deepEqual(calls.map(u=>u.text),['second'])
 const stale=calls[0].onerror
 reader.speak('current',.93);stale({error:'network'})
 assert.equal(reader.active.text,'current');assert.equal(engine.stops,1);reader.stop()
})
test('系统语音启动失败才允许替代，禁止未经选择切到网络，已经读出的段落不重播',()=>{
 const {reader,engine,calls,last}=setup([local,remote])
 reader.speak('retry',.93);calls[0].onerror({error:'voice-unavailable'})
 assert.equal(last()[0],'offer');assert.equal(calls.length,1)
 reader.decide(true);assert.equal(calls[1].voice,remote)
 calls[1].onerror({error:'network'});assert.equal(last()[2],'network')
 reader.speak('local again',.93);calls[2].onstart();calls[2].onerror({error:'interrupted'})
 assert.equal(reader.active,null);assert.equal(calls.length,3)
 engine.speak=()=>{throw Error('invalid voice')}
 reader.speak('broken',.93);assert.equal(last()[0],'failed');assert.equal(reader.active,null)
})
test('在选择时本地语音到达，优先使用刚就绪的本地语音',()=>{
 const {reader,engine,calls}=setup([remote])
 reader.speak('book',.93);engine.voices=[remote,local];reader.decide(true)
 assert.equal(calls[0].voice,local);reader.stop()
})
test('没有语音、浏览器不支持或语音引擎不响应，均可退出等待',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const {reader,engine,host,last,calls}=setup([chinese])
 reader.speak('one',.93);t.mock.timers.tick(1500);assert.equal(last()[2],'missing')
 engine.voices=[local];reader.speak('two',.93);t.mock.timers.tick(6500)
 assert.equal(last()[2],'timeout');assert.equal(calls.length,1);assert.equal(reader.active,null)
 host.SpeechSynthesisUtterance=class{constructor(){throw Error('not available')}}
 reader.speak('three',.93);assert.equal(last()[2],'unavailable')
 delete host.SpeechSynthesisUtterance;reader.speak('four',.93);assert.equal(last()[2],'unsupported')
})
