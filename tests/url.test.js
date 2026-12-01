import { test, expect } from 'bun:test'
import { MODES, PATHS, parseLocation, buildLocation } from '../src/state/url.js'
import { SECTIONS } from '../src/data/portfolio.js'

test('the four views and their paths', () => {
  expect(MODES).toEqual(['terminal', 'gui', 'resume', 'discret'])
  expect(PATHS).toEqual({ terminal: '/', gui: '/portfolio/', resume: '/resume/', discret: '/model-diskrit-tugas/' })
})

test('path selects the view, ignoring a trailing slash and letter case', () => {
  expect(parseLocation('/', '', '').mode).toBe('terminal')
  for (const p of ['/portfolio/', '/portfolio', '/PORTFOLIO/']) expect(parseLocation(p, '', '').mode).toBe('gui')
  expect(parseLocation('/resume', '', '').mode).toBe('resume')
  expect(parseLocation('/model-diskrit-tugas/', '', '').mode).toBe('discret')
})

test('unknown paths fall back to the terminal', () => {
  for (const p of ['/nope', '/portfolio/extra', '//', '/model-diskrit-tugas/x/y', '']) {
    expect(parseLocation(p, '', '')).toEqual({ mode: 'terminal', section: null })
  }
})

test('old ?mode= links still work, but only on the root path', () => {
  expect(parseLocation('/', '?mode=gui', '').mode).toBe('gui')
  expect(parseLocation('/', '?mode=resume', '#skills')).toEqual({ mode: 'resume', section: 'skills' })
  expect(parseLocation('/', '?mode=garbage', '').mode).toBe('terminal')
  expect(parseLocation('/', '?mode=terminal&mode=gui', '').mode).toBe('terminal') // first value wins
  expect(parseLocation('/', '?mode=discret', '').mode).toBe('discret')
  expect(parseLocation('/portfolio/', '?mode=resume', '').mode).toBe('gui') // the path wins
})

test('section comes from a known #hash only', () => {
  expect(parseLocation('/portfolio/', '', '#experience').section).toBe('experience')
  expect(parseLocation('/portfolio/', '', '#nonsense').section).toBeNull()
  expect(parseLocation('/portfolio/', '', '').section).toBeNull()
})

test('buildLocation writes a path plus the section, never ?mode=', () => {
  expect(buildLocation('terminal', null)).toBe('/')
  expect(buildLocation('gui', 'skills')).toBe('/portfolio/#skills')
  expect(buildLocation('resume', null)).toBe('/resume/')
  expect(buildLocation('discret', null)).toBe('/model-diskrit-tugas/')
  expect(buildLocation('bogus', null)).toBe('/')
})

test('round trip', () => {
  for (const mode of MODES)
    for (const section of [null, ...SECTIONS]) {
      const loc = buildLocation(mode, section)
      const i = loc.indexOf('#')
      const path = i < 0 ? loc : loc.slice(0, i)
      const hash = i < 0 ? '' : loc.slice(i)
      expect(parseLocation(path, '', hash)).toEqual({ mode, section })
    }
})
