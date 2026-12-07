import { createElement } from 'react'
import { LuUser } from 'react-icons/lu'
import { SiFastapi, SiNodedotjs, SiPython, SiReact, SiTypescript } from 'react-icons/si'

function TechInline({ href, icon, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="about-tech-link"
    >
      {createElement(icon, { size: 13, className: 'about-tech-icon', 'aria-hidden': true })}
      <span>{label}</span>
    </a>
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
          I&apos;m a software engineering student building full-stack systems and
          ML-driven applications, with a focus on clean architecture and
          real-world execution.
        </p>
        <p>
          Mostly working across{' '}
          <TechInline href="https://react.dev" icon={SiReact} label="React" />,{' '}
          <TechInline
            href="https://www.typescriptlang.org"
            icon={SiTypescript}
            label="TypeScript"
          />
          ,{' '}
          <TechInline
            href="https://nodejs.org"
            icon={SiNodedotjs}
            label="Node.js"
          />
          ,{' '}
          <TechInline
            href="https://www.python.org"
            icon={SiPython}
            label="Python"
          />
          , and{' '}
          <TechInline
            href="https://fastapi.tiangolo.com"
            icon={SiFastapi}
            label="FastAPI"
          />{' '}
          — turning ideas into fast, reliable products from UI to backend.
        </p>
      </div>
    </section>
  )
}
