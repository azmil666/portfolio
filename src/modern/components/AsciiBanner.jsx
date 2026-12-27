import { useCallback, useEffect, useRef, useState } from 'react'

const RAMP = '   .:-=+*#'
const OBJECT_POS_X = 0.5
const OBJECT_POS_Y = 0.1

/**
 * Coastal sunset hero banner displaying `/modern/banner.jpg` as the reliable
 * initial/fallback layer and `/modern/vid.mp4` once `playing` is confirmed,
 * with user-gesture retry when autoplay is restricted, reduced-motion support,
 * subtle ASCII texture, and bottom fade.
 */
export default function AsciiBanner({ src, videoSrc }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const videoRef = useRef(null)
  const imgRef = useRef(null)
  const mountedRef = useRef(true)
  const retryInFlightRef = useRef(false)

  const [isPlaying, setIsPlaying] = useState(false)
  const [autoplayBlocked, setAutoplayBlocked] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  const showImage = Boolean(src) && !imageFailed
  const showVideo = !reducedMotion && Boolean(videoSrc) && !videoFailed

  const renderAscii = useCallback(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const video = showVideo ? videoRef.current : null
    const img = showImage ? imgRef.current : null

    let media = null
    let mediaWidth = 0
    let mediaHeight = 0

    if (
      video &&
      isPlaying &&
      video.readyState >= 2 &&
      video.videoWidth > 0 &&
      video.videoHeight > 0
    ) {
      media = video
      mediaWidth = video.videoWidth
      mediaHeight = video.videoHeight
    } else if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      media = img
      mediaWidth = img.naturalWidth
      mediaHeight = img.naturalHeight
    }

    if (!media) return

    const width = container.clientWidth
    const height = container.clientHeight
    if (!width || !height) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const targetW = Math.floor(width * dpr)
    const targetH = Math.floor(height * dpr)
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW
      canvas.height = targetH
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const cellW = 10
    const cellH = 14
    const cols = Math.max(1, Math.floor(width / cellW))
    const rows = Math.max(1, Math.floor(height / cellH))

    const offscreen = document.createElement('canvas')
    offscreen.width = cols
    offscreen.height = rows
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true })
    if (!offCtx) return

    const mediaRatio = mediaWidth / mediaHeight
    const targetRatio = width / height
    let sx = 0
    let sy = 0
    let sw = mediaWidth
    let sh = mediaHeight

    if (mediaRatio > targetRatio) {
      sw = mediaHeight * targetRatio
      sx = (mediaWidth - sw) * OBJECT_POS_X
    } else {
      sh = mediaWidth / targetRatio
      sy = (mediaHeight - sh) * OBJECT_POS_Y
    }

    try {
      offCtx.drawImage(media, sx, sy, sw, sh, 0, 0, cols, rows)
      const { data } = offCtx.getImageData(0, 0, cols, rows)

      ctx.font = '10px "Geist Mono", ui-monospace, monospace'
      ctx.textBaseline = 'top'
      ctx.fillStyle = 'rgba(48, 35, 67, 0.24)'

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = (r * cols + c) * 4
          const lum =
            (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) /
            255
          const charIdx = Math.min(
            RAMP.length - 1,
            Math.floor((1 - lum) * (RAMP.length - 1))
          )
          const ch = RAMP[charIdx]
          if (ch !== ' ') {
            ctx.fillText(ch, c * cellW, r * cellH)
          }
        }
      }
    } catch {
      // Ignore tainted canvas or decode errors; fallback media remains visible
    }
  }, [isPlaying, showImage, showVideo])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Attempt muted inline autoplay on mount and attach media lifecycle listeners
  useEffect(() => {
    if (!showVideo || !videoRef.current) return
    const video = videoRef.current
    let cleanedUp = false

    const handlePlay = () => {
      if (!mountedRef.current) return
      setAutoplayBlocked(false)
    }

    const handlePlaying = () => {
      if (!mountedRef.current) return
      setIsPlaying(true)
      setAutoplayBlocked(false)
    }

    const handlePause = () => {
      if (!mountedRef.current || cleanedUp || video.ended) return
      setIsPlaying(false)
    }

    const handleError = () => {
      if (!mountedRef.current) return
      setIsPlaying(false)
      setAutoplayBlocked(false)
      setVideoFailed(true)
    }

    video.addEventListener('play', handlePlay)
    video.addEventListener('playing', handlePlaying)
    video.addEventListener('pause', handlePause)
    video.addEventListener('error', handleError)

    video.muted = true
    video.playsInline = true

    const playPromise = video.play()
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(
        () => {
          if (!mountedRef.current || cleanedUp) return
          setAutoplayBlocked(false)
        },
        (err) => {
          if (!mountedRef.current || cleanedUp) return
          if (err?.name === 'AbortError') return
          setIsPlaying(false)
          if (video.error || err?.name === 'NotSupportedError') {
            setVideoFailed(true)
          } else {
            setAutoplayBlocked(true)
          }
        }
      )
    }

    return () => {
      cleanedUp = true
      video.removeEventListener('play', handlePlay)
      video.removeEventListener('playing', handlePlaying)
      video.removeEventListener('pause', handlePause)
      video.removeEventListener('error', handleError)
    }
  }, [showVideo, videoSrc])

  // Retry playback synchronously on first genuine user interaction when autoplay was blocked
  useEffect(() => {
    if (!showVideo || !autoplayBlocked) return

    const handleUserInteraction = () => {
      const video = videoRef.current
      if (!video || retryInFlightRef.current) return

      retryInFlightRef.current = true
      video.muted = true
      video.playsInline = true

      const playPromise = video.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(
          () => {
            retryInFlightRef.current = false
            if (!mountedRef.current) return
            setAutoplayBlocked(false)
          },
          (err) => {
            retryInFlightRef.current = false
            if (!mountedRef.current) return
            if (err?.name === 'AbortError') return
            setIsPlaying(false)
            if (video.error || err?.name === 'NotSupportedError') {
              setAutoplayBlocked(false)
              setVideoFailed(true)
            }
          }
        )
      } else {
        retryInFlightRef.current = false
      }
    }

    window.addEventListener('pointerdown', handleUserInteraction, { passive: true })
    window.addEventListener('keydown', handleUserInteraction, { passive: true })

    return () => {
      retryInFlightRef.current = false
      window.removeEventListener('pointerdown', handleUserInteraction)
      window.removeEventListener('keydown', handleUserInteraction)
    }
  }, [autoplayBlocked, showVideo])

  // Render subtle ASCII texture from active media and update on debounced resize
  useEffect(() => {
    if (!showVideo && !showImage) return

    let timerId = null
    const video = showVideo ? videoRef.current : null
    const img = showImage ? imgRef.current : null

    renderAscii()

    const handleResize = () => {
      if (timerId) clearTimeout(timerId)
      timerId = setTimeout(renderAscii, 150)
    }

    video?.addEventListener('loadeddata', renderAscii)
    img?.addEventListener('load', renderAscii)
    window.addEventListener('resize', handleResize, { passive: true })

    return () => {
      video?.removeEventListener('loadeddata', renderAscii)
      img?.removeEventListener('load', renderAscii)
      window.removeEventListener('resize', handleResize)
      if (timerId) clearTimeout(timerId)
    }
  }, [renderAscii, showImage, showVideo])

  const videoVisible = showVideo && isPlaying && !autoplayBlocked
  const imageHidden = videoVisible

  return (
    <div
      ref={containerRef}
      className={`ascii-banner${showVideo || showImage ? '' : ' ascii-banner--fallback'}`}
      aria-hidden="true"
    >
      {showImage && (
        <img
          ref={imgRef}
          src={src}
          alt=""
          onError={() => setImageFailed(true)}
          className={`ascii-banner-media ascii-banner-media--poster${imageHidden ? ' ascii-banner-media--hidden' : ''}`}
        />
      )}
      {showVideo && (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={src}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          className={`ascii-banner-media ascii-banner-media--video${videoVisible ? '' : ' ascii-banner-media--hidden'}`}
        />
      )}
      {(showVideo || showImage) && (
        <canvas ref={canvasRef} className="ascii-banner-canvas" />
      )}
      <div className="ascii-banner-atmosphere" />
      <div className="ascii-banner-fade" />
    </div>
  )
}
