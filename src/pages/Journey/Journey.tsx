/**
 * THE JOURNEY - Experience & Education Section
 * Timeline of professional and educational path
 */

import { useLanguage } from '../../hooks';
import { profileData } from '../../data/profile';
import './Journey.css';

export function Journey() {
  const { t } = useLanguage();

  const professionalExp = profileData.experience.filter((e) => e.type === 'professional');
  const practicalExp = profileData.experience.filter((e) => e.type === 'practical');

  return (
    <section id="journey" className="journey section destination-shell" aria-labelledby="journey-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-tag">{t('journey.title')}</span>
          <h2 id="journey-title" className="section-title">{t('journey.subtitle')}</h2>
        </header>

        {/* Professional Experience */}
        <article className="journey__section">
          <h3 className="journey__section-title">{t('journey.professional')}</h3>
          <div className="journey__timeline">
            {professionalExp.map((exp) => (
              <div key={exp.id} className="journey__timeline-item">
                <div className="journey__timeline-marker" aria-hidden="true">
                  <span className="journey__timeline-dot" />
                  <span className="journey__timeline-line" />
                </div>
                <div className="journey__timeline-content card">
                  <div className="journey__timeline-header">
                    <div className="journey__timeline-meta">
                      <time className="journey__timeline-date" dateTime={`${exp.startDate}/${exp.endDate}`}>
                        {new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        {' — '}
                        {exp.endDate === 'present' ? t('sections.present') : new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </time>
                      <span className="journey__timeline-location">{exp.location}</span>
                    </div>
                  </div>
                  <h4 className="journey__timeline-role">{exp.role}</h4>
                  <p className="journey__timeline-org">{exp.organization}</p>
                  <p className="journey__timeline-desc">{exp.description}</p>
                  <ul className="journey__timeline-responsibilities">
                    {exp.responsibilities.map((resp, i) => (
                      <li key={i}>{resp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* Practical Experience */}
        <article className="journey__section">
          <h3 className="journey__section-title">{t('journey.practical')}</h3>
          <div className="journey__timeline">
            {practicalExp.map((exp) => (
              <div key={exp.id} className="journey__timeline-item">
                <div className="journey__timeline-marker" aria-hidden="true">
                  <span className="journey__timeline-dot journey__timeline-dot--practical" />
                  <span className="journey__timeline-line" />
                </div>
                <div className="journey__timeline-content card">
                  <div className="journey__timeline-header">
                    <div className="journey__timeline-meta">
                      <time className="journey__timeline-date" dateTime={`${exp.startDate}/${exp.endDate}`}>
                        {new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        {' — '}
                        {exp.endDate === 'present' ? t('sections.present') : new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </time>
                      <span className="journey__timeline-location">{exp.location}</span>
                    </div>
                  </div>
                  <h4 className="journey__timeline-role">{exp.role}</h4>
                  <p className="journey__timeline-org">{exp.organization}</p>
                  <p className="journey__timeline-desc">{exp.description}</p>
                  <ul className="journey__timeline-responsibilities">
                    {exp.responsibilities.map((resp, i) => (
                      <li key={i}>{resp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* Education */}
        <article className="journey__section">
          <h3 className="journey__section-title">{t('journey.education')}</h3>
          <div className="journey__education-grid">
            {profileData.education.map((edu) => (
              <div key={edu.id} className="journey__education-card card">
                <div className="journey__education-header">
                  <div className="journey__education-status">
                    {edu.completed ? (
                      <span className="journey__badge journey__badge--completed" aria-label={t('sections.completed')}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        {t('sections.completed')}
                      </span>
                    ) : (
                      <span className="journey__badge journey__badge--incomplete" aria-label={t('sections.incomplete')}>
                        {t('sections.incomplete')}
                      </span>
                    )}
                  </div>
                </div>
                <h4 className="journey__education-degree">{edu.degree}</h4>
                <p className="journey__education-institution">{edu.institution}</p>
                <p className="journey__education-location">{edu.location}</p>
                <time className="journey__education-dates" dateTime={`${edu.startYear}/${edu.endYear}`}>
                  {edu.startYear} — {edu.endYear === 'present' ? t('sections.present') : edu.endYear}
                </time>
                {edu.description && <p className="journey__education-desc">{edu.description}</p>}
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

export default Journey;