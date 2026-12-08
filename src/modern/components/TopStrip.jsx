import { LuMapPin } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'
import { useLocalTime } from '../hooks/useLocalTime.js'

/**
 * Top metadata strip with location, live IST time, and optional controls.
 */
export default function TopStrip({ rightExtra = null }) {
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
      </div>
    </div>
  )
}
