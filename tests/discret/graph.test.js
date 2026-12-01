import { test, expect } from 'bun:test'
import { buildGraph, normalizeName } from '../../src/discret/model/graph.js'

test('normalizeName trims, collapses inner spaces and ignores case', () => {
  expect(normalizeName('  Budi   Santoso ')).toBe('budi santoso')
})

test('buildGraph links courses that share a student', () => {
  const g = buildGraph([
    { name: 'A', students: ['Budi', 'Ani'] },
    { name: 'B', students: ['Ani'] },
    { name: 'C', students: ['Citra'] },
  ])
  expect(g.nodes).toEqual(['A', 'B', 'C'])
  expect(g.edges).toEqual([[0, 1]])
  expect(g.degree).toEqual([1, 1, 0])
  expect(g.adj).toEqual([[1], [0], []])
})

test('buildGraph matches students ignoring case and spacing', () => {
  const g = buildGraph([
    { name: 'A', students: ['Budi Santoso'] },
    { name: 'B', students: [' budi  santoso '] },
  ])
  expect(g.edges).toEqual([[0, 1]])
})

test('buildGraph ignores a student listed twice in one course', () => {
  const twice = buildGraph([
    { name: 'A', students: ['Ani', 'ani'] },
    { name: 'B', students: ['Ani'] },
  ])
  expect(twice.edges).toEqual([[0, 1]])
  expect(twice.degree).toEqual([1, 1])
  expect(buildGraph([{ name: 'A', students: ['Ani', 'Ani'] }]).edges).toEqual([])
})

test('three courses sharing one student make a triangle', () => {
  const g = buildGraph([
    { name: 'A', students: ['Ani'] },
    { name: 'B', students: ['Ani'] },
    { name: 'C', students: ['Ani'] },
  ])
  expect(g.edges).toEqual([[0, 1], [0, 2], [1, 2]])
})

test('zero courses give an empty graph', () => {
  expect(buildGraph([])).toEqual({ nodes: [], edges: [], adj: [], degree: [] })
})
