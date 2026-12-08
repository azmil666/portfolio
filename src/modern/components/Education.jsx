import { LuGraduationCap, LuSchool } from 'react-icons/lu'
import { PROFILE } from '../data/profile.js'

function CollegeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      viewBox="0 0 256 256"
      aria-hidden="true"
    >
      <path d="M208,24H72A32,32,0,0,0,40,56V224a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16H56a16,16,0,0,1,16-16H208a8,8,0,0,0,8-8V32A8,8,0,0,0,208,24Zm-8,160H72a31.82,31.82,0,0,0-16,4.29V56A16,16,0,0,1,72,40H200Z" />
    </svg>
  )
}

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
          const isCollege = item.kind === 'college'
          return (
            <div key={item.title} className="resume-entry">
              <div className="resume-icon-col" aria-hidden="true">
                <span className="resume-icon-box">
                  {isCollege ? <CollegeIcon /> : <LuSchool size={16} />}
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
