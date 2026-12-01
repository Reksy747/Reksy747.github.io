<script setup>
import { computed } from 'vue'

// result: the object returned by solve() in src/model/schedule.js
const props = defineProps({ result: { type: Object, required: true } })

const nodes = computed(() => props.result.graph.nodes)
const names = (idx) => idx.map((i) => nodes.value[i])
const slotList = (colors) => (colors.length ? colors.map((c) => c + 1).join(', ') : 'belum ada')
const better = computed(() => props.result.exact && props.result.exact.slots < props.result.wp.slots)
</script>

<template>
  <section class="panel" aria-labelledby="h-steps">
    <h2 id="h-steps"><span class="num" aria-hidden="true">3</span>Proses: dari data ke slot minimum</h2>

    <h3>Tahap 1. Membentuk graf konflik</h3>
    <p>V memuat {{ nodes.length }} mata kuliah dan E memuat {{ result.graph.edges.length }} sisi (pasangan yang bentrok).</p>
    <div class="table-wrap">
      <table>
        <caption class="sr-only">Derajat dan tetangga tiap mata kuliah</caption>
        <thead><tr><th scope="col">Mata kuliah</th><th scope="col">Derajat</th><th scope="col">Bentrok dengan</th></tr></thead>
        <tbody>
          <tr v-for="(name, i) in nodes" :key="name">
            <th scope="row">{{ name }}</th>
            <td>{{ result.graph.degree[i] }}</td>
            <td>{{ result.graph.adj[i].length ? names(result.graph.adj[i]).join(', ') : 'tidak ada' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3>Tahap 2. Pewarnaan Welsh–Powell</h3>
    <p>Urutkan mata kuliah dari derajat terbesar (seri menurut nama). Tiap mata kuliah diberi slot terkecil yang belum dipakai tetangganya.</p>
    <ol class="steps">
      <li v-for="s in result.wp.steps" :key="s.node">
        <strong>{{ nodes[s.node] }}</strong> (derajat {{ result.graph.degree[s.node] }}):
        slot yang sudah dipakai tetangga: {{ slotList(s.blocked) }}, jadi dapat <strong>slot {{ s.color + 1 }}</strong>.
      </li>
    </ol>
    <p>Welsh–Powell memakai <strong>{{ result.wp.slots }}</strong> slot.</p>

    <h3>Tahap 3. Jumlah slot minimum</h3>
    <p v-if="result.minimumIsExact">
      Pencarian lengkap (mencoba semua kemungkinan) menunjukkan jumlah slot paling sedikit adalah <strong>{{ result.minimum }}</strong>:
      tidak ada pewarnaan sah dengan {{ result.minimum - 1 }} slot.
      <template v-if="better"> Di sini Welsh–Powell kurang hemat, karena pencarian lengkap menemukan {{ result.minimum }} slot, bukan {{ result.wp.slots }}.</template>
      <template v-else> Hasilnya sama dengan Welsh–Powell.</template>
    </p>
    <p v-else class="note note--warn">
      Mata kuliah lebih dari 16, jadi pencarian lengkap dilewati. Hasilnya {{ result.minimum }} slot dari Welsh–Powell dan <strong>belum tentu minimum</strong>.
    </p>
  </section>
</template>
