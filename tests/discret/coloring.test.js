import { test, expect } from 'bun:test'
import { fromEdges } from './helpers.js'
import { EXACT_LIMIT, isValidColoring, welshPowell, exactChromatic } from '../../src/discret/model/coloring.js'

const triangle = () => fromEdges(3, [[0, 1], [0, 2], [1, 2]])
const k23 = () => fromEdges(5, [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4]])
const c5 = () => fromEdges(5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]])
const k4 = () => fromEdges(4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]])
const c5PlusK4 = () => fromEdges(9, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 6], [5, 7], [5, 8], [6, 7], [6, 8], [7, 8]])
const path = (n) => fromEdges(n, Array.from({ length: n - 1 }, (_, i) => [i, i + 1]))

test('EXACT_LIMIT is 16', () => {
  expect(EXACT_LIMIT).toBe(16)
})

test('isValidColoring accepts a proper coloring and rejects bad ones', () => {
  expect(isValidColoring(triangle(), [0, 1, 2])).toBe(true)
  expect(isValidColoring(triangle(), [0, 0, 1])).toBe(false) // two neighbours share a color
  expect(isValidColoring(triangle(), [0, 1])).toBe(false) // wrong length
  expect(isValidColoring(triangle(), [0, 1, -1])).toBe(false)
  expect(isValidColoring(triangle(), [0, 1, 1.5])).toBe(false)
  expect(isValidColoring(fromEdges(0, []), [])).toBe(true)
})

test('welshPowell colors a triangle with 3 slots', () => {
  const r = welshPowell(triangle())
  expect(r.slots).toBe(3)
  expect(isValidColoring(triangle(), r.colors)).toBe(true)
})

test('welshPowell: no edges needs 1 slot, no nodes needs 0', () => {
  expect(welshPowell(fromEdges(3, [])).slots).toBe(1)
  expect(welshPowell(fromEdges(0, []))).toEqual({ colors: [], steps: [], slots: 0 })
})

test('welshPowell steps follow the processing order and describe each choice', () => {
  const star = fromEdges(4, [[0, 1], [1, 2], [1, 3]])
  const r = welshPowell(star)
  expect(r.steps).toHaveLength(4)
  expect(r.steps[0].node).toBe(1) // highest degree goes first
  r.steps.forEach((s) => expect(s.color).toBe(r.colors[s.node]))
  r.steps.forEach((s) => expect(s.blocked).toEqual([...new Set(s.blocked)].sort((a, b) => a - b)))
  expect(welshPowell(triangle()).steps).toEqual([
    { node: 0, color: 0, blocked: [] },
    { node: 1, color: 1, blocked: [0] },
    { node: 2, color: 2, blocked: [0, 1] },
  ])
})

test('welshPowell breaks degree ties by name, then by index', () => {
  const r = welshPowell(fromEdges(4, [[0, 1], [2, 3]]))
  expect(r.steps.map((s) => s.node)).toEqual([0, 1, 2, 3])
})

test('exactChromatic finds the minimum on known graphs', () => {
  expect(exactChromatic(triangle()).slots).toBe(3)
  expect(exactChromatic(k23()).slots).toBe(2)
  expect(exactChromatic(c5()).slots).toBe(3)
  expect(exactChromatic(k4()).slots).toBe(4)
  expect(exactChromatic(fromEdges(3, [])).slots).toBe(1)
  expect(exactChromatic(fromEdges(0, []))).toEqual({ slots: 0, colors: [] })
})

test('exactChromatic colorings are valid', () => {
  for (const g of [triangle(), k23(), c5(), k4(), c5PlusK4()]) {
    const r = exactChromatic(g)
    expect(isValidColoring(g, r.colors)).toBe(true)
    expect(Math.max(...r.colors) + 1).toBe(r.slots)
  }
})

test('exactChromatic gives up above the limit', () => {
  expect(exactChromatic(path(EXACT_LIMIT + 1))).toBeNull()
  expect(exactChromatic(path(EXACT_LIMIT)).slots).toBe(2)
})

test('exact is never worse than welshPowell, and both are valid', () => {
  const g = c5PlusK4()
  const wp = welshPowell(g)
  const ex = exactChromatic(g)
  expect(isValidColoring(g, wp.colors)).toBe(true)
  expect(ex.slots).toBeLessThanOrEqual(wp.slots)
  expect(ex.slots).toBe(4)
})
