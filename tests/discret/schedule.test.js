import { test, expect } from 'bun:test'
import { fromEdges } from './helpers.js'
import { solve, toSlots } from '../../src/discret/model/schedule.js'
import { SAMPLE_COURSES } from '../../src/discret/data/sample.js'

test('toSlots groups courses by color with 1-based slot numbers', () => {
  const g = fromEdges(4, [[0, 1], [2, 3]])
  expect(toSlots(g, [0, 1, 1, 0])).toEqual([
    { slot: 1, courses: ['v0', 'v3'] },
    { slot: 2, courses: ['v1', 'v2'] },
  ])
})

test('solve on the sample data is valid, exact and complete', () => {
  const r = solve(SAMPLE_COURSES)
  expect(r.valid).toBe(true)
  expect(r.exact).not.toBeNull()
  expect(r.minimumIsExact).toBe(true)
  expect(r.minimum).toBeGreaterThanOrEqual(3)
  expect(r.minimum).toBeLessThanOrEqual(4)
  expect(r.exact.slots).toBe(r.minimum)
  expect(r.schedule.map((s) => s.slot)).toEqual(Array.from({ length: r.minimum }, (_, i) => i + 1))
  const all = r.schedule.flatMap((s) => s.courses).sort()
  expect(all).toEqual(SAMPLE_COURSES.map((c) => c.name).sort()) // every course exactly once
})

test('solve never puts conflicting courses in the same slot', () => {
  const r = solve(SAMPLE_COURSES)
  const slotOf = new Map(r.schedule.flatMap((s) => s.courses.map((c) => [c, s.slot])))
  for (const [i, j] of r.graph.edges) expect(slotOf.get(r.graph.nodes[i])).not.toBe(slotOf.get(r.graph.nodes[j]))
})

test('solve with more than 16 courses skips the exact search and says so', () => {
  const chain = Array.from({ length: 17 }, (_, i) => ({
    name: `M${i}`,
    students: [`s${i}`, `s${i + 1}`], // consecutive courses share one student
  }))
  const r = solve(chain)
  expect(r.exact).toBeNull()
  expect(r.minimumIsExact).toBe(false)
  expect(r.valid).toBe(true)
  expect(r.minimum).toBe(r.wp.slots)
})
