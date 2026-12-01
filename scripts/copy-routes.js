// GitHub Pages has no server-side routing: /portfolio/ only answers 200 if the file exists.
// After `vite build`, copy the single-page app's index.html into one folder per address (and to 404.html,
// which Pages serves for any other unknown address), so opening or refreshing any address works.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { PATHS } from '../src/state/url.js'

// '/portfolio/' -> 'portfolio'; the root address is index.html itself
const ROUTES = Object.values(PATHS).filter((p) => p !== '/').map((p) => p.replace(/^\/|\/$/g, ''))

// Returns the files written, relative to distDir and sorted. Safe to run again: files are overwritten, folders never nest.
export function copyRoutes(distDir) {
  const index = join(distDir, 'index.html')
  if (!existsSync(index)) throw new Error(`copy-routes: ${index} not found (index.html is missing). Run "vite build" first.`)
  const written = []
  for (const route of ROUTES) {
    mkdirSync(join(distDir, route), { recursive: true })
    copyFileSync(index, join(distDir, route, 'index.html'))
    written.push(`${route}/index.html`)
  }
  copyFileSync(index, join(distDir, '404.html'))
  written.push('404.html')
  return written.sort()
}

if (import.meta.main) {
  for (const f of copyRoutes('dist')) console.log(`dist/${f}`)
}
