<script setup>
import { ref } from 'vue'

const emit = defineEmits(['join'])

const nickname = ref('')
const roomCode = ref('')
const errorMsg = ref('')

function handleSubmit() {
    const cleanName = nickname.value.trim()

    if (!cleanName) {
        errorMsg.value = 'El nom de jugador no pot estar buit.'
        return
    }

    errorMsg.value = ''
    emit('join', {
        nickname: cleanName,
        roomCode: roomCode.value.trim().toUpperCase() || 'DAW1'
    })
}
</script>

<template>
    <form @submit.prevent="handleSubmit" class="lobby-form">
        <h3>Entra a la sala</h3>

        <div class="field">
            <label for="nickname">Nom de jugador:</label>
            <input id="nickname" v-model="nickname" type="text" placeholder="Ex: Marc" />
        </div>

        <div class="field">
            <label for="roomCode">Codi de sala:</label>
            <input id="roomCode" v-model="roomCode" type="text" placeholder="DAW1"
                @input="roomCode = roomCode.toUpperCase()" />
        </div>

        <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

        <button type="submit">Entrar</button>
    </form>
</template>

<style scoped>
.lobby-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    max-width: 300px;
    margin: 0 auto;
}

.field {
    display: flex;
    flex-direction: column;
    text-align: left;
}

.error {
    color: #d9534f;
    font-size: 0.9rem;
}
</style>