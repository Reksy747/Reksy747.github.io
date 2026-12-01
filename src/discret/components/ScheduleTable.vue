<script setup>
import { slotColor } from '../model/layout.js'

defineProps({ result: { type: Object, required: true } })
</script>

<template>
  <div class="table-wrap">
    <table>
      <caption class="sr-only">Jadwal ujian per slot</caption>
      <thead><tr><th scope="col">Slot</th><th scope="col">Mata kuliah yang diujikan</th></tr></thead>
      <tbody>
        <tr v-for="s in result.schedule" :key="s.slot">
          <th scope="row"><span class="swatch" :style="{ background: slotColor(s.slot) }" aria-hidden="true"></span>Slot {{ s.slot }}</th>
          <td>{{ s.courses.join(', ') }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-if="result.valid" class="ok" role="status">Hasil pengecekan: tidak ada bentrok. Tidak ada dua mata kuliah yang punya mahasiswa sama berada di slot yang sama.</p>
  <p v-else class="err" role="alert">Hasil pengecekan: masih ada bentrok. Jadwal ini tidak boleh dipakai.</p>
</template>
