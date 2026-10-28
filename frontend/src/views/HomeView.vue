<script setup>
import { useGameStore } from '@/stores/game'
import LobbyForm from '../components/LobbyForm.vue'
import GameBoard from '../components/GameBoard.vue'
import ScoreBoard from '../components/ScoreBoard.vue'

const store = useGameStore()

function handleJoin({ nickname, roomCode }) {
  store.joinLocal(nickname, roomCode)
}
</script>

<template>
  <main class="app-container">
    <h1>TIME ATTACK</h1>

    <LobbyForm v-if="!store.nickname" @join="handleJoin" />

    <div v-else class="game-layout">
      <GameBoard />
      <ScoreBoard />
    </div>
  </main>
</template>

<style scoped>
.app-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

.game-layout {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  align-items: center;
}
</style>
