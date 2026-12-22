// Optional Playwright / Chrome check. Run with node tests/team-b-canvas.cjs math --preview
const fs = require('node:fs'), path = require('node:path')
const subjects = ['math','geoPlus','english','chem']
async function audit(names,preview) {
  const {chromium} = require('playwright')
  const executablePath = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium'].find(p=>fs.existsSync(p))
  const browser = await chromium.launch({executablePath,headless:true})
  try {
    const page = await browser.newPage()
    await page.evaluate(()=>{window.OrbitSubject = (key,rows,draw)=>{window.current={key,rows,draw}}})
    for (const name of names) {
      if (!subjects.includes(name)) throw Error('Unknown group')
      await page.addScriptTag({path:path.resolve('public/subjects',name+'.js')})
      const {errors,sheets,count,frames}=await page.evaluate(({name,preview})=>{
        const {key,rows,draw}=window.current
        if(key!==name) throw Error('Registration mismatch')
        const canvas=document.createElement('canvas'), sheet=document.createElement('canvas')
        canvas.width=900; canvas.height=520; sheet.width=1350; sheet.height=1040
        const c=canvas.getContext('2d',{willReadFrequently:true}), sc=sheet.getContext('2d')
        const errors=[], sheets=[]
        let tag,labels,frames=0
        const fail=msg=>{if(errors.length<40)errors.push(`${tag} ${msg}`)}
        const original=c.fillText
        c.fillText=function(text,x,y){
          if (!String(text).trim() || /undefined|NaN|Infinity|\[object/.test(text)) fail(`invalid ${text}`)
          const m=c.measureText(text), tf=c.getTransform()
          const l=x-m.actualBoundingBoxLeft,r=x+m.actualBoundingBoxRight,u=y-m.actualBoundingBoxAscent,b=y+m.actualBoundingBoxDescent
          for(const [a,d] of [[l,u],[l,b],[r,u],[r,b]]){
            const p=tf.transformPoint({x:a,y:d})
            if(!(p.x>=-.5 && p.x<=900.5 && p.y>=-.5 && p.y<=520.5)){fail(`outside: ${text} at ${p.x},${p.y}`);break}
          }
          if(tf.isIdentity){
            for(const q of labels)if(Math.min(r,q.r)-Math.max(l,q.l)>3 && Math.min(b,q.b)-Math.max(u,q.u)>3)fail(`overlap: ${q.text} / ${text}`)
            labels.push({l,r,u,b,text})
          }
          return original.apply(c,arguments)
        }
        for(let i=0;i<rows.length;i++){
          const states=new Set(),pics=new Set()
          for(const phase of [0,2.25,7])for(const t of [0,.125,.25,.375,.5,.625,.75,.875,1]){
            tag=`${name}[${i}] @ ${t}, phase ${phase}`;labels=[];frames++
            c.reset();c.fillStyle='#0b1931';c.fillRect(0,0,900,520);c.fillStyle='#172943'
            for(let j=0;j<900;j+=40){c.fillRect(j,0,1,520);c.fillRect(0,j,900,1)}
            c.save();const state=draw(c,i,t,phase);c.restore()
            if(typeof state!=='string'||!state.trim()||/NaN|undefined|Infinity/.test(state))fail('invalid readout')
            if(phase!==0)continue;states.add(state)
            if(t===0||t===.5||t===1){
              pics.add(canvas.toDataURL('image/jpeg',.4))
              if(preview)sc.drawImage(canvas,t*900,(i%4)*260,450,260)
            }
          }
          if(states.size<2||pics.size<2)fail('unchanged control')
          if(preview&&(i%4===3||i===rows.length-1)){sheets.push(sheet.toDataURL().split(',')[1]);sc.clearRect(0,0,1350,1040)}
        }
        return {errors,sheets,count:rows.length,frames}
      },{name,preview})
      sheets.forEach((s,i)=>{
        const f=path.join(require('node:os').tmpdir(),`team-b-${name}-${i*4}.png`)
        fs.writeFileSync(f,Buffer.from(s,'base64')); console.log(f)
      })
      console.log(name,count,'lessons,',frames,'frames')
      if(errors.length)throw Error(errors.join('\n'))
    }
  } finally {await browser.close()}
}
if(!process.env.NODE_TEST_CONTEXT && require.main===module){
  const args=process.argv.slice(2).filter(a=>a!=='--preview')
  audit(args.length?args:subjects,process.argv.includes('--preview')).catch(e=>{console.error(e);process.exitCode=1})
}
