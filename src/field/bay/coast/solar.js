import {clamp} from './plan.js'

// Ideal spherical Earth. Sun taken as a point on the geometric horizon.
// Refraction, terrain, time zones and the apparent solar radius are excluded.
export const obliquity=23.44
const rad=Math.PI/180
export const dates=[
 {name:'春分 / 秋分',tilt:0,sun:'赤道'},
 {name:'夏至',tilt:obliquity,sun:'北回归线'},
 {name:'冬至',tilt:-obliquity,sun:'南回归线'}
]
export function sunlight(latitude,season){
 const tilt=dates[season].tilt
 const lat=clamp(latitude,-89,89)
 const edge=-Math.tan(lat*rad)*Math.tan(tilt*rad)
 const day=24*Math.acos(clamp(edge,-1,1))/Math.PI
 const noon=90-Math.abs(lat-tilt)
 return {day,night:24-day,noon,tilt,polar:edge<=-1?'极昼':edge>=1?'极夜':''}
}
export function dayText(value){
 const minutes=Math.round(clamp(value,0,24)*60)
 return Math.floor(minutes/60)+' 时 '+String(minutes%60).padStart(2,'0')+' 分'
}
export function labelLat(x){
 if(!x)return '赤道'
 return (x>0?'北纬 ':'南纬 ')+Math.abs(x)+'°'
}
// During a rotation the sun is fixed relative to the Earth's axis. Convert
// its direction into the rotating local frame, keeping the day/night boundary
// independent of the camera, observer latitude, and inspection zoom.
export function toSun(angle,season){
 const d=dates[season].tilt*rad
 const tx=Math.cos(d)
 return [tx*Math.cos(angle),Math.sin(d),tx*Math.sin(angle)]
}
export const observation=()=>({open:false,lat:40,season:1,grid:true,stored:null,meridian:null})


// The user's location is a meridian on the displayed sphere, measured in
// the UV frame of that mesh. Longitude labels and time zones are unnecessary
// here: the simulated clock is local apparent solar time.
const hourRad=Math.PI/720
export function observerNormal(lat,meridian){
 const p=lat*rad,r=Math.cos(p)
 return [r*Math.cos(meridian),Math.sin(p),r*Math.sin(meridian)]
}
export function withClock(meridian,minute){
 return meridian+(minute-720)*hourRad
}
export function minuteAt(meridian,azimuth){
 const delta=azimuth-meridian
 return Math.round(720+Math.atan2(Math.sin(delta),Math.cos(delta))/hourRad)
}
export function markStation(s,hit){
 const sun=Number.isFinite(s.meridian)?withClock(s.meridian,s.dial.minute):hit.angle
 s.meridian=hit.meridian
 s.dial.minute=minuteAt(s.meridian,sun)
 s.dial.fromHere=true
}
export function faceStation(s){
 // From the entrance the hall looks along -Z. Align the solar clock to a
 // forward meridian in the current camera pose, keeping the selected time.
 s.meridian=(s.spinAngle??-1.36)+Math.PI/2
}
