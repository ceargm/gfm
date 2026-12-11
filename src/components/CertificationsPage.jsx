import CertificationList from './CertificationList'

export default function CertificationsPage({ certifications, onViewCertificate }) {
  return (
    <main className="archive-page">
      <header className="archive-page-header">
        <p className="profile-terminal"><span>grace@portfolio:~/records$</span> ls -la</p>
        <div className="archive-page-title-row">
          <div>
            <p className="archive-page-kicker">CERTIFICATION ARCHIVE</p>
            <h1>Certifications<span className="terminal-caret" aria-hidden="true" /></h1>
          </div>
          <span className="archive-page-count">{String(certifications.length).padStart(2, '0')} certificates</span>
        </div>
        <p className="archive-page-description">
          Courses, seminars, and certificates. Select an entry to preview its certificate scan.
        </p>
      </header>

      <CertificationList
        certifications={certifications}
        onView={onViewCertificate}
        className="certification-list-all"
      />
    </main>
  )
}
