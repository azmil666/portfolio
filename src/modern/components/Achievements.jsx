import { LuTerminal, LuTrophy } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'

/**
 * Achievements section highlighting competition and hackathon participation.
 */
export default function Achievements() {
  return (
    <section
      id="achievements"
      className="modern-section"
      aria-labelledby="achievements-heading"
    >
      <h2 id="achievements-heading" className="section-label">
        <LuTrophy size={13} aria-hidden="true" />
        <span>ACHIEVEMENTS</span>
      </h2>

      <div className="resume-list">
        {PROFILE.achievements.map((item) => {
          const Icon = item.kind === 'competition' ? LuTrophy : LuTerminal
          return (
            <div key={item.title} className="resume-entry">
              <div className="resume-icon-col" aria-hidden="true">
                <span
                  className={`resume-icon-box${item.highlight ? ' resume-icon-box--accent' : ''}`}
                >
                  <Icon size={16} />
                </span>
              </div>

              <div className="resume-content">
                <div className="resume-entry-top">
                  <h3 className="resume-title">{item.title}</h3>
                  <span
                    className={`resume-tag${item.highlight ? ' resume-tag--accent' : ''}`}
                  >
                    {item.category}
                  </span>
                </div>
                <p
                  className={`resume-desc${item.highlight ? ' resume-desc--highlight' : ''}`}
                >
                  {item.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
