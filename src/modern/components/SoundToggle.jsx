import { LuVolume2, LuVolumeX } from 'react-icons/lu'

/**
 * Minimal sound toggle button for subtle Web Audio UI feedback.
 */
export default function SoundToggle({ enabled, onToggle, tabIndex = 0 }) {
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={onToggle}
      tabIndex={tabIndex}
      aria-label={enabled ? 'Mute UI sound' : 'Enable UI sound'}
      aria-pressed={enabled}
      title={enabled ? 'Sound on' : 'Sound off'}
    >
      {enabled ? <LuVolume2 size={15} /> : <LuVolumeX size={15} />}
    </button>
  )
}
