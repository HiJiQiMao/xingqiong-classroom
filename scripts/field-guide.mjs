// Optional launch page. The actual classroom remains one independent HTML file.
// Run after npm run standalone; pass a sibling HTML filename for a renamed copy.
import {readFileSync,writeFileSync} from 'node:fs'
import {halls,fieldCover,mediaName} from '../src/field/courses.js'
const filename=process.argv[2]||'星穹课堂 3.0.html'
if(!/^[\w\u4E00-\u9FFF .·-]+\.html$/u.test(filename))throw Error('请输入同一目录中的 HTML 文件名')
const catalog=new Map(JSON.parse(readFileSync('dist/runtime/catalog.json','utf8')).map(item=>[item.id,item]))
const data=file=>'data:image/'+(file.endsWith('.svg')?'svg+xml':'webp')+';base64,'+readFileSync('public/'+file).toString('base64')
const art=id=>data('covers/'+mediaName('tile-'+fieldCover(id)))
const start=encodeURIComponent(filename)
const jump=id=>start+'#field/'+id
const advice={
 'geo-25':'沿海面向上拖动，切到「追踪」，跟随水汽越过海岸。',
 'geoPlus-6':'切到「滴水特写」，让石钟乳与石笋逐渐相接。',
 'geo-22':'切到「温度剖面」，比较海拔 1 000 米和 2 000 米的气温。',
 'geo-26':'对比上弦和满月，看石墙上两条水痕的间距。',
 'bio-0':'提高外液浓度，拖动「细胞特写」找出新出现的空隙。',
 'physics-15':'切到「对照镜」并矫正视力，拖动镜片看钟楼。',
 'physics-31':'在「压载舱」上下拖动水位，播放一秒，再查看受力。',
 'physics-27':'把探头从半米放到一米，切到曲线比较水压。',
 'chem-31':'从饱和溶液开始降温。切到「微距参考」拖镜看晶面。',
 'chem-8':'向上拖动瓶盖，切到「气泡特写」看逸出的气体。',
 'math-6':'在航图上移动小船，切到俯视图比较长弧与短弧。',
 'math-7':'打开「任务」，让右侧水花落进标记的圆环。',
 'english-8':'点读小蜜蜂，翻到第二幕找花粉，再听故事排图。',
 'english-3':'观察母象和小象的耳朵，找出故事里的四把扇子。',
 'english-17':'点读天线与地球，读时钟，算一条消息的往返时间。',
 'english-5':'找出车站标牌、小径和湖泊，用英语复述路线。',
 'english-14':'从花盆找到墙上的豆藤，听一听邻居如何分享收获。',
 'english-12':'听折返的原因，找出山谷和明信片上的两道彩虹。'
}
const chevron='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
const sections=halls.map(({name,ids},i)=>`<section id="hall-${i}" class="hall">
  <h2>${name}</h2>
  <div class="grid size-${ids.length}">${ids.map(id=>`<a class="entry" href="${jump(id)}"><img alt="" width="640" height="360" loading="lazy" src="${art(id)}">
    <div><small>${catalog.get(id).subject} · ${catalog.get(id).level}</small><strong>${catalog.get(id).title}</strong>
    <p>${advice[id]}</p></div>${chevron}</a>`).join('')}</div></section>`).join('')
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>实景探索 · 星穹课堂</title><style>
*{box-sizing:border-box}body{margin:0;background:#f5f7fa;color:#11233c;font:16px/1.6 "Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}main,.bar,footer{width:min(91%,1240px);margin:auto}
a{color:inherit;text-decoration:none}a:focus-visible{outline:3px solid #0070dd;outline-offset:4px}
header{background:#ffffffed;border-bottom:1px solid #162d4c0f}
.bar,.bar strong,.bar a,.cta,nav{display:flex;align-items:center;gap:10px}
.bar{justify-content:space-between;height:76px}.bar strong{font-size:22px;letter-spacing:-.04em}
.bar a,.cta{font-weight:600;color:#005fc3}.bar a{font-size:15px}
.feature{margin:32px 0 20px;border:1px solid #e3ebf1;border-radius:30px;display:grid;grid-template-columns:.8fr 1.2fr;background:white;overflow:hidden}
.feature>div{align-self:center;padding:clamp(24px,4vw,54px)}
.feature img{width:100%;height:100%;min-height:326px;display:block;object-fit:cover}
h1,h2,p{margin:0}h1{font-size:clamp(34px,4vw,56px);line-height:1.13;letter-spacing:-.055em;text-wrap:balance;margin:.38em 0 .42em}
.feature p{color:#405975;font-size:clamp(16px,1.25vw,19px)}
small{font-weight:600;color:#2967a5;font-size:14px}
.cta{margin-top:24px;width:fit-content;color:#fff;background:#0868d4;border-radius:100px;padding:12px 21px}
nav{position:sticky;z-index:1;top:0;padding:15px 0;background:#f5f7faee;backdrop-filter:blur(18px);overflow:auto;scrollbar-width:thin}
nav a{font-weight:600;background:white;border-radius:30px;padding:9px 18px;white-space:nowrap;color:#244765;box-shadow:0 1px 5px #1736690b}
.hall{margin:25px 0 36px;scroll-margin-top:90px}
h2{font-size:clamp(24px,2.25vw,32px);margin:0 0 15px;letter-spacing:-.04em}
.grid{display:grid;gap:20px;grid-template-columns:repeat(2,minmax(0,1fr))}
.entry{display:grid;grid-template-columns:35% minmax(0,1fr) 20px;gap:21px;background:#fff;align-items:center;overflow:hidden;padding:12px 21px 12px 12px;border-radius:22px;box-shadow:0 4px 20px #23496107;transition:transform .24s,box-shadow .24s}
.entry img{border-radius:14px;object-fit:cover;width:100%;height:100%;aspect-ratio:1.52;max-height:170px}
.entry strong{display:block;font-size:clamp(17px,1.4vw,21px);line-height:1.45;margin:4px 0;letter-spacing:-.02em}.entry small{font-size:13px}
.entry p,aside,footer{font-size:15px;color:#53687d}
.entry svg{color:#25639e}
aside{padding-top:8px}.note{background:white;border-radius:20px;padding:23px 26px;margin-bottom:26px}.note strong{display:block;font-size:19px;margin-bottom:3px}
footer{padding:0 0 32px}.note p{color:#405975}
@media(hover:hover){.entry:hover{transform:translateY(-3px);box-shadow:0 6px 24px #20476c14}nav a:hover{color:#005fc3;background:#e5efff}.cta:hover{background:#0758ae}}
@media(max-width:960px){.grid{grid-template-columns:1fr}.entry img{max-height:140px}.feature{grid-template-columns:1fr 1.06fr}.feature img{min-height:270px;object-position:47% center}}
@media(max-width:675px){.feature{grid-template-columns:1fr;margin-top:18px;border-radius:22px}.feature img{grid-row:1;min-height:0;aspect-ratio:1.9}.bar strong{font-size:19px}.bar{height:60px}.bar a{font-size:14px}nav a{padding:8px 13px;font-size:14px}.grid{gap:12px}.entry{grid-template-columns:32% 1fr;gap:14px;padding:10px 14px 10px 10px}.entry svg{display:none}.entry p{font-size:14px;line-height:1.5}.entry strong{font-size:17px}.entry img{aspect-ratio:1;max-height:132px}.hall{margin-top:14px}.note{padding:18px}.cta{padding:9px 17px}.feature>div{padding:22px}aside{font-size:14px}}
@media(prefers-reduced-motion:reduce){.entry{transition:none}}
</style><body>
<header><div class="bar"><strong><img width="40" height="40" src="${data('mark.svg')}" alt="">星穹课堂</strong><a href="${start}">打开课堂首页 ${chevron}</a></div></header>
<main><div class="feature"><div><small>实景探索　/　五馆导览</small><h1>让潜艇悬浮在<br>珊瑚海里。</h1>
<p>切到「压载舱」，拖动水位，按下播放。能让潜艇在释放一秒后仍停在原处吗？</p>
<a class="cta" href="${jump('physics-31')}">进入潜艇实验 ${chevron}</a></div><img src="${art('physics-31')}" alt="珊瑚礁上方的黄色潜艇"></div>
<aside>点选下方任意一课即可开始。请让导览和「${filename}」放在同一文件夹。课堂文件也可以单独打开。</aside>
<nav aria-label="选择主题馆">${halls.map((h,i)=>`<a href="#hall-${i}">${h.name}</a>`).join('')}</nav>
${sections}
<div class="note"><strong>把观察带回课堂</strong><p>进入实景后点「任务」，完成每一步后点「验证」。点记录可以回看当时的实验，点「换个条件」先预测再看结果。点「存入笔记」可保留本次读数。英语绘本点「排图」，听完每一段再选对应画面。</p></div></main>
<footer>场景图为 AI 生成的教学示意。模型、读数与原课程联动。建议使用桌面版 Chrome 或 Edge，设备没有 WebGL 时部分课程会自动切换到图解。</footer></body></html>`
writeFileSync('dist/五馆导览.html',html)
console.log('五馆导览',halls.flatMap(h=>h.ids).length,'个入口')
