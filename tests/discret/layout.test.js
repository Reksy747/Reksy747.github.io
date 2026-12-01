import { test, expect } from 'bun:test'
import { circleLayout, slotColor } from '../../src/discret/model/layout.js'

test('slotColor gives each of the first 8 slots its own color and then repeats', () => {
  const first = Array.from({ length: 8 }, (_, i) => slotColor(i + 1))
  expect(new Set(first).size).toBe(8)
  expect(slotColor(9)).toBe(slotColor(1))
  expect(slotColor(30)).toBe(slotColor(30 - 8 * 3))
})

test('circleLayout of no nodes is empty', () => {
  expect(circleLayout(0, 400, 40)).toEqual([])
})

test('circleLayout puts a single node in the centre', () => {
  expect(circleLayout(1, 400, 40)).toEqual([{ x: 200, y: 200 }])
})

test('circleLayout spreads 4 nodes apart and inside the margins', () => {
  const pts = circleLayout(4, 400, 40)
  expect(pts).toHaveLength(4)
  expect(new Set(pts.map((p) => `${p.x},${p.y}`)).size).toBe(4)
  for (const p of pts) {
    expect(p.x).toBeGreaterThanOrEqual(40)
    expect(p.x).toBeLessThanOrEqual(360)
    expect(p.y).toBeGreaterThanOrEqual(40)
    expect(p.y).toBeLessThanOrEqual(360)
  }
})

test('circleLayout keeps 30 nodes distinct', () => {
  const pts = circleLayout(30, 520, 50)
  expect(new Set(pts.map((p) => `${p.x},${p.y}`)).size).toBe(30)
})
