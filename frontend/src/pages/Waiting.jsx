import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'

export default function Waiting() {
  const navigate = useNavigate()
  const [intention, setIntention] = useState('')
  const [intentionSet, setIntentionSet] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [status, setStatus] = useState('idle') // idle | connecting | waiting | matched | disconnected
  const socketRef = useRef(null)
  const startTimeRef = useRef(null)

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const handleSetIntention = () => {
    if (!intention.trim()) return
    setIntentionSet(true)
    setStatus('connecting')

    const backendUrl = import.meta.env.VITE_BACKEND_URL || ''
    const socket = io(backendUrl, { path: '/socket.io' })
    socketRef.current = socket

    socket.on('connect', () => {
      setStatus('waiting')
      startTimeRef.current = Date.now()
      socket.emit('join_queue', { intention: intention.trim() })
    })

    socket.on('matched', ({ roomUrl, partnerIntention }) => {
      setStatus('matched')
      socket.disconnect()
      navigate('/room', { state: { roomUrl, partnerIntention } })
    })

    socket.on('disconnect', () => {
      if (status !== 'matched') {
        setStatus('disconnected')
      }
    })
  }

  // Timer
  useEffect(() => {
    if (!intentionSet) return
    const interval = setInterval(() => {
      if (startTimeRef.current) {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [intentionSet])

  // Cleanup socket on unmount
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-6">
      {/* Intention form — shown first */}
      {!intentionSet && (
        <div className="w-full max-w-md text-center animate-fade-in">
          <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-2">
            What are you working on?
          </h2>
          <p className="text-sm text-gray-500 mb-8">
            Your witness will see this. Be honest — it helps.
          </p>

          <input
            type="text"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSetIntention()}
            placeholder="tax return, dissertation, emails I've been avoiding for 3 weeks"
            className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-lg text-white placeholder-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
            autoFocus
          />

          <button
            onClick={handleSetIntention}
            disabled={!intention.trim()}
            className="w-full mt-5 px-6 py-3 bg-indigo-500 hover:bg-indigo-400 disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors duration-200"
          >
            Find a Witness
          </button>

          <button
            onClick={() => navigate('/')}
            className="mt-4 text-sm text-gray-600 hover:text-gray-400 transition-colors duration-200"
          >
            Never mind
          </button>
        </div>
      )}

      {/* Waiting state — shown after intention is set */}
      {intentionSet && (
        <div className="text-center animate-fade-in">
          {/* Pulsing indicator */}
          <div className="relative w-16 h-16 mx-auto mb-10">
            <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping" />
            <div className="absolute inset-2 rounded-full bg-indigo-500/30 animate-pulse-slow" />
            <div className="absolute inset-4 rounded-full bg-indigo-500" />
          </div>

          {/* Status text */}
          <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-3">
            {status === 'connecting' && 'Connecting...'}
            {status === 'waiting' && 'Finding your witness...'}
            {status === 'matched' && 'Found someone.'}
            {status === 'disconnected' && 'Connection lost.'}
          </h2>

          <p className="text-gray-500 text-sm mb-8">
            {status === 'waiting' && 'Someone out there needs you too.'}
            {status === 'connecting' && 'Establishing connection.'}
            {status === 'matched' && 'Redirecting you now.'}
            {status === 'disconnected' && 'Check your internet and try again.'}
          </p>

          {/* Timer */}
          {status === 'waiting' && (
            <div className="animate-fade-in-slow" style={{ animationDelay: '0.5s', opacity: 0 }}>
              <p className="text-xs text-gray-600 font-mono tracking-wider">
                {formatTime(elapsed)}
              </p>
            </div>
          )}

          {/* Cancel */}
          {(status === 'waiting' || status === 'connecting') && (
            <button
              onClick={() => {
                if (socketRef.current) socketRef.current.disconnect()
                navigate('/')
              }}
              className="mt-10 text-sm text-gray-600 hover:text-gray-400 transition-colors duration-200"
            >
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  )
}
