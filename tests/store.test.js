import { test, expect } from 'bun:test'
import { store, setMode, setSection, setTheme, setGuiTheme, loadPersisted, savePersisted, initStore, startUrlSync } from '../src/state/store.js'

const fakeStorage = (init = {}) => {
  const d = { ...init }
  return { getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v) }, d }
}
const throwing = { getItem() { throw new Error('no') }, setItem() { throw new Error('no') } }

test('invalid JSON keeps defaults', () => {
  loadPersisted(fakeStorage({ 'reksy-portfolio': '{nope' }))
  expect(store.theme).toBe('ink')
  expect(store.todos).toEqual([])
})
test('throwing storage keeps defaults and save does not throw', () => {
  loadPersisted(throwing)
  expect(store.theme).toBe('ink')
  expect(() => savePersisted(throwing)).not.toThrow()
})
test('save then load restores theme and todos', () => {
  const s = fakeStorage()
  setTheme('paper')
  store.todos.push({ text: 'a', done: true })
  savePersisted(s)
  store.theme = 'ink'
  store.todos.length = 0
  loadPersisted(s)
  expect(store.theme).toBe('paper')
  expect(store.todos).toEqual([{ text: 'a', done: true }])
  expect(Object.keys(JSON.parse(s.d['reksy-portfolio'])).sort()).toEqual(['guiTheme', 'theme', 'todos'])
})

test('setGuiTheme accepts only dark and light', () => {
  store.guiTheme = 'dark'
  setGuiTheme('light')
  expect(store.guiTheme).toBe('light')
  for (const bad of ['__proto__', 5, 'ink', null, undefined, 'constructor']) setGuiTheme(bad)
  expect(store.guiTheme).toBe('light')
  setGuiTheme('dark')
  expect(store.guiTheme).toBe('dark')
})
test('guiTheme persists and invalid persisted values are ignored', () => {
  const s = fakeStorage()
  store.guiTheme = 'light'
  savePersisted(s)
  store.guiTheme = 'dark'
  loadPersisted(s)
  expect(store.guiTheme).toBe('light')
  for (const bad of ['"__proto__"', '5', '{"x":1}', '[1]']) {
    loadPersisted(fakeStorage({ 'reksy-portfolio': `{"guiTheme":${bad}}` }))
    expect(store.guiTheme).toBe('light')
  }
  store.guiTheme = 'dark'
})
test('terminal lines survive mode switches', () => {
  store.terminal.lines.push({ type: 'in', text: 'help' })
  setMode('terminal'); setMode('gui'); setMode('terminal')
  expect(store.terminal.lines).toEqual([{ type: 'in', text: 'help' }])
})
// a window whose replaceState really updates its location, like a browser
function makeWin(pathname, search = '', hash = '') {
  const calls = []
  const listeners = {}
  const win = {
    location: { pathname, search, hash },
    history: {
      replaceState: (_a, _b, url) => {
        calls.push(url)
        const h = url.indexOf('#')
        win.location.hash = h < 0 ? '' : url.slice(h)
        win.location.search = ''
        win.location.pathname = h < 0 ? url : url.slice(0, h)
      },
    },
    addEventListener: (n, f) => { listeners[n] = f },
  }
  return { win, calls, listeners }
}

test('initStore reads the path and hash', () => {
  const { win } = makeWin('/portfolio/', '', '#skills')
  initStore(win)
  expect(store.mode).toBe('gui')
  expect(store.section).toBe('skills')
})

test('startUrlSync writes path-based urls and handles popstate', () => {
  const { win, calls, listeners } = makeWin('/portfolio/', '', '#skills')
  initStore(win)
  startUrlSync(win)
  expect(calls).toEqual([]) // already clean: nothing to rewrite
  setSection('about')
  return Promise.resolve().then(() => {
    expect(calls.at(-1)).toBe('/portfolio/#about')
    setMode('terminal') // the terminal lives at the root, so the path changes with the view
  }).then(() => {
    expect(calls.at(-1)).toBe('/#about')
    setSection(null)
  }).then(() => {
    expect(calls.at(-1)).toBe('/')
    win.location.pathname = '/'; win.location.hash = '#contact'
    listeners.popstate()
    expect(store.mode).toBe('terminal')
    expect(store.section).toBe('contact')
  })
})

test('an old ?mode= link opens the right view and is rewritten to its path', () => {
  const { win, calls } = makeWin('/', '?mode=gui', '#skills')
  initStore(win)
  startUrlSync(win)
  expect(store.mode).toBe('gui')
  expect(store.section).toBe('skills')
  expect(calls[0]).toBe('/portfolio/#skills')
})

test('an unknown path shows the terminal and is rewritten to /', () => {
  const { win, calls } = makeWin('/nope', '', '')
  initStore(win)
  startUrlSync(win)
  expect(store.mode).toBe('terminal')
  expect(calls[0]).toBe('/')
})

test('the assignment view is reachable at its own path', () => {
  const { win, calls } = makeWin('/model-diskrit-tugas/', '', '')
  initStore(win)
  startUrlSync(win)
  expect(store.mode).toBe('discret')
  expect(calls).toEqual([])
})

test('loadPersisted keeps only well-formed todos', () => {
  store.todos = []
  loadPersisted(fakeStorage({ 'reksy-portfolio': '{"todos":[null,1,{"text":"ok","done":1},{"text":5}]}' }))
  expect(store.todos).toEqual([{ text: 'ok', done: true }])
})
