import { onSheetClose } from './dialog-life.js'
import { exchange, fmt } from './measure.js'

// Valences describe individual species. Only the amounts change with extent of reaction.
export function valence(s, show, modal, apply) {
  const initial=s.course.scenes[s.index].setting
  let x=s.param, start, from, request=0
  show('氧化还原 · 化合价升降',`<div class="valence">
    <div class="valDiagram">
      <svg viewBox="0 0 780 320" role="img" aria-label="锌化合价从零升到正二，铜从正二降到零。每个锌原子失去两个电子，一个铜离子得到两个电子。">
        <defs>
          <linearGradient id="zn6" x2="0.7" y2="1"><stop stop-color="#f1fffd"/><stop offset=".38" stop-color="#87e4dc"/><stop offset="1" stop-color="#168c96"/></linearGradient>
          <linearGradient id="cu6" x2="0.8" y2="1"><stop stop-color="#fff9c4"/><stop offset=".46" stop-color="#ffb860"/><stop offset="1" stop-color="#be542b"/></linearGradient>
        </defs>
        <g stroke="#88b3c75e" stroke-dasharray="4 7"><path d="M83 73H716M83 243H716"/></g>
        <g fill="#bccfdd" font-size="16"><text x="25" y="33">化合价</text><text x="39" y="79">+2</text><text x="46" y="250">0</text></g>
        <g fill="none" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
          <path d="M174 236H208C240 236 230 73 266 73H292L279 61M292 73 279 85" stroke="#69e8d7"/>
          <path d="M488 73H516C552 73 543 243 575 243H608L595 231M608 243 595 255" stroke="#ffb460"/>
        </g>
        <g stroke="#fff6" stroke-width="1.5"><circle cx="135" cy="243" r="34" fill="url(#zn6)"/><circle cx="336" cy="73" r="34" fill="url(#zn6)"/><circle cx="445" cy="73" r="34" fill="url(#cu6)"/><circle cx="652" cy="243" r="34" fill="url(#cu6)"/></g>
        <g text-anchor="middle" font-weight="650" fill="#132431" font-size="24">
          <text x="135" y="251">Zn</text><text x="336" y="81">Zn²⁺</text><text x="445" y="81">Cu²⁺</text><text x="652" y="251">Cu</text>
          <g font-size="20"><text x="149" y="118" fill="#7fe9db">氧化 ↑</text><text x="635" y="118" fill="#ffc078">还原 ↓</text>
          <text x="390" y="146" fill="#f3fbff">转移 2e⁻</text><text x="390" y="223" fill="#82eddb">Zn → Zn²⁺ + 2e⁻</text><text x="390" y="260" fill="#ffca88">Cu²⁺ + 2e⁻ → Cu</text></g>
        </g><path d="M282 175H500L488 168M500 175 488 182" stroke="#d7eaec" stroke-width="2" fill="none" stroke-linejoin="round"/>
        <g fill="#ffe394" stroke="#fbce70" text-anchor="middle">${[0,1].map(()=>'<g class="el6"><circle r="11"/><path d="M-5 0h10" stroke="#56330a" stroke-width="2"/></g>').join('')}</g>
        <text x="390" y="303" fill="#dbeef4" font-size="17" text-anchor="middle">Zn + Cu²⁺  →  Zn²⁺ + Cu</text>
      </svg>
    </div>
    <div class="valNumbers">${['剩余 Cu²⁺','生成 Zn²⁺','析出 Cu','转移 e⁻'].map(label=>`<div>${label}<strong></strong></div>`).join('')}</div>
    <div class="valBar"><button class="valPlay">演示反应</button><input type="range" aria-label="反应进度" min="0" max="100" step="1" value="${x}"><output></output><button class="takeVal">带回课堂</button></div>
    <p>每个锌原子失去的两个电子，恰好由一个铜离子得到。拖动进度可改变参与反应的物质的量，各物种的化合价保持不变。</p></div>`,true)
  const panel=modal.querySelector('.valence'), play=panel.querySelector('.valPlay'), bar=panel.querySelector('input')
  function render() {
    const {ions,copper,electrons}=exchange(initial,x)
    panel.querySelectorAll('.valNumbers strong').forEach((el,i)=>{el.textContent=fmt([ions,copper,copper,electrons][i])+' mmol'})
    panel.querySelectorAll('.el6').forEach((el,i)=>el.setAttribute('transform',`translate(${286+185*x/100+i*26},175)`))
    panel.querySelector('output').textContent=fmt(x,0)+'%'
    bar.value=x
  }
  function pause() {
    cancelAnimationFrame(request)
    request=0
    play.textContent=x>=100?'重新演示':x>0?'继续演示':'演示反应'
  }
  function step(now) {
    if(!modal.open || !panel.isConnected) return pause()
    const next=Math.min(100,from+Math.floor((now-start)/70))
    if(next!==x){x=next;render()}
    if(x===100) return pause()
    request=requestAnimationFrame(step)
  }
  play.onclick=()=>{
    if(request) return pause()
    if(x>=100) x=0
    render()
    start=performance.now()
    from=x
    play.textContent='暂停演示'
    request=requestAnimationFrame(step)
  }
  bar.oninput=()=>{x=+bar.value;pause();render()}
  panel.querySelector('.takeVal').onclick=()=>{modal.close();apply(x)}
  onSheetClose(modal, panel, pause)
  render()
}
