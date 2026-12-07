import { useEffect, useRef, useState } from 'react'

const RAMP = ' .:-=+*#%@'

/**
 * Static ASCII-art banner rendered from a source image onto a canvas,
 * falling back to a CSS dotted-grid pattern if the image is unavailable.
 */
export default function AsciiBanner({ src, theme }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const imgRef = useRef(null)
  const [loadedSrc, setLoadedSrc] = useState(null)
  const hasImage = Boolean(src) && loadedSrc === src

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

      const cellW = 7
      const cellH = 11
      const cols = Math.max(1, Math.floor(width / cellW))
      const rows = Math.max(1, Math.floor(height / cellH))

      const offscreen = document.createElement('canvas')
      offscreen.width = cols
      offscreen.height = rows
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true })
      if (!offCtx) return

      // Cover-crop source image into offscreen grid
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

      const isLight = theme === 'light'
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = (r * cols + c) * 4
          const red = data[idx]
          const green = data[idx + 1]
          const blue = data[idx + 2]
          const lum = (0.299 * red + 0.587 * green + 0.114 * blue) / 255
          const charIdx = Math.min(
            RAMP.length - 1,
            Math.floor((isLight ? 1 - lum : lum) * (RAMP.length - 1))
          )
          const ch = RAMP[charIdx]
          if (ch === ' ') continue
          ctx.fillStyle = isLight
            ? `rgba(${Math.round(red * 0.55)}, ${Math.round(green * 0.55)}, ${Math.round(blue * 0.55)}, 0.85)`
            : `rgba(${red}, ${green}, ${blue}, 0.9)`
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
  }, [hasImage, theme])

  return (
    <div
      ref={containerRef}
      className={`ascii-banner${hasImage ? '' : ' ascii-banner--fallback'}`}
      aria-hidden="true"
    >
      {hasImage && <canvas ref={canvasRef} className="ascii-banner-canvas" />}
      <div className="ascii-banner-fade" />
    </div>
  )
}
