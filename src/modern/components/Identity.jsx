import { FaLinkedin } from 'react-icons/fa'
import { LuFileText, LuMail } from 'react-icons/lu'
import { SiGithub } from 'react-icons/si'
import { PROFILE } from '../data/profile.js'
import Button3D from './ui/Button3D.jsx'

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
        <Button3D
          variant="secondary"
          size="md"
          className="btn-3d--icon"
          aria-label="GitHub profile"
          title="GitHub"
          onClick={() => {
            window.open(PROFILE.github.url, '_blank', 'noopener,noreferrer')
          }}
        >
          <SiGithub size={15} aria-hidden="true" />
        </Button3D>
        <Button3D
          variant="secondary"
          size="md"
          className="btn-3d--icon"
          aria-label="LinkedIn profile"
          title="LinkedIn"
          onClick={() => {
            window.open(PROFILE.linkedin.url, '_blank', 'noopener,noreferrer')
          }}
        >
          <FaLinkedin size={15} aria-hidden="true" />
        </Button3D>
        <Button3D
          variant="secondary"
          size="md"
          className="btn-3d--icon"
          aria-label="Send email"
          title="Email"
          onClick={() => {
            window.location.assign(`mailto:${PROFILE.email}`)
          }}
        >
          <LuMail size={15} aria-hidden="true" />
        </Button3D>

        {hasResume ? (
          <Button3D
            variant="secondary"
            size="md"
            onClick={() => {
              window.open(PROFILE.resumeUrl, '_blank', 'noopener,noreferrer')
            }}
          >
            <LuFileText size={14} aria-hidden="true" />
            <span>Resume</span>
          </Button3D>
        ) : (
          <Button3D
            variant="secondary"
            size="md"
            disabled
            title="TODO: Add resume URL in src/modern/data/profile.js"
            aria-label="Resume link pending"
          >
            <LuFileText size={14} aria-hidden="true" />
            <span>Resume</span>
          </Button3D>
        )}

        <span className="identity-actions-sep" aria-hidden="true" />

        <Button3D
          variant="primary"
          size="md"
          onClick={() => {
            window.location.assign('/western.html')
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={14}
            height={14}
            fill="currentColor"
            viewBox="0 0 256 256"
            aria-hidden="true"
          >
            <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM143.31,41.34,152,56.9,125.09,81.24,112.85,88H96.14a16,16,0,0,0-13.88,8l-8.73,15.23L63.38,84.19,74.32,58.32a87.87,87.87,0,0,1,69-17ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Zm102.58,86.78,1.13-5.81a16.09,16.09,0,0,0-4-13.9,1.85,1.85,0,0,1-.14-.14L120,174.74,133.7,144l22.82,3.08,45.72,28.12A88.18,88.18,0,0,1,142.58,214.78Z" />
          </svg>
          <span>Explore 3D Portfolio</span>
        </Button3D>
      </div>
    </header>
  )
}
