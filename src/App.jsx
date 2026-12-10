import {
  ArrowUpRight,
  Award,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Image,
  Link,
  Mail,
  MapPin,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import ContactForm from './components/ContactForm'
import PortfolioDialog from './components/PortfolioDialog'
import PortfolioChat from './components/PortfolioChat'
import ProjectsPage from './components/ProjectsPage'
import { portfolioData as data } from './data/portfolioData'

const navigation = [
  ['./readme', '#about'],
  ['git log', '#git-log'],
  ['stack', '#stack'],
  ['work', '#projects'],
  ['records', '#records'],
  ['status', '#status'],
  ['./contact', '#contact'],
]

function getExternalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return ''

  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch {
    return ''
  }
}

function Panel({ id, icon: Icon, title, className = '', action, children }) {
  return (
    <section className={`panel ${className}`} id={id}>
      <div className="panel-heading">
        <span className="panel-icon"><Icon size={15} aria-hidden="true" /></span>
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export default function App() {
  const [isProjectsPage, setIsProjectsPage] = useState(() => window.location.hash === '#/projects')
  const [activeProject, setActiveProject] = useState(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [activeCertificate, setActiveCertificate] = useState(null)
  const [contactPrefill, setContactPrefill] = useState(null)

  useEffect(() => {
    function syncPageFromHash() {
      setIsProjectsPage(window.location.hash === '#/projects')
    }

    window.addEventListener('hashchange', syncPageFromHash)
    return () => window.removeEventListener('hashchange', syncPageFromHash)
  }, [])

  const studyItems = [
    ...data.education.map((item) => ({
      title: item.degree,
      subtitle: item.school,
      detail: item.period,
    })),
    // ...data.activities.map((item) => ({
    //   title: item.role,
    //   subtitle: item.organization,
    //   detail: item.period,
    // })),
  ]
  const activeProjectImages = activeProject?.images || []
  const currentProjectImage = activeProjectImages[activeImageIndex]

  function requestProjectDemo(project) {
    setContactPrefill({
      id: `${project.id}-${Date.now()}`,
      message: `Hi Grace, I’d like to request a demo of ${project.name}. Please let me know if one is available.`,
    })
    setActiveProject(null)
    window.setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  function openProject(project) {
    setActiveImageIndex(0)
    setActiveProject(project)
  }

  function moveProjectImage(direction) {
    const imageCount = activeProject?.images?.length || 0
    if (!imageCount) return
    setActiveImageIndex((current) => (current + direction + imageCount) % imageCount)
  }

  return (
    <div className="portfolio">
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label={`${data.name} home`}>
          <span>grace@portfolio:~</span><i>$</i>
        </a>
        {isProjectsPage
          ? <nav className="nav-links" aria-label="Project navigation"><a href="#home">./portfolio</a></nav>
          : <nav className="nav-links" aria-label="Main navigation">
            {navigation.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </nav>}
        <div className="topbar-actions">
          <a className="topbar-contact" href={data.github} target="_blank" rel="noreferrer">
            portal <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          {data.resumePdf
            ? <a className="resume-link" href={data.resumePdf} target="_blank" rel="noreferrer">resume.pdf <ArrowUpRight size={13} aria-hidden="true" /></a>
            : <span className="resume-unavailable" aria-disabled="true" title="Add your resume PDF to public/resume and set its path in portfolioData.js">resume.pdf</span>}
        </div>
      </header>

      {isProjectsPage
        ? <ProjectsPage projects={data.projects} onOpenProject={openProject} />
        : <main className="dashboard" id="home">
        <section className="profile-card" aria-labelledby="profile-name">
          <div className="profile-layout">
            <div className="profile-main">
              <div className="profile-copy">
                <p className="profile-terminal"><span>grace@portfolio:~$</span> whoami</p>
                <div className="profile-name-line">
                  <h1 id="profile-name"><span>{data.name}</span><span className="terminal-caret" aria-hidden="true" /></h1>
                </div>
                <p className="profile-role">{data.role} <span>·</span> Aspiring Web Developer</p>
                <p className="profile-location"><MapPin size={13} aria-hidden="true" /> {data.location}</p>
              </div>
              <div className="profile-actions">
                <a className="button button-primary" href={`mailto:${data.email}`}>
                  <Mail size={14} aria-hidden="true" /> Email me
                </a>
                <a className="button button-secondary" href={data.github} target="_blank" rel="noreferrer">
                  <Code2 size={14} aria-hidden="true" /> GitHub <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>
            </div>
            <aside className="right-now-panel" aria-labelledby="right-now-title">
              <p className="right-now-label" id="right-now-title">// right now</p>
              <p className="current-status" id="status"><i /> {data.currentStatus}</p>
              <p className="current-work-label">BUILDING</p>
              <h2>{data.currentWork.name}</h2>
              <p className="current-work-description">{data.currentWork.description}</p>
              <span className="current-work-state">{data.currentWork.status}</span>
            </aside>
          </div>
        </section>

        <div className="panel-grid">
          <Panel id="about" icon={BriefcaseBusiness} title="About" className="about-panel">
            <p className="about-lead">{data.introduction}</p>
            <p className="panel-copy">
              My academic projects have given me experience with interface design, frontend
              development, system workflows, and technical documentation. I’m looking forward
              to learning from a professional team and contributing wherever I can.
            </p>
            <div className="goal-note"><span className="goal-dot" /> Growing through practice, collaboration, and continuous learning.</div>
          </Panel>

          <Panel id="git-log" icon={Award} title="Education" className="background-panel">
            <div className="timeline">
              {studyItems.map((item) => (
                <article className="timeline-item" key={`${item.title}-${item.detail}`}>
                  <span className="timeline-dot" />
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.subtitle}</p>
                    <small>{item.detail}</small>
                  </div>
                </article>
              ))}
            </div>
          </Panel>

          <Panel id="stack" icon={Code2} title="Tech stack" className="stack-panel">
            <div className="stack-groups">
              {Object.entries(data.skills).map(([group, skills]) => (
                <div className="stack-row" key={group}>
                  <h3>{group}</h3>
                  <div className="tags">{skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            id="projects"
            icon={BriefcaseBusiness}
            title="Recent projects"
            className="projects-panel"
            action={<a className="panel-action" href="#/projects">View all <ArrowRight size={14} aria-hidden="true" /></a>}
          >
            <div className="project-list">
              {data.projects.filter((project) => project.recent).map((project) => (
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
                    <div className="tags project-tags">
                      {project.technologies.slice(0, 4).map((tech) => <span key={tech}>{tech}</span>)}
                    </div>
                    <button className="project-more" type="button" onClick={() => openProject(project)}>
                      More info <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </Panel>

          <Panel id="records" icon={Award} title="Certifications" className="certifications-panel">
            <div className="certification-list">
              {data.certifications.map((item) => (
                <article className="certification-item" key={item.id}>
                  {item.image
                    ? <img className="certification-thumbnail" src={item.image} alt="" />
                    : <span className="certification-mark"><Award size={15} aria-hidden="true" /></span>}
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.provider}</p>
                  </div>
                  <small>{item.year}</small>
                  <button
                    className="certification-view"
                    type="button"
                    aria-label={`View ${item.name} certificate`}
                    onClick={() => setActiveCertificate(item)}
                  >
                    View <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
            {/* <h3 className="activities-title">Leadership & activities</h3>
            {data.activities.map((item) => (
              <p className="activity-item" key={item.role}>
                <strong>{item.role}</strong><span>{item.organization} · {item.period}</span>
              </p>
            ))} */}
          </Panel>
        </div>

        <section className="contact-panel" id="contact">
          <div className="contact-copy">
            <span className="contact-eyebrow">LET’S CONNECT</span>
            <h2>Have an opportunity in mind?</h2>
            <p>I’m open to OJT opportunities and conversations about technology, development, and design.</p>
            <a className="contact-email" href={`mailto:${data.email}`}>{data.email} <ArrowUpRight size={17} /></a>
            <div className="social-links">
              <a href={data.github} target="_blank" rel="noreferrer"><Code2 size={15} aria-hidden="true" /> GitHub</a>
              <a href={data.linkedin} target="_blank" rel="noreferrer"><Link size={15} aria-hidden="true" /> LinkedIn</a>
            </div>
          </div>
          <ContactForm prefillRequest={contactPrefill} />
        </section>

        <footer className="site-footer">
          <a className="wordmark" href="#home"><span>{data.initials}</span><i>.</i></a>
          <p>Designed & built with curiosity.</p>
          <span>© {new Date().getFullYear()} {data.name}</span>
        </footer>
        </main>}
      <PortfolioDialog
        id="project-details"
        title="Project details"
        isOpen={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        className="project-dialog"
      >
        {activeProject && (
          <div className="project-detail">
            <div className="project-detail-image">
              {currentProjectImage
                ? <img src={currentProjectImage} alt={`${activeProject.name} project screenshot ${activeImageIndex + 1}`} />
                : <div className="project-image-placeholder">
                  <Image size={34} aria-hidden="true" />
                  <strong>Project screenshot coming soon</strong>
                  <code>public/images/projects/{activeProject.id}-01.jpg</code>
                </div>}
              {activeProjectImages.length > 1 && (
                <>
                  <button
                    className="project-gallery-arrow previous"
                    type="button"
                    aria-label="Previous project screenshot"
                    onClick={() => moveProjectImage(-1)}
                  >
                    <ArrowLeft size={17} aria-hidden="true" />
                  </button>
                  <button
                    className="project-gallery-arrow next"
                    type="button"
                    aria-label="Next project screenshot"
                    onClick={() => moveProjectImage(1)}
                  >
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                  <span className="project-gallery-count">{activeImageIndex + 1} / {activeProjectImages.length}</span>
                </>
              )}
            </div>
            {activeProjectImages.length > 1 && (
              <div className="project-gallery-thumbnails" aria-label="Project screenshots">
                {activeProjectImages.map((image, index) => (
                  <button
                    className="project-gallery-thumbnail"
                    type="button"
                    key={image}
                    aria-label={`Show project screenshot ${index + 1}`}
                    aria-pressed={activeImageIndex === index}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <img src={image} alt="" />
                  </button>
                ))}
              </div>
            )}
            <div className="project-detail-meta">
              <span>{activeProject.role}</span>
              <small>{activeProject.year}</small>
            </div>
            <h3 className="project-detail-title">{activeProject.name}</h3>
            <p className="project-detail-full-name">{activeProject.fullName}</p>
            <p className="project-detail-description">{activeProject.description}</p>

            <h4>What I contributed</h4>
            <ul className="project-contributions">
              {activeProject.contributions.map((contribution) => <li key={contribution}>{contribution}</li>)}
            </ul>

            <div className="tags project-detail-tags">
              {activeProject.technologies.map((technology) => <span key={technology}>{technology}</span>)}
            </div>
            {activeProject.isSample && <span className="project-sample-label">Sample concept — replace before publishing</span>}
            {activeProject.note && <p className="project-detail-note">{activeProject.note}</p>}

            <div className="project-detail-actions">
              {[
                { label: 'View live demo', href: getExternalUrl(activeProject.links?.liveDemo) },
                { label: 'View project', href: getExternalUrl(activeProject.links?.sourceCode) },
                { label: 'Setup guide', href: getExternalUrl(activeProject.links?.setupGuide) },
              ].filter((link) => link.href).map(({ label, href }) => (
                <a className="project-action-link" href={href} key={label} target="_blank" rel="noreferrer">
                  {label} <ArrowRight size={15} aria-hidden="true" />
                </a>
              ))}
              <button className="project-action-link" type="button" onClick={() => requestProjectDemo(activeProject)}>
                Request a demo <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
            {!activeProject.links?.liveDemo && !activeProject.links?.sourceCode && !activeProject.links?.setupGuide && (
              <p className="project-links-note">Live demo, source, and setup links can be added when they’re available.</p>
            )}
          </div>
        )}
      </PortfolioDialog>

      <PortfolioDialog
        id="certificate-preview"
        title={activeCertificate?.name || 'Certificate preview'}
        isOpen={Boolean(activeCertificate)}
        onClose={() => setActiveCertificate(null)}
        className="certificate-dialog"
      >
        {activeCertificate && (
          <div className="certificate-preview">
            <div className="certificate-image-frame">
              {activeCertificate.image
                ? <img src={activeCertificate.image} alt={`${activeCertificate.name} certificate`} />
                : <div className="certificate-image-placeholder">
                  <Award size={42} aria-hidden="true" />
                  <strong>Certificate scan not added yet</strong>
                  <span>{activeCertificate.provider} · {activeCertificate.year}</span>
                  <code>public/images/certifications/{activeCertificate.id}.jpg</code>
                </div>}
            </div>
            <div className="certificate-caption">
              <div><h3>{activeCertificate.name}</h3><p>{activeCertificate.provider}</p></div>
              <span>{activeCertificate.year}</span>
            </div>
          </div>
        )}
      </PortfolioDialog>

      <PortfolioChat />
    </div>
  )
}
