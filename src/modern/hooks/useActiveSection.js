import { useEffect, useState } from 'react'

const SECTION_ROLES = [
  { id: 'about', label: 'Software Engineering Student' },
  { id: 'projects', label: 'Selected Projects' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'skills', label: 'Tech Stack' },
  { id: 'contact', label: 'Get in touch' },
]

/**
 * Tracks the currently visible section via IntersectionObserver and maps it
 * to a contextual role/subtitle for the sticky header.
 */
export function useActiveSection(defaultLabel = 'Software Engineering Student') {
  const [roleLabel, setRoleLabel] = useState(defaultLabel)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return

    const elements = SECTION_ROLES.map((item) => ({
      ...item,
      el: document.getElementById(item.id),
    })).filter((item) => item.el)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

        if (visible.length > 0) {
          const match = elements.find((item) => item.el === visible[0].target)
          if (match) setRoleLabel(match.label)
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: 0.05 }
    )

    for (const item of elements) {
      observer.observe(item.el)
    }

    return () => observer.disconnect()
  }, [])

  return roleLabel
}
