import { test, expect } from 'bun:test'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { copyRoutes } from '../scripts/copy-routes.js'

// a stand-in for the folder `vite build` produces
function fakeDist(html = 'X') {
  const dir = mkdtempSync(join(tmpdir(), 'dist-'))
  writeFileSync(join(dir, 'index.html'), html)
  return dir
}

test('copies index.html to every route folder and to 404.html', () => {
  const dir = fakeDist('<html>app</html>')
  try {
    expect(copyRoutes(dir)).toEqual(['404.html', 'model-diskrit-tugas/index.html', 'portfolio/index.html', 'resume/index.html'])
    for (const f of ['404.html', 'model-diskrit-tugas/index.html', 'portfolio/index.html', 'resume/index.html']) {
      expect(readFileSync(join(dir, f), 'utf8')).toBe('<html>app</html>')
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('running it twice gives the same result and does not nest folders', () => {
  const dir = fakeDist()
  try {
    const first = copyRoutes(dir)
    expect(copyRoutes(dir)).toEqual(first)
    expect(existsSync(join(dir, 'model-diskrit-tugas', 'model-diskrit-tugas'))).toBe(false)
    expect(existsSync(join(dir, 'portfolio', 'portfolio'))).toBe(false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('refreshes a stale copy with the new build', () => {
  const dir = fakeDist('old')
  try {
    copyRoutes(dir)
    writeFileSync(join(dir, 'index.html'), 'new')
    copyRoutes(dir)
    expect(readFileSync(join(dir, 'portfolio', 'index.html'), 'utf8')).toBe('new')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('fails with a clear message when the build has no index.html', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dist-'))
  mkdirSync(join(dir, 'assets'))
  try {
    expect(() => copyRoutes(dir)).toThrow(/index\.html/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
