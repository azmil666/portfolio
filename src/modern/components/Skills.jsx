import { createElement } from 'react'
import { LuLayers } from 'react-icons/lu'
import {
  SiC,
  SiCss,
  SiDart,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiFigma,
  SiFlask,
  SiFlutter,
  SiGit,
  SiGreensock,
  SiHtml5,
  SiJavascript,
  SiLinux,
  SiMongodb,
  SiMysql,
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
  { name: 'HTML5', icon: SiHtml5 },
  { name: 'CSS', icon: SiCss },
  { name: 'JavaScript', icon: SiJavascript },
  { name: 'TypeScript', icon: SiTypescript },
  { name: 'React', icon: SiReact },
  { name: 'Node.js', icon: SiNodedotjs },
  { name: 'Express', icon: SiExpress },
  { name: 'FastAPI', icon: SiFastapi },
  { name: 'Flask', icon: SiFlask },
  { name: 'Python', icon: SiPython },
  { name: 'C', icon: SiC },
  { name: 'Svelte', icon: SiSvelte },
  { name: 'SvelteKit', icon: SiSvelte },
  { name: 'Vue', icon: SiVuedotjs },
  { name: 'Next.js', icon: SiNextdotjs },
  { name: 'Three.js', icon: SiThreedotjs },
  { name: 'GSAP', icon: SiGreensock },
  { name: 'Tailwind CSS', icon: SiTailwindcss },
  { name: 'MongoDB', icon: SiMongodb },
  { name: 'PostgreSQL', icon: SiPostgresql },
  { name: 'MySQL', icon: SiMysql },
  { name: 'Figma', icon: SiFigma },
  { name: 'Linux', icon: SiLinux },
  { name: 'Git', icon: SiGit },
  { name: 'Docker', icon: SiDocker },
  { name: 'Vite', icon: SiVite },
  { name: 'Flutter', icon: SiFlutter },
  { name: 'Dart', icon: SiDart },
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
