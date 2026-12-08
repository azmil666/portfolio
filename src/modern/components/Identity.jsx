import { FaLinkedin } from 'react-icons/fa'
import { LuArrowUpRight, LuFileText, LuMail } from 'react-icons/lu'
import { SiGithub } from 'react-icons/si'
import { PROFILE } from '../data/profile.js'
import LinkGlyph from './LinkGlyph.jsx'

/**
 * Identity hero with overlapping avatar, name, role, tagline, and social/resume row.
 */
export default function Identity({ collapsed = false, sentinelRef = null }) {
  const hasResume = Boolean(PROFILE.resumeUrl)

  return (
    <header
      className={`identity-block${collapsed ? ' identity-block--collapsed' : ''}`}
    >
      <div className="identity-avatar-wrap">
        <img
          src={PROFILE.avatar}
          alt={`${PROFILE.name} avatar`}
          className="identity-avatar"
          width="76"
          height="76"
        />
      </div>

      <h1 className="identity-name">{PROFILE.name}</h1>
      <p className="identity-role">{PROFILE.role}</p>
      <div ref={sentinelRef} className="identity-sentinel" aria-hidden="true" />
      <p className="identity-tagline">{PROFILE.tagline}</p>

      <div className="identity-actions">
        <a
          href={PROFILE.github.url}
          target="_blank"
          rel="noopener noreferrer"
          className="icon-pill"
          aria-label="GitHub profile"
          title="GitHub"
        >
          <SiGithub size={15} aria-hidden="true" />
        </a>
        <a
          href={PROFILE.linkedin.url}
          target="_blank"
          rel="noopener noreferrer"
          className="icon-pill"
          aria-label="LinkedIn profile"
          title="LinkedIn"
        >
          <FaLinkedin size={15} aria-hidden="true" />
        </a>
        <a
          href={`mailto:${PROFILE.email}`}
          className="icon-pill"
          aria-label="Send email"
          title="Email"
        >
          <LuMail size={15} aria-hidden="true" />
        </a>

        {hasResume ? (
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="action-pill"
          >
            <LuFileText size={14} aria-hidden="true" />
            <span>Resume</span>
            <LuArrowUpRight size={14} aria-hidden="true" />
          </a>
        ) : (
          <span
            className="action-pill action-pill--todo"
            title="TODO: Add resume URL in src/modern/data/profile.js"
            aria-label="Resume link pending"
          >
            <LuFileText size={14} aria-hidden="true" />
            <span>Resume</span>
            <LuArrowUpRight size={14} aria-hidden="true" />
          </span>
        )}

        <span className="identity-actions-sep" aria-hidden="true" />

        <a href="/western.html" className="action-pill">
          <LinkGlyph size={14} />
          <span>Explore 3D Portfolio</span>
          <LuArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </header>
  )
}
