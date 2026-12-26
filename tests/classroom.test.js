import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rosterFrom,restoreClassroom,available,callName,changeRoster,countdown,timeText,changeScore} from '../src/podium/classroom.js'
import {makeRound,lock,startObservation,settleRound,questionSpec,mixChoices,stationQuestion} from '../src/podium/prediction.js'
import {newSlides,validateSlides,importSlides,teachingStep,forExport,shiftSlide,unpackSlides,checkSheets} from '../src/podium/slides.js'
import {slideStore} from '../src/podium/slide-store.js'
import {stationStops} from '../src/podium/station-stops.js'
import {stations} from '../src/physics3.js'
import {courses} from '../src/courses.js'
const byId=new Map(courses.map(c=>[c.id,{legacy:c}]))
byId.set('math-1',{group:'math',practice:{title:'拓展'}});byId.set('physics-1',{group:'physics'})
const option={prompt:'猜一猜',options:['左','右'],correct:1,explain:'向右'}
test('名单支持表头、Excel 制表符、重复姓名和空行，字符与人数有上限',()=>{
  assert.deepEqual(rosterFrom('\ufeff学号,姓名,组别\r\n1,"小王",蓝\n\n2,一 一,蓝\n3,小王,红'),{names:['小王','一 一'],duplicates:['小王']})
  assert.deepEqual(rosterFrom('1\t甲\t三\n2\t乙\t四').names,['甲','乙'])
  assert.deepEqual(rosterFrom('王一、李二； 陈三').names,['王一','李二','陈三'])
  assert.throws(()=>rosterFrom('姓名\n\n'));assert.throws(()=>rosterFrom(Array.from({length:181},(_,i)=>'第'+i).join('\n')))
})
test('旧班级读取、缺席、轮次与按姓名更新保留得分，换班隔离',()=>{
 const room=restoreClassroom({v:1,label:'三班',roster:['甲','乙','丙'],seen:[0,0,9],stars:[6,3,5],absent:[1,8],points:[4,-1,2]})
 assert.equal(room.v,2);const c=room.classes[0];assert.deepEqual(available(c),[2]);assert.equal(callName(c),2);assert.equal(callName(c),-1)
 const n=changeRoster(room,'三班',['乙','丙','丁','甲']);assert.deepEqual(n.stars,[3,5,0,6]);assert.deepEqual(n.points,[4,0,2,0]);assert.deepEqual(available(n),[2])
 assert.equal(changeScore(n,'group',1,-1),0);assert.equal(changeScore(n,'person',7,1),0)
 changeRoster(room,'四班',['丙','甲'],true);assert.equal(room.active,1);assert.deepEqual(room.classes[1].stars,[0,0]);assert.deepEqual(restoreClassroom(JSON.parse(JSON.stringify(room))),room)
})
test('计时器按真实时刻恢复、暂停或归零，不依赖后台帧数',()=>{
 assert.equal(timeText(60100),'01:01');assert.equal(timeText(-1),'00:00');assert.equal(countdown({deadline:3800,length:3000},1750).remaining,2050)
 assert.deepEqual(countdown({deadline:3800,length:3000},4200),{deadline:0,length:3000,remaining:0});assert.equal(countdown({remaining:761}).remaining,761)
})
test('预测锁定、全员完成、一次性奖励、存档去重和撤销前不记分',()=>{
 const team=restoreClassroom(null).classes[0],seats=team.groups.map((label,index)=>({type:'group',label,index}))
 const r=makeRound('unique',option,seats);assert.equal(startObservation(r),false);assert.equal(settleRound(r,team),false)
 assert.equal(lock(r,0,-1),false);assert.equal(lock(r,0,1),true);assert.equal(lock(r,0,0),false)
 for(let i=1;i<4;i++)assert.ok(lock(r,i,i%2))
 assert.ok(startObservation(r));const replay=structuredClone(r);assert.deepEqual(team.points,[0,0,0,0]);assert.ok(settleRound(r,team));assert.equal(r.phase,'explain')
 assert.deepEqual(team.points,[1,1,0,1]);assert.equal(settleRound(r,team),false);assert.equal(settleRound(replay,restoreClassroom(team).classes[0]),false)
})
test('个人星数与临时同学互不影响，无效题与重复座位不能开局',()=>{
 const team=restoreClassroom({roster:['阿青']}).classes[0]
 for(const type of ['person','guest']){const r=makeRound(type,option,[{label:'同学',type,index:0}]);lock(r,0,1);startObservation(r);settleRound(r,team)}
 assert.deepEqual(team.stars,[1]);assert.deepEqual(team.points,[0,0,0,0]);assert.throws(()=>questionSpec({...option,options:['是','是']}));assert.throws(()=>questionSpec({...option,correct:2}));assert.throws(()=>makeRound('a',option,[]))
 for(let i=0;i<9;i++){const q=mixChoices(option,()=>i/10);assert.equal(q.options[q.correct],'右')}
 for(const id of Object.keys(stations)){const q=stationQuestion(id);assert.ok(stationStops(id)[q.demo.stop]);assert.ok(q.options[q.correct])}
})
test('1.0 课单 JSON 与旧随身 HTML 都只迁移教学场景，拒绝无法播放的编号',()=>{
 const value={title:'旧课',rows:[{id:'planets',index:1,rig:true},{id:'trig',index:0}]}
 const html=`<html><script type="application/json" id="orbit-lesson">${JSON.stringify({id:'old',data:{'v2-plan':value,private:'不导入'}})}</script></html>`
 const d=validateSlides(unpackSlides(html),byId);assert.deepEqual(d,validateSlides(value,byId));assert.equal(d.steps[0].kind,'station');assert.equal(d.steps[1].kind,'classic');assert.ok(!JSON.stringify(d).includes('不导入'))
 assert.throws(()=>validateSlides({...value,rows:[{id:'trig',index:99}]},byId));assert.throws(()=>unpackSlides('<b>other</b>'))
})
test('串讲导出按白名单保留同课不同参数、时间轴与猜想，排除个人记录',()=>{
 const deck={...newSlides(),notes:'隐私',steps:[{kind:'lesson',id:'math-1',value:1.8,reveal:true,view:'3d',predict:true,question:{...option,roster:['隐私']},time:2.3},
 {kind:'lesson',id:'math-1',value:0,private:'隐私'},{kind:'activity',id:'math-1'},{kind:'hands',id:'projectile'},{kind:'station',id:'bend',v:{angle:41,n:1.5,book:'隐私'},pose:{rx:.2,ry:.7,zoom:1.3},strokes:['隐私']}]}
 const p=forExport(deck,byId,{unrelated:'隐私'});assert.ok(!JSON.stringify(p).includes('隐私'));assert.equal(p.steps.length,5);assert.equal(p.steps[0].time,2.3);assert.equal(p.steps[0].value,1);assert.equal(p.steps[4].v.angle,41);assert.equal(p.steps[0].question.correct,1)
 assert.ok(shiftSlide(p,4,-4));assert.equal(p.steps[0].kind,'station');assert.equal(shiftSlide(p,0,-1),false)
 assert.throws(()=>teachingStep({kind:'activity',id:'physics-1'},byId));assert.throws(()=>teachingStep({kind:'station',id:'constructor'},byId));assert.throws(()=>validateSlides({...p,steps:Array(61).fill(p.steps[0])},byId))
})
test('教材仅携带主动选中的 PNG，导入重新分配本机编号，拒绝外部来源和 HTML',()=>{
 const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAOjYZpsAAAAASUVORK5CYII='
 const step={kind:'paper',title:'P1',id:'teaching01'},raw={...newSlides(),steps:[step,step]}
 const saved=forExport(raw,byId,{teaching01:png,another:'私人文件'});assert.deepEqual(Object.keys(saved.sheets),['teaching01'])
 const {deck,sheets}=importSlides(saved,byId);assert.notEqual(deck.steps[0].id,step.id);assert.equal(deck.steps[0].id,deck.steps[1].id);assert.equal(sheets[deck.steps[0].id],png)
 for(const bad of ['',null,'data:text/html,<script>','https://example.invalid/a.png',png+'<'])assert.throws(()=>checkSheets(raw,{teaching01:bad}))
})
test('拒绝存储时订正状态，不覆盖其他课单，损坏的单条记录不影响其余存档',async()=>{
 const raw={...newSlides(),steps:[{kind:'lesson',id:'math-1'}]},saved={'teaching-shelf-2':[null,raw,'bad']}
 const s=slideStore({byId,prefix:'private:',read:(k,v)=>saved[k]??v,save:()=>false});assert.equal(s.library.length,1);await s.append(raw.steps[0]);assert.ok(s.temporary());assert.equal(s.store(),false);assert.equal(s.library.length,1);s.draft.steps[0].value=1;assert.notEqual(s.library[0].steps[0].value,1)
})
