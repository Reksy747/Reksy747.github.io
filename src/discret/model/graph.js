// Conflict graph G = (V, E): V = courses, E = pairs of courses that share at least one student.
//
// type Course = { name: string, students: string[] }
// type Graph  = { nodes: string[], edges: [number, number][], adj: number[][], degree: number[] }
//   nodes keep the input order; edges are index pairs i < j, sorted; adj[i] is sorted ascending.

// The same student can be written "Budi  Santoso" or " budi santoso "; these must count as one person.
export function normalizeName(s) {
  return s.trim().replace(/\s+/g, ' ').toLowerCase()
}

export function buildGraph(courses) {
  const n = courses.length
  const enrolled = new Map() // normalized student -> Set of course indices
  courses.forEach((course, i) => {
    for (const student of course.students) {
      const key = normalizeName(student)
      if (!enrolled.has(key)) enrolled.set(key, new Set())
      enrolled.get(key).add(i)
    }
  })

  const seen = new Set()
  const edges = []
  for (const set of enrolled.values()) {
    const idx = [...set].sort((a, b) => a - b)
    for (let a = 0; a < idx.length; a++) {
      for (let b = a + 1; b < idx.length; b++) {
        const key = `${idx[a]},${idx[b]}`
        if (seen.has(key)) continue
        seen.add(key)
        edges.push([idx[a], idx[b]])
      }
    }
  }
  edges.sort((p, q) => p[0] - q[0] || p[1] - q[1])

  const adj = Array.from({ length: n }, () => [])
  for (const [i, j] of edges) {
    adj[i].push(j)
    adj[j].push(i)
  }
  adj.forEach((list) => list.sort((p, q) => p - q))

  return { nodes: courses.map((c) => c.name), edges, adj, degree: adj.map((list) => list.length) }
}
