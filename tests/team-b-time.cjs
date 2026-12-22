// Clock arguments are explicitly local. HH:MM always refers to the same day.
const assert=require('node:assert/strict')
function stopAt(value,now=new Date()){
  const m=/^(?:(\d{4})-(\d\d)-(\d\d)T)?([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  assert(m,'--until expects local HH:MM or YYYY-MM-DDTHH:MM')
  const year=m[1]?Number(m[1]):now.getFullYear(),month=m[2]?Number(m[2])-1:now.getMonth(),day=m[3]?Number(m[3]):now.getDate()
  const end=new Date(year,month,day,+m[4],+m[5],0,0)
  assert(end.getFullYear()===year&&end.getMonth()===month&&end.getDate()===day&&end.getHours()===+m[4]&&end.getMinutes()===+m[5],'invalid local date or time')
  assert(end>now,'the requested finish time has passed')
  return end
}
module.exports=stopAt
