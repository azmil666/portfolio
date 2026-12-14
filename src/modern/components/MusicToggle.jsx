import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { LuMusic, LuPause } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'

/**
 * Floating background music toggle.
 * Pre-initializes the Audio element on mount (`preload="auto"`), activates the
 * visual theme immediately on user click, and synchronizes state with actual
 * audio events and tab visibility without overlapping play/pause races.
 */
function MusicToggle({ onPlayingChange = null }) {
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  const audioRef = useRef(null)
  const playingRef = useRef(false)
  const intentRef = useRef('pause')
  const pendingPlayRef = useRef(false)
  const wasPlayingBeforeHideRef = useRef(false)
  const onPlayingChangeRef = useRef(onPlayingChange)

  useEffect(() => {
    onPlayingChangeRef.current = onPlayingChange
  }, [onPlayingChange])

  const updatePlaying = useCallback((next) => {
    if (playingRef.current === next) return
    playingRef.current = next
    setPlaying(next)
    onPlayingChangeRef.current?.(next)
  }, [])

  const startPlayback = useCallback(
    (audio) => {
      intentRef.current = 'play'
      updatePlaying(true)

      if (pendingPlayRef.current) return
      pendingPlayRef.current = true

      const playPromise = audio.play()
      if (!playPromise || typeof playPromise.then !== 'function') {
        pendingPlayRef.current = false
        setUnavailable(false)
        return
      }

      playPromise.then(
        () => {
          pendingPlayRef.current = false
          if (intentRef.current !== 'play') {
            audio.pause()
            return
          }
          setUnavailable(false)
          updatePlaying(true)
        },
        (err) => {
          pendingPlayRef.current = false
          if (err?.name === 'AbortError' || intentRef.current !== 'play') {
            return
          }
          intentRef.current = 'pause'
          updatePlaying(false)
          if (audio.error || err?.name === 'NotSupportedError') {
            setUnavailable(true)
          }
        }
      )
    },
    [updatePlaying]
  )

  useEffect(() => {
    const musicUrl = PROFILE.musicUrl
    if (!musicUrl) return

    const audio = new Audio()
    audio.src = musicUrl
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = 0.5
    audio.load()
    audioRef.current = audio

    const onPlay = () => {
      if (intentRef.current === 'play') {
        setUnavailable(false)
        updatePlaying(true)
      }
    }

    const onPause = () => {
      if (pendingPlayRef.current) return
      if (!document.hidden) {
        intentRef.current = 'pause'
        updatePlaying(false)
      }
    }

    const onError = () => {
      pendingPlayRef.current = false
      intentRef.current = 'pause'
      updatePlaying(false)
      setUnavailable(true)
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        const wasActive = intentRef.current === 'play' || !audio.paused
        wasPlayingBeforeHideRef.current = wasActive
        if (wasActive) {
          intentRef.current = 'pause'
          audio.pause()
          updatePlaying(false)
        }
      } else if (wasPlayingBeforeHideRef.current) {
        wasPlayingBeforeHideRef.current = false
        startPlayback(audio)
      }
    }

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('error', onError)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('error', onError)
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
    }
  }, [startPlayback, updatePlaying])

  const handleToggle = () => {
    const musicUrl = PROFILE.musicUrl
    if (!musicUrl) {
      setUnavailable(true)
      return
    }

    const audio = audioRef.current
    if (!audio) return

    if (unavailable) {
      setUnavailable(false)
      audio.src = musicUrl
      audio.load()
    }

    if (playingRef.current || intentRef.current === 'play') {
      intentRef.current = 'pause'
      updatePlaying(false)
      audio.pause()
      return
    }

    startPlayback(audio)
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

export default memo(MusicToggle)
