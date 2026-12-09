import { createElement } from 'react'
import { LuLayers } from 'react-icons/lu'
import {
  SiCss,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiFigma,
  SiFlask,
  SiFlutter,
  SiGit,
  SiGreensock,
  SiHtml5,
  SiLinux,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiSvelte,
  SiTailwindcss,
  SiThreedotjs,
  SiTypescript,
  SiVite,
  SiVuedotjs,
} from 'react-icons/si'

const SKILLS = [
  { name: 'React', icon: SiReact },
  { name: 'TypeScript', icon: SiTypescript },
  { name: 'Node.js', icon: SiNodedotjs },
  { name: 'Python', icon: SiPython },
  { name: 'Three.js', icon: SiThreedotjs },
  { name: 'HTML5', icon: SiHtml5 },
  { name: 'CSS', icon: SiCss },
  { name: 'GSAP', icon: SiGreensock },
  { name: 'Tailwind CSS', icon: SiTailwindcss },
  { name: 'Express', icon: SiExpress },
  { name: 'Flask', icon: SiFlask },
  { name: 'FastAPI', icon: SiFastapi },
  { name: 'PostgreSQL', icon: SiPostgresql },
  { name: 'MongoDB', icon: SiMongodb },
  { name: 'Figma', icon: SiFigma },
  { name: 'Svelte', icon: SiSvelte },
  { name: 'Vue', icon: SiVuedotjs },
  { name: 'Next.js', icon: SiNextdotjs },
  { name: 'Flutter', icon: SiFlutter },
  { name: 'Git', icon: SiGit },
  { name: 'Docker', icon: SiDocker },
  { name: 'Linux', icon: SiLinux },
  { name: 'Vite', icon: SiVite },
]

/**
 * Grid of brand icons representing technical skills.
 */
export default function Skills() {
  return (
    <section
      id="skills"
      className="modern-section"
      aria-labelledby="skills-heading"
    >
      <h2 id="skills-heading" className="section-label">
        <LuLayers size={13} aria-hidden="true" />
        <span>SKILLS / STACK</span>
      </h2>

      <div className="skills-grid" role="list">
        {SKILLS.map(({ name, icon }) => (
          <div
            key={name}
            role="listitem"
            className="skill-tile"
            aria-label={name}
          >
            {createElement(icon, { size: 20, 'aria-hidden': true })}
            <span className="skill-tile-label" aria-hidden="true">
              {name}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
