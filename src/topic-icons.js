// Small, original subject illustrations. All strokes stay vector-sharp on projectors.
const motifs = [
  [
    '#56bdff',
    '#0666ef',
    '#1b49d0',
    `<path d="M8 25H44 M12 10V42" opacity=".42"/><path d="M6 28C11 28 13 12 19 12C26 12 26 39 33 39C39 39 40 23 46 23" stroke-width="3.4"/><circle cx="19" cy="12" r="3.5" fill="#fff"/>`,
  ],
  [
    '#50e2c6',
    '#08baa5',
    '#037e95',
    `<path fill="#d2fffcb8" d="m26 7 16 9-16 9-16-9Z"/><path fill="#bffff651" d="m10 16 16 9v19l-16-9Z"/><path d="m42 16-16 9v19l16-9Z"/>`,
  ],
  [
    '#ffcc67',
    '#ff8c26',
    '#ed572a',
    `<path d="M7 15c18 0 28 7 34 25" stroke-dasharray="2 5" stroke-width="2.4"/><path d="M7 40h37" opacity=".65"/><circle cx="27" cy="21" fill="white" r="6"/><path d="m10 25 6 0m-8 5h4"/>`,
  ],
  [
    '#cb9fff',
    '#995eee',
    '#6c35cf',
    `<path d="M19 10h14M22 10v11l-9 15q-3 6 4 6h18q7 0 4-6l-9-15V10" stroke-width="2.7"/><path d="M18 30q5-3 10 0t6 0l5 9-4 3H16l-3-3z" fill="#fff9"/><circle cx="24" cy="34" fill="white" r="1.8"/>`,
  ],
  [
    '#8396ff',
    '#555de1',
    '#2b339d',
    `<circle cx="26" cy="26" r="13" fill="#e7faff9c"/><ellipse cx="26" cy="26" rx="23" ry="5.5" transform="rotate(-28 26 26)"/><path d="M12 9v7M9 12h6m24 23v6m-3-3h6"/>`,
  ],
]
export function topicIcon(n, prefix = 'subject') {
  const [top, mid, base, paths] = motifs[n],
    id = prefix + n
  return `<svg class="subject-art" viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="${top}"/><stop offset=".58" stop-color="${mid}"/><stop offset="1" stop-color="${base}"/></linearGradient></defs><rect x="1" y="1" width="50" height="50" rx="14" fill="url(#${id})"/><g fill="none" stroke="white" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${paths}</g></svg>`
}
