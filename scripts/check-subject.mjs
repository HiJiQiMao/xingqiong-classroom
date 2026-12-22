import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {primaryFile,hasPractice} from '../src/library/lesson-files.js'
import {groups,register} from '../src/library/registry.js'
const chosen=process.argv.slice(2)
const scope=JSON.parse(readFileSync('src/library/scope.json','utf8'))
for(const name of chosen.length?chosen:groups){
 if(!groups.includes(name))throw Error('unknown subject')
 for(const file of ['public/'+primaryFile(name),...(hasPractice(name)?[`public/subjects/${name}.js`]:[])]){
 if(!chosen.length&&!existsSync(file))continue
 let n=0
 runInNewContext(readFileSync(file,'utf8'),{window:{OrbitSubject(key,rows,draw){
 if(key!==name||n++)throw Error('注册名不匹配或重复注册')
 register(key,rows,draw)
 if(new Set(rows.map(x=>x[0])).size!==rows.length)throw Error('题目重名')
 console.log(name,file.includes('/core/')||!hasPractice(name)?'主课':'拓展',rows.length,'课通过字段检查')
 }}},{filename:file,timeout:3000})
 if(n!==1)throw Error(name+' 未注册')
 }
}
