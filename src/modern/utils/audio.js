class SoundManager {
  constructor() {
    this.ctx = null
    this.enabled = false
    this.lastHoverAt = 0
    this.lastClickAt = 0
  }

  setEnabled(value) {
    this.enabled = Boolean(value)
  }

  getContext() {
    if (typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  playTone(startFreq, endFreq, durationSec, peakGain) {
    try {
      const ctx = this.getContext()
      if (!ctx) return
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(startFreq, now)
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec)
      }

      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + durationSec + 0.008)
    } catch {
      // Ignore Web Audio errors
    }
  }

  playHover() {
    if (!this.enabled) return
    const now = performance.now()
    if (now - this.lastHoverAt < 75) return
    this.lastHoverAt = now
    this.playTone(840, 680, 0.022, 0.01)
  }

  playClick() {
    if (!this.enabled) return
    const now = performance.now()
    if (now - this.lastClickAt < 40) return
    this.lastClickAt = now
    this.playTone(540, 720, 0.034, 0.022)
  }

  playToggle(isOn) {
    if (!isOn && !this.enabled) return
    if (isOn) {
      this.playTone(480, 720, 0.048, 0.022)
    } else {
      this.playTone(540, 380, 0.045, 0.018)
    }
  }
}

export const soundManager = new SoundManager()
