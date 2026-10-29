<template>
  <RouterView />
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { socket } from '@/services/socket'
import { useGameStore } from '@/stores/game'

const store = useGameStore()

function onRoomState(snapshot) {
  store.receiveRoomState(snapshot)
}
function onConnect() {
  store.connected = true
}
function onDisconnect() {
  store.connected = false
}

onMounted(() => {
  socket.on('room:state', onRoomState)
  socket.on('connect', onConnect)
  socket.on('disconnect', onDisconnect)
  socket.connect()
})
onUnmounted(() => {
  socket.off('room:state', onRoomState)
  socket.off('connect', onConnect)
  socket.off('disconnect', onDisconnect)
  socket.disconnect()
})

</script>