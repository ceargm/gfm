import {
  ArrowUpRight,
  Award,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  FileText,
  Image,
  Link,
  Mail,
  MapPin,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Analytics } from '@vercel/analytics/react'
import { useEffect, useRef, useState } from 'react'
import ContactForm from './components/ContactForm'
import CertificationList from './components/CertificationList'
import CertificationsPage from './components/CertificationsPage'
import CustomCursor, { interactiveControlSelector } from './components/CustomCursor'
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

function getPageFromHash() {
  if (window.location.hash === '#/projects') return 'projects'
  if (window.location.hash === '#/certifications') return 'certifications'
  return 'home'
}

function Panel({ id, icon: Icon, title, className = '', action, isHighlighted = false, children }) {
  return (
    <section className={`panel ${className}${isHighlighted ? ' section-highlighted' : ''}`} id={id}>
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
  const [page, setPage] = useState(getPageFromHash)
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const savedPreference = window.localStorage.getItem('portfolio-hover-sound')
      || window.localStorage.getItem('portfolio-click-sound')
    return savedPreference !== 'off'
  })
  const [highlightedSection, setHighlightedSection] = useState('')
  const [activeProject, setActiveProject] = useState(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [activeCertificate, setActiveCertificate] = useState(null)
  const [contactPrefill, setContactPrefill] = useState(null)
  const audioContextRef = useRef(null)
  const audioUnlockedRef = useRef(false)
  const audioUnlockingRef = useRef(false)
  const highlightTimeoutRef = useRef(null)

  useEffect(() => {
    function syncPageFromHash() {
      setPage(getPageFromHash())
      const targetId = window.location.hash.slice(1)
      if (targetId && !targetId.startsWith('/')) flashSection(targetId)
    }

    window.addEventListener('hashchange', syncPageFromHash)
    return () => {
      window.removeEventListener('hashchange', syncPageFromHash)
      window.clearTimeout(highlightTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem('portfolio-hover-sound', soundEnabled ? 'on' : 'off')
  }, [soundEnabled])

  function flashSection(id) {
    window.clearTimeout(highlightTimeoutRef.current)
    setHighlightedSection(id)
    highlightTimeoutRef.current = window.setTimeout(() => setHighlightedSection(''), 1500)
  }

  function prepareAudio() {
    if (!window.AudioContext) return

    const AudioContextConstructor = window.AudioContext
    const context = audioContextRef.current || new AudioContextConstructor()
    audioContextRef.current = context

    if (context.state === 'suspended') {
      if (audioUnlockingRef.current) return
      audioUnlockingRef.current = true
      context.resume().then(() => {
        audioUnlockedRef.current = true
      }).catch((error) => {
        if (error.name !== 'NotAllowedError') console.error('Could not enable hover sounds.', error)
      }).finally(() => {
        audioUnlockingRef.current = false
      })
      return
    }

    audioUnlockedRef.current = true
  }

  function playHoverSound() {
    const context = audioContextRef.current
    if (!soundEnabled || !audioUnlockedRef.current || !context || context.state !== 'running') return

    const now = context.currentTime
    const notes = [
      { frequency: 880, delay: 0, duration: 0.038 },
      { frequency: 1_174.66, delay: 0.034, duration: 0.042 },
      { frequency: 1_567.98, delay: 0.071, duration: 0.06 },
    ]

    notes.forEach(({ frequency, delay, duration }) => {
      const start = now + delay
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'triangle'
      oscillator.frequency.setValueAtTime(frequency, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(0.045, start + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + duration)
    })
  }

  function handlePointerDownCapture(event) {
    if (soundEnabled && event.pointerType === 'mouse') prepareAudio()
  }

  function handleControlPointerOver(event) {
    if (!soundEnabled || event.pointerType !== 'mouse') return
    if (!(event.target instanceof Element)) return

    const control = event.target.closest(interactiveControlSelector)
    if (!control) return
    if (event.relatedTarget instanceof Node && control.contains(event.relatedTarget)) return
    playHoverSound()
  }

  function handleSoundToggle() {
    const nextEnabled = !soundEnabled
    setSoundEnabled(nextEnabled)
    if (nextEnabled) prepareAudio()
  }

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
    <div
      className="portfolio"
      onPointerDownCapture={handlePointerDownCapture}
      onPointerOverCapture={handleControlPointerOver}
    >
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label={`${data.name} home`}>
          <span>grace@portfolio:~</span><i>$</i>
        </a>
        {page !== 'home'
          ? <nav className="nav-links" aria-label="Archive navigation"><a href="#home">./portfolio</a></nav>
          : <nav className="nav-links" aria-label="Main navigation">
            {navigation.map(([label, href]) => (
              <a key={href} href={href} onClick={() => flashSection(href.slice(1))}>{label}</a>
            ))}
          </nav>}
        <div className="topbar-actions">
          <button
            className="sound-toggle"
            type="button"
            aria-label="Hover sounds"
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Turn hover sounds off' : 'Turn hover sounds on'}
            onClick={handleSoundToggle}
          >
            {soundEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
            <span>sound {soundEnabled ? 'on' : 'off'}</span>
          </button>
          <a className="topbar-contact" href={data.github} target="_blank" rel="noreferrer">
            portal <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          {data.resumePdf
            ? <a className="resume-link" href={data.resumePdf} target="_blank" rel="noreferrer">resume.pdf <ArrowUpRight size={13} aria-hidden="true" /></a>
            : <span className="resume-unavailable" aria-disabled="true" title="Add your resume PDF to public/resume and set its path in portfolioData.js">resume.pdf</span>}
        </div>
      </header>

      {page === 'projects'
        ? <ProjectsPage projects={data.projects} onOpenProject={openProject} />
        : page === 'certifications'
          ? <CertificationsPage certifications={data.certifications} onViewCertificate={setActiveCertificate} />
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
                <a className="button button-secondary" href="#/projects">
                  <BriefcaseBusiness size={14} aria-hidden="true" /> Projects
                </a>
                {data.resumePdf
                  ? <a className="button button-secondary" href={data.resumePdf} target="_blank" rel="noreferrer">
                    <FileText size={14} aria-hidden="true" /> Resume <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                  : <span className="button button-secondary resume-shortcut-disabled" aria-disabled="true" title="Add your resume PDF to public/resume and set its path in portfolioData.js">
                    <FileText size={14} aria-hidden="true" /> Resume PDF
                  </span>}
                <a className="button button-secondary" href={data.github} target="_blank" rel="noreferrer">
                  <Code2 size={14} aria-hidden="true" /> GitHub <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>
            </div>
            <aside className={`right-now-panel${highlightedSection === 'status' ? ' section-highlighted' : ''}`} aria-labelledby="right-now-title">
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
          <Panel id="about" icon={BriefcaseBusiness} title="About" className="about-panel" isHighlighted={highlightedSection === 'about'}>
            <p className="about-lead">{data.introduction}</p>
            <p className="panel-copy">
              My academic projects have given me experience with interface design, frontend
              development, system workflows, and technical documentation. I’m looking forward
              to learning from a professional team and contributing wherever I can.
            </p>
            <div className="goal-note"><span className="goal-dot" /> Growing through practice, collaboration, and continuous learning.</div>
          </Panel>

          <Panel id="git-log" icon={Award} title="Education" className="background-panel" isHighlighted={highlightedSection === 'git-log'}>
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

          <Panel id="stack" icon={Code2} title="Tech stack" className="stack-panel" isHighlighted={highlightedSection === 'stack'}>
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
            isHighlighted={highlightedSection === 'projects'}
            action={(
              <a className="panel-action" href="#/projects" aria-label={`View all ${data.projects.length} projects`}>
                View all <span className="panel-action-count">{String(data.projects.length).padStart(2, '0')}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            )}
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

          <Panel
            id="records"
            icon={Award}
            title="Certifications"
            className="certifications-panel"
            isHighlighted={highlightedSection === 'records'}
            action={(
              <a className="panel-action" href="#/certifications" aria-label={`View all ${data.certifications.length} certifications`}>
                View all <span className="panel-action-count">{String(data.certifications.length).padStart(2, '0')}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            )}
          >
            <CertificationList certifications={data.certifications} onView={setActiveCertificate} />
            {/* <h3 className="activities-title">Leadership & activities</h3>
            {data.activities.map((item) => (
              <p className="activity-item" key={item.role}>
                <strong>{item.role}</strong><span>{item.organization} · {item.period}</span>
              </p>
            ))} */}
          </Panel>
        </div>

        <section className={`contact-panel${highlightedSection === 'contact' ? ' section-highlighted' : ''}`} id="contact">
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

        </main>}
      <footer className="site-footer">
        <a className="wordmark" href="#home"><span>{data.initials}</span><i>.</i></a>
        <p>Designed & built with curiosity.</p>
        <div className="footer-analytics">
          <span className="footer-analytics-label">VISITS</span>
          <span>Tracked in the Vercel dashboard</span>
        </div>
        <span>© {new Date().getFullYear()} {data.name}</span>
      </footer>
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
      <CustomCursor />
      <Analytics />
    </div>
  )
}
