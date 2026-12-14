import { useCallback, useEffect, useRef, useState } from 'react'

const RAMP = '   .:-=+*#'
const OBJECT_POS_X = 0.5
const OBJECT_POS_Y = 0.1

/**
 * Coastal sunset hero banner displaying a muted looping video backdrop
 * (`/modern/vid.mp4`) with `/modern/banner.jpg` as poster/fallback,
 * reduced-motion static image support, subtle ASCII texture, and bottom fade.
 */
export default function AsciiBanner({ src, videoSrc }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const videoRef = useRef(null)
  const fallbackImgRef = useRef(null)

  const [failedVideoSrc, setFailedVideoSrc] = useState(null)
  const [fallbackFailed, setFallbackFailed] = useState(false)

  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  const showVideo =
    !reducedMotion && Boolean(videoSrc) && failedVideoSrc !== videoSrc
  const showFallbackImage = !showVideo && Boolean(src) && !fallbackFailed

  const renderAscii = useCallback(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const video = showVideo ? videoRef.current : null
    const img = showFallbackImage ? fallbackImgRef.current : null

    let media = null
    let mediaWidth = 0
    let mediaHeight = 0

    if (video && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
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
      // Ignore tainted canvas or decode errors; media remains visible
    }
  }, [showFallbackImage, showVideo])

  useEffect(() => {
    if (!showVideo || !videoRef.current) return
    const video = videoRef.current
    video.muted = true
    video.play().catch(() => {
      // Autoplay handled silently; poster remains visible
    })
  }, [showVideo, videoSrc])

  useEffect(() => {
    if (!showVideo && !showFallbackImage) return

    let timerId = null
    const video = showVideo ? videoRef.current : null
    const img = showFallbackImage ? fallbackImgRef.current : null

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
  }, [renderAscii, showFallbackImage, showVideo])

  return (
    <div
      ref={containerRef}
      className={`ascii-banner${showVideo || showFallbackImage ? '' : ' ascii-banner--fallback'}`}
      aria-hidden="true"
    >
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
          onError={() => setFailedVideoSrc(videoSrc)}
          className="ascii-banner-media"
        />
      )}
      {showFallbackImage && (
        <img
          ref={fallbackImgRef}
          src={src}
          alt=""
          onError={() => setFallbackFailed(true)}
          className="ascii-banner-media"
        />
      )}
      {(showVideo || showFallbackImage) && (
        <canvas ref={canvasRef} className="ascii-banner-canvas" />
      )}
      <div className="ascii-banner-atmosphere" />
      <div className="ascii-banner-fade" />
    </div>
  )
}
