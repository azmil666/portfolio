import { LuArrowRight } from 'react-icons/lu'
import LinkGlyph from './LinkGlyph.jsx'

/**
 * Portal card linking to the standalone 3D western portfolio (/western.html).
 * Uses a plain anchor with zero JS navigation or asset preloading.
 */
export default function WesternCard() {
  return (
    <section
      id="western-portal"
      className="modern-section"
      aria-labelledby="western-card-heading"
    >
      <div className="western-card">
        <div className="western-card-label">
          <LinkGlyph size={13} />
          <span>ALSO AVAILABLE</span>
        </div>

        <h2 id="western-card-heading" className="western-card-title">
          Prefer something more immersive?
        </h2>
        <p className="western-card-desc">
          Ride through my portfolio as an interactive 3D western town.
        </p>

        <div className="western-card-cta">
          <a href="/western.html" className="western-cta-btn">
            <span>Enter the 3D Western World</span>
            <LuArrowRight size={15} aria-hidden="true" />
          </a>
          <p className="western-card-note">
            Opens a 3D experience (~20 MB). Best on desktop with sound.
          </p>
        </div>
      </div>
    </section>
  )
}
