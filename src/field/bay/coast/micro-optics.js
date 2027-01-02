import {clamp,shortTurn} from './plan.js'

export const objectives=[4,10,40]
export const inFocus=[51,55,59]
export const ocular=10
export function optics(s){
 const i=s.objective
 const blur=Math.abs(s.stage-inFocus[i])/[18,12,7.5][i]
 // This field stop is virtual. Digital enlargement is kept out of the
 // optical magnification readout.
 return {power:objectives[i]*ocular,span:100/objectives[i]/s.enlargement,
  blur:clamp(blur,0,2.25),quality:blur<=.13?'清晰':blur<.58?'接近':'失焦'}
}
export function seekSlide(s,dx,dy,factor){
 const scale=optics(s).span
 s.fieldX=clamp(s.fieldX+dx*.31*scale,-23,23)
 s.fieldY=clamp(s.fieldY+dy*.425*scale,-23,23)
 s.enlargement=clamp(s.enlargement*factor,.8,2.4)
}
export function centerSlide(s){
 s.fieldX=0;s.fieldY=0;s.enlargement=1
}
export function focusStep(s,dt){
 const delta=shortTurn(2*Math.PI*s.objective/3-s.ring)
 const k=s.reduced?1:1-Math.exp(-dt*14)
 s.ring+=Math.abs(delta)<.002?delta:delta*k
 s.stage+=(s.focus-s.stage)*k
 if(Math.abs(s.stage-s.focus)<.03)s.stage=s.focus
 s.opening+=(Number(s.open)-s.opening)*(s.reduced?1:1-Math.exp(-dt*6))
 if(Math.abs(s.opening-Number(s.open))<.004)s.opening=Number(s.open)
 return s.stage!==s.focus||Math.abs(delta)>=.002||s.opening!==Number(s.open)
}
