import { LuLink, LuSend } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'

function RowLink({ label, value, href, external = true, isTodo = false }) {
  return (
    <div className="info-row">
      <span className="info-row-label">{label}</span>
      {isTodo ? (
        <span
          className="info-row-value info-row-value--todo"
          title="TODO: Add resume URL in src/modern/data/profile.js"
        >
          {value}
        </span>
      ) : (
        <a
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="info-row-value"
        >
          {value}
        </a>
      )}
    </div>
  )
}

/**
 * Two-column Contact and Links section with dashed row separators.
 */
export default function Contact() {
  const hasResume = Boolean(PROFILE.resumeUrl)

  return (
    <section
      id="contact"
      className="modern-section"
      aria-labelledby="contact-heading"
    >
      <div className="contact-columns">
        <div>
          <h2 id="contact-heading" className="section-label">
            <LuSend size={13} aria-hidden="true" />
            <span>CONTACT</span>
          </h2>
          <div className="info-list">
            <RowLink
              label="Email"
              value={PROFILE.email}
              href={`mailto:${PROFILE.email}`}
              external={false}
            />
            <RowLink
              label="GitHub"
              value={PROFILE.github.handle}
              href={PROFILE.github.url}
            />
            <RowLink
              label="LinkedIn"
              value={PROFILE.linkedin.handle}
              href={PROFILE.linkedin.url}
            />
            <RowLink
              label="Resume"
              value={hasResume ? 'View ↗' : 'TODO'}
              href={hasResume ? PROFILE.resumeUrl : '#'}
              isTodo={!hasResume}
            />
          </div>
        </div>

        <div>
          <h2 id="links-heading" className="section-label">
            <LuLink size={13} aria-hidden="true" />
            <span>LINKS</span>
          </h2>
          <div className="info-list">
            {PROFILE.links.map((item) => (
              <RowLink
                key={item.label}
                label={item.label}
                value={item.value}
                href={item.href}
                external={item.external}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
