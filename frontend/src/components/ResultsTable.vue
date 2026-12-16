<script setup>
defineProps({
  resultats: { type: Array, required: true }
})
</script>

<template>
  <table>
    <thead>
      <tr>
        <th>Tecla</th>
        <th>Objectiu</th>
        <th>Temps real</th>
        <th>Error</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="resultat in resultats" :key="resultat.tecla">
        <td>{{ resultat.tecla }}</td>
        <td>{{ resultat.objectiu }} s</td>
        <td>{{ resultat.tempsReal }} s</td>
        <td>{{ resultat.error }} s</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 0.65rem;
  border: 1px solid #bbbbbb;
  text-align: left;
}

th {
  background: #eeeeee;
  font-weight: 700;
}
</style>
