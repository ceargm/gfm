import { ArrowRight } from 'lucide-react'

export default function ProjectsPage({ projects, onOpenProject }) {
  return (
    <main className="projects-page">
      <header className="projects-page-header">
        <p className="profile-terminal"><span>grace@portfolio:~/work$</span> ls -la</p>
        <div className="projects-page-title-row">
          <div>
            <p className="projects-page-kicker">PROJECT ARCHIVE</p>
            <h1>Projects<span className="terminal-caret" aria-hidden="true" /></h1>
          </div>
          <span className="projects-page-count">{String(projects.length).padStart(2, '0')} projects</span>
        </div>
        <p className="projects-page-description">
          Academic work, current builds, and sample concepts. Sample concepts are labeled so they’re easy to replace.
        </p>
      </header>

      <div className="project-list project-list-all">
        {projects.map((project) => (
          <article className="project-item" key={project.id}>
            {project.images?.[0]
              ? <img className="project-mark-image" src={project.images[0]} alt="" />
              : <span className={`project-mark ${project.visual}`} aria-hidden="true">
                {project.name.split(' ').map((word) => word[0]).join('')}
              </span>}
            <div className="project-copy">
              <div className="project-title-line">
                <h3>{project.name}</h3>
                <span>{project.year}</span>
              </div>
              <p className="project-full-name">{project.fullName}</p>
              <p>{project.description}</p>
              {(project.status || project.isSample) && (
                <div className="project-labels">
                  {project.status && <span className="project-state-label">{project.status}</span>}
                  {project.isSample && <span className="project-sample-label">Sample concept</span>}
                </div>
              )}
              {project.technologies.length > 0 && (
                <div className="tags project-tags">
                  {project.technologies.map((technology) => <span key={technology}>{technology}</span>)}
                </div>
              )}
              <button className="project-more" type="button" onClick={() => onOpenProject(project)}>
                More info <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
