// The same coordinate is used for the apparatus, diagram, observations and accessibility text.
const num=(x,d=2)=>String(+x.toFixed(d)).replace('-','−')
const match=/^([+−-]?\d+(?:\.\d+)?)\s*(.*)$/
const number=x=>Number(x.replace('−','-'))
const parts={'physics-27':100,'physics-29':100,'physics-30':400,'physics-31':40,'physics-32':400,'physics-1':600,'physics-16':80,'physics-17':200,'physics-18':30,'physics-20':50,'physics-21':50,'physics-68':100,'physics-82':80,'physics-83':120,'physics-19':100,'physics-23':100,'physics-24':40,'physics-25':160,'physics-26':80,'physics-66':80,'physics-70':100,'physics-71':180,'physics-33':50,'physics-34':80,'physics-65':40,'physics-67':40,'physics-69':200,'physics-76':60,'physics-77':100,'physics-88':100,'physics-91':60,'physics-104':100,'physics-106':100,'physics-2':40,'physics-22':40,'physics-72':30,'physics-73':40,'physics-74':80,'physics-75':80,'physics-86':60,'physics-87':50,'physics-103':100,'physics-105':80,'physics-3':100,'physics-4':150,'physics-28':50,'physics-100':200,'physics-15':100,'physics-90':300,'physics-101':400,'physics-8':200,'physics-9':75,'physics-10':250,'physics-11':75,'physics-13':120,'physics-14':150,'physics-89':60,'physics-0':40,'physics-6':200,'physics-7':110,'physics-39':84,'geo-3':210,'geo-6':100,'geo-10':100,'geo-30':100,'geoPlus-5':40,'geoPlus-7':100,'geoPlus-10':120,'geoPlus-13':100,'geo-8':150,'geoPlus-0':70,'geo-22':500,'physics-43':200,'physics-62':100,'physics-97':100,'physics-5':40,'physics-80':9,'physics-81':49,'physics-84':100,'physics-96':150,'physics-107':6,'geo-0':120,'geo-2':4,'geo-4':11,'geo-5':11,'geo-9':23,'geo-26':360,'geoPlus-9':180,'geoPlus-14':90,'math-0':8,'math-1':90,'math-2':80,'math-3':4,'math-4':80,'math-5':90,'math-6':360,'math-7':60,'math-8':9,'math-9':60,'math-10':180,'math-11':40,'chem-25':100,
 'chem-0':10,'chem-1':10,'chem-4':60,'chem-24':60,'chem-29':12,'chem-32':14,'chem-33':14,
 'chem-44':1,'chem-45':12,'chem-48':6,'chem-56':12,'chem-59':1,'chem-67':1,'chem-68':1,'chem-90':2,'chem-91':1}
const exact={
 'physics-43':t=>{const q=Math.round(t*200)-100;return !q?'已放电':(q<0?'负电 ':'正电 ')+Math.abs(q)+'%'},
 'math-0':t=>t===.5?'现在':`${Math.abs(Math.round(t*8)-4)} 秒${t<.5?'前':'后'}`,
 'math-2':t=>num(t*8)+' km',
 'math-3':t=>(Math.round(4*t)+2)+' 格',
 'math-4':t=>num(8*t)+' km',
 'math-8':t=>Math.round(9*t)+' 枚',
 'math-9':t=>num(2+6*t,1)+' m',
 'math-10':t=>Math.round(90+180*t)+'°',
 'math-11':t=>num(4*t-2,1),
 'math-7':t=>num(Math.round(t*60)/10-3,1),
 'geo-0':t=>longitude(Math.round(t*120)-60),
 'geoPlus-9':t=>longitude(Math.round(t*180)-90),
 'geoPlus-10':t=>num(Math.round(t*120))+' cm',
 'geoPlus-7':t=>num(t)+' m',
 'geoPlus-14':t=>latitude(Math.round(t*90)),
 'geo-9':t=>Math.round(t*23)*15+'°',
 'geo-26':t=>Math.round(t*360)+'°',
 'geo-2':t=>100*(1+Math.round(4*t))+' m',
 'geo-22':t=>Math.round(t*5000)+' m',
 'physics-62':t=>Math.round(100*t)+' mA',
 'physics-97':t=>Math.round(100*t)+'%',
 'physics-44':t=>['断路','通路','短路'][Math.min(2,Math.floor(3*t))],
 'physics-107':t=>`${Math.round(6*t)} 条`,
 'physics-96':t=>`${Math.round(50+150*t)} 匝`,
 'physics-35':t=>num(1+4*t)+' m','physics-20':t=>num(5*t)+' N','physics-21':t=>num(500*t)+' g','physics-1':t=>(3+t*6).toFixed(2)+' cm',
 'physics-78':t=>num(2*t-1), 'physics-92':t=>num(2*t-1),
 'physics-80':t=>Math.round(t*9)+' 格', 'physics-84':t=>Math.round(t*100)+' 格',
 'chem-24':t=>Math.round(60*t)+' ℃',
 'chem-29':t=>Math.round(12*t)+' 份',
 'chem-48':t=>['Na','Mg','Al','Si','P','S','Cl'][Math.round(6*t)],
 'chem-90':t=>['锂','钠','钾'][Math.round(2*t)],
}
const longitude=d=>!d?'0°':`${d<0?'西经':'东经'} ${Math.abs(d)}°`
const latitude=d=>!d?'0°':`${d<0?'南纬':'北纬'} ${num(Math.abs(d))}°`
for(const id of ['geo-11','geoPlus-2'])exact[id]=t=>latitude(46.88*t-23.44)
for(const id of ['chem-32','chem-33'])exact[id]=t=>'pH '+Math.round(14*t)
for(const id of ['chem-58','chem-72','chem-77','math-6','geo-1'])exact[id]=t=>num(t*360,1)+'°'
for(const id of ['math-1','math-5'])exact[id]=t=>num(t*90,1)+'°'
for(const id of ['physics-45','physics-61','chem-44','chem-59','chem-67','chem-68','chem-91'])exact[id]=(t,row)=>t<.5?row[9]:row[10]
export function increment(c){return parts[c.id]?1/parts[c.id]:.01}
export function snapTo(c,t){const n=parts[c.id];return n?Math.round(t*n)/n:t}
export function measure(c,row,value){
 const t=snapTo(c,value),format=exact[c.id]
 if(format)return format(t,row)
 const start=match.exec(row[9]),end=match.exec(row[10])
 if(start&&end&&start[2]===end[2]){
  const a=number(start[1]),b=number(end[1]),suffix=start[2],d=suffix==='°'?1:2
  return num(a+(b-a)*t,d)+(suffix&&!['%','°'].includes(suffix)?' ':'')+suffix
 }
 if(t===0||t===1)return t?row[10]:row[9]
 return Math.round(t*100)+'%'
}
