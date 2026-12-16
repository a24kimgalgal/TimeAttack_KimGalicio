import { defineStore } from 'pinia'

let timerId = null
let startedAt = 0

export const useGameStore = defineStore('game', {
    state: () => ({
        nomJugador: '',
        partides: [],
        classificacio: [],
        playerId: 'local-1',
        nickname: '',
        roomCode: '',
        hostId: 'local-1',
        phase: 'lobby',
        round: 1,
        targets: [
            { key: 'A', targetMs: 2000 },
            { key: 'S', targetMs: 4000 },
            { key: 'D', targetMs: 5000 },
            { key: 'F', targetMs: 7000 }
        ],
        players: [],
        connected: false,
        error: ''
    }),

    getters: {
        me: (state) => state.players.find(p => p.id === state.playerId),
        isHost: (state) => state.hostId === state.playerId,
        ranking: (state) => {
            return [...state.players].sort((a, b) => {
                const errA = a.totalErrorMs ?? Infinity
                const errB = b.totalErrorMs ?? Infinity
                return errA - errB
            })
        }
    },

    actions: {
        guardarNom(nom) {
            this.nomJugador = nom
        },

        guardarPartida(errorTotal) {
            this.partides.unshift({
                id: this.partides.length + 1,
                nom: this.nomJugador,
                errorTotal
            })
        },

        esborrarPartides() {
            this.partides = []
        },

        actualitzarClassificacio(dades) {
            if (!Array.isArray(dades)) {
                console.error('La classificació rebuda no és una llista.')
                return
            }

            this.classificacio = dades
        },

        joinLocal(nickname, roomCode) {
            this.nickname = nickname
            this.roomCode = roomCode
            this.players = [{
                id: this.playerId,
                nickname,
                pressedKeys: [],
                attempts: [],
                totalErrorMs: null
            }]
        },

        startLocalRound() {
            if (timerId) clearTimeout(timerId)

            const player = this.me
            if (player) {
                player.pressedKeys = []
                player.attempts = []
                player.totalErrorMs = null
            }

            this.phase = 'playing'
            startedAt = performance.now()

            timerId = setTimeout(() => {
                this.finishLocalRound()
            }, 9000)
        },

        pressLocal(key) {
            if (this.phase !== 'playing') return

            const player = this.me
            if (!player || player.pressedKeys.includes(key)) return

            const elapsedMs = Math.round(performance.now() - startedAt)
            const target = this.targets.find(t => t.key === key)
            if (!target) return

            const errorMs = Math.min(Math.abs(elapsedMs - target.targetMs), 3000)

            player.pressedKeys.push(key)
            player.attempts.push({ key, elapsedMs, errorMs })
        },

        finishLocalRound() {
            if (timerId) {
                clearTimeout(timerId)
                timerId = null
            }

            this.phase = 'results'

            const player = this.me
            if (player) {
                player.totalErrorMs = this.targets.reduce((sum, target) => {
                    const attempt = player.attempts.find(a => a.key === target.key)
                    return sum + (attempt ? attempt.errorMs : 3000)
                }, 0)
            }
        },

        receiveRoomState(snapshot) {
            this.roomCode = snapshot.roomCode
            this.phase = snapshot.phase
            this.round = snapshot.round
            this.hostId = snapshot.hostId
            this.targets = snapshot.targets
            this.players = snapshot.players
        }
    }
})