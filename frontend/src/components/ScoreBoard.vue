<script setup>
import { useGameStore } from '@/stores/game'

const store = useGameStore()
</script>

<template>
    <div class="scoreboard">
        <h3>Marcador de la sala</h3>

        <ul v-if="store.phase !== 'results'" class="player-list">
            <li v-for="player in store.players" :key="player.id">
                <strong>{{ player.nickname }}</strong> —
                {{ player.pressedKeys.length }} / {{ store.targets.length }} tecles
            </li>
        </ul>

        <div v-else class="ranking">
            <h4>Rànquing final</h4>
            <ol>
                <li v-for="player in store.ranking" :key="player.id">
                    <strong>{{ player.nickname }}</strong>:
                    <span v-if="player.totalErrorMs !== null">{{ player.totalErrorMs }} ms error</span>
                    <span v-else>En curs...</span>
                </li>
            </ol>
        </div>
    </div>
</template>

<style scoped>
.scoreboard {
    margin-top: 1.5rem;
    padding: 1rem;
    border: 1px solid #ddd;
    border-radius: 8px;
    min-width: 280px;
}

.player-list,
.ranking ol {
    text-align: left;
    padding-left: 1.2rem;
}
</style>