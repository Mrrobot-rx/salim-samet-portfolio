/**
 * THE CAPABILITIES - Skills Section
 * Technical, creative, and AI-powered skills with proficiency
 */

import type { ComponentType } from 'react';
import { Wrench, Palette, BarChart3, Bot, MonitorDown } from 'lucide-react';
import { useLanguage } from '../../hooks';
import { profileData, getSkillsByCategory } from '../../data/profile';
import './Capabilities.css';

type SkillIconProps = { size?: number; 'aria-hidden'?: boolean | 'true' | 'false'; className?: string };

const skillCategories: { key: 'technical' | 'creative' | 'productivity' | 'ai' | 'os'; label: string; Icon: ComponentType<SkillIconProps> }[] = [
  { key: 'technical', label: 'capabilities.categories.technical', Icon: Wrench },
  { key: 'creative', label: 'capabilities.categories.creative', Icon: Palette },
  { key: 'productivity', label: 'capabilities.categories.productivity', Icon: BarChart3 },
  { key: 'ai', label: 'capabilities.categories.ai', Icon: Bot },
  { key: 'os', label: 'capabilities.categories.os', Icon: MonitorDown },
];

export function Capabilities() {
  const { t } = useLanguage();

  return (
    <section id="capabilities" className="capabilities section destination-shell" aria-labelledby="capabilities-title">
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
            const Icon = category.Icon;

            return (
              <article key={category.key} className="capabilities__category card holo-panel">
                <header className="capabilities__category-header">
                  <span className="capabilities__category-icon" aria-hidden="true">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3 className="capabilities__category-title">{t(category.label)}</h3>
                </header>
                <p className="capabilities__category-outcome">
                  <span className="capabilities__outcome-label">{t('capabilities.outcomeLabel')}: </span>
                  {t(`capabilities.outcomes.${category.key}`)}
                </p>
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
        <div className="capabilities__cloud" aria-label={t('sections.allSkills')}>
          <h3 className="capabilities__cloud-title">{t('sections.allSkills')}</h3>
          <div className="capabilities__cloud-tags">
            {[...profileData.skills]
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
    technical: '#48E0C9',
    creative: '#D0F06A',
    productivity: '#A6B2B4',
    ai: '#48E0C9',
    os: '#48E0C9',
  };
  return colors[category] || '#48E0C9';
}

export default Capabilities;