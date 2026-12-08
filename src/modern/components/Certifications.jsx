import { LuAward } from 'react-icons/lu'
import { SiCisco, SiGooglecloud } from 'react-icons/si'
import { PROFILE } from '../data/profile.js'

/**
 * Non-clickable Certifications section with brand icons.
 */
export default function Certifications() {
  return (
    <section
      id="certifications"
      className="modern-section"
      aria-labelledby="certifications-heading"
    >
      <h2 id="certifications-heading" className="section-label">
        <LuAward size={13} aria-hidden="true" />
        <span>CERTIFICATIONS</span>
      </h2>

      <div className="resume-list">
        {PROFILE.certifications.map((item) => {
          const BrandIcon = item.brand === 'gcp' ? SiGooglecloud : SiCisco
          return (
            <div key={item.title} className="resume-entry">
              <div className="resume-icon-col" aria-hidden="true">
                <span
                  className={`resume-icon-box resume-icon-box--brand resume-icon-box--${item.brand}`}
                >
                  <BrandIcon size={17} />
                </span>
              </div>

              <div className="resume-content">
                <div className="resume-entry-top">
                  <h3 className="resume-title">{item.title}</h3>
                  <span className="resume-meta-right">{item.year}</span>
                </div>
                {item.description && (
                  <p className="resume-desc">{item.description}</p>
                )}
                <div className="resume-entry-sub">
                  <span className="resume-org">{item.organisation}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
