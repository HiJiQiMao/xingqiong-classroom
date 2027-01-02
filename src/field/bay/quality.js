// Only a preference and measured workload are kept locally. No GPU identifier,
// student information or course progress is needed to choose a rendering tier.
export const preferenceKey='xq-bay-render-classroom-v1'
export const choices=[
 {id:'auto',name:'自动',note:'流畅时保留原画，持续卡顿时自动减负'},
 {id:'compat',name:'轻量',note:'兼容低配置，减少远景和反射'},
 {id:'standard',name:'标准',note:'保留主体细节，平衡画质与帧率'},
 {id:'ultra',name:'旗舰',note:'开启完整细节，使用原画分辨率'}
]
const areas=[Infinity,1320000,990000,680000]
const keyFor=i=>i>=8?'room'+i:'harbour'
const pressureLevel=p=>Math.max(0,2-p)
const valid=p=>Number.isInteger(p)&&p>=0&&p<areas.length
export function storedQuality(storage){
 try{
  const v=JSON.parse(storage?.getItem(preferenceKey))
  if(v&&choices.some(c=>c.id===v.mode))return v
 }catch{}
 return {mode:'auto'}
}
export function deviceQuality(){
 try{return renderBudget(window.localStorage)}catch{return renderBudget()}
}
export function renderBudget(store){
  const saved=storedQuality(store),memory=new Map();
  let mode=saved.mode,room=keyFor(0),area=0,pressure=0,dirty=false,fps=0,windows=0;
  let count=0,sum=0,largest=0,stalls=0,slow=0,healthyMs=0,probeMs=0,backoff=0;
  for(const index of [0,8,9,10,11,12,13,14,15]){
    const key=keyFor(index),entry=saved.levels?.[key];
    if(valid(entry?.pressure)&&Number.isFinite(entry.area)&&entry.area>0)
      memory.set(key,{pressure:entry.pressure,area:entry.area});
  }
  function compatible(){
    const entry=memory.get(room);
    return entry&&area>=entry.area*.72&&area<=entry.area*1.38?entry:null;
  }
  function save(){
    if(!dirty)return;
    try{store?.setItem(preferenceKey,JSON.stringify({mode,levels:Object.fromEntries(memory)}));dirty=false}catch{}
  }
  function resetWindow(){count=sum=largest=stalls=0}
  function idle(){resetWindow();slow=healthyMs=0}
  function startScene(){
    idle();windows=fps=probeMs=backoff=0;
    pressure=compatible()?.pressure??0;
  }
  function remember(){
    if(mode!=='auto'||!area||probeMs>0||windows<2)return;
    const entry=memory.get(room);
    if(entry?.area===area&&entry.pressure===pressure)return;
    memory.set(room,{pressure,area});dirty=true;
  }
  function select(value){
    if(!choices.some(item=>item.id===value))return;
    mode=value;startScene();dirty=true;save();
  }
  function degrade(next){
    // A poor window at the floor is still a break in the healthy streak.
    // Keeping old credit used to trigger a larger buffer almost immediately.
    healthyMs=slow=0;
    if(next<=pressure)return;
    // A second drop during overload must not erase the failed probe's cooldown.
    if(probeMs>0)backoff=15000;
    pressure=next;probeMs=0;
  }
  function sample(delta){
    if(!Number.isFinite(delta)||delta<=0||delta>10000){idle();return}
    // The former 500 ms cutoff discarded every single frame on very slow hosts.
    // A tab switch or one expensive texture upload should never lower the tier.
    const dt=Math.min(1000,delta);
    stalls=dt>=250?stalls+1:0;
    count++;sum+=dt;largest=Math.max(largest,dt);
    const severe=stalls>=3;
    if(!severe&&count<22&&(count<7||sum-largest<430))return;
    const elapsed=sum-largest,mean=elapsed/(count-1);
    fps=Math.round(1000/mean);windows++;resetWindow();
    backoff=Math.max(0,backoff-elapsed);
    if(severe||mean>=70)degrade(3);
    else if(mean>=45)degrade(Math.min(3,Math.max(2,pressure+1)));
    else if(mean>[34.5,36,42,Infinity][pressure]){
      healthyMs=0;
      if(++slow>=2)degrade(pressure+1);
    }else{
      slow=0;
      probeMs=Math.max(0,probeMs-elapsed);
      const fast=mean<(pressure===1?21:25);
      const steady=mean<33.8;
      healthyMs=pressure&&steady&&!backoff?healthyMs+elapsed:0;
      if(pressure>0&&healthyMs>=(fast?2800:12000)){
        pressure--;healthyMs=0;probeMs=2200;
      }
    }
    remember();
  }
  const tier=()=>mode==='auto'?pressure:mode==='ultra'?0:mode==='standard'?1:2;
  return {
    get mode(){return mode},get level(){return pressureLevel(tier())},get fps(){return fps},
    get calibrated(){return windows>=2||!!compatible()},
    select,save,idle,recalibrate(){memory.clear();select('auto')},
    scene(index){const next=keyFor(index);if(next===room){idle();return}room=next;startScene()},
    resize(width,height,dpr){const next=Math.max(1,Math.round(width*height*dpr*dpr));if(area!==next){area=next;startScene()}},
    allocation(){return mode==='compat'?Math.min(1,Math.sqrt(1500000/Math.max(1,area))):1},
    scale(delta,moving,allocation=1){
      if(!moving){idle();return 1}
      if(mode==='auto')sample(delta);
      return Math.min(1,Math.sqrt(areas[tier()]/Math.max(1,area*allocation*allocation)));
    }
  };
}
