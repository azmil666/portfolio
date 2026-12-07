import { PROFILE } from '../data/profile.js'

/**
 * Minimal Vice City editorial footer with subtle coastal motif.
 */
export default function Footer() {
  return (
    <footer className="modern-footer">
      <div className="modern-footer-inner">
        <p className="footer-tagline">{PROFILE.tagline}</p>
        <p className="footer-copy">© 2026 {PROFILE.name}</p>
      </div>
      <div className="footer-horizon" aria-hidden="true">
        <span className="footer-horizon-line" />
        <span className="footer-horizon-mark">MIAMI · KOCHI</span>
        <span className="footer-horizon-line" />
      </div>
    </footer>
  )
}
