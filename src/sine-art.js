const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const tau = Math.PI * 2
let instance = 0

export function sineArt() {
  // Use the same angle and ordinate for the radius, its projection and the point on the graph.
  const id = 'unit-circle-' + ++instance
  const r = 48,
    origin = 138,
    period = 168,
    angle = tau / 8
  const x = 72 + r * Math.cos(angle),
    y = 79 - r * Math.sin(angle)
  const projected = origin + (period * angle) / tau
  const curve =
    'M' +
    repeat(106, (i) => `${origin + i * 2} ${(79 - r * Math.sin(((i * 2) / period) * tau)).toFixed(2)} `)
  const pin = (cx) => `<g transform="translate(${cx} ${y})">
    <circle r="17" fill="url(#${id}-aura)"/>
    <circle r="6.8" stroke="#ffd478" stroke-opacity=".48"/>
    <circle r="4.1" fill="url(#${id}-gold)" stroke="#fff1ae"/>
    <circle r="1.35" cx="-1" cy="-1" fill="white"/>
  </g>`
  return `<svg class="sine-art" aria-hidden="true" focusable="false" viewBox="0 0 350 158" fill="none">
    <defs>
      <radialGradient id="${id}-grid"><stop offset=".34" stop-color="#b0bbff" stop-opacity=".41"/><stop offset="1" stop-color="#8d83ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-floor" gradientUnits="userSpaceOnUse" cx="176" cy="120" r="162" gradientTransform="translate(0 90) scale(1 .25)"><stop stop-color="#99acff" stop-opacity=".53"/><stop offset="1" stop-color="#8d83ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-aura"><stop stop-color="#ffac27" stop-opacity=".95"/><stop offset="1" stop-color="#ff8610" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-gold" cx=".3" cy=".25" r=".83"><stop stop-color="#fffffa"/><stop offset=".48" stop-color="#ffdc78"/><stop offset="1" stop-color="#f3972f"/></radialGradient>
      <radialGradient id="${id}-glass" cx=".36" cy=".25" r=".8"><stop stop-color="#84ecff" stop-opacity=".38"/><stop offset=".57" stop-color="#4780ff" stop-opacity=".16"/><stop offset=".87" stop-color="#7158ff" stop-opacity=".42"/><stop offset="1" stop-color="#80e7ff" stop-opacity=".62"/></radialGradient>
      <linearGradient id="${id}-rim" x2=".76" y2="1"><stop stop-color="white"/><stop offset=".25" stop-color="#73e2ff"/><stop offset=".61" stop-color="#8582ff"/><stop offset=".88" stop-color="#dcbfff"/><stop offset="1" stop-color="white"/></linearGradient>
      <linearGradient id="${id}-wave"><stop stop-color="#65b6ff"/><stop offset=".22" stop-color="#f6ffff"/><stop offset=".52" stop-color="#4ae8ff"/><stop offset=".8" stop-color="#a4acff"/><stop offset="1" stop-color="#b49fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="${id}-axis"><stop stop-color="#a4c0ff" stop-opacity="0"/><stop offset=".32" stop-color="#a2d9ff"/><stop offset=".74" stop-color="#a6c1ff"/><stop offset="1" stop-color="#9f8cff" stop-opacity="0"/></linearGradient>
      <filter id="${id}-bloom" x="-.4" y="-.45" width="1.8" height="1.9"><feGaussianBlur stdDeviation="4"/></filter>
      <path id="${id}-curve" d="${curve}"/>
    </defs>
    <path d="${repeat(9, (i) => `M3 ${15 + i * 16}h360 `)}${repeat(24, (i) => `M${10 + i * 16} 1v154 `)}" stroke="url(#${id}-grid)" stroke-width=".6"/>
    <path d="${repeat(25, (i) => `M${175 + (i - 12) * 10} 95L${175 + (i - 12) * 23} 162 `)}M-55 99H390M-55 105H390M-55 114H390M-55 128H390M-55 148H390" stroke="url(#${id}-floor)" stroke-width=".85"/>
    <path d="M18 31H346M18 127H346" stroke="url(#${id}-axis)" stroke-opacity=".36" stroke-dasharray="3 4"/>
    <path d="M3 79H348M72 17V141M138 12V142M135 18L138 12L141 18${repeat(9, (i) => ` M${138 + i * 21} 76v6`)}" stroke="url(#${id}-axis)" stroke-width="1"/>
    <circle cx="72" cy="79" r="48" stroke="#5eacff" stroke-width="7" filter="url(#${id}-bloom)"/>
    <circle cx="72" cy="79" r="48" fill="url(#${id}-glass)" stroke="url(#${id}-rim)" stroke-width="2.4"/>
    <path d="M32 62A43 43 0 0 1 82 37M109 100A43 43 0 0 1 69 122" stroke="#dcffff" stroke-opacity=".45" stroke-linecap="round"/>
    <path d="M72 17V141M15 79H129M69 55H75M69 103H75M48 76V82M96 76V82" stroke="#b3eaff" stroke-opacity=".45" stroke-width=".9"/>
    <path d="M72 79L${x} ${y}V79Z" fill="#ffe4b6" fill-opacity=".16"/>
    <path d="M${x - 5} 79v-5h5" stroke="#ffde8c" stroke-width=".8"/>
    <path d="M72 79L${x} ${y}M89 79A17 17 0 0 0 ${72 + 17 * Math.cos(angle)} ${79 - 17 * Math.sin(angle)}" stroke="#ffe496" stroke-width="1.7"/>
    <path d="M${x} ${y}V79M${projected} ${y}V79" stroke="#ffe296" stroke-opacity=".74" stroke-width="1.35"/>
    <path class="sine-project" d="M${x} ${y}H${projected}" stroke="#ffe291" stroke-width="1.7" stroke-dasharray="3 4" stroke-linecap="round"/>
    <circle cx="72" cy="79" r="2.8" fill="#f6faff"/>
    <use href="#${id}-curve" stroke="url(#${id}-wave)" stroke-width="9" stroke-opacity=".78" filter="url(#${id}-bloom)"/>
    <use href="#${id}-curve" stroke="url(#${id}-wave)" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>
    <use href="#${id}-curve" stroke="#e5ffff" stroke-opacity=".43" stroke-width="1" stroke-dasharray="281 180"/>
    ${pin(x)}${pin(projected)}
  </svg>`
}
