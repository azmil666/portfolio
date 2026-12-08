import { useEffect } from 'react'

/**
 * Adds `is-revealed` once to each `.modern-section` as it enters or is scrolled past.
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

    const pending = new Set(sections)
    sections.forEach((el) => el.classList.add('reveal-ready'))

    const reveal = (el) => {
      el.classList.add('is-revealed')
      pending.delete(el)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            reveal(entry.target)
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.01 }
    )

    let ticking = false
    const checkPendingOnScroll = () => {
      ticking = false
      const cutoff = window.innerHeight * 0.96
      for (const el of pending) {
        if (el.getBoundingClientRect().top <= cutoff) {
          reveal(el)
          observer.unobserve(el)
        }
      }
      if (pending.size === 0) {
        window.removeEventListener('scroll', onScroll)
      }
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(checkPendingOnScroll)
      }
    }

    sections.forEach((el) => observer.observe(el))
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [containerRef])
}
