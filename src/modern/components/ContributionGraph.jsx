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
