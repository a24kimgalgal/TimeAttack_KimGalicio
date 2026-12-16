<script setup>
import { onMounted, onUnmounted } from 'vue'

const props = defineProps({
  tecles: { type: Array, required: true },
  bloquejat: { type: Boolean, default: false },
  premudes: { type: Array, default: () => [] }
})

const emit = defineEmits(['premuda'])

function provarPulsacio(tecla) {
  if (props.bloquejat || props.premudes.includes(tecla)) return
  emit('premuda', tecla)
}

function gestionarTeclat(event) {
  if (event.repeat) return

  const tecla = event.key.toUpperCase()
  if (props.tecles.includes(tecla)) provarPulsacio(tecla)
}

onMounted(() => {
  window.addEventListener('keydown', gestionarTeclat)
})

onUnmounted(() => {
  window.removeEventListener('keydown', gestionarTeclat)
})
</script>

<template>
  <div class="keypad">
    <button
      v-for="tecla in tecles"
      :key="tecla"
      :disabled="bloquejat || premudes.includes(tecla)"
      @click="provarPulsacio(tecla)"
    >
      {{ tecla }}
    </button>
  </div>
</template>

<style scoped>
.keypad {
  display: flex;
  gap: 0.25rem;
}

button {
  min-width: 3.5rem;
  padding: 0.75rem 1rem;
  border: 1px solid #777777;
  background: #eeeeee;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
</style>
