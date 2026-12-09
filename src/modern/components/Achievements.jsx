import { LuTerminal, LuTrophy } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'

function OpenSourceQuestIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      viewBox="0 0 256 256"
      aria-hidden="true"
    >
      <path d="M232,168h-8V72a24,24,0,0,0-24-24H56A24,24,0,0,0,32,72v96H24a8,8,0,0,0-8,8v16a24,24,0,0,0,24,24H216a24,24,0,0,0,24-24V176A8,8,0,0,0,232,168ZM48,72a8,8,0,0,1,8-8H200a8,8,0,0,1,8,8v96H48ZM224,192a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8v-8H224ZM152,88a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,88Z" />
    </svg>
  )
}

const PLACEMENT_HIGHLIGHT_RE = /(2nd place)/i

function renderDescription(description, isCompetition) {
  if (!isCompetition) return description
  return description.split(PLACEMENT_HIGHLIGHT_RE).map((part, index) =>
    PLACEMENT_HIGHLIGHT_RE.test(part) ? (
      <span key={index} className="achievement-highlight">
        {part}
      </span>
    ) : (
      part
    )
  )
}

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
          const isCompetition = item.kind === 'competition'
          return (
            <div key={item.title} className="resume-entry">
              <div className="resume-icon-col" aria-hidden="true">
                <span className="resume-icon-box">
                  {isCompetition ? (
                    <OpenSourceQuestIcon />
                  ) : (
                    <LuTerminal size={16} />
                  )}
                </span>
              </div>

              <div className="resume-content">
                <div className="resume-entry-top">
                  <h3 className="resume-title">{item.title}</h3>
                  <span className="resume-tag">{item.category}</span>
                </div>
                <p className="resume-desc">
                  {renderDescription(item.description, isCompetition)}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
