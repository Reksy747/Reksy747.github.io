import { SECTIONS } from '../data/portfolio.js'

// One site, one view per path. The #hash still picks a section inside a view.
export const MODES = ['terminal', 'gui', 'resume', 'discret']
export const PATHS = { terminal: '/', gui: '/portfolio/', resume: '/resume/', discret: '/model-diskrit-tugas/' }

// '/Portfolio/' and '/portfolio' both become '/portfolio'; the root stays '/'
const norm = (p) => ((p || '').toLowerCase().replace(/\/+$/, '') || '/')
const BY_PATH = new Map(MODES.map((m) => [norm(PATHS[m]), m]))

export function parseLocation(pathname, search, hash) {
  const p = norm(pathname)
  let mode = BY_PATH.get(p) ?? 'terminal'
  if (p === '/') {
    // old links looked like /?mode=gui; honoured on the root path only, first value wins
    const old = new URLSearchParams(search).get('mode')
    if (MODES.includes(old)) mode = old
  }
  const s = (hash || '').replace(/^#/, '')
  return { mode, section: SECTIONS.includes(s) ? s : null }
}

export function buildLocation(mode, section) {
  return (Object.hasOwn(PATHS, mode) ? PATHS[mode] : '/') + (section ? `#${section}` : '')
}
