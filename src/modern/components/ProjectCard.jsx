import { LuArrowUpRight, LuCode } from 'react-icons/lu'

/**
 * Single project card in the 2-column editorial grid.
 */
export default function ProjectCard({ project }) {
  const { name, category, desc, tech, preview, live, github } = project
  if (!preview) return null

  const techTags = tech
    ? tech
        .split('·')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 3)
    : []

  return (
    <article className="project-card">
      <div className="project-card-top">
        <span className="project-category">{category}</span>
        {live && (
          <a
            href={live}
            target="_blank"
            rel="noopener noreferrer"
            className="project-top-arrow"
            aria-label={`Open ${name} live site`}
            title={`Open ${name}`}
          >
            <LuArrowUpRight size={14} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="project-frame">
        <img
          src={preview}
          alt={`${name} preview`}
          width="640"
          height="360"
          loading="lazy"
          className="project-img"
        />
      </div>

      <div className="project-body">
        <div className="project-title-row">
          <h3 className="project-name">{name}</h3>
          {live && (
            <span className="project-live" aria-label="Live deployment">
              <span className="project-live-dot" aria-hidden="true" />
              <span>Live</span>
            </span>
          )}
        </div>

        <p className="project-desc">{desc}</p>

        {techTags.length > 0 && (
          <div className="project-tags" aria-label="Technologies used">
            {techTags.map((tag) => (
              <span key={tag} className="project-tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="project-links">
          {live && (
            <a
              href={live}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link"
            >
              <span>View Project</span>
              <LuArrowUpRight size={13} aria-hidden="true" />
            </a>
          )}
          {github && (
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link project-link--muted"
            >
              <LuCode size={13} aria-hidden="true" />
              <span>Code</span>
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
