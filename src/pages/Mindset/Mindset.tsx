/**
 * THE MINDSET - About Section
 * Professional identity and core philosophy
 */

import { useLanguage } from '../../hooks';
import { profileData } from '../../data/profile';
import './Mindset.css';

export function Mindset() {
  const { t } = useLanguage();

  const values = [
    {
      key: 'curiosity',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
      ),
    },
    {
      key: 'craftsmanship',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 19v-6M9 16h6M9 13h6" />
          <path d="M17 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10z" />
        </svg>
      ),
    },
    {
      key: 'empathy',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
    {
      key: 'transparency',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M17 18a5 5 0 0 0-10 0" />
          <path d="M12 2v7" />
          <path d="M12 17v5" />
          <path d="M7 9.5h10" />
          <path d="M7 14.5h10" />
        </svg>
      ),
    },
  ];

  return (
    <section id="mindset" className="mindset section destination-shell destination-shell--accent" aria-labelledby="mindset-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-tag">{t('about.title')}</span>
          <h2 id="mindset-title" className="section-title">{t('about.subtitle')}</h2>
        </header>

        <div className="mindset__grid">
          {/* Philosophy */}
          <article className="mindset__philosophy card holo-panel">
            <h3 className="mindset__philosophy-title">{t('about.philosophy')}</h3>
            <p className="mindset__philosophy-text">{t('about.approach')}</p>
          </article>

          {/* Values */}
          <article className="mindset__values card holo-panel">
            <h3 className="mindset__values-title">{t('about.values')}</h3>
            <div className="mindset__values-grid">
              {values.map((value) => (
                <div key={value.key} className="mindset__value-card">
                  <div className="mindset__value-icon" aria-hidden="true">
                    {value.icon}
                  </div>
                  <h4 className="mindset__value-label">{t(`about.valueItems.${value.key}.label`)}</h4>
                  <p className="mindset__value-desc">{t(`about.valueItems.${value.key}.desc`)}</p>
                </div>
              ))}
            </div>
          </article>
        </div>

        {/* Quick Facts */}
        <div className="mindset__facts">
          <h3 className="mindset__facts-title">{t('sections.quickFacts')}</h3>
          <div className="mindset__facts-grid">
            <div className="mindset__fact">
              <span className="mindset__fact-value">{profileData.location}</span>
              <span className="mindset__fact-label">{t('sections.basedIn')}</span>
            </div>
            <div className="mindset__fact">
              <span className="mindset__fact-value">{profileData.languages.length}</span>
              <span className="mindset__fact-label">{t('sections.languages')}</span>
            </div>
            <div className="mindset__fact">
              <span className="mindset__fact-value">{profileData.skills.length}</span>
              <span className="mindset__fact-label">{t('sections.skillsTracked')}</span>
            </div>
            <div className="mindset__fact">
              <span className="mindset__fact-value">{profileData.projects.length}</span>
              <span className="mindset__fact-label">{t('sections.projects')}</span>
            </div>
            <div className="mindset__fact">
              <span className="mindset__fact-value">{profileData.certificates.length}</span>
              <span className="mindset__fact-label">{t('sections.certificates')}</span>
            </div>
            <div className="mindset__fact">
              <span className="mindset__fact-value">7+</span>
              <span className="mindset__fact-label">{t('sections.yearsExperience')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Mindset;