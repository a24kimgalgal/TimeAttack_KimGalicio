<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useGameStore } from '@/stores/game'
import { socket } from '@/services/socket'
import KeyPad from '../components/KeyPad.vue'
import ResultsTable from '../components/ResultsTable.vue'
import ScoreBoard from '../components/ScoreBoard.vue'

const store = useGameStore()
const nom = ref('')

const tecles = ['A', 'S', 'D', 'F']

const tempsObjectiu = {
  A: 2,
  S: 4,
  D: 5,
  F: 7
}

const jugant = ref(false)
const resultats = ref([])
const premudes = computed(() => resultats.value.map(resultat => resultat.tecla))

let tempsInici = 0

function connectat() {
  console.log('Connectat al servidor!', socket.id)
}

function rebreClassificacio(dades) {
  console.log('Classificació rebuda:', dades)
  store.actualitzarClassificacio(dades)
}

onMounted(() => {
  socket.on('connect', connectat)
  socket.on('classificacio', rebreClassificacio)
  socket.connect()
})

onUnmounted(() => {
  socket.off('connect', connectat)
  socket.off('classificacio', rebreClassificacio)
  socket.disconnect()
})

function iniciarPartida() {
  resultats.value = []
  tempsInici = performance.now()
  jugant.value = true
}

function entrar() {
  const nomJugador = nom.value.trim()
  if (!nomJugador) return

  store.guardarNom(nomJugador)
}

function rebreTecla(tecla) {
  if (!jugant.value || !tecles.includes(tecla) || premudes.value.includes(tecla)) return

  const tempsReal = Number(((performance.now() - tempsInici) / 1000).toFixed(2))
  const objectiu = tempsObjectiu[tecla]
  const error = Number(Math.abs(tempsReal - objectiu).toFixed(2))

  resultats.value.push({ tecla, objectiu, tempsReal, error })

  if (resultats.value.length === tecles.length) {
    jugant.value = false
    const errorTotal = resultats.value.reduce(
      (total, resultat) => total + Math.abs(resultat.error),
      0
    )
    const errorFinal = Number(errorTotal.toFixed(2))
    store.guardarPartida(errorFinal)
    socket.emit('resultat', {
      nom: store.nomJugador,
      errorTotal: errorFinal
    })
  }
}
</script>

<template>
  <main class="game-view">
    <div class="page-shell">
      <header class="page-header">
        <h1>TIME ATTACK</h1>
      </header>

      <div class="dashboard">
        <section class="game-card" aria-label="Zona de joc">
          <div v-if="!store.nomJugador" class="player-entry">
            <h2>Benvingut a TIME ATTACK!</h2>
            <form @submit.prevent="entrar">
              <input v-model="nom" placeholder="Introdueix el teu nom" aria-label="Nom del jugador" />
              <button class="start-button" type="submit">Entrar al joc</button>
            </form>
          </div>

          <div v-else class="game-content">
            <h2>Hola, {{ store.nomJugador }}!</h2>
            <p class="instructions">
              Prem cada tecla quan creguis que ha arribat el seu moment:
              A als 2 s, S als 4 s, D als 5 s i F als 7 s.
            </p>

            <button v-if="!jugant" class="start-button" @click="iniciarPartida">
              {{ resultats.length === tecles.length ? 'Torna a jugar' : 'Inicia la partida' }}
            </button>
            <p v-else class="status" role="status">Partida en curs... No hi ha cronòmetre!</p>

            <KeyPad
              :tecles="tecles"
              :bloquejat="!jugant"
              :premudes="premudes"
              @premuda="rebreTecla"
            />

            <ResultsTable
              v-if="!jugant && resultats.length === tecles.length"
              :resultats="resultats"
            />
          </div>
        </section>

        <ScoreBoard />
      </div>
    </div>
  </main>
</template>

<style scoped>
.game-view {
  width: 100%;
  min-height: 100vh;
  padding: 1.5rem;
  background: #ffffff;
  color: #111111;
}

.page-shell {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 1rem;
}

h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}

.dashboard {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: start;
  gap: 1rem;
}

.game-card {
  min-width: 0;
  display: grid;
  align-content: start;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #cccccc;
}

.instructions,
.status {
  margin: 0;
}

.instructions {
  line-height: 1.5;
  color: #444444;
}

.status {
  color: #333333;
}

.start-button {
  justify-self: start;
  padding: 0.6rem 0.8rem;
  border: 1px solid #777777;
  background: #eeeeee;
  color: #111111;
  font: inherit;
  cursor: pointer;
}

.player-entry,
.game-content {
  display: grid;
  gap: 1rem;
}

.player-entry h2,
.game-content h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
}

.player-entry form {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.player-entry input {
  min-width: 0;
  padding: 0.7rem;
  border: 1px solid #777777;
  font: inherit;
}

.dashboard :deep(.scoreboard-panel) {
  min-width: 0;
  max-height: calc(100vh - 8rem);
  overflow: auto;
  padding: 1rem;
  border: 1px solid #cccccc;
  overscroll-behavior: contain;
}

@media (max-width: 760px) {
  .dashboard {
    grid-template-columns: minmax(0, 1fr);
  }

  .dashboard :deep(.scoreboard-panel) {
    max-height: none;
  }
}
</style>
