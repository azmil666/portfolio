import { PROFILE } from '../data/profile.js'

/**
 * Footer with tagline, copyright, and a decorative dotted band.
 */
export default function Footer() {
  return (
    <footer className="modern-footer">
      <div className="modern-footer-inner">
        <p className="footer-tagline">{PROFILE.tagline}</p>
        <p className="footer-copy">© 2026 {PROFILE.name}</p>
      </div>
      <div className="footer-ascii-band" aria-hidden="true">
        <span>:: :: :: :: :: :: :: :: :: :: :: :: :: :: ::</span>
      </div>
    </footer>
  )
}
