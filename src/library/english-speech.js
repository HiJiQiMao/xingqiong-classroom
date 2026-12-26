// One controller per classroom page. Permission for browser-hosted voices never goes to storage.
const region = v => v.lang?.replaceAll('_', '-').toLowerCase()
export function englishVoices(list) {
 const voices = list.filter(v => /^en(-|$)/.test(region(v)))
 const rank = v => (v.localService === true ? 0 : 4) +
  (region(v) === 'en-us' ? 0 : region(v) === 'en-gb' ? 1 : 2)
 return voices.sort((a,b) => rank(a) - rank(b))
}

export function englishSpeech(host, notify, { localOnly = false } = {}) {
 let current = null, onlineAllowed = false
 const connected = () => host.navigator?.onLine !== false
 const synth = () => {
  try { return host.SpeechSynthesisUtterance && host.speechSynthesis }
  catch { return null }
 }
 function list() {
  try { return englishVoices(synth()?.getVoices() || []) }
  catch { return [] }
 }
 function finish(state = 'idle', reason = '') {
  const job = current
  if (!job) return
  current = null
  job.cleanup?.()
  notify(state, job, reason)
 }
 function play(job, voice, remaining) {
  const engine = synth()
  let utter = null, timer, started = false
  job.utter = null
  const active = () => current === job && job.utter === utter
  const fail = reason => {
   if (!active()) return
   job.cleanup()
   if (reason === 'canceled' || reason === 'interrupted') return finish()
   // Never repeat a sentence that already began, or try to bypass a playback restriction.
   if (started || reason === 'not-allowed') return finish('failed', reason)
   if (remaining.length) return choose(job, remaining)
   finish('failed', reason)
  }
  job.cleanup = () => {
   clearTimeout(timer)
   job.cleanup = job.utter = null
   if (!utter) return
   utter.onstart = utter.onend = utter.onerror = null
   try { engine.cancel() } catch {}
  }
  try {
   job.utter = utter = new host.SpeechSynthesisUtterance(job.text)
   utter.voice = voice
   utter.lang = voice.lang.replaceAll('_', '-')
   utter.rate = job.rate
   utter.onstart = () => {
    if (!active()) return
    started = true
    clearTimeout(timer)
    timer = setTimeout(() => fail('timeout'), Math.max(30000, job.text.length * 220))
    notify('playing', job)
   }
   utter.onend = () => {
    if (!active()) return
    clearTimeout(timer)
    utter.onstart = utter.onend = utter.onerror = null
    job.cleanup = job.utter = null
    finish('done')
   }
   utter.onerror = e => fail(e.error || 'unavailable')
   timer = setTimeout(() => fail('timeout'), 6500)
   engine.speak(utter)
  } catch { fail('unavailable') }
 }
 function choose(job, voices) {
  const [voice, ...remaining] = voices
  if (!voice) return finish('failed', 'missing')
  if (voice.localService !== true) {
   if (!connected()) return finish('failed', 'offline')
   if (!onlineAllowed) {
    job.offer = voices
    notify('offer', job)
    return
   }
  }
  job.attempted.add(voice.name)
  play(job, voice, remaining)
 }
 function candidates() {
  const all = list()
  if(localOnly)return all.filter(v => v.localService === true).slice(0,2)
  // At most two local attempts and one online attempt, even on devices with a large catalog.
  return [...all.filter(v => v.localService === true).slice(0,2),
          ...all.filter(v => v.localService !== true).slice(0,1)]
 }
 // Reuse the same audio element within a paragraph, including on touch devices.
 // Closing the lesson also invalidates any pending play() promise.
 function playBook(job, clips) {
  let player
  try { player = new host.Audio() }
  catch { return systemVoice(job) }
  let timer, index = 0, started = false
  const fail = err => {
   if (current !== job || job.player !== player) return
   job.cleanup()
   if (err?.name === 'NotAllowedError') return finish('failed','not-allowed')
   if (started) return finish('failed','playback')
   systemVoice(job)
  }
  job.player = player
  job.cleanup = () => {
   clearTimeout(timer)
   job.player = job.cleanup = null
   player.onplaying = player.onended = player.onerror = null
   player.pause()
   player.removeAttribute('src')
   player.load()
  }
  function next() {
   const step = index
   player.onplaying = () => {
    if (current !== job || job.player !== player || step !== index) return
    started = true
    job.sentence = clips.length > 1 ? index : null
    clearTimeout(timer)
    timer = setTimeout(() => fail(),30000)
    notify('playing', job)
   }
   player.onended = () => {
    if (current !== job || job.player !== player || step !== index) return
    clearTimeout(timer)
    if (++index < clips.length) next()
    else finish('done')
   }
   player.onerror = fail
   timer = setTimeout(() => fail(),4500)
   try {
    player.src = clips[index]
    player.preservesPitch = true
    player.defaultPlaybackRate = player.playbackRate = job.rate < .9 ? .78 : 1
    player.play()?.catch(err => { if (step === index) fail(err) })
   } catch (err) { fail(err) }
  }
  next()
 }
 function speak(text, rate, source, clips) {
  finish()
  if (!text) return
  const job = current = {text, rate, source, attempted:new Set()}
  notify('pending', job)
  if (clips?.length && clips.every(url => typeof url === 'string' && url.startsWith('data:audio/mpeg;base64,')) && host.Audio)
   return playBook(job, clips)
  systemVoice(job)
 }
 function systemVoice(job) {
  const engine = synth()
  if (!engine) return finish('failed','unsupported')
  const voices = candidates()
  if (voices.length) return choose(job, voices)
  if (localOnly && list().length) return finish('failed','local')
  // Some browsers populate their voice list only after the first getVoices() call.
  function check(final = false) {
   if (current !== job) return
   const ready = candidates()
   if (!final && !ready.length) return
   job.cleanup()
   if(!ready.length&&localOnly)return finish('failed','local')
   choose(job, ready)
  }
  const changed = () => check()
  const timer = setTimeout(() => check(true), 1500)
  job.cleanup = () => {
   clearTimeout(timer)
   engine.removeEventListener?.('voiceschanged', changed)
   job.cleanup = null
  }
  engine.addEventListener?.('voiceschanged', changed)
  check()
 }
 function decide(allowed) {
  const job = current
  if (!job?.offer) return
  if (!allowed) return finish('silent')
  onlineAllowed = true
  const offered = job.offer
  job.offer = null
  // A local voice may have appeared while the permission dialog was open.
  const local = candidates().filter(v => v.localService === true && !job.attempted.has(v.name))
  choose(job, [...local, ...offered])
 }
 return {get active(){return current}, stop:()=>finish(), speak, decide}
}
