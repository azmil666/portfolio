import { LuMapPin, LuMoon, LuSun } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'
import { useLocalTime } from '../hooks/useLocalTime.js'

/**
 * Top metadata strip with location, live IST time, and theme toggle.
 */
export default function TopStrip({ theme, onToggleTheme, rightExtra = null }) {
  const time = useLocalTime()

  return (
    <div className="top-strip">
      <span className="top-strip-location">
        <LuMapPin size={13} aria-hidden="true" />
        <span>{PROFILE.location}</span>
      </span>
      <div className="top-strip-right">
        <span className="top-strip-time" aria-label={`Local time ${time}`}>
          {time}
        </span>
        {rightExtra}
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <LuSun size={15} /> : <LuMoon size={15} />}
        </button>
      </div>
    </div>
  )
}
