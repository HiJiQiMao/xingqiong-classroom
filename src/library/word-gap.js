// Match a whole expression in the printed text. Keep punctuation and case even
// when the word bank uses lower case. Never hide letters inside a longer word.
export function wordGap(line,word){
  if(!line||!word)return null
  const text=line.toLowerCase(),needle=word.toLowerCase()
  let start=-1
  while((start=text.indexOf(needle,start+1))>=0){
    const end=start+needle.length
    if(/[a-z]/.test(text[start-1]||'')||/[a-z]/.test(text[end]||''))continue
    return [line.slice(0,start),line.slice(start,end),line.slice(end)]
  }
  return null
}
export function sentences(text){return text.match(/[^.!?]+[.!?]+[”’]?|[^.!?]+$/gu)?.map(s=>s.trim()).filter(Boolean)||[text]}
export function readMode(value){return ['read','gap'].includes(value)?value:''}
