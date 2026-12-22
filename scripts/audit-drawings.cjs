/* Run with Playwright available in node_modules and Google Chrome installed. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
const folder=process.env.CHECKS||'test-results/boards',fine=+process.env.SAMPLE_COUNT||7
fs.mkdirSync(folder,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
 try{
  const {primaryFile}=await import('../src/library/lesson-files.js')
  const {plateNames}=await import('../src/library/registry.js')
  const pg=await browser.newPage(),selected=process.argv.slice(2),names=selected.length?selected:fs.readdirSync('public/subjects').filter(s=>s.endsWith('.js')).map(s=>s.slice(0,-3))
  const results={};let errors=0
  for(const name of names){
   await pg.evaluate(()=>{delete window.unit;window.OrbitSubject=(id,rows,draw)=>{window.unit={id,rows,draw}}})
   await pg.addScriptTag({path:path.resolve('public',primaryFile(name))})
   const assets=await pg.evaluate(()=>window.unit.rows.map((_,i)=>window.unit.draw.assets?.(i)||[]))
   const names=[...new Set(assets.flatMap((row,i)=>plateNames(name,{assets:()=>row},i)))]
   const graphics=Object.fromEntries(names.map(key=>[key.replace(/^mini-/,''),'data:image/webp;base64,'+fs.readFileSync('public/covers/'+key+'.webp').toString('base64')]))
   const variants=name==='math'?[0,1,2,3,4,'cover']:[4]
   const {mathPaths}=await import('../src/library/math-paths.js')
   const data=await pg.evaluate(async ({name,fine,graphics,variants,mathPaths})=>{
    const art={};for(const [n,src]of Object.entries(graphics)){const im=new Image();im.src=src;await im.decode();art[n]=im}
    const white=true
    const {id,rows,draw}=window.unit;if(id!==name)throw Error('注册名不正确')
    const c=document.createElement('canvas');c.width=900;c.height=520
    const g=c.getContext('2d',{willReadFrequently:true}),s=document.createElement('canvas'),sc=s.getContext('2d')
    const findings=[],bad=[],sheets=[],original=g.fillText;let step,labels=[],i=0,j=0,frames=0
    function report(desc,dest=findings){const tag=`${i} ${rows[i][0]} / ${step} / ${desc}`;if(!dest.includes(tag))dest.push(tag)}
    g.fillText=function(value,x,y,limit){
     const str=String(value),m=this.measureText(str),w=Math.min(m.width,limit||Infinity),h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,tf=this.getTransform()
     if(!str.trim()||/(?:NaN|undefined|Infinity|\[object )/.test(str))report('无效文字 '+str,bad)
     if(Math.abs(tf.b)+Math.abs(tf.c)<.0001){
      const start=x-(this.textAlign==='center'?w/2:['right','end'].includes(this.textAlign)?w:0),L=start*tf.a+tf.e,R=L+w*tf.a,T=(y-m.actualBoundingBoxAscent)*tf.d+tf.f,B=T+h*tf.d
      if(L< -2||R>902||T< -2||B>522)report('出界 '+str)
      if(m.width>1.38*limit)report('压缩 '+str)
      if(str.length>0&&h>=12){for(const a of labels){const ox=Math.min(a.R,R)-Math.max(a.L,L),oy=Math.min(a.B,B)-Math.max(a.T,T);if(ox>5&&oy>4&&ox*oy>.16*Math.min((R-L)*(B-T),(a.R-a.L)*(a.B-a.T))&&str!==a.str)report('相交 '+str+' | '+a.str)}labels.push({str,L,T,R,B})}
     }
     return original.apply(this,arguments)
    }
    for(step of variants)for(i=0;i<rows.length;i++){
     if(i%20===0){s.width=1440;s.height=232*Math.ceil(Math.min(20,rows.length-i)/4);sc.fillStyle='#081322';sc.fillRect(0,0,s.width,s.height)}
     const hashes=new Set(),readings=new Set();for(j=0;j<fine;j++){
      const middle=j===Math.floor(fine/2),t=middle&&name==='math'&&step<4?mathPaths[i][step][1]:j/(fine-1);labels=[];g.save();g.fillStyle=white?'#ffffff':'#102540';g.fillRect(0,0,900,520);g.textBaseline='middle';g.textAlign='center';g.lineCap=g.lineJoin='round';
      try{const reading=step==='cover'?draw.cover(g,i,t,1.375,art)&&'封面':draw(g,i,t,1.375,art,step);if(!reading||typeof reading!=='string'||/NaN|undefined|Infinity/.test(reading))report('无效读数 '+reading,bad);readings.add(reading);frames++}
      catch(e){report('异常 '+e,bad)}finally{g.restore()}
      if(j===0||j===Math.floor(fine/2)||j===fine-1){const data=new Uint32Array(g.getImageData(0,0,900,520).data.buffer);let v=1,z=0;for(let p=0;p<data.length;p+=13){v=Math.imul(31,v)+data[p]|0;if(data[p]!== (white?0xffffffff:0xff402510))z++}hashes.add(v);if(z<100)report('空白页面',bad)}
      if(j===Math.floor(fine/2)){const x=i%4*360,y=Math.floor(i%20/4)*232;sc.drawImage(c,x+1,y+1,358,207);sc.font='15px sans-serif';sc.fillStyle='#fecb82';sc.fillText(`${i}  ${rows[i][0]}`,x+10,y+225,340)}
     }
     if(hashes.size===1)report('首中末三帧相同')
     if(readings.size===1&&step!=='cover')report('静态读数')
     if(i%20===19||i===rows.length-1)sheets.push(s.toDataURL('image/jpeg',.91).split(',')[1])
    }
    return{count:rows.length,frames,bad,findings,sheets}
   },{name,fine,graphics,variants,mathPaths});
   data.sheets.forEach((s,i)=>fs.writeFileSync(path.join(folder,name+(name==='math'&&variants[i]!==4?'-'+variants[i]:name==='math'?'0':i)+'.jpg'),Buffer.from(s,'base64')));delete data.sheets;results[name]=data;console.log(name,data.count,data.frames,'errors',data.bad.length,'review',data.findings.length);if(data.bad.length)console.log(data.bad.slice(0,4));errors+=data.bad.length
  }
  fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(results,null,2));if(errors)process.exitCode=1
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
