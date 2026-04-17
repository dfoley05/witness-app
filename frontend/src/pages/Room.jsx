import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import DailyIframe from '@daily-co/daily-js'

export default function Room() {
  const navigate = useNavigate()
  const location = useLocation()
  const { roomUrl, partnerIntention } = location.state || {}

  const [sessionSeconds, setSessionSeconds] = useState(0)
  const [callState, setCallState] = useState('joining') // joining | joined | left | error

  const dailyContainerRef = useRef(null)
  const dailyFrameRef = useRef(null)
  const timerRef = useRef(null)

  // Redirect if no room URL
  useEffect(() => {
    if (!roomUrl) {
      navigate('/', { replace: true })
    }
  }, [roomUrl, navigate])

  // Session timer
  useEffect(() => {
    const start = Date.now()
    timerRef.current = setInterval(() => {
      setSessionSeconds(Math.floor((Date.now() - start) / 1000))
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Join Daily.co call
  useEffect(() => {
    if (!roomUrl || !dailyContainerRef.current) return

    let frame
    try {
      frame = DailyIframe.createFrame(dailyContainerRef.current, {
        iframeStyle: {
          width: '100%',
          height: '100%',
          border: 'none',
          borderRadius: '0',
          background: '#030712',
        },
        showLeaveButton: false,
        showFullscreenButton: false,
      })

      dailyFrameRef.current = frame

      frame.on('joined-meeting', () => {
        setCallState('joined')
      })

      frame.on('left-meeting', () => {
        setCallState('left')
      })

      frame.on('error', () => {
        setCallState('error')
      })

      frame.join({ url: roomUrl })
    } catch (err) {
      console.error('Daily.co error:', err)
      setCallState('error')
    }

    return () => {
      if (frame) {
        try {
          frame.destroy()
        } catch (e) {
          // ignore
        }
      }
    }
  }, [roomUrl])

  const formatTimer = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    }
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const handleEndSession = () => {
    if (dailyFrameRef.current) {
      try {
        dailyFrameRef.current.leave()
        dailyFrameRef.current.destroy()
      } catch (e) {
        // ignore
      }
    }
    if (timerRef.current) clearInterval(timerRef.current)
    navigate('/', { replace: true })
  }

  if (!roomUrl) return null

  return (
    <div className="h-screen bg-gray-950 flex flex-col overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-800/50 bg-gray-950/80 backdrop-blur-sm z-10 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <span className="text-xs font-mono text-gray-500 tracking-wider shrink-0">
            WITNESS
          </span>
          {partnerIntention && (
            <span className="text-sm text-gray-600 truncate">
              They're working on: <span className="text-gray-400">{partnerIntention}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="text-sm font-mono text-gray-500 tabular-nums">
            {formatTimer(sessionSeconds)}
          </span>
          <button
            onClick={handleEndSession}
            className="px-4 py-1.5 text-sm text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 rounded-md transition-colors duration-200"
          >
            End session
          </button>
        </div>
      </header>

      {/* Video area */}
      <main className="flex-1 relative">
        <div
          ref={dailyContainerRef}
          className="absolute inset-0"
        />

        {/* Loading overlay */}
        {callState === 'joining' && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
            <div className="text-center">
              <div className="w-10 h-10 mx-auto mb-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-500">Joining room...</p>
            </div>
          </div>
        )}

        {/* Error overlay */}
        {callState === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
            <div className="text-center">
              <p className="text-gray-400 mb-4">Something went wrong connecting to the room.</p>
              <button
                onClick={() => navigate('/')}
                className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Go back
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
