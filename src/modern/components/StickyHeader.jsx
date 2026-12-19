import { PROFILE } from '../data/profile.js'
import { useLocalTime } from '../hooks/useLocalTime.js'
import SoundToggle from './SoundToggle.jsx'
import Button3D from './ui/Button3D.jsx'

/**
 * Condensed sticky header shown after scrolling past the hero identity block.
 */
export default function StickyHeader({
  visible,
  roleLabel,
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
          <Button3D
            variant="secondary"
            size="sm"
            className="btn-3d--sticky-cyan"
            tabIndex={visible ? 0 : -1}
            onClick={() => {
              window.location.assign('/western.html')
            }}
          >
            <span>3D version</span>
          </Button3D>
          <SoundToggle
            enabled={soundEnabled}
            onToggle={onToggleSound}
            tabIndex={visible ? 0 : -1}
          />
        </div>
      </div>
    </div>
  )
}
