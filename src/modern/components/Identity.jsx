import { FaLinkedin } from 'react-icons/fa'
import { LuArrowUpRight, LuFileText, LuMail } from 'react-icons/lu'
import { SiGithub } from 'react-icons/si'
import { PROFILE } from '../data/profile.js'

/**
 * Identity hero with overlapping avatar, name, role, tagline, and social/resume row.
 */
export default function Identity() {
  const hasResume = Boolean(PROFILE.resumeUrl)

  return (
    <header className="identity-block">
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
            className="resume-pill"
          >
            <LuFileText size={14} aria-hidden="true" />
            <span>Resume</span>
            <LuArrowUpRight size={14} aria-hidden="true" />
          </a>
        ) : (
          <span
            className="resume-pill resume-pill--todo"
            title="TODO: Add resume URL in src/modern/data/profile.js"
            aria-label="Resume link pending"
          >
            <LuFileText size={14} aria-hidden="true" />
            <span>Resume</span>
            <LuArrowUpRight size={14} aria-hidden="true" />
          </span>
        )}
      </div>
    </header>
  )
}
