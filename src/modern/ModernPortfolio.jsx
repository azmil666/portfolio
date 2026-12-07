import About from './components/About.jsx'
import AsciiBanner from './components/AsciiBanner.jsx'
import Contact from './components/Contact.jsx'
import ContributionGraph from './components/ContributionGraph.jsx'
import Footer from './components/Footer.jsx'
import Identity from './components/Identity.jsx'
import Projects from './components/Projects.jsx'
import Skills from './components/Skills.jsx'
import TopStrip from './components/TopStrip.jsx'
import WesternCard from './components/WesternCard.jsx'
import { PROFILE } from './data/profile.js'
import { useTheme } from './hooks/useTheme.js'

/**
 * Root layout shell for the modern portfolio.
 */
export default function ModernPortfolio() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="modern-root" data-theme={theme}>
      <div className="modern-column">
        <div className="dotted-strip" aria-hidden="true" />
        <TopStrip theme={theme} onToggleTheme={toggleTheme} />
        <AsciiBanner src={PROFILE.banner} theme={theme} />
        <Identity />
        <main>
          <About />
          <WesternCard />
          <Projects />
          <Skills />
          <ContributionGraph />
          <Contact />
        </main>
        <Footer />
        <div className="dotted-strip modern-band-full" aria-hidden="true" />
      </div>
    </div>
  )
}
