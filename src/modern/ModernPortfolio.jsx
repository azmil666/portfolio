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
        <main>
          <section className="modern-section">
            <h1 className="section-heading">Azmil Mohammed</h1>
            <button type="button" onClick={toggleTheme}>
              Theme: {theme}
            </button>
          </section>
        </main>
        <div className="dotted-strip modern-band-full" aria-hidden="true" />
      </div>
    </div>
  )
}
