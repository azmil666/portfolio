import { PROFILE } from '../data/profile.js'
import ProjectCard from './ProjectCard.jsx'

/**
 * 2-column grid of featured projects.
 */
export default function Projects() {
  const visibleProjects = PROFILE.projects.filter((p) => Boolean(p.preview))

  return (
    <section
      id="projects"
      className="modern-section"
      aria-labelledby="projects-heading"
    >
      <h2 id="projects-heading" className="section-heading">
        Projects
      </h2>

      <div className="projects-grid">
        {visibleProjects.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </div>
    </section>
  )
}
