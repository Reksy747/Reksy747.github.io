import { buildGraph } from './graph.js'
import { welshPowell, exactChromatic, isValidColoring } from './coloring.js'

// type Slot = { slot: number, courses: string[] }   slot is 1-based; courses keep the input order
export function toSlots(graph, colors) {
  const groups = new Map()
  graph.nodes.forEach((name, i) => {
    if (!groups.has(colors[i])) groups.set(colors[i], [])
    groups.get(colors[i]).push(name)
  })
  return [...groups.keys()].sort((a, b) => a - b).map((color, k) => ({ slot: k + 1, courses: groups.get(color) }))
}

// Runs the whole model: graph, Welsh-Powell, exact search (small inputs only) and the final schedule.
// The schedule uses the exact coloring when there is one, otherwise the Welsh-Powell coloring.
export function solve(courses) {
  const graph = buildGraph(courses)
  const wp = welshPowell(graph)
  const exact = exactChromatic(graph)
  const used = exact ? exact.colors : wp.colors
  return {
    graph,
    wp,
    exact,
    schedule: toSlots(graph, used),
    minimum: exact ? exact.slots : wp.slots,
    minimumIsExact: exact !== null,
    valid: isValidColoring(graph, used),
  }
}
