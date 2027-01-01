import { useEffect, useState } from 'react'
import { LuEye } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'
import { formatOrdinal } from '../utils/formatOrdinal.js'

/**
 * Minimal Vice City editorial footer with subtle coastal motif and GA4 visitor counter.
 */
export default function Footer() {
  const [state, setState] = useState({ status: 'loading', count: null })

  useEffect(() => {
    const controller = new AbortController()

    async function loadVisitorCount() {
      try {
        const response = await fetch('/api/visitor-count', {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const data = await response.json()
        const ordinal = formatOrdinal(data?.count)
        if (!ordinal) {
          throw new Error('Invalid visitor count')
        }
        if (!controller.signal.aborted) {
          setState({ status: 'success', count: data.count })
        }
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) return
        setState({ status: 'error', count: null })
      }
    }

    loadVisitorCount()
    return () => controller.abort()
  }, [])

  const ordinal = state.status === 'success' ? formatOrdinal(state.count) : null

  return (
    <footer className="modern-footer">
      <div className="modern-footer-inner">
        <p className="footer-tagline">{PROFILE.tagline}</p>
        <p className="footer-copy">© 2026 {PROFILE.name}</p>
      </div>
      <div className="footer-horizon" aria-hidden="true">
        <span className="footer-horizon-line" />
        <span className="footer-horizon-mark">KOCHI</span>
        <span className="footer-horizon-line" />
      </div>
      {state.status === 'loading' && (
        <p className="footer-visitor footer-visitor--loading" aria-live="polite">
          <LuEye size={12} aria-hidden="true" />
          <span>Counting visitors…</span>
        </p>
      )}
      {ordinal && (
        <p className="footer-visitor" aria-live="polite">
          <LuEye size={12} aria-hidden="true" />
          <span>
            You&apos;re the{' '}
            <span className="footer-visitor-count">{ordinal}</span> visitor.
          </span>
        </p>
      )}
    </footer>
  )
}
