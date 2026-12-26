// Store marks in page coordinates, never in device pixels. A resize or a move to
// a projector can then replay the same drawing without scaling a bitmap.
export function pointInRect(x, y, rect) {
  const clamp = n => Math.max(0, Math.min(1, n))
  return [clamp((x - rect.left) / Math.max(1, rect.width)), clamp((y - rect.top) / Math.max(1, rect.height))]
}

export function containRect(width, height, aspect) {
  if (!Number.isFinite(aspect) || aspect <= 0) return {x:0, y:0, width, height}
  const w = Math.min(width, height * aspect), h = w / aspect
  return { x:(width - w) / 2, y:(height - h) / 2, width:w, height:h }
}

export function inkStack() {
  const strokes = [], undone = []
  let start = 0
  function add(line) {
    if (line.type === 'clear' && start === strokes.length) return
    strokes.push(line)
    if (line.type === 'clear') start = strokes.length
    undone.length = 0
  }
  return {
    add,
    clear: () => add({type:'clear'}),
    undo() {
      if (!strokes.length) return
      const line = strokes.pop()
      undone.push(line)
      if (line.type === 'clear') {
        start = strokes.length
        while (start && strokes[start - 1].type !== 'clear') start--
      }
    },
    redo() {
      if (!undone.length) return
      const line = undone.pop()
      strokes.push(line)
      if (line.type === 'clear') start = strokes.length
    },
    visit(fn) { for (let i = start; i < strokes.length; i++) fn(strokes[i]) },
    get empty() { return start === strokes.length },
    get canUndo() { return !!strokes.length },
    get canRedo() { return !!undone.length },
  }
}

// The paint area is always a transparent layer. Erasing must never erase the
// underlying PDF, diagram, 3D pixels, or a saved annotation in the old reader.
export function paintStroke(g, line, rect) {
  const { type, color, points, weight } = line
  if (!points.length || !rect.width || !rect.height) return
  const px = ([x,y]) => [rect.x + x * rect.width, rect.y + y * rect.height]
  const [x0,y0] = px(points[0]), [x1,y1] = px(points[points.length-1])
  g.save()
  const width = Math.max(1, weight * Math.min(rect.width, rect.height))
  g.lineCap = g.lineJoin = 'round'
  g.strokeStyle = g.fillStyle = color
  g.lineWidth = width
  g.globalCompositeOperation = type === 'erase' ? 'destination-out' : 'source-over'
  if (type === 'highlight') g.globalAlpha = .32
  g.beginPath()
  if (points.length === 1 || (points.length === 2 && x0 === x1 && y0 === y1)) {
    g.arc(x0, y0, width/2, 0, Math.PI*2)
    g.fill()
  } else if (type === 'arrow') {
    const length = Math.hypot(x1-x0, y1-y0)
    const ux=(x1-x0)/length, uy=(y1-y0)/length
    const head = Math.min(length*.55, width*5.4)
    const hx=x1-head*ux, hy=y1-head*uy
    g.moveTo(x0,y0); g.lineTo(hx+.22*head*ux,hy+.22*head*uy); g.stroke()
    g.beginPath(); g.moveTo(x1,y1); g.lineTo(hx-head*.46*uy,hy+head*.46*ux)
    g.lineTo(hx+.15*head*ux,hy+.15*head*uy); g.lineTo(hx+head*.46*uy,hy-head*.46*ux)
    g.closePath();g.fill()
  } else {
    g.moveTo(x0,y0)
    for (let i=1; i<points.length-1; i++) {
      const [x,y]=px(points[i]), [a,b]=px(points[i+1])
      g.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2)
    }
    g.lineTo(x1,y1); g.stroke()
  }
  g.restore()
}

export function paintPointer(g, type, point, rect, color) {
  if (!point) return
  const x=rect.x + point[0]*rect.width, y=rect.y + point[1]*rect.height
  const radius=Math.min(rect.width,rect.height) * (type === 'spot' ? .205 : .016)
  if (radius <= 0) return
  g.save()
  if (type === 'spot') {
    const mask=g.createRadialGradient(x,y,radius*.8,x,y,radius*1.12)
    mask.addColorStop(0,'rgba(9,21,42,0)');mask.addColorStop(1,'rgba(9,21,42,.6)')
    g.fillStyle=mask;g.fillRect(0,0,g.canvas.width,g.canvas.height)
    g.strokeStyle='#ffffffcf';g.lineWidth=Math.max(1,radius*.012)
  } else {
    g.shadowBlur=radius*1.6;g.shadowColor=color;g.fillStyle=color
    g.beginPath();g.arc(x,y,radius*1.12,0,Math.PI*2);g.fill();g.shadowBlur=0
    g.strokeStyle='white';g.lineWidth=Math.max(1.5,radius*.22)
  }
  g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.stroke()
  g.restore()
}
