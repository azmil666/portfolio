import { createElement } from 'react'
import { LuUser } from 'react-icons/lu'
import { SiFastapi, SiNodedotjs, SiPython, SiReact, SiTypescript } from 'react-icons/si'

function TechInline({ icon, label }) {
  return (
    <span className="about-tech-highlight">
      {createElement(icon, { size: 13, className: 'about-tech-icon', 'aria-hidden': true })}
      <span>{label}</span>
    </span>
  )
}

/**
 * About section with inline technology highlights.
 */
export default function About() {
  return (
    <section id="about" className="modern-section" aria-labelledby="about-heading">
      <h2 id="about-heading" className="section-label">
        <LuUser size={13} aria-hidden="true" />
        <span>ABOUT</span>
      </h2>

      <div className="about-copy">

        <p>
          I build software applications and tools, taking ideas from concept to
          implementation. I explore different technologies, experiment with Python,
          and use AI-assisted tools to improve how I develop and build.
        </p>

        <p>
          Mostly working across{' '}
          <TechInline icon={SiReact} label="React" />,{' '}
          <TechInline icon={SiTypescript} label="TypeScript" />,{' '}
          <TechInline icon={SiNodedotjs} label="Node.js" />,{' '}
          <TechInline icon={SiPython} label="Python" />, and{' '}
          <TechInline icon={SiFastapi} label="FastAPI" />{' '}
          — developing across the frontend and backend while exploring new tools,
          workflows, and practical applications.
        </p>

      </div>
    </section>
  )
}
