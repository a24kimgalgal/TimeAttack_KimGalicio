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
  display: grid;
  justify-items: center;
  align-content: start;
  padding: 1.5rem;
  background: #f8fafc;
  color: #0f172a;
}

.page-shell {
  width: min(100%, 84rem);
}

.page-header {
  margin-bottom: 1.25rem;
}

h1 {
  margin: 0;
  letter-spacing: 0.08em;
}

.dashboard {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 1.25rem;
}

.game-card {
  min-width: 0;
  display: grid;
  align-content: start;
  gap: 1.25rem;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 1rem;
  background: white;
  box-shadow: 0 1rem 2.5rem rgb(15 23 42 / 8%);
}

.instructions,
.status {
  margin: 0;
  text-align: center;
}

.instructions {
  line-height: 1.6;
  color: #475569;
}

.status {
  color: #166534;
  font-weight: 600;
}

.start-button {
  justify-self: center;
  padding: 0.75rem 1.25rem;
  border: 0;
  border-radius: 0.5rem;
  background: #1d4ed8;
  color: white;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.player-entry,
.game-content {
  display: grid;
  gap: 1.25rem;
  text-align: center;
}

.player-entry h2,
.game-content h2 {
  margin: 0;
}

.player-entry form {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

.player-entry input {
  min-width: 0;
  padding: 0.7rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  font: inherit;
}

.dashboard :deep(.scoreboard-panel) {
  min-width: 0;
  max-height: calc(100vh - 8rem);
  overflow: auto;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 1rem;
  background: white;
  box-shadow: 0 1rem 2.5rem rgb(15 23 42 / 8%);
  overscroll-behavior: contain;
}

@media (max-width: 1024px) {
  .dashboard {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .game-card {
    grid-column: 1 / -1;
  }
}

@media (max-width: 680px) {
  .game-view {
    padding: 1rem;
  }

  .dashboard {
    grid-template-columns: minmax(0, 1fr);
  }

  .game-card {
    grid-column: auto;
  }

  .dashboard :deep(.scoreboard-panel) {
    max-height: none;
  }
}
</style>
