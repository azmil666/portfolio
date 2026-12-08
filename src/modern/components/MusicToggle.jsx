import { useEffect, useRef, useState } from 'react'
import { LuMusic, LuPause } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'
import { soundManager } from '../utils/audio.js'

/**
 * Floating background music toggle.
 * Never autoplays, never persists playing state across visits, and handles
 * missing audio files gracefully without repeated console errors.
 */
export default function MusicToggle({ onPlayingChange = null }) {
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const audioRef = useRef(null)
  const wasPlayingBeforeHideRef = useRef(false)

  useEffect(() => {
    onPlayingChange?.(playing)
  }, [playing, onPlayingChange])

  useEffect(() => {
    const onVisibilityChange = () => {
      const audio = audioRef.current
      if (!audio) return
      if (document.hidden) {
        wasPlayingBeforeHideRef.current = !audio.paused
        if (!audio.paused) {
          audio.pause()
          setPlaying(false)
        }
      } else if (wasPlayingBeforeHideRef.current) {
        wasPlayingBeforeHideRef.current = false
        audio
          .play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false))
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
        audioRef.current = null
      }
    }
  }, [])

  const getOrCreateAudio = () => {
    if (audioRef.current) return audioRef.current
    const audio = new Audio()
    audio.src = PROFILE.musicUrl
    audio.loop = true
    audio.preload = 'none'
    audio.volume = 0.5
    audio.addEventListener('error', () => {
      setPlaying(false)
      setUnavailable(true)
    })
    audioRef.current = audio
    return audio
  }

  const handleToggle = async () => {
    if (!PROFILE.musicUrl) {
      setUnavailable(true)
      return
    }

    // Allow retrying if the user previously hit a missing file and later added it
    if (unavailable) {
      if (audioRef.current) {
        audioRef.current.src = PROFILE.musicUrl
      }
      setUnavailable(false)
    }

    const audio = getOrCreateAudio()

    if (!audio.paused) {
      audio.pause()
      setPlaying(false)
      soundManager.playToggle(false)
      return
    }

    try {
      await audio.play()
      setPlaying(true)
      setUnavailable(false)
      soundManager.playToggle(true)
    } catch {
      setPlaying(false)
      setUnavailable(true)
    }
  }

  const label = unavailable
    ? 'Background music unavailable (add public/audio/vice-city.mp3)'
    : playing
      ? 'Pause background music'
      : 'Play background music'

  return (
    <button
      type="button"
      className={`floating-btn music-toggle-btn${playing ? ' music-toggle-btn--playing' : ''}${unavailable ? ' music-toggle-btn--unavailable' : ''}`}
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={playing}
      title={label}
    >
      {playing ? (
        <LuPause size={16} aria-hidden="true" />
      ) : (
        <LuMusic size={16} aria-hidden="true" />
      )}
      {playing && <span className="music-pulse" aria-hidden="true" />}
    </button>
  )
}
