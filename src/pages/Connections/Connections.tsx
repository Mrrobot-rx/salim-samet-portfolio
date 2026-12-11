/**
 * GLOBAL CONNECTIONS - Languages Section
 * Languages that connect worlds
 */

import { useLanguage } from '../../hooks';
import { profileData } from '../../data/profile';
import './Connections.css';

export function Connections() {
  const { t } = useLanguage();

  const proficiencyLabels = {
    native: t('connections.proficiency.native'),
    fluent: t('connections.proficiency.fluent'),
    b2: t('connections.proficiency.b2'),
    b1: t('connections.proficiency.b1'),
    a1: t('connections.proficiency.a1'),
  };

  const proficiencyOrder = { native: 5, fluent: 4, b2: 3, b1: 2, a1: 1 };
  const sortedLanguages = [...profileData.languages].sort(
    (a, b) => proficiencyOrder[b.proficiency] - proficiencyOrder[a.proficiency]
  );

  return (
    <section id="connections" className="connections section destination-shell destination-shell--accent" aria-labelledby="connections-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-tag">{t('connections.title')}</span>
          <h2 id="connections-title" className="section-title">{t('connections.subtitle')}</h2>
        </header>

        {/* Languages Grid */}
        <div className="connections__grid">
          {sortedLanguages.map((language) => (
            <article key={language.id} className="connections__language card" dir={language.rtl ? 'rtl' : 'ltr'}>
              <header className="connections__language-header">
                <div className="connections__language-info">
                  <span className="connections__language-flag" aria-hidden="true">{language.flag}</span>
                  <div className="connections__language-names">
                    <h3 className="connections__language-name">{language.name}</h3>
                    <span className="connections__language-native">{language.nativeName}</span>
                  </div>
                </div>
                <span className="connections__language-code">{language.code.toUpperCase()}</span>
              </header>

              <div className="connections__proficiency">
                <div className="connections__proficiency-bar" role="progressbar" aria-valuenow={proficiencyOrder[language.proficiency] * 20} aria-valuemin={0} aria-valuemax={100} aria-label={`${language.name}: ${proficiencyLabels[language.proficiency]}`}>
                  <div
                    className="connections__proficiency-fill"
                    style={{ width: `${proficiencyOrder[language.proficiency] * 20}%` }}
                  />
                </div>
                <div className="connections__proficiency-labels">
                  <span className="connections__proficiency-level">{proficiencyLabels[language.proficiency]}</span>
                  {language.rtl && (
                    <span className="connections__proficiency-rtl" aria-label="Right-to-left language">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6" />
                        <path d="M14 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" />
                        <line x1="4" y1="12" x2="20" y2="12" />
                      </svg>
                      RTL
                    </span>
                  )}
                </div>
              </div>

              <p className="connections__language-desc">
                {getLanguageDescription(language.code, t)}
              </p>
            </article>
          ))}
        </div>

        {/* Language Stats */}
        <div className="connections__stats">
          <div className="connections__stat">
            <span className="connections__stat-value">{profileData.languages.length}</span>
            <span className="connections__stat-label">{t('sections.languageStats.languages')}</span>
          </div>
          <div className="connections__stat">
            <span className="connections__stat-value">{profileData.languages.filter(l => l.rtl).length}</span>
            <span className="connections__stat-label">{t('sections.languageStats.rtlLanguages')}</span>
          </div>
          <div className="connections__stat">
            <span className="connections__stat-value">{profileData.languages.filter(l => proficiencyOrder[l.proficiency] >= 4).length}</span>
            <span className="connections__stat-label">{t('sections.languageStats.fluentPlus')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function getLanguageDescription(code: string, t: (key: string) => string): string {
  const keyByCode: Record<string, string> = {
    ar: 'sections.languageDescriptions.ar',
    'ar-DZ': 'sections.languageDescriptions.arDZ',
    en: 'sections.languageDescriptions.en',
    fr: 'sections.languageDescriptions.fr',
    de: 'sections.languageDescriptions.de',
  };
  const key = keyByCode[code];
  return key ? t(key) : '';
}

export default Connections;