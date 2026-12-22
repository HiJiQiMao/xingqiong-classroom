// Use the same instrument coordinates on the main and paired canvases.
export function bindHandle(canvas, getMapping, value, input) {
  let drag = null
  canvas.onpointerdown = (e) => {
    const mapping = getMapping()
    if (!mapping || drag || e.button !== 0) return
    const [px, py] = mapping.coord(e)
    const { hx, hy, convert } = mapping
    if (Math.hypot(px - hx, py - hy) > Math.max(54, 20000 / canvas.clientWidth)) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, px, py, x: value(), hx, hy, convert }
    canvas.classList.add('dragging')
  }
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const [px, py] = getMapping().coord(e)
    const a = drag.hx + px - drag.px,
      b = drag.hy + py - drag.py
    if (drag.convert) input(drag.convert(a, b))
    else input(drag.x + (px - drag.px) / 14)
  }
  canvas.onlostpointercapture = () => {
    drag = null
    canvas.classList.remove('dragging')
  }
}
