// Drawing helpers for the graph view.

// n points evenly spaced on a circle inside a size x size box with the given margin; one node sits in the centre.
// Rounded to 2 decimals so values on the box edge stay exactly on it.
export function circleLayout(n, size, margin) {
  const c = size / 2
  if (n === 0) return []
  if (n === 1) return [{ x: c, y: c }]
  const r = c - margin
  const round = (v) => Math.round(v * 100) / 100
  return Array.from({ length: n }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / n // start at the top, go clockwise
    return { x: round(c + r * Math.cos(angle)), y: round(c + r * Math.sin(angle)) }
  })
}

// Slot colors are only a hint: every node also shows its slot number, so the graph never relies on color alone.
const PALETTE = ['#f59e0b', '#38bdf8', '#a3e635', '#f472b6', '#c084fc', '#fb7185', '#2dd4bf', '#e5e7eb']
export const slotColor = (slot) => PALETTE[(slot - 1) % PALETTE.length]
