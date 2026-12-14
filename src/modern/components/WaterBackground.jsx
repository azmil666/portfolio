import { memo, useCallback, useEffect, useRef, useState } from 'react'

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const DROP_FRAG_SRC = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uStrength;
in vec2 vUv;
out vec4 fragColor;

void main() {
  vec4 info = texture(uTex, vUv);
  float d = length(vUv - uCenter);
  float drop = max(0.0, 1.0 - d / uRadius);
  drop = 0.5 - cos(drop * 3.14159265) * 0.5;
  info.r += drop * uStrength;
  fragColor = info;
}
`

const UPDATE_FRAG_SRC = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uDelta;
in vec2 vUv;
out vec4 fragColor;

void main() {
  vec4 info = texture(uTex, vUv);
  vec2 dx = vec2(uDelta.x, 0.0);
  vec2 dy = vec2(0.0, uDelta.y);

  float avg = (
    texture(uTex, vUv - dx).r +
    texture(uTex, vUv + dx).r +
    texture(uTex, vUv - dy).r +
    texture(uTex, vUv + dy).r
  ) * 0.25;

  info.g += (avg - info.r) * 1.45;
  info.g *= 0.99;
  info.r += info.g;

  float nx = (texture(uTex, vUv + dx).r - texture(uTex, vUv - dx).r) * 0.5;
  float ny = (texture(uTex, vUv + dy).r - texture(uTex, vUv - dy).r) * 0.5;
  info.b = nx;
  info.a = ny;

  fragColor = info;
}
`

const RENDER_FRAG_SRC = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform float uTime;
uniform vec2 uResolution;
in vec2 vUv;
out vec4 fragColor;

// Sharp Voronoi ridge caustics (bright filaments between cells, not soft blobs)
float causticRidge(vec2 p, float t) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float minDist = 1.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 seed = i + neighbor;
      vec2 rnd = fract(sin(vec2(dot(seed, vec2(127.1, 311.7)), dot(seed, vec2(269.5, 183.3)))) * 43758.5453);
      vec2 pt = neighbor + 0.5 + 0.36 * sin(t + 6.2831 * rnd) - f;
      minDist = min(minDist, dot(pt, pt));
    }
  }
  return pow(clamp(sqrt(minDist), 0.0, 1.0), 5.5);
}

