import { useEffect } from 'react'

/**
 * Adds `is-revealed` once to each `.modern-section` as it enters the viewport.
 * Immediately reveals all sections when `prefers-reduced-motion: reduce` is active.
 */
export function useReveal(containerRef) {
  useEffect(() => {
    const root = containerRef.current
    if (!root) return

    const sections = Array.from(root.querySelectorAll('.modern-section'))
    if (sections.length === 0) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      sections.forEach((el) => el.classList.add('is-revealed'))
      return
    }

    sections.forEach((el) => el.classList.add('reveal-ready'))

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    )

    sections.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [containerRef])
}
