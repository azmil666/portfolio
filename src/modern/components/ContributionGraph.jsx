import { LuActivity } from 'react-icons/lu'

const contribModules = import.meta.glob('../data/contributions.json', {
  eager: true,
})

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
 * Renders nothing when src/modern/data/contributions.json is absent.
 */
export default function ContributionGraph() {
  const mod = contribModules['../data/contributions.json']
  const data = mod?.default || mod

  if (!data || !Array.isArray(data.weeks) || data.weeks.length === 0) {
    return null
  }

  let maxCount = 0
  for (const week of data.weeks) {
    for (const day of week) {
      if (day && day.count > maxCount) maxCount = day.count
    }
  }

  return (
    <section
      id="activity"
      className="modern-section"
      aria-labelledby="activity-heading"
    >
      <h2 id="activity-heading" className="section-label">
        <LuActivity size={13} aria-hidden="true" />
        <span>GITHUB ACTIVITY</span>
      </h2>

      <div className="contrib-wrap">
        <div
          className="contrib-grid"
          role="img"
          aria-label={`${data.total} contributions in ${data.year}`}
        >
          {data.weeks.map((week, wIdx) => (
            <div key={wIdx} className="contrib-week">
              {week.map((day, dIdx) => {
                const count = day?.count ?? 0
                const date = day?.date ?? ''
                const level = getLevel(count, maxCount)
                return (
                  <span
                    key={`${wIdx}-${dIdx}`}
                    className={`contrib-cell contrib-cell--${level}`}
                    title={`${count} contributions on ${date}`}
                  />
                )
              })}
            </div>
          ))}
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
