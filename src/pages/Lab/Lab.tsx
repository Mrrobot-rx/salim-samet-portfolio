/**
 * THE LAB - Projects Section
 * Detailed case studies for each project
 */

import { useState } from 'react';
import { useLanguage } from '../../hooks';
import { profileData, getProjectById } from '../../data/profile';
import './Lab.css';

export function Lab() {
  const { t } = useLanguage();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  const handleProjectClick = (projectId: string) => {
    setSelectedProject(selectedProject === projectId ? null : projectId);
  };

  return (
    <section id="lab" className="lab section" aria-labelledby="lab-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-tag">{t('lab.title')}</span>
          <h2 id="lab-title" className="section-title">{t('lab.subtitle')}</h2>
        </header>

        {/* Projects Grid */}
        <div className="lab__grid">
          {profileData.projects.map((project) => (
            <article
              key={project.id}
              className={`lab__project card ${selectedProject === project.id ? 'lab__project--expanded' : ''}`}
              onClick={() => handleProjectClick(project.id)}
            >
              {/* Project Header */}
              <header className="lab__project-header">
                <div className="lab__project-meta">
                  <span className="lab__project-category">{getCategoryLabel(project.category)}</span>
                  <span className={`lab__project-status lab__project-status--${project.status}`}>
                    {t(`common.status.${project.status}` as keyof typeof t.common.status)}
                  </span>
                </div>
                <h3 className="lab__project-title">{project.title}</h3>
                <p className="lab__project-tagline">{project.tagline}</p>
              </header>

              {/* Project Content */}
              <div className="lab__project-content">
                {/* Collapsed View */}
                <div className="lab__project-collapsed">
                  <p className="lab__project-description">{project.description}</p>
                  <div className="lab__project-tech">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span key={tech} className="lab__tech-tag">{tech}</span>
                    ))}
                    {project.technologies.length > 4 && (
                      <span className="lab__tech-tag lab__tech-tag--more">+{project.technologies.length - 4}</span>
                    )}
                  </div>
                  <button className="lab__expand-btn" aria-expanded={selectedProject === project.id} aria-controls={`project-${project.id}`}>
                    {selectedProject === project.id ? t('common.close') : t('lab.viewCaseStudy')}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      {selectedProject === project.id ? (
                        <path d="M18 6L6 18M6 6l12 12" />
                      ) : (
                        <path d="M6 9l6 6 6-6" />
                      )}
                    </svg>
                  </button>
                </div>

                {/* Expanded View */}
                {selectedProject === project.id && (
                  <div id={`project-${project.id}`} className="lab__project-expanded">
                    <div className="lab__expanded-section">
                      <h4 className="lab__expanded-title">{t('lab.purpose')}</h4>
                      <p className="lab__expanded-text">{project.purpose}</p>
                    </div>

                    <div className="lab__expanded-section">
                      <h4 className="lab__expanded-title">{t('lab.features')}</h4>
                      <ul className="lab__expanded-list">
                        {project.features.map((feature, i) => (
                          <li key={i}>{feature}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="lab__expanded-section">
                      <h4 className="lab__expanded-title">{t('lab.techStack')}</h4>
                      <div className="lab__tech-cloud">
                        {project.technologies.map((tech) => (
                          <span key={tech} className="lab__tech-tag">{tech}</span>
                        ))}
                      </div>
                    </div>

                    <div className="lab__expanded-section lab__expanded-section--honest">
                      <h4 className="lab__expanded-title">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" />
                          <path d="M12 16v-4M12 8h.01" />
                        </svg>
                        Honest Status
                      </h4>
                      <p className="lab__expanded-text lab__honest-text">{project.honestStatus}</p>
                    </div>

                    {project.links.caseStudy && (
                      <a href={project.links.caseStudy} className="btn btn-secondary lab__case-study-link">
                        {t('lab.viewCaseStudy')}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    'ai-platform': 'AI Platform',
    'nutrition': 'Nutrition & Health',
    'it-support': 'IT Services',
    'creative': 'Digital Creative',
  };
  return labels[category] || category;
}

export default Lab;