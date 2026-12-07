import { LuArrowUpRight, LuMoon, LuSun } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'
import { useLocalTime } from '../hooks/useLocalTime.js'
import SoundToggle from './SoundToggle.jsx'

/**
 * Condensed sticky header shown after scrolling past the hero identity block.
 */
export default function StickyHeader({
  visible,
  roleLabel,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
}) {
  const time = useLocalTime()

  return (
    <div
      className={`sticky-header${visible ? ' sticky-header--visible' : ''}`}
      aria-hidden={!visible}
    >
      <div className="sticky-header-inner">
        <a href="#top" className="sticky-identity" tabIndex={visible ? 0 : -1}>
          <img
            src={PROFILE.avatar}
            alt=""
            width="28"
            height="28"
            className="sticky-avatar"
          />
          <div className="sticky-meta">
            <span className="sticky-name">{PROFILE.name}</span>
            <span className="sticky-role">{roleLabel}</span>
          </div>
        </a>

        <div className="sticky-actions">
          <span className="sticky-time">{time}</span>
          <a
            href="/western.html"
            className="sticky-3d-link"
            tabIndex={visible ? 0 : -1}
          >
            <span>3D version</span>
            <LuArrowUpRight size={12} aria-hidden="true" />
          </a>
          <SoundToggle
            enabled={soundEnabled}
            onToggle={onToggleSound}
            tabIndex={visible ? 0 : -1}
          />
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            tabIndex={visible ? 0 : -1}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
          >
            {theme === 'dark' ? <LuSun size={15} /> : <LuMoon size={15} />}
          </button>
        </div>
      </div>
    </div>
  )
}
