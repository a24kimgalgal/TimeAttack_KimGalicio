<script setup>
import { onMounted, onUnmounted } from 'vue'

const props = defineProps({
    targets: { type: Array, required: true },
    pressedKeys: { type: Array, default: () => [] },
    disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['press'])

function tryPress(key) {
    if (props.disabled || props.pressedKeys.includes(key)) return
    emit('press', key)
}

function handleKeydown(event) {
    if (event.repeat) return

    const key = event.key.toUpperCase()
    const isValid = props.targets.some(t => t.key === key)

    if (isValid) {
        tryPress(key)
    }
}

onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
    <div class="keypad">
        <button v-for="target in targets" :key="target.key" :disabled="disabled || pressedKeys.includes(target.key)"
            @click="tryPress(target.key)">
            {{ target.key }} — {{ target.targetMs / 1000 }} s
        </button>
    </div>
</template>

<style scoped>
</style>