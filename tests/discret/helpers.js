// Builds a Graph (see src/model/graph.js) straight from an edge list, for tests that do not need courses.
export function fromEdges(n, edges) {
  const adj = Array.from({ length: n }, () => [])
  const key = new Set()
  const sorted = []
  for (const [a, b] of edges) {
    const [i, j] = a < b ? [a, b] : [b, a]
    if (i === j || key.has(`${i},${j}`)) continue
    key.add(`${i},${j}`)
    sorted.push([i, j])
    adj[i].push(j)
    adj[j].push(i)
  }
  sorted.sort((p, q) => p[0] - q[0] || p[1] - q[1])
  adj.forEach((a) => a.sort((p, q) => p - q))
  return { nodes: Array.from({ length: n }, (_, i) => `v${i}`), edges: sorted, adj, degree: adj.map((a) => a.length) }
}
