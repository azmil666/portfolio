import { useEffect, useState } from 'react'
import { LuArrowUp } from 'react-icons/lu'

/**
 * Floating scroll-to-top button coordinated inside `.floating-controls`.
 */
export default function ScrollTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 600)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleClick = () => {
    const prefersReduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    })
  }

  return (
    <button
      type="button"
      className={`floating-btn scroll-top-btn${visible ? ' scroll-top-btn--visible' : ''}`}
      onClick={handleClick}
      aria-label="Scroll to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
    >
      <LuArrowUp size={16} aria-hidden="true" />
    </button>
  )
}
