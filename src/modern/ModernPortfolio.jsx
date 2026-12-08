import { useCallback, useEffect, useRef, useState } from 'react'
import About from './components/About.jsx'
import Achievements from './components/Achievements.jsx'
import AsciiBanner from './components/AsciiBanner.jsx'
import Certifications from './components/Certifications.jsx'
import Contact from './components/Contact.jsx'
import ContributionGraph from './components/ContributionGraph.jsx'
import Education from './components/Education.jsx'
import Footer from './components/Footer.jsx'
import Identity from './components/Identity.jsx'
import MusicToggle from './components/MusicToggle.jsx'
import Projects from './components/Projects.jsx'
import ScrollTop from './components/ScrollTop.jsx'
import Skills from './components/Skills.jsx'
import SoundToggle from './components/SoundToggle.jsx'
import StickyHeader from './components/StickyHeader.jsx'
import TopStrip from './components/TopStrip.jsx'
import WaterBackground from './components/WaterBackground.jsx'
import { PROFILE } from './data/profile.js'
import { useActiveSection } from './hooks/useActiveSection.js'
import { useReveal } from './hooks/useReveal.js'
import { soundManager } from './utils/audio.js'

const SOUND_KEY = 'modern-sound'
const INTERACTIVE_SELECTOR = 'a, button, .project-card, .skill-tile'

function getInitialSound() {
  try {
    return localStorage.getItem(SOUND_KEY) === 'on'
  } catch {
    return false
  }
}

/**
 * Root layout shell for the Vice City-inspired modern portfolio.
 */
export default function ModernPortfolio() {
  const [soundEnabled, setSoundEnabled] = useState(getInitialSound)
  const [stickyVisible, setStickyVisible] = useState(false)
  const [waterActive, setWaterActive] = useState(false)

  const rootRef = useRef(null)
  const heroSentinelRef = useRef(null)
  const lastHoveredTargetRef = useRef(null)

  const roleLabel = useActiveSection(PROFILE.role)
  useReveal(rootRef)

  useEffect(() => {
    soundManager.setEnabled(soundEnabled)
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

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev
      soundManager.setEnabled(next)
      soundManager.playToggle(next)
      return next
    })
  }, [])

  const handleClick = useCallback((e) => {
    if (e.target.closest('.music-toggle-btn')) return
    if (e.target.closest('a, button')) {
      soundManager.playClick()
    }
  }, [])

  const handlePointerOver = useCallback((e) => {
    if (e.pointerType === 'touch') return
    const target = e.target.closest(INTERACTIVE_SELECTOR)
    if (!target) {
      lastHoveredTargetRef.current = null
      return
    }
    if (target !== lastHoveredTargetRef.current) {
      lastHoveredTargetRef.current = target
      soundManager.playHover()
    }
  }, [])

  return (
    <div
      id="top"
      ref={rootRef}
      className="modern-root"
      data-theme={waterActive ? 'water' : undefined}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
    >
      <WaterBackground active={waterActive} />
      <div className="vice-grain" aria-hidden="true" />

      <StickyHeader
        visible={stickyVisible}
        roleLabel={roleLabel}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <div className="modern-column">
        <div className="dotted-strip" aria-hidden="true" />
        <TopStrip
          rightExtra={
            <SoundToggle enabled={soundEnabled} onToggle={handleToggleSound} />
          }
        />
        <AsciiBanner src={PROFILE.banner} videoSrc={PROFILE.bannerVideo} />
        <Identity collapsed={stickyVisible} sentinelRef={heroSentinelRef} />
        <main>
          <About />
          <Projects />
          <Education />
          <Achievements />
          <Certifications />
          <Skills />
          <ContributionGraph />
          <Contact />
        </main>
        <Footer />
        <div className="dotted-strip modern-band-full" aria-hidden="true" />
      </div>

      <div className="floating-controls">
        <MusicToggle onPlayingChange={setWaterActive} />
        <ScrollTop />
      </div>
    </div>
  )
}
