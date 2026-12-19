import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { soundManager } from '../utils/audio.js'

const contribModules = import.meta.glob('../data/contributions.json', {
  eager: true,
})

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatDateLabel(isoDate) {
  if (!isoDate) return ''
  const parsed = new Date(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return DATE_FORMATTER.format(parsed)
}

function formatCountLabel(count) {
  if (count <= 0) return 'No contributions'
  if (count === 1) return '1 contribution'
  return `${count} contributions`
}

function getLevel(count, maxCount) {
  if (count <= 0 || maxCount <= 0) return 0
  const ratio = count / maxCount
  if (ratio <= 0.25) return 1
  if (ratio <= 0.5) return 2
  if (ratio <= 0.75) return 3
  return 4
}

/**
 * Data-driven GitHub contribution heatmap.
 * Fits desktop width cleanly, initializes horizontal scroll at the latest week
 * on narrower viewports, and shows a smoothly animated, unclipped day tooltip.
 */
export default function ContributionGraph() {
  const mod = contribModules['../data/contributions.json']
  const data = mod?.default || mod

  const wrapRef = useRef(null)
  const gridRef = useRef(null)
  const lastHoveredDateRef = useRef(null)

  const [tooltipVisible, setTooltipVisible] = useState(false)
  const [tooltipData, setTooltipData] = useState({
    date: '',
    count: 0,
    activity: '',
    x: 0,
    y: 0,
  })

  const hasWeeks = Boolean(data && Array.isArray(data.weeks) && data.weeks.length > 0)

  const scrollToLatest = useCallback(() => {
    const grid = gridRef.current
    if (!grid) return
    if (grid.scrollWidth > grid.clientWidth) {
      grid.scrollLeft = grid.scrollWidth - grid.clientWidth
    }
  }, [])

  useLayoutEffect(() => {
    if (!hasWeeks) return
    scrollToLatest()
  }, [hasWeeks, scrollToLatest])

  useEffect(() => {
    if (!hasWeeks) return
    const onResize = () => scrollToLatest()
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [hasWeeks, scrollToLatest])

  if (!hasWeeks) {
    return null
  }

  let maxCount = 0
  for (const week of data.weeks) {
    for (const day of week) {
      if (day && day.count > maxCount) maxCount = day.count
    }
  }

  const hideTooltip = () => {
    lastHoveredDateRef.current = null
    setTooltipVisible(false)
  }

  const showTooltipForCell = (target, day) => {
    const wrap = wrapRef.current
    if (!wrap || !target || !day) return
    const wrapRect = wrap.getBoundingClientRect()
    const cellRect = target.getBoundingClientRect()
    const halfClamp = 86
    const rawX = cellRect.left - wrapRect.left + cellRect.width / 2
    const clampedX = Math.max(
      halfClamp,
      Math.min(wrapRect.width - halfClamp, rawX)
    )
    const y = cellRect.top - wrapRect.top - 8

    setTooltipData({
      date: day.date || '',
      count: day.count ?? 0,
      activity: day.activity || day.summary || '',
      x: clampedX,
      y,
    })
    setTooltipVisible(true)
  }

  return (
    <section
      id="activity"
      className="modern-section"
      aria-labelledby="activity-heading"
    >
      <h2 id="activity-heading" className="section-label">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={13}
          height={13}
          fill="currentColor"
          viewBox="0 0 256 256"
          aria-hidden="true"
        >
          <path d="M104,64A32,32,0,1,0,64,95v66a32,32,0,1,0,16,0V95A32.06,32.06,0,0,0,104,64ZM56,64A16,16,0,1,1,72,80,16,16,0,0,1,56,64ZM88,192a16,16,0,1,1-16-16A16,16,0,0,1,88,192Zm120-31V110.63a23.85,23.85,0,0,0-7-17L163.31,56H192a8,8,0,0,0,0-16H144a8,8,0,0,0-8,8V96a8,8,0,0,0,16,0V67.31L189.66,105a8,8,0,0,1,2.34,5.66V161a32,32,0,1,0,16,0Zm-8,47a16,16,0,1,1,16-16A16,16,0,0,1,200,208Z" />
        </svg>
        <span>GITHUB ACTIVITY</span>
      </h2>

      <div ref={wrapRef} className="contrib-wrap">
        <div
          ref={gridRef}
          className="contrib-grid"
          role="img"
          aria-label={`${data.total} contributions in ${data.year}`}
          onMouseLeave={hideTooltip}
          onScroll={hideTooltip}
        >
          {data.weeks.map((week, wIdx) => (
            <div key={wIdx} className="contrib-week">
              {week.map((day, dIdx) => {
                const count = day?.count ?? 0
                const date = day?.date ?? ''
                const level = getLevel(count, maxCount)
                const isActive = tooltipVisible && tooltipData.date === date && date !== ''
                return (
                  <span
                    key={`${wIdx}-${dIdx}`}
                    className={`contrib-cell contrib-cell--${level}${isActive ? ' contrib-cell--active' : ''}`}
                    aria-label={`${formatCountLabel(count)} on ${formatDateLabel(date)}`}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'touch') return
                      if (lastHoveredDateRef.current !== date) {
                        lastHoveredDateRef.current = date
                        soundManager.playHover()
                      }
                      showTooltipForCell(e.currentTarget, { date, count, ...day })
                    }}
                    onClick={(e) => {
                      if (isActive) {
                        hideTooltip()
                      } else {
                        soundManager.playHover()
                        showTooltipForCell(e.currentTarget, { date, count, ...day })
                      }
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>

        <div
          className={`contrib-tooltip${tooltipVisible ? ' contrib-tooltip--visible' : ''}`}
          role="status"
          aria-live="polite"
          aria-hidden={!tooltipVisible}
          style={{ left: `${tooltipData.x}px`, top: `${tooltipData.y}px` }}
        >
          <span className="contrib-tooltip-count">
            {formatCountLabel(tooltipData.count)}
          </span>
          <span className="contrib-tooltip-date">
            {formatDateLabel(tooltipData.date)}
          </span>
          {tooltipData.activity && (
            <span className="contrib-tooltip-activity">
              {tooltipData.activity}
            </span>
          )}
        </div>

        <div className="contrib-footer">
          <span className="contrib-summary">
            {data.total} contributions in {data.year}
          </span>
          <div className="contrib-legend" aria-hidden="true">
            <span>Less</span>
            <span className="contrib-cell contrib-cell--0" />
            <span className="contrib-cell contrib-cell--1" />
            <span className="contrib-cell contrib-cell--2" />
            <span className="contrib-cell contrib-cell--3" />
            <span className="contrib-cell contrib-cell--4" />
            <span>More</span>
          </div>
        </div>
      </div>
    </section>
  )
}
