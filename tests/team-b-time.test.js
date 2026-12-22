import test from 'node:test'
import assert from 'node:assert/strict'
import stopAt from './team-b-time.cjs'
test('长测的结束时间支持本地跨日，拒绝过去、错误日期和时间',()=>{
  const now=new Date(2026,11,31,10,15)
  assert.equal(+stopAt('10:16',now),+now+60000)
  assert.equal(+stopAt('2027-01-01T09:00',now),+new Date(2027,0,1,9,0))
  for(const input of ['09:00','10:15','24:00','9:31','2027-02-29T10:15','2027-13-01T09:00','2026-12-01T11:00','2027-01-01T09:00Z',''])assert.throws(()=>stopAt(input,now))
})
