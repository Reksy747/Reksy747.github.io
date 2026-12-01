<script setup>
import { computed } from 'vue'

// rows: { id: number, name: string, studentsText: string }[]
// errors: { row: number | null, field: 'name' | 'students' | 'form', message: string }[]
const props = defineProps({ rows: { type: Array, required: true }, errors: { type: Array, required: true } })
// The parent applies each change to its own current rows; rebuilding the list here from props
// would let two edits in the same tick overwrite each other.
const emit = defineEmits(['edit-row', 'add-row', 'remove-row', 'use-sample', 'compute'])

const set = (i, field, value) => emit('edit-row', { id: props.rows[i].id, field, value })
const remove = (i) => emit('remove-row', props.rows[i].id)
const rowErrors = (i, field) => props.errors.filter((e) => e.row === i && e.field === field)
const formErrors = computed(() => props.errors.filter((e) => e.row === null))
</script>

<template>
  <section class="panel" aria-labelledby="h-input">
    <h2 id="h-input"><span class="num" aria-hidden="true">1</span>Input: mata kuliah dan mahasiswanya</h2>
    <p class="hint">Satu baris satu mata kuliah. Tulis mahasiswa yang mengambilnya, dipisah koma atau baris baru. Dua mata kuliah yang punya mahasiswa sama tidak boleh diujikan di slot yang sama.</p>

    <div class="rows">
      <div v-for="(row, i) in rows" :key="row.id" class="row">
        <div class="field">
          <label :for="`name-${row.id}`">Mata kuliah {{ i + 1 }}</label>
          <input
            :id="`name-${row.id}`" type="text" :value="row.name" autocomplete="off"
            :aria-invalid="rowErrors(i, 'name').length ? 'true' : null" :aria-describedby="rowErrors(i, 'name').length ? `name-err-${row.id}` : null"
            @input="set(i, 'name', $event.target.value)"
          >
          <p v-for="(e, k) in rowErrors(i, 'name')" :id="k === 0 ? `name-err-${row.id}` : null" :key="k" class="err">{{ e.message }}</p>
        </div>
        <div class="field">
          <label :for="`students-${row.id}`">Mahasiswa</label>
          <textarea
            :id="`students-${row.id}`" rows="2" :value="row.studentsText"
            :aria-invalid="rowErrors(i, 'students').length ? 'true' : null" :aria-describedby="rowErrors(i, 'students').length ? `students-err-${row.id}` : null"
            @input="set(i, 'studentsText', $event.target.value)"
          ></textarea>
          <p v-for="(e, k) in rowErrors(i, 'students')" :id="k === 0 ? `students-err-${row.id}` : null" :key="k" class="err">{{ e.message }}</p>
        </div>
        <button type="button" class="btn btn--ghost" :aria-label="`Hapus mata kuliah ${i + 1}`" @click="remove(i)">Hapus</button>
      </div>
    </div>

    <div aria-live="polite">
      <p v-for="(e, k) in formErrors" :key="k" class="err err--form">{{ e.message }}</p>
    </div>

    <div class="actions">
      <button type="button" class="btn" @click="emit('add-row')">Tambah mata kuliah</button>
      <button type="button" class="btn" @click="emit('use-sample')">Pakai contoh data</button>
      <button type="button" class="btn btn--primary" @click="emit('compute')">Hitung</button>
    </div>
  </section>
</template>
