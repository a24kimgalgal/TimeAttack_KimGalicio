<script setup>
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'
import KeyPad from './KeyPad.vue'
import RoundResults from './RoundResults.vue'

const store = useGameStore()
const tecles = computed(() => store.targets.map(target => target.key))

function handlePress(key) {
    store.pressLocal(key)
}
</script>

<template>
    <div class="game-board">
        <h2>TIME ATTACK — Sala {{ store.roomCode }}</h2>

        <button v-if="store.phase !== 'playing'" @click="store.startLocalRound" class="action-btn">
            {{ store.phase === 'lobby' ? 'Començar' : 'Torna a jugar' }}
        </button>

        <p v-else class="status">Joc en curs... Concentra't!</p>

        <!-- KeyPad rep les tecles premudes des del jugador actual (store.me) -->
        <KeyPad :tecles="tecles" :premudes="store.me ? store.me.pressedKeys : []"
            :bloquejat="store.phase !== 'playing'" @premuda="handlePress" />

        <!-- Resultats personals de la ronda -->
        <RoundResults v-if="store.phase === 'results' && store.me" :targets="store.targets"
            :attempts="store.me.attempts" />
    </div>
</template>

<style scoped>
.game-board {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
}

.status {
    font-weight: bold;
    color: #2b8a3e;
}
</style>