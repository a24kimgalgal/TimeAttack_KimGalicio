import { io } from 'socket.io-client'

export const socket = io(
    import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000',
    { autoConnect: false }
)

export function sendEvent(event, payload = {}) {
    return new Promise((resolve, reject) => {
        socket.timeout(5000).emit(event, payload, (err, response) => {
            if (err) return reject(new Error('El servidor no respon.'))
            if (!response?.ok) return reject(new Error(response?.error || 'Error desconegut.'))
            resolve(response)
        })
    })
}