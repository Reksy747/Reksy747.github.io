<script setup>
import { computed } from 'vue'
import { circleLayout, slotColor } from '../model/layout.js'

const props = defineProps({ result: { type: Object, required: true } })

const SIZE = 560
const points = computed(() => circleLayout(props.result.graph.nodes.length, SIZE, 90))
const slotOf = computed(() => {
  const map = new Map()
  for (const s of props.result.schedule) for (const c of s.courses) map.set(c, s.slot)
  return map
})
const cx = SIZE / 2
const short = (name) => (name.length > 16 ? `${name.slice(0, 15)}…` : name)
// push the label away from the centre so it never lands on the node or its neighbours
const label = (p) => {
  const dx = p.x - cx
  const dy = p.y - cx
  const len = Math.hypot(dx, dy) || 1
  return { x: p.x + (dx / len) * 30, y: p.y + (dy / len) * 30 + 4, anchor: Math.abs(dx) < 8 ? 'middle' : dx > 0 ? 'start' : 'end' }
}
</script>

<template>
  <div class="graph-wrap">
    <svg
      :viewBox="`0 0 ${SIZE} ${SIZE}`" role="img"
      :aria-label="`Graf konflik dengan ${result.graph.nodes.length} titik dan ${result.graph.edges.length} sisi. Nomor di tiap titik adalah slot ujiannya.`"
    >
      <g class="edges">
        <line v-for="[i, j] in result.graph.edges" :key="`${i}-${j}`" :x1="points[i].x" :y1="points[i].y" :x2="points[j].x" :y2="points[j].y" />
      </g>
      <g v-for="(name, i) in result.graph.nodes" :key="name">
        <title>{{ name }}: slot {{ slotOf.get(name) }}</title>
        <circle :cx="points[i].x" :cy="points[i].y" r="20" :fill="slotColor(slotOf.get(name))" />
        <text :x="points[i].x" :y="points[i].y + 5" class="slot-no" text-anchor="middle">{{ slotOf.get(name) }}</text>
        <text :x="label(points[i]).x" :y="label(points[i]).y" class="name" :text-anchor="label(points[i]).anchor">{{ short(name) }}</text>
      </g>
    </svg>
  </div>
  <p class="hint">Nomor di dalam titik adalah slot ujian. Garis menghubungkan mata kuliah yang bentrok, jadi ujung-ujung garis tidak pernah bernomor sama.</p>
</template>
