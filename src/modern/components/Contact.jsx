import { createElement } from 'react'
import { FaLinkedin } from 'react-icons/fa'
import {
  LuFileText,
  LuLink,
  LuMail,
} from 'react-icons/lu'
import { SiGithub, SiHackerrank, SiLeetcode } from 'react-icons/si'
import { PROFILE } from '../data/profile.js'
import Button3D from './ui/Button3D.jsx'

function WesternWorldIcon({ size = 14, className = '', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      fill="currentColor"
      viewBox="0 0 256 256"
      className={className}
      {...props}
    >
      <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM143.31,41.34,152,56.9,125.09,81.24,112.85,88H96.14a16,16,0,0,0-13.88,8l-8.73,15.23L63.38,84.19,74.32,58.32a87.87,87.87,0,0,1,69-17ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Zm102.58,86.78,1.13-5.81a16.09,16.09,0,0,0-4-13.9,1.85,1.85,0,0,1-.14-.14L120,174.74,133.7,144l22.82,3.08,45.72,28.12A88.18,88.18,0,0,1,142.58,214.78Z" />
    </svg>
  )
}

function RowLink({ label, value, href, icon, external = true, isTodo = false }) {
  return (
    <div className="info-row">
      <span className="info-row-label">
        {icon &&
          createElement(icon, {
            size: 14,
            className: 'info-row-icon',
            'aria-hidden': true,
          })}
        <span>{label}</span>
      </span>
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
          className="info-row-value info-row-link"
        >
          {value}
        </a>
      )}
    </div>
  )
}

/**
 * Two-column Contact and Links section with About-style highlight links
 * and a Button3D social icon dock paired with the 3D portfolio link.
 */
export default function Contact() {
  const hasResume = Boolean(PROFILE.resumeUrl)
  const westernLink = PROFILE.links.find((item) => item.key === 'western')
  const leetcodeLink = PROFILE.links.find((item) => item.key === 'leetcode')
  const hackerrankLink = PROFILE.links.find((item) => item.key === 'hackerrank')

  const socialLinks = [
    {
      key: 'github',
      label: 'GitHub',
      href: PROFILE.github.url,
      icon: SiGithub,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      href: PROFILE.linkedin.url,
      icon: FaLinkedin,
    },
    leetcodeLink && {
      key: 'leetcode',
      label: leetcodeLink.label,
      href: leetcodeLink.href,
      icon: SiLeetcode,
    },
    hackerrankLink && {
      key: 'hackerrank',
      label: hackerrankLink.label,
      href: hackerrankLink.href,
      icon: SiHackerrank,
    },
  ].filter(Boolean)

  return (
    <section
      id="contact"
      className="modern-section"
      aria-labelledby="contact-heading"
    >
      <div className="contact-columns">
        <div>
          <h2 id="contact-heading" className="section-label">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={13}
              height={13}
              fill="currentColor"
              viewBox="0 0 256 256"
              aria-hidden="true"
            >
              <path d="M80,56V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0Zm40,8a8,8,0,0,0,8-8V24a8,8,0,0,0-16,0V56A8,8,0,0,0,120,64Zm32,0a8,8,0,0,0,8-8V24a8,8,0,0,0-16,0V56A8,8,0,0,0,152,64Zm96,56v8a40,40,0,0,1-37.51,39.91,96.59,96.59,0,0,1-27,40.09H208a8,8,0,0,1,0,16H32a8,8,0,0,1,0-16H56.54A96.3,96.3,0,0,1,24,136V88a8,8,0,0,1,8-8H208A40,40,0,0,1,248,120ZM200,96H40v40a80.27,80.27,0,0,0,45.12,72h69.76A80.27,80.27,0,0,0,200,136Zm32,24a24,24,0,0,0-16-22.62V136a95.78,95.78,0,0,1-1.2,15A24,24,0,0,0,232,128Z" />
            </svg>
            <span>CONTACT</span>
          </h2>
          <div className="info-list">
            <RowLink
              label="Email"
              value={PROFILE.email}
              href={`mailto:${PROFILE.email}`}
              icon={LuMail}
              external={false}
            />
            <RowLink
              label="Resume"
              value={hasResume ? 'View ↗' : 'TODO'}
              href={hasResume ? PROFILE.resumeUrl : '#'}
              icon={LuFileText}
              isTodo={!hasResume}
            />
          </div>
        </div>

        <div>
          <h2 id="links-heading" className="section-label">
            <LuLink size={13} aria-hidden="true" />
            <span>LINKS</span>
          </h2>

          <div className="links-dock-wrap">
            <div className="social-dock" role="list" aria-label="Social links">
              {socialLinks.map(({ key, label, href, icon }) => (
                <div key={key} role="listitem" className="social-dock-item">
                  <Button3D
                    variant="secondary"
                    size="md"
                    className="btn-3d--icon"
                    aria-label={label}
                    onClick={() => {
                      window.open(href, '_blank', 'noopener,noreferrer')
                    }}
                  >
                    {createElement(icon, { size: 16, 'aria-hidden': true })}
                  </Button3D>
                  <span className="social-dock-tooltip" aria-hidden="true">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {westernLink && (
              <Button3D
                variant="secondary"
                size="sm"
                className="btn-3d--sticky-cyan"
                onClick={() => {
                  window.location.assign(westernLink.href)
                }}
              >
                <WesternWorldIcon size={13} aria-hidden="true" />
                <span>{westernLink.label}</span>
              </Button3D>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
