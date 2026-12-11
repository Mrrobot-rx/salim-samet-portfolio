/**
 * THE CAPABILITIES - Skills Section
 * Technical, creative, and AI-powered skills with proficiency
 */

import { useLanguage } from '../../hooks';
import { profileData, getSkillsByCategory } from '../../data/profile';
import './Capabilities.css';

const skillCategories = [
  { key: 'technical' as const, label: 'capabilities.categories.technical', icon: '⚙️' },
  { key: 'creative' as const, label: 'capabilities.categories.creative', icon: '🎨' },
  { key: 'productivity' as const, label: 'capabilities.categories.productivity', icon: '📊' },
  { key: 'ai' as const, label: 'capabilities.categories.ai', icon: '🤖' },
  { key: 'os' as const, label: 'capabilities.categories.os', icon: '💻' },
];

export function Capabilities() {
  const { t } = useLanguage();

  return (
    <section id="capabilities" className="capabilities section" aria-labelledby="capabilities-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-tag">{t('capabilities.title')}</span>
          <h2 id="capabilities-title" className="section-title">{t('capabilities.subtitle')}</h2>
        </header>

        {/* Categories */}
        <div className="capabilities__categories">
          {skillCategories.map((category) => {
            const skills = getSkillsByCategory(category.key);
            if (skills.length === 0) return null;

            return (
              <article key={category.key} className="capabilities__category card">
                <header className="capabilities__category-header">
                  <span className="capabilities__category-icon" aria-hidden="true">{category.icon}</span>
                  <h3 className="capabilities__category-title">{t(category.label as keyof typeof t.capabilities.categories)}</h3>
                </header>
                <div className="capabilities__skills">
                  {skills.map((skill) => (
                    <div key={skill.id} className="capabilities__skill">
                      <div className="capabilities__skill-header">
                        <span className="capabilities__skill-name">{skill.name}</span>
                        <span className="capabilities__skill-value">{skill.proficiency}%</span>
                      </div>
                      <div className="capabilities__skill-bar" role="progressbar" aria-valuenow={skill.proficiency} aria-valuemin={0} aria-valuemax={100} aria-label={`${skill.name}: ${skill.proficiency}%`}>
                        <div
                          className="capabilities__skill-progress"
                          style={{ width: `${skill.proficiency}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        {/* Skills Cloud */}
        <div className="capabilities__cloud" aria-label="All skills overview">
          <h3 className="capabilities__cloud-title">All Skills</h3>
          <div className="capabilities__cloud-tags">
            {profileData.skills
              .sort((a, b) => b.proficiency - a.proficiency)
              .map((skill) => (
                <span
                  key={skill.id}
                  className="capabilities__cloud-tag"
                  style={{
                    '--tag-color': getCategoryColor(skill.category),
                  } as React.CSSProperties}
                >
                  {skill.name}
                  <span className="capabilities__cloud-tag-value">{skill.proficiency}%</span>
                </span>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    technical: '#00D9C5',
    creative: '#C7FF4A',
    productivity: '#FF713F',
    ai: '#AA3BFF',
    os: '#00D9C5',
  };
  return colors[category] || '#00D9C5';
}

export default Capabilities;