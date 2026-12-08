import { LuGraduationCap, LuSchool } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'

/**
 * Education timeline section following the minimal resume-style layout.
 */
export default function Education() {
  return (
    <section
      id="education"
      className="modern-section"
      aria-labelledby="education-heading"
    >
      <h2 id="education-heading" className="section-label">
        <LuGraduationCap size={13} aria-hidden="true" />
        <span>EDUCATION</span>
      </h2>

      <div className="resume-list resume-list--timeline">
        {PROFILE.education.map((item) => {
          const Icon = item.kind === 'college' ? LuGraduationCap : LuSchool
          return (
            <div key={item.title} className="resume-entry">
              <div className="resume-icon-col" aria-hidden="true">
                <span className="resume-icon-box">
                  <Icon size={16} />
                </span>
              </div>

              <div className="resume-content">
                <div className="resume-entry-top">
                  <h3 className="resume-title">{item.title}</h3>
                  <span className="resume-meta-right">{item.duration}</span>
                </div>
                <div className="resume-entry-sub">
                  <span className="resume-org">{item.institution}</span>
                  {item.location && (
                    <span className="resume-sub-right">{item.location}</span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
