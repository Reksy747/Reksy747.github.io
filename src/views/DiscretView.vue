<script setup>
import { ref, onMounted } from 'vue'
import InputPanel from '../discret/components/InputPanel.vue'
import ModelPanel from '../discret/components/ModelPanel.vue'
import StepsPanel from '../discret/components/StepsPanel.vue'
import GraphView from '../discret/components/GraphView.vue'
import ScheduleTable from '../discret/components/ScheduleTable.vue'
import { parseStudents, validateInput } from '../discret/model/input.js'
import { solve } from '../discret/model/schedule.js'
import { SAMPLE_COURSES } from '../discret/data/sample.js'
import '../styles/discret.scss'

const fromSample = () => SAMPLE_COURSES.map((c, i) => ({ id: i + 1, name: c.name, studentsText: c.students.join(', ') }))

const rows = ref(fromSample())
const errors = ref([])
const result = ref(null)
const isSample = ref(true) // true until the visitor edits anything; drives the "contoh data" label
const stale = ref(false) // the data changed after the last calculation

function changed() {
  isSample.value = false
  if (result.value) stale.value = true
}

function editRow({ id, field, value }) {
  rows.value = rows.value.map((r) => (r.id === id ? { ...r, [field]: value } : r))
  changed()
}

function addRow() {
  rows.value = [...rows.value, { id: Math.max(0, ...rows.value.map((r) => r.id)) + 1, name: '', studentsText: '' }]
  changed()
}

function removeRow(id) {
  rows.value = rows.value.filter((r) => r.id !== id)
  changed()
}

function useSample() {
  rows.value = fromSample()
  isSample.value = true
  compute()
}

function compute() {
  const parsed = rows.value.map((r) => ({ name: r.name.trim(), students: parseStudents(r.studentsText) }))
  const check = validateInput(parsed)
  errors.value = check.errors
  result.value = check.ok ? solve(parsed) : null
  stale.value = false
}

onMounted(compute) // show a worked example straight away
</script>

<template>
  <div class="discret">
    <header class="top">
      <p class="kicker">Struktur Diskret · Tugas poin 4</p>
      <h1>Penjadwal Ujian Bebas Bentrok</h1>
      <p class="lead">Masalah: menjadwalkan ujian supaya tidak ada mahasiswa yang punya dua ujian di waktu yang sama, dengan slot sesedikit mungkin. Model: pewarnaan graf.</p>
    </header>

    <main>
      <p v-if="isSample" class="note"><strong>Contoh data.</strong> Nama mata kuliah dan mahasiswa di bawah ini fiktif, hanya untuk demonstrasi. Ubah isinya sesuai kebutuhan, lalu tekan Hitung.</p>
      <InputPanel
        :rows="rows" :errors="errors"
        @edit-row="editRow" @add-row="addRow" @remove-row="removeRow" @use-sample="useSample" @compute="compute"
      />
      <ModelPanel />
      <p v-if="stale" class="note note--warn" role="status">Data sudah berubah. Tekan Hitung lagi supaya hasilnya ikut diperbarui.</p>
      <template v-if="result">
        <StepsPanel :result="result" />
        <section class="panel" aria-labelledby="h-result">
          <h2 id="h-result"><span class="num" aria-hidden="true">4</span>Output: jadwal ujian ({{ result.minimum }} slot)</h2>
          <GraphView :result="result" />
          <ScheduleTable :result="result" />
        </section>
      </template>
    </main>
  </div>
</template>
