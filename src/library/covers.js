// A base64 URL can exceed 100 kB. Keep it out of HTML strings and out of the
// parser until there is a real image near the visible part of a collection.
export function loadCovers(container,resolve,eager=4){
  let disposed=false
  const root=container.closest('.d10-main,.sd-options,.sd-list,.sd-files')
  function reveal(img){
    if(disposed||!img.isConnected||img.hasAttribute('src'))return
    const src=resolve(img.dataset.coverId)
    if(src){img.src=src;img.removeAttribute('data-cover-id')}
  }
  const images=container.querySelectorAll('img[data-cover-id]')
  if(!images.length)return ()=>{}
  if(typeof IntersectionObserver!=='function'){images.forEach(reveal);return ()=>{}}
  const view=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){view.unobserve(e.target);reveal(e.target)}
  },{root,rootMargin:'290px 100px'})
  // The first row is read in the first task so it is never blank for a frame.
  images.forEach((img,i)=>i<eager?reveal(img):view.observe(img))
  return ()=>{disposed=true;view.disconnect()}
}
