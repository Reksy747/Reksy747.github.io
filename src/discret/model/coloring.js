// Graph coloring: each color is one exam slot, and neighbouring courses (shared student) must differ.
// Colors are 0-based here; the schedule shows them 1-based.

export const EXACT_LIMIT = 16

// type Step = { node: number, color: number, blocked: number[] }
//   blocked = colors already used by this node's colored neighbours, ascending, no duplicates

export function isValidColoring(graph, colors) {
  if (!Array.isArray(colors) || colors.length !== graph.nodes.length) return false
  if (!colors.every((c) => Number.isInteger(c) && c >= 0)) return false
  return graph.edges.every(([i, j]) => colors[i] !== colors[j])
}

// Order used by both algorithms: highest degree first; ties by course name, then by index.
function degreeOrder(graph) {
  return graph.nodes
    .map((_, i) => i)
    .sort((a, b) => graph.degree[b] - graph.degree[a] || graph.nodes[a].localeCompare(graph.nodes[b], 'id') || a - b)
}

export function welshPowell(graph) {
  const colors = Array(graph.nodes.length).fill(-1)
  const steps = []
  for (const node of degreeOrder(graph)) {
    const blocked = [...new Set(graph.adj[node].map((m) => colors[m]).filter((c) => c >= 0))].sort((a, b) => a - b)
    let color = 0
    while (blocked.includes(color)) color++
    colors[node] = color
    steps.push({ node, color, blocked })
  }
  return { colors, steps, slots: colors.length ? Math.max(...colors) + 1 : 0 }
}

// Minimum coloring by backtracking, only for small graphs. Tries k = 1, 2, ... up to the Welsh-Powell count.
export function exactChromatic(graph) {
  const n = graph.nodes.length
  if (n > EXACT_LIMIT) return null
  if (n === 0) return { slots: 0, colors: [] }

  const order = degreeOrder(graph)
  const upper = welshPowell(graph).slots

  for (let k = 1; k <= upper; k++) {
    const colors = Array(n).fill(-1)
    // a new color may only be the next unused one: this removes mirror-image duplicates of the same coloring
    const place = (pos, used) => {
      if (pos === n) return true
      const node = order[pos]
      for (let c = 0; c <= Math.min(k - 1, used); c++) {
        if (graph.adj[node].some((m) => colors[m] === c)) continue
        colors[node] = c
        if (place(pos + 1, Math.max(used, c + 1))) return true
        colors[node] = -1
      }
      return false
    }
    if (place(0, 0)) return { slots: k, colors }
  }
  return null // unreachable: Welsh-Powell is itself a coloring with `upper` colors
}
