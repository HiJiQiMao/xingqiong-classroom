// Delegate to a stable parent. Navigation replaces the input and must cancel its pending work.
export function bindSearch(root, selector, commit, submit) {
  let timer, composing = null
  const cancel = () => { clearTimeout(timer); timer = undefined; composing = null }
  const apply = field => {
    cancel()
    if (root.contains(field)) commit(field.value)
  }
  root.addEventListener('compositionstart', ({target}) => {
    if (!target.matches(selector)) return
    cancel()
    composing = target
  })
  root.addEventListener('compositionend', ({target}) => {
    if (target.matches(selector)) apply(target)
  })
  root.addEventListener('input', event => {
    const field = event.target
    if (!field.matches(selector) || event.isComposing || field === composing) return
    cancel()
    // A paste, a cleared search and a completed Chinese phrase are already complete.
    if (!field.value || event.inputType === 'insertFromPaste' || event.data?.length > 1) apply(field)
    else timer = setTimeout(() => apply(field), 120)
  })
  root.addEventListener('keydown', event => {
    const field = event.target
    if (event.key !== 'Enter' || !field.matches(selector) || event.isComposing ||
        event.keyCode === 229 || field === composing) return
    event.preventDefault()
    apply(field)
    submit?.()
  })
  return cancel
}
