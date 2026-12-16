<script setup>
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'

const store = useGameStore()

const millorMarca = computed(() => {
  if (store.partides.length === 0) return null
  return Math.min(...store.partides.map(partida => partida.errorTotal))
})

const classificacioOrdenada = computed(() => {
  return [...store.classificacio].sort((a, b) => a.errorTotal - b.errorTotal)
})
</script>

<template>
  <section class="scoreboard-panel history-panel" aria-labelledby="history-heading">
    <h2 id="history-heading">Historial de partides</h2>
    <p v-if="millorMarca !== null" class="best-score">
      Millor marca: <strong>{{ millorMarca }} s</strong>
    </p>
    <p v-else class="empty-state">Encara no has jugat cap partida.</p>

    <table v-if="store.partides.length">
      <thead>
        <tr>
          <th>Partida</th>
          <th>Jugador</th>
          <th>Error total</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="partida in store.partides" :key="partida.id">
          <td>{{ partida.id }}</td>
          <td>{{ partida.nom }}</td>
          <td>{{ partida.errorTotal }} s</td>
        </tr>
      </tbody>
    </table>

    <button
      v-if="store.partides.length"
      class="clear-button"
      type="button"
      @click="store.esborrarPartides()"
    >
      Esborrar historial
    </button>
  </section>

  <section class="scoreboard-panel ranking-panel" aria-labelledby="ranking-heading">
    <h2 id="ranking-heading">Classificació global</h2>
    <p v-if="classificacioOrdenada.length === 0" class="empty-state">
      Encara no hi ha resultats. Sigues el primer a jugar!
    </p>
    <table v-else>
      <thead>
        <tr>
          <th>Posició</th>
          <th>Jugador</th>
          <th>Error total</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(resultat, index) in classificacioOrdenada"
          :key="index"
          :class="{ winner: index === 0 }"
        >
          <td>{{ index + 1 }}</td>
          <td>{{ resultat.nom }}</td>
          <td>{{ resultat.errorTotal }} s</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.scoreboard-panel {
  display: grid;
  gap: 0.5rem;
  text-align: left;
}

h2,
p {
  margin: 0;
}

h2 {
  font-size: 1.1rem;
  font-weight: 700;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 0.4rem 0.3rem;
  border: 1px solid #bbbbbb;
  text-align: left;
}

th {
  background: #eeeeee;
  font-weight: 700;
}

.best-score {
  color: #333333;
}

.empty-state {
  color: #555555;
}

.winner {
  background: #eeeeee;
}

.clear-button {
  justify-self: start;
  padding: 0.5rem 0.75rem;
  border: 1px solid #777777;
  background: #eeeeee;
  font: inherit;
  cursor: pointer;
}

table {
  table-layout: fixed;
}

th:first-child,
td:first-child {
  width: 22%;
}

th:last-child,
td:last-child {
  width: 39%;
}

th,
td {
  overflow-wrap: anywhere;
}
</style>
