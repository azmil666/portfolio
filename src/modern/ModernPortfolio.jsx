import { useCallback, useEffect, useRef, useState } from 'react'
import About from './components/About.jsx'
import AsciiBanner from './components/AsciiBanner.jsx'
import Contact from './components/Contact.jsx'
import ContributionGraph from './components/ContributionGraph.jsx'
import Footer from './components/Footer.jsx'
import Identity from './components/Identity.jsx'
import Projects from './components/Projects.jsx'
import ScrollTop from './components/ScrollTop.jsx'
import Skills from './components/Skills.jsx'
import SoundToggle from './components/SoundToggle.jsx'
import StickyHeader from './components/StickyHeader.jsx'
import TopStrip from './components/TopStrip.jsx'
import { PROFILE } from './data/profile.js'
import { useActiveSection } from './hooks/useActiveSection.js'
import { useReveal } from './hooks/useReveal.js'
import { useTheme } from './hooks/useTheme.js'

const SOUND_KEY = 'modern-sound'

function getInitialSound() {
  try {
    return localStorage.getItem(SOUND_KEY) === 'on'
  } catch {
    return false
  }
}

/**
 * Root layout shell for the modern portfolio.
 */
export default function ModernPortfolio() {
  const { theme, toggleTheme } = useTheme()
  const [soundEnabled, setSoundEnabled] = useState(getInitialSound)
  const [stickyVisible, setStickyVisible] = useState(false)

  const rootRef = useRef(null)
  const heroSentinelRef = useRef(null)
  const audioCtxRef = useRef(null)

  const roleLabel = useActiveSection(PROFILE.role)
  useReveal(rootRef)

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, soundEnabled ? 'on' : 'off')
    } catch {
      // Ignore storage errors
    }
  }, [soundEnabled])

  useEffect(() => {
    const sentinel = heroSentinelRef.current
    if (!sentinel || typeof IntersectionObserver === 'undefined') return

    let ticking = false
    const updateFromPosition = () => {
      ticking = false
      const rect = sentinel.getBoundingClientRect()
      // Hysteresis: show sticky header once sentinel passes 12px from top;
      // hide again only when scrolling back above 36px from top.
      setStickyVisible((prev) => {
        if (!prev && rect.top <= 12) return true
        if (prev && rect.top > 36) return false
        return prev
      })
    }

    const observer = new IntersectionObserver(
      () => {
        updateFromPosition()
      },
      { rootMargin: '-12px 0px 0px 0px', threshold: [0, 1] }
    )

    const onScroll = () => {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(updateFromPosition)
      }
    }

    observer.observe(sentinel)
    window.addEventListener('scroll', onScroll, { passive: true })
    updateFromPosition()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const playTick = useCallback(() => {
    if (!soundEnabled) return
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {})
      }
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(680, ctx.currentTime)
      gain.gain.setValueAtTime(0.025, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.035)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.04)
    } catch {
      // Ignore Web Audio errors
    }
  }, [soundEnabled])

  const handleInteraction = useCallback(
    (e) => {
      if (!soundEnabled) return
      if (e.target.closest('a, button')) {
        playTick()
      }
    },
    [soundEnabled, playTick]
  )

  return (
    <div
      id="top"
      ref={rootRef}
      className="modern-root"
      data-theme={theme}
      onClick={handleInteraction}
    >
      <StickyHeader
        visible={stickyVisible}
        roleLabel={roleLabel}
        theme={theme}
        onToggleTheme={toggleTheme}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <div className="modern-column">
        <div className="dotted-strip" aria-hidden="true" />
        <TopStrip
          theme={theme}
          onToggleTheme={toggleTheme}
          rightExtra={
            <SoundToggle
              enabled={soundEnabled}
              onToggle={() => setSoundEnabled((prev) => !prev)}
            />
          }
        />
        <AsciiBanner src={PROFILE.banner} theme={theme} />
        <Identity collapsed={stickyVisible} sentinelRef={heroSentinelRef} />
        <main>
          <About />
          <Projects />
          <Skills />
          <ContributionGraph />
          <Contact />
        </main>
        <Footer />
        <div className="dotted-strip modern-band-full" aria-hidden="true" />
      </div>

      <ScrollTop />
    </div>
  )
}
