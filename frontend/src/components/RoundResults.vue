<script setup>
import { computed } from 'vue'

const props = defineProps({
    targets: { type: Array, required: true },
    attempts: { type: Array, required: true }
})

const totalErrorMs = computed(() => {
    return props.targets.reduce((sum, target) => {
        const attempt = props.attempts.find(a => a.key === target.key)
        return sum + (attempt ? attempt.errorMs : 3000)
    }, 0)
})

function getAttempt(key) {
    return props.attempts.find(a => a.key === key)
}
</script>

<template>
    <div class="round-results">
        <h3>Resultats de la ronda</h3>

        <table>
            <thead>
                <tr>
                    <th>Tecla</th>
                    <th>Objectiu</th>
                    <th>Temps Real</th>
                    <th>Error</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="target in targets" :key="target.key">
                    <td><strong>{{ target.key }}</strong></td>
                    <td>{{ target.targetMs / 1000 }} s</td>
                    <td>
                        <span v-if="getAttempt(target.key)">
                            {{ getAttempt(target.key).elapsedMs }} ms
                        </span>
                        <span v-else>—</span>
                    </td>
                    <td>
                        <span v-if="getAttempt(target.key)">
                            {{ getAttempt(target.key).errorMs }} ms
                        </span>
                        <span v-else class="penalty">
                            3.000 ms
                        </span>
                    </td>
                </tr>
            </tbody>
        </table>

        <div class="total-score">
            <p><strong>Puntuació total (Error acumulat):</strong> {{ totalErrorMs }} ms</p>
        </div>
    </div>
</template>

<style scoped>
.round-results {
    margin-top: 1.5rem;
    width: 100%;
    max-width: 450px;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 1rem;
}

th,
td {
    border: 1px solid #ccc;
    padding: 8px;
    text-align: center;
}

th {
    background-color: #f4f4f4;
}

.penalty {
    color: #d9534f;
    font-weight: bold;
}

.total-score {
    font-size: 1.1rem;
    text-align: center;
    background-color: #e9ecef;
    padding: 0.5rem;
    border-radius: 4px;
}
</style>