<script setup>
import { computed, defineAsyncComponent, onMounted, ref, watch } from 'vue'
import { store } from './state/store.js'
import BootScreen from './components/BootScreen.vue'
import ResumeView from './views/ResumeView.vue'

// heavy views load on demand: the terminal is the first page, the GUI pulls in the UI library,
// and the Struktur Diskret assignment is only fetched by whoever opens its own address
const loadTerminal = () => import('./views/TerminalView.vue')
const loadGui = () => import('./views/GuiView.vue')
const loadDiscret = () => import('./views/DiscretView.vue')
const views = {
  terminal: defineAsyncComponent(loadTerminal),
  gui: defineAsyncComponent(loadGui),
  resume: ResumeView,
  discret: defineAsyncComponent(loadDiscret),
}

// fetch the other portfolio view once the first one is idle, so switching does not flash an empty screen
onMounted(() => {
  if (store.mode === 'discret') return // the assignment page has nothing to switch to
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500))
  idle(() => (store.mode === 'terminal' ? loadGui() : loadTerminal()).catch(() => {})) // a failed prefetch is not an error worth showing
})

// first load only (switching modes does not remount App); the splash belongs to the portfolio views only
const booting = ref(store.mode === 'terminal' || store.mode === 'gui')
const view = computed(() => (Object.hasOwn(views, store.mode) ? views[store.mode] : views.terminal))

const baseTitle = document.title
const TITLES = { discret: 'Penjadwal Ujian Bebas Bentrok | Struktur Diskret' }
watch(() => store.mode, (m) => { document.title = Object.hasOwn(TITLES, m) ? TITLES[m] : baseTitle }, { immediate: true })
</script>

<template>
  <BootScreen v-if="booting" @done="booting = false" />
  <Transition name="mode" mode="out-in">
    <component :is="view" :key="store.mode" />
  </Transition>
</template>

<style>
.mode-enter-active,
.mode-leave-active { transition: opacity 120ms ease; }
.mode-enter-from,
.mode-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .mode-enter-active,
  .mode-leave-active { transition: none; }
}
</style>
