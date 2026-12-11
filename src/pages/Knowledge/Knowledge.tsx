/**
 * THE KNOWLEDGE - Certificates & Education Section
 */

import { useLanguage } from '../../hooks';
import { profileData } from '../../data/profile';
import './Knowledge.css';

export function Knowledge() {
  const { t, locale } = useLanguage();

  return (
    <section id="knowledge" className="knowledge section destination-shell" aria-labelledby="knowledge-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-tag">{t('knowledge.title')}</span>
          <h2 id="knowledge-title" className="section-title">{t('knowledge.subtitle')}</h2>
        </header>

        {/* Certificates */}
        <article className="knowledge__section">
          <h3 className="knowledge__section-title">{t('knowledge.certificates')}</h3>
          <div className="knowledge__certificates-grid">
            {profileData.certificates.map((cert) => (
              <div key={cert.id} className="knowledge__certificate card">
                <div className="knowledge__certificate-icon" aria-hidden="true">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <h4 className="knowledge__certificate-name">{cert.name}</h4>
                <p className="knowledge__certificate-issuer">{t('knowledge.issuedBy')} {cert.issuer}</p>
                <time className="knowledge__certificate-date" dateTime={cert.date}>
                  {t('knowledge.date')}: {new Date(cert.date).toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
                </time>
                {cert.credentialId && (
                  <p className="knowledge__certificate-id">
                    <span className="knowledge__certificate-id-label">{t('knowledge.credentialId')}: </span>
                    <code className="knowledge__certificate-id-value">{cert.credentialId}</code>
                  </p>
                )}
                {cert.url && (
                  <a href={cert.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm knowledge__certificate-link">
                    {t('knowledge.viewCertificate')}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                )}
              </div>
            ))}
          </div>
        </article>

        {/* Education */}
        <article className="knowledge__section">
          <h3 className="knowledge__section-title">{t('knowledge.education')}</h3>
          <div className="knowledge__education-timeline">
            {profileData.education.map((edu) => (
              <div key={edu.id} className="knowledge__education-item">
                <div className="knowledge__education-marker" aria-hidden="true">
                  <span className="knowledge__education-dot" />
                  <span className="knowledge__education-line" />
                </div>
                <div className="knowledge__education-content card">
                  <div className="knowledge__education-header">
                    <h4 className="knowledge__education-degree">{edu.degree}</h4>
                    {edu.completed ? (
                      <span className="knowledge__badge knowledge__badge--completed" aria-label={t('sections.completed')}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        {t('sections.completed')}
                      </span>
                    ) : (
                      <span className="knowledge__badge knowledge__badge--incomplete" aria-label={t('sections.incomplete')}>
                        {t('sections.incomplete')}
                      </span>
                    )}
                  </div>
                  <p className="knowledge__education-institution">{edu.institution}</p>
                  <p className="knowledge__education-location">{edu.location}</p>
                  <time className="knowledge__education-dates" dateTime={`${edu.startYear}/${edu.endYear}`}>
                    {edu.startYear} — {edu.endYear === 'present' ? 'Present' : edu.endYear}
                  </time>
                  {edu.description && <p className="knowledge__education-desc">{edu.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

export default Knowledge;