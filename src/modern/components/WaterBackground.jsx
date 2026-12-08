import { useEffect, useRef, useState } from 'react'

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

  info.g += (avg - info.r) * 1.4;
  info.g *= 0.988;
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

float causticLayer(vec2 p, float t) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float minDist = 1.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 seed = i + neighbor;
      vec2 rnd = fract(sin(vec2(dot(seed, vec2(127.1, 311.7)), dot(seed, vec2(269.5, 183.3)))) * 43758.5453);
      vec2 pt = neighbor + 0.5 + 0.35 * sin(t + 6.2831 * rnd) - f;
      minDist = min(minDist, dot(pt, pt));
    }
  }
  return pow(clamp(1.0 - sqrt(minDist), 0.0, 1.0), 3.0);
}

void main() {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec4 info = texture(uTex, vUv);
  vec2 normal = info.ba;

  // Gentle low-frequency tropical swell
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  float swell =
    sin(p.x * 3.1 + uTime * 0.28) * 0.35 +
    cos(p.y * 2.6 - uTime * 0.22) * 0.35 +
    sin((p.x + p.y) * 1.9 + uTime * 0.17) * 0.3;

  // Distort UV slightly with wave normals for caustics & reflections
  vec2 distorted = p * 5.2 + normal * 2.6;
  float c1 = causticLayer(distorted, uTime * 0.45);
  float c2 = causticLayer(distorted * 1.35 - vec2(uTime * 0.12, uTime * 0.09), uTime * 0.38);
  float caustics = clamp((c1 + c2) * 0.55, 0.0, 1.0);

  // Tropical turquoise palette
  vec3 deepWater = vec3(0.220, 0.561, 0.678);   // #388FAD
  vec3 turquoise = vec3(0.329, 0.725, 0.773);   // #54B9C5
  vec3 mainWater = vec3(0.557, 0.863, 0.910);   // #8EDCE8
  vec3 lightAqua = vec3(0.718, 0.929, 0.941);   // #B7EDF0
  vec3 softCyan  = vec3(0.451, 0.835, 0.835);   // #73D5D5
  vec3 sunlit    = vec3(0.882, 0.980, 0.973);   // #E1FAF8

  float depthFactor = clamp(0.5 + 0.32 * swell + info.r * 2.2 - vUv.y * 0.18, 0.0, 1.0);
  vec3 col = mix(deepWater, turquoise, smoothstep(0.05, 0.45, depthFactor));
  col = mix(col, mainWater, smoothstep(0.35, 0.75, depthFactor));
  col = mix(col, lightAqua, smoothstep(0.7, 1.0, depthFactor) * 0.65);

  // Subtle cyan shimmer & caustics
  col = mix(col, softCyan, caustics * 0.22);
  col += sunlit * caustics * 0.16;

  // Specular sunlight glints from wave slope
  vec3 surfNormal = normalize(vec3(-normal.x * 4.5, -normal.y * 4.5, 1.0));
  vec3 lightDir = normalize(vec3(0.35, 0.55, 0.75));
  vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(surfNormal, halfVec), 0.0), 42.0);
  col += sunlit * spec * 0.55;

  fragColor = vec4(col, 1.0);
}
`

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
  if (!prog) return null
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
  if (!tex || !fbo) return null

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

/**
 * Full-viewport WebGL2 water surface background activated by music playback.
 * Uses GPU ping-pong wave equation, caustics, and sunlight reflections with
 * graceful CSS fallback when WebGL2 float FBOs are unavailable.
 */
export default function WaterBackground({ active }) {
  const canvasRef = useRef(null)
  const [webglUnsupported, setWebglUnsupported] = useState(false)
  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const useFallback = reducedMotion || webglUnsupported

  useEffect(() => {
    if (!active || reducedMotion) return

    const canvas = canvasRef.current
    if (!canvas) return

    const failToFallback = () => {
      queueMicrotask(() => setWebglUnsupported(true))
    }

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    })

    if (!gl) {
      failToFallback()
      return
    }

    const extHalf = gl.getExtension('EXT_color_buffer_half_float')
    const extFloat = gl.getExtension('EXT_color_buffer_float')
    gl.getExtension('OES_texture_float_linear')
    gl.getExtension('OES_texture_half_float_linear')

    if (!extHalf && !extFloat) {
      failToFallback()
      return
    }

    const simSize = 224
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
      failToFallback()
      return
    }

    const dropProg = createProgram(gl, VERT_SRC, DROP_FRAG_SRC)
    const updateProg = createProgram(gl, VERT_SRC, UPDATE_FRAG_SRC)
    const renderProg = createProgram(gl, VERT_SRC, RENDER_FRAG_SRC)

    if (!dropProg || !updateProg || !renderProg) {
      failToFallback()
      return
    }

    const quadVao = gl.createVertexArray()
    const quadBuf = gl.createBuffer()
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

    const dropTexLoc = gl.getUniformLocation(dropProg, 'uTex')
    const dropCenterLoc = gl.getUniformLocation(dropProg, 'uCenter')
    const dropRadiusLoc = gl.getUniformLocation(dropProg, 'uRadius')
    const dropStrengthLoc = gl.getUniformLocation(dropProg, 'uStrength')

    const updateTexLoc = gl.getUniformLocation(updateProg, 'uTex')
    const updateDeltaLoc = gl.getUniformLocation(updateProg, 'uDelta')

    const renderTexLoc = gl.getUniformLocation(renderProg, 'uTex')
    const renderTimeLoc = gl.getUniformLocation(renderProg, 'uTime')
    const renderResLoc = gl.getUniformLocation(renderProg, 'uResolution')

    const swapTargets = () => {
      const tmp = targetA
      targetA = targetB
      targetB = tmp
    }

    const addDrop = (x, y, radius, strength) => {
      gl.viewport(0, 0, simSize, simSize)
      gl.bindFramebuffer(gl.FRAMEBUFFER, targetB.fbo)
      gl.useProgram(dropProg)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, targetA.tex)
      gl.uniform1i(dropTexLoc, 0)
      gl.uniform2f(dropCenterLoc, x, y)
      gl.uniform1f(dropRadiusLoc, radius)
      gl.uniform1f(dropStrengthLoc, strength)
      gl.bindVertexArray(quadVao)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      swapTargets()
    }

    const stepSimulation = () => {
      gl.viewport(0, 0, simSize, simSize)
      gl.bindFramebuffer(gl.FRAMEBUFFER, targetB.fbo)
      gl.useProgram(updateProg)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, targetA.tex)
      gl.uniform1i(updateTexLoc, 0)
      gl.uniform2f(updateDeltaLoc, 1 / simSize, 1 / simSize)
      gl.bindVertexArray(quadVao)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      swapTargets()
    }

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.floor(window.innerWidth * dpr))
      const h = Math.max(1, Math.floor(window.innerHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
    }

    resizeCanvas()

    // Initial welcoming ripple when water world activates
    addDrop(0.5, 0.52, 0.045, 0.04)

    let rafId = 0
    let contextLost = false
    let startTime = performance.now()
    let nextAutoDropAt = startTime + 1400
    let lastPointerAt = 0

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch' || contextLost) return
      const now = performance.now()
      if (now - lastPointerAt < 65) return
      lastPointerAt = now
      const nx = e.clientX / Math.max(1, window.innerWidth)
      const ny = 1 - e.clientY / Math.max(1, window.innerHeight)
      addDrop(nx, ny, 0.024, 0.018)
    }

    const onContextLost = (e) => {
      e.preventDefault()
      contextLost = true
      if (rafId) cancelAnimationFrame(rafId)
      setWebglUnsupported(true)
    }

    const tick = (now) => {
      if (contextLost) return
      if (!document.hidden) {
        if (now >= nextAutoDropAt) {
          addDrop(
            0.15 + Math.random() * 0.7,
            0.15 + Math.random() * 0.7,
            0.028 + Math.random() * 0.016,
            0.022
          )
          nextAutoDropAt = now + 1800 + Math.random() * 1600
        }

        stepSimulation()

        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.useProgram(renderProg)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, targetA.tex)
        gl.uniform1i(renderTexLoc, 0)
        gl.uniform1f(renderTimeLoc, (now - startTime) * 0.001)
        gl.uniform2f(renderResLoc, canvas.width, canvas.height)
        gl.bindVertexArray(quadVao)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('resize', resizeCanvas, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    canvas.addEventListener('webglcontextlost', onContextLost)

    rafId = requestAnimationFrame(tick)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      gl.deleteVertexArray(quadVao)
      gl.deleteBuffer(quadBuf)
      gl.deleteProgram(dropProg)
      gl.deleteProgram(updateProg)
      gl.deleteProgram(renderProg)
      if (targetA) {
        gl.deleteFramebuffer(targetA.fbo)
        gl.deleteTexture(targetA.tex)
      }
      if (targetB) {
        gl.deleteFramebuffer(targetB.fbo)
        gl.deleteTexture(targetB.tex)
      }
    }
  }, [active, reducedMotion])

  return (
    <div
      className={`water-bg-layer${active ? ' water-bg-layer--active' : ''}${useFallback ? ' water-bg-layer--fallback' : ''}`}
      aria-hidden="true"
    >
      {!useFallback && <canvas ref={canvasRef} className="water-bg-canvas" />}
    </div>
  )
}
