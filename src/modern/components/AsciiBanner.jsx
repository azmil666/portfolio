import { useEffect, useRef, useState } from 'react'

const RAMP = '   .:-=+*#'

/**
 * Coastal sunset hero banner displaying a muted looping video backdrop
 * (`/modern/vid.mp4`) with `/modern/banner.jpg` as poster/fallback,
 * reduced-motion static image support, subtle ASCII texture, and bottom fade.
 */
export default function AsciiBanner({ src, videoSrc }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const imgRef = useRef(null)
  const videoRef = useRef(null)

  const [loadedSrc, setLoadedSrc] = useState(null)
  const [failedVideoSrc, setFailedVideoSrc] = useState(null)

  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  const hasImage = Boolean(src) && loadedSrc === src
  const showVideo =
    !reducedMotion && Boolean(videoSrc) && failedVideoSrc !== videoSrc

  useEffect(() => {
    if (!src) return
    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      imgRef.current = img
      setLoadedSrc(src)
    }
    img.onerror = () => {
      if (cancelled) return
      imgRef.current = null
      setLoadedSrc(null)
    }
    img.src = src

    return () => {
      cancelled = true
    }
  }, [src])

  useEffect(() => {
    if (!showVideo || !videoRef.current) return
    const video = videoRef.current
    video.muted = true
    video.play().catch(() => {
      // Autoplay handled silently; poster/fallback image remains visible
    })
  }, [showVideo, videoSrc])

  useEffect(() => {
    if (!hasImage || !imgRef.current || !containerRef.current || !canvasRef.current) {
      return
    }

    let timerId = null

    const renderAscii = () => {
      const container = containerRef.current
      const canvas = canvasRef.current
      const img = imgRef.current
      if (!container || !canvas || !img) return

      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)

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

      const imgRatio = img.width / img.height
      const targetRatio = width / height
      let sx = 0
      let sy = 0
      let sw = img.width
      let sh = img.height
      if (imgRatio > targetRatio) {
        sw = img.height * targetRatio
        sx = (img.width - sw) / 2
      } else {
        sh = img.width / targetRatio
        sy = (img.height - sh) / 2
      }

      offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows)
      const { data } = offCtx.getImageData(0, 0, cols, rows)

      ctx.font = '10px "Geist Mono", ui-monospace, monospace'
      ctx.textBaseline = 'top'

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
          if (ch === ' ') continue
          ctx.fillStyle = 'rgba(48, 35, 67, 0.24)'
          ctx.fillText(ch, c * cellW, r * cellH)
        }
      }
    }

    renderAscii()

    const handleResize = () => {
      if (timerId) clearTimeout(timerId)
      timerId = setTimeout(renderAscii, 150)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      if (timerId) clearTimeout(timerId)
    }
  }, [hasImage])

  return (
    <div
      ref={containerRef}
      className={`ascii-banner${hasImage || showVideo ? '' : ' ascii-banner--fallback'}`}
      aria-hidden="true"
    >
      {hasImage && (
        <img
          src={src}
          alt=""
          className="ascii-banner-img"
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
          onError={() => setFailedVideoSrc(videoSrc)}
          className="ascii-banner-img ascii-banner-video"
        />
      )}
      {hasImage && <canvas ref={canvasRef} className="ascii-banner-canvas" />}
      <div className="ascii-banner-atmosphere" />
      <div className="ascii-banner-fade" />
    </div>
  )
}
