import { WebGLRenderer } from 'three'
// Ask for the context once. Unsupported devices go directly to the local
// illustration instead of creating a second context while handling the failure.
export function createRenderer(options = {}) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { ...options, alpha: true, premultipliedAlpha: true })
  if (!context) throw new Error('此设备无法启用 WebGL 2')
  return new WebGLRenderer({ ...options, canvas, context })
}
