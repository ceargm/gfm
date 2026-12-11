import { ArrowRight, Award } from 'lucide-react'

export default function CertificationList({ certifications, onView, className = '' }) {
  return (
    <div className={`certification-list ${className}`.trim()}>
      {certifications.map((item) => (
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
            onClick={() => onView(item)}
          >
            View <ArrowRight size={14} aria-hidden="true" />
          </button>
        </article>
      ))}
    </div>
  )
}