void main() {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec4 info = texture(uTex, vUv);
  vec2 normal = info.ba;

  // Multi-directional gentle surface swell
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  float swell =
    sin(p.x * 4.2 + uTime * 0.34) * 0.32 +
    cos(p.y * 3.5 - uTime * 0.26) * 0.32 +
    sin((p.x - p.y) * 2.8 + uTime * 0.21) * 0.22 +
    cos((p.x + p.y) * 5.1 - uTime * 0.18) * 0.14;

  // Dual-layer refracted caustic filaments
  vec2 refracted = p * 4.4 + normal * 5.2 + vec2(swell * 0.04, -swell * 0.03);
  float c1 = causticRidge(refracted, uTime * 0.52);
  float c2 = causticRidge(refracted * 1.42 + vec2(uTime * 0.11, -uTime * 0.08), uTime * 0.44);
  float caustics = clamp((c1 * 0.65 + c2 * 0.55), 0.0, 1.0);

  // Clear tropical turquoise palette
  vec3 deepWater = vec3(0.220, 0.561, 0.678);   // #388FAD
  vec3 turquoise = vec3(0.329, 0.725, 0.773);   // #54B9C5
  vec3 mainWater = vec3(0.557, 0.863, 0.910);   // #8EDCE8
  vec3 lightAqua = vec3(0.718, 0.929, 0.941);   // #B7EDF0
  vec3 softCyan  = vec3(0.451, 0.835, 0.835);   // #73D5D5
  vec3 sunlit    = vec3(0.882, 0.980, 0.973);   // #E1FAF8

  float depthFactor = clamp(0.48 + 0.28 * swell + info.r * 3.4 - vUv.y * 0.15, 0.0, 1.0);
  vec3 col = mix(deepWater, turquoise, smoothstep(0.04, 0.42, depthFactor));
  col = mix(col, mainWater, smoothstep(0.34, 0.74, depthFactor));
  col = mix(col, lightAqua, smoothstep(0.68, 1.0, depthFactor) * 0.6);

  // Crisp caustic web & sunlit highlights
  col = mix(col, softCyan, caustics * 0.26);
  col += sunlit * caustics * 0.24;

  // Defined specular sunlight reflections off ripple slopes
  vec2 totalSlope = normal * 9.5 + vec2(cos(p.x * 4.2 + uTime * 0.34), -sin(p.y * 3.5 - uTime * 0.26)) * 0.035;
  vec3 surfNormal = normalize(vec3(-totalSlope.x, -totalSlope.y, 1.0));
  vec3 lightDir = normalize(vec3(0.32, 0.52, 0.78));
  vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(surfNormal, halfVec), 0.0), 56.0);
  col += sunlit * spec * 0.65;

  fragColor = vec4(col, 1.0);
}
`

function getMaxDpr() {
  if (typeof window === 'undefined') return 1.5
  const cores = navigator.hardwareConcurrency || 8
  const mem = navigator.deviceMemory || 8
  const coarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  return cores <= 4 || mem <= 4 || coarsePointer ? 1.5 : 2
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl, vertSrc, fragSrc) {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc)
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc)
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert)
    if (frag) gl.deleteShader(frag)
    return null
  }
  const prog = gl.createProgram()
  if (!prog) {
    gl.deleteShader(vert)
    gl.deleteShader(frag)
    return null
  }
  gl.attachShader(prog, vert)
  gl.attachShader(prog, frag)
  gl.linkProgram(prog)
  gl.deleteShader(vert)
  gl.deleteShader(frag)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog)
    return null
  }
  return prog
}

function createSimTarget(gl, size, useHalfFloat) {
  const tex = gl.createTexture()
  const fbo = gl.createFramebuffer()
  if (!tex || !fbo) {
    if (fbo) gl.deleteFramebuffer(fbo)
    if (tex) gl.deleteTexture(tex)
    return null
  }

  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const internalFormat = useHalfFloat ? gl.RGBA16F : gl.RGBA32F
  const type = useHalfFloat ? gl.HALF_FLOAT : gl.FLOAT
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, size, size, 0, gl.RGBA, type, null)

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)

  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.bindTexture(gl.TEXTURE_2D, null)

  if (!ok) {
    gl.deleteFramebuffer(fbo)
    gl.deleteTexture(tex)
    return null
  }
  return { tex, fbo }
}

function disposeGpuResources(gl, res) {
  if (!gl || !res) return
  if (res.quadVao) gl.deleteVertexArray(res.quadVao)
  if (res.quadBuf) gl.deleteBuffer(res.quadBuf)
  if (res.dropProg) gl.deleteProgram(res.dropProg)
  if (res.updateProg) gl.deleteProgram(res.updateProg)
  if (res.renderProg) gl.deleteProgram(res.renderProg)
  if (res.targetA) {
    gl.deleteFramebuffer(res.targetA.fbo)
    gl.deleteTexture(res.targetA.tex)
  }
  if (res.targetB) {
    gl.deleteFramebuffer(res.targetB.fbo)
    gl.deleteTexture(res.targetB.tex)
  }
}

/**
 * Full-viewport WebGL2 water surface background activated by music playback.
 * Pre-warms GPU resources during idle time, displays a CSS gradient fallback
 * while initializing or on context loss, and reuses resources across toggles.
 */
function WaterBackground({ active }) {
  const canvasRef = useRef(null)
  const gpuRef = useRef(null)
  const rafRef = useRef(0)
  const stopTimerRef = useRef(0)
  const activeRef = useRef(active)
  const startTimeRef = useRef(0)
  const nextAutoDropRef = useRef(0)

  const [webglUnsupported, setWebglUnsupported] = useState(false)
  const [gpuReady, setGpuReady] = useState(false)
  const [contextLost, setContextLost] = useState(false)

  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  const hideCanvas = reducedMotion || webglUnsupported
  const showFallback = hideCanvas || contextLost || !gpuReady

  const initGpu = useCallback(() => {
    if (gpuRef.current || reducedMotion) return gpuRef.current
    const canvas = canvasRef.current
    if (!canvas) return null

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    })

    if (!gl || gl.isContextLost()) {
      queueMicrotask(() => setWebglUnsupported(true))
      return null
    }

    const extHalf = gl.getExtension('EXT_color_buffer_half_float')
    const extFloat = gl.getExtension('EXT_color_buffer_float')
    gl.getExtension('OES_texture_float_linear')
    gl.getExtension('OES_texture_half_float_linear')

    if (!extHalf && !extFloat) {
      queueMicrotask(() => setWebglUnsupported(true))
      return null
    }

    const simSize = 320
    const useHalfFloat = Boolean(extHalf)
    let targetA = createSimTarget(gl, simSize, useHalfFloat)
    let targetB = createSimTarget(gl, simSize, useHalfFloat)

    if ((!targetA || !targetB) && extFloat && useHalfFloat) {
      if (targetA) {
        gl.deleteFramebuffer(targetA.fbo)
        gl.deleteTexture(targetA.tex)
      }
      if (targetB) {
        gl.deleteFramebuffer(targetB.fbo)
        gl.deleteTexture(targetB.tex)
      }
      targetA = createSimTarget(gl, simSize, false)
      targetB = createSimTarget(gl, simSize, false)
    }

    if (!targetA || !targetB) {
      disposeGpuResources(gl, { targetA, targetB })
      queueMicrotask(() => setWebglUnsupported(true))
      return null
    }

    const dropProg = createProgram(gl, VERT_SRC, DROP_FRAG_SRC)
    const updateProg = createProgram(gl, VERT_SRC, UPDATE_FRAG_SRC)
    const renderProg = createProgram(gl, VERT_SRC, RENDER_FRAG_SRC)

    if (!dropProg || !updateProg || !renderProg) {
      disposeGpuResources(gl, { targetA, targetB, dropProg, updateProg, renderProg })
      queueMicrotask(() => setWebglUnsupported(true))
      return null
    }

    const quadVao = gl.createVertexArray()
    const quadBuf = gl.createBuffer()
    if (!quadVao || !quadBuf) {
      disposeGpuResources(gl, {
        targetA,
        targetB,
        dropProg,
        updateProg,
        renderProg,
        quadVao,
        quadBuf,
      })
      queueMicrotask(() => setWebglUnsupported(true))
      return null
    }

    gl.bindVertexArray(quadVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    )
    for (const prog of [dropProg, updateProg, renderProg]) {
      const loc = gl.getAttribLocation(prog, 'aPos')
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
      }
    }
    gl.bindVertexArray(null)

    const maxDpr = getMaxDpr()
    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      const w = Math.max(1, Math.floor(window.innerWidth * dpr))
      const h = Math.max(1, Math.floor(window.innerHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
    }

    resizeCanvas()

    const state = {
      gl,
      canvas,
      simSize,
      targetA,
      targetB,
      dropProg,
      updateProg,
      renderProg,
      quadVao,
      quadBuf,
      contextLost: false,
      resizeCanvas,
      locs: {
        dropTex: gl.getUniformLocation(dropProg, 'uTex'),
        dropCenter: gl.getUniformLocation(dropProg, 'uCenter'),
        dropRadius: gl.getUniformLocation(dropProg, 'uRadius'),
        dropStrength: gl.getUniformLocation(dropProg, 'uStrength'),
        updateTex: gl.getUniformLocation(updateProg, 'uTex'),
        updateDelta: gl.getUniformLocation(updateProg, 'uDelta'),
        renderTex: gl.getUniformLocation(renderProg, 'uTex'),
        renderTime: gl.getUniformLocation(renderProg, 'uTime'),
        renderRes: gl.getUniformLocation(renderProg, 'uResolution'),
      },
    }

    gpuRef.current = state
    return state
  }, [reducedMotion])

  const renderStaticFrame = useCallback((state) => {
    if (!state || state.contextLost) return
    const { gl, canvas, renderProg, quadVao, locs } = state
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(renderProg)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, state.targetA.tex)
    gl.uniform1i(locs.renderTex, 0)
    gl.uniform1f(locs.renderTime, 0)
    gl.uniform2f(locs.renderRes, canvas.width, canvas.height)
    gl.bindVertexArray(quadVao)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }, [])

  const addDrop = useCallback((x, y, radius, strength) => {
    const state = gpuRef.current
    if (!state || state.contextLost) return
    const { gl, simSize, dropProg, quadVao, locs } = state
    gl.viewport(0, 0, simSize, simSize)
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.targetB.fbo)
    gl.useProgram(dropProg)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, state.targetA.tex)
    gl.uniform1i(locs.dropTex, 0)
    gl.uniform2f(locs.dropCenter, x, y)
    gl.uniform1f(locs.dropRadius, radius)
    gl.uniform1f(locs.dropStrength, strength)
    gl.bindVertexArray(quadVao)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    const tmp = state.targetA
    state.targetA = state.targetB
    state.targetB = tmp
  }, [])

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [])

  const startLoop = useCallback(() => {
    if (rafRef.current || document.hidden || reducedMotion) return
    const state = gpuRef.current
    if (!state || state.contextLost) return

    if (!startTimeRef.current) {
      startTimeRef.current = performance.now()
      nextAutoDropRef.current = startTimeRef.current + 1600
    }

    const tick = (now) => {
      if (document.hidden) {
        rafRef.current = 0
        return
      }
      const current = gpuRef.current
      if (!current || current.contextLost) {
        rafRef.current = 0
        return
      }

      if (activeRef.current && now >= nextAutoDropRef.current) {
        addDrop(
          0.14 + Math.random() * 0.72,
          0.14 + Math.random() * 0.72,
          0.025 + Math.random() * 0.018,
          0.018 + Math.random() * 0.008
        )
        nextAutoDropRef.current = now + 1700 + Math.random() * 1900
      }

      const { gl, canvas, simSize, updateProg, renderProg, quadVao, locs } = current
      gl.viewport(0, 0, simSize, simSize)
      gl.bindFramebuffer(gl.FRAMEBUFFER, current.targetB.fbo)
      gl.useProgram(updateProg)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, current.targetA.tex)
      gl.uniform1i(locs.updateTex, 0)
      gl.uniform2f(locs.updateDelta, 1 / simSize, 1 / simSize)
      gl.bindVertexArray(quadVao)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      const tmp = current.targetA
      current.targetA = current.targetB
      current.targetB = tmp

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(renderProg)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, current.targetA.tex)
      gl.uniform1i(locs.renderTex, 0)
      gl.uniform1f(locs.renderTime, (now - startTimeRef.current) * 0.001)
      gl.uniform2f(locs.renderRes, canvas.width, canvas.height)
      gl.bindVertexArray(quadVao)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [addDrop, reducedMotion])

  // Pre-warm GPU resources early and manage resize, visibility, and context loss/recovery
  useEffect(() => {
    if (reducedMotion) return
    let idleId = 0
    let timeoutId = 0
    let resizeRaf = 0

    const warmUp = () => {
      const state = initGpu()
      if (!state) return
      renderStaticFrame(state)
      setGpuReady(true)
      if (activeRef.current && !document.hidden) {
        addDrop(0.5, 0.5, 0.042, 0.032)
        startLoop()
      }
    }

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(warmUp, { timeout: 500 })
    } else {
      timeoutId = window.setTimeout(warmUp, 120)
    }

    const canvas = canvasRef.current
    const onResize = () => {
      if (resizeRaf) return
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0
        gpuRef.current?.resizeCanvas?.()
      })
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop()
      } else if (activeRef.current && gpuRef.current && !gpuRef.current.contextLost) {
        startLoop()
      }
    }

    const onContextLost = (e) => {
      e.preventDefault()
      stopLoop()
      if (gpuRef.current) gpuRef.current.contextLost = true
      setContextLost(true)
    }

    const onContextRestored = () => {
      gpuRef.current = null
      setContextLost(false)
      setGpuReady(false)
      warmUp()
    }

    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    canvas?.addEventListener('webglcontextlost', onContextLost)
    canvas?.addEventListener('webglcontextrestored', onContextRestored)

    return () => {
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
      if (timeoutId) clearTimeout(timeoutId)
      if (resizeRaf) cancelAnimationFrame(resizeRaf)
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current)
      stopLoop()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      canvas?.removeEventListener('webglcontextlost', onContextLost)
      canvas?.removeEventListener('webglcontextrestored', onContextRestored)

      const state = gpuRef.current
      if (state) {
        disposeGpuResources(state.gl, state)
        gpuRef.current = null
      }
    }
  }, [addDrop, initGpu, reducedMotion, renderStaticFrame, startLoop, stopLoop])

  // Start/resume or gracefully fade-out and pause animation loop on active toggle
  useEffect(() => {
    activeRef.current = active
    if (reducedMotion) return

    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current)
      stopTimerRef.current = 0
    }

    if (!active) {
      if (rafRef.current) {
        stopTimerRef.current = window.setTimeout(() => {
          if (!activeRef.current) stopLoop()
        }, 1200)
      }
      return
    }

    let initRaf = 0
    const activate = () => {
      if (!activeRef.current) return
      const state = initGpu()
      if (!state || state.contextLost) return
      setGpuReady(true)
      addDrop(0.5, 0.5, 0.042, 0.032)
      startLoop()
    }

    if (gpuRef.current) {
      activate()
    } else {
      // Defer init by 1 frame so CSS fallback + theme transition paint immediately
      initRaf = requestAnimationFrame(() => {
        if (!activeRef.current) return
        const state = initGpu()
        if (!state || state.contextLost) return
        renderStaticFrame(state)
        activate()
      })
    }

    let lastPointerAt = 0
    const onPointerMove = (e) => {
      if (e.pointerType === 'touch' || !activeRef.current) return
      const now = performance.now()
      if (now - lastPointerAt < 65) return
      lastPointerAt = now
      const nx = e.clientX / Math.max(1, window.innerWidth)
      const ny = 1 - e.clientY / Math.max(1, window.innerHeight)
      addDrop(nx, ny, 0.022, 0.016)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      if (initRaf) cancelAnimationFrame(initRaf)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [active, addDrop, initGpu, reducedMotion, renderStaticFrame, startLoop, stopLoop])

  return (
    <div
      className={`water-bg-layer${active ? ' water-bg-layer--active' : ''}${showFallback ? ' water-bg-layer--fallback' : ''}`}
      aria-hidden="true"
    >
      {!hideCanvas && (
        <canvas
          ref={canvasRef}
          className="water-bg-canvas"
          style={showFallback ? { opacity: 0 } : undefined}
        />
      )}
    </div>
  )
}

export default memo(WaterBackground)
