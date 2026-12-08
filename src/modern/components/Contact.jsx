import { createElement } from 'react'
import { FaLinkedin } from 'react-icons/fa'
import {
  LuFileText,
  LuFolderGit2,
  LuLink,
  LuMail,
  LuSend,
} from 'react-icons/lu'
import { SiGithub, SiHackerrank, SiLeetcode } from 'react-icons/si'
import { PROFILE } from '../data/profile.js'
import LinkGlyph from './LinkGlyph.jsx'

const LINK_ICONS = {
  western: LinkGlyph,
  repositories: LuFolderGit2,
  leetcode: SiLeetcode,
  hackerrank: SiHackerrank,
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
          className="info-row-value"
        >
          {value}
        </a>
      )}
    </div>
  )
}

/**
 * Two-column Contact and Links section with dashed row separators and icons.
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
              icon={LuMail}
              external={false}
            />
            <RowLink
              label="GitHub"
              value={PROFILE.github.handle}
              href={PROFILE.github.url}
              icon={SiGithub}
            />
            <RowLink
              label="LinkedIn"
              value={PROFILE.linkedin.handle}
              href={PROFILE.linkedin.url}
              icon={FaLinkedin}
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
          <div className="info-list">
            {PROFILE.links.map((item) => (
              <RowLink
                key={item.label}
                label={item.label}
                value={item.value}
                href={item.href}
                icon={LINK_ICONS[item.key] || LuLink}
                external={item.external}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
