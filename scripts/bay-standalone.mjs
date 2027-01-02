// Preserve the classroom landing page and stored lesson paths in every
// distribution. Explicit links such as #bay are handled by the classroom.
import {copyFileSync,readFileSync} from 'node:fs'
const base='dist/星穹课堂 3.0.html'
const source=readFileSync(base,'utf8')
if(!source.includes('id="orbit-complete"')||!source.includes('<html lang="zh-CN">')||/<html\b[^>]*\bdata-bay-intro\b/i.test(source))throw Error('请先构建默认进入首页的单文件课堂')
for(const name of ['海湾科考站','三维探索版']){
 const output='dist/星穹课堂 · '+name+'.html'
 copyFileSync(base,output)
 console.log(output,Buffer.byteLength(source))
}
