/**
 * THE NEXT SIGNAL - Contact Section
 * Contact form and connection information
 */

import { useState, useRef } from 'react';
import { Mail, MapPin, Clock3, MessageCircle, Send, Check, LoaderCircle } from 'lucide-react';
import { useLanguage } from '../../hooks';
import { profileData } from '../../data/profile';
import './Contact.css';

const SUBMIT_TIMEOUT_MS = 8000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
  subject?: string;
}

export function Contact() {
  const { t } = useLanguage();
  const whatsappDigits = profileData.whatsapp?.replace(/\D/g, '');
  const whatsappHref = whatsappDigits ? `https://wa.me/${whatsappDigits}` : undefined;
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => (prev[name as keyof FormErrors] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = (): FormErrors => {
    const errors: FormErrors = {};
    if (!formData.name.trim()) errors.name = t('contact.form.validation.nameRequired');
    if (!EMAIL_RE.test(formData.email.trim())) errors.email = t('contact.form.validation.emailInvalid');
    if (!formData.message.trim()) errors.message = t('contact.form.validation.messageRequired');
    if (!formData.subject) errors.subject = t('contact.form.selectToSend');
    return errors;
  };

  const buildMessageText = () =>
    [
      `Name: ${formData.name.trim()}`,
      `Email: ${formData.email.trim()}`,
      `Subject: ${formData.subject}`,
      '',
      formData.message.trim(),
    ].join('\n');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormState('error');
      return;
    }

    setFormState('submitting');

    // Offline-safe path: copy the composed message. A server endpoint can be
    // wired later (Cloudflare Pages Function /api/contact) without UI changes.
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
      await navigator.clipboard.writeText(buildMessageText());
      window.clearTimeout(timer);
      setFormState('success');
    } catch {
      setFormState('error');
    }
  };

  const mailtoHref = `mailto:${profileData.email}?subject=${encodeURIComponent(
    formData.subject ? `${formData.subject} — ${formData.name.trim() || 'Portfolio contact'}` : 'Portfolio contact',
  )}&body=${encodeURIComponent(buildMessageText())}`;

  return (
    <section id="next-signal" className="contact section destination-shell destination-shell--warning" aria-labelledby="contact-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-tag">{t('contact.title')}</span>
          <h2 id="contact-title" className="section-title">{t('contact.subtitle')}</h2>
        </header>

        <div className="contact__grid">
          {/* Contact Form */}
          <article className="contact__form-wrapper card">
            <form className="contact__form" ref={formRef} onSubmit={handleSubmit}>
              <div className="contact__form-row">
                <div className="contact__field">
                  <label htmlFor="name" className="contact__label">
                    {t('contact.form.name')}
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="contact__input"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    autoComplete="name"
                    disabled={formState === 'submitting'}
                    aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                    aria-invalid={fieldErrors.name ? true : undefined}
                  />
                  {fieldErrors.name && (
                    <p id="name-error" className="contact__field-error" role="alert">{fieldErrors.name}</p>
                  )}
                </div>
                <div className="contact__field">
                  <label htmlFor="email" className="contact__label">
                    {t('contact.form.email')}
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="contact__input"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    disabled={formState === 'submitting'}
                    aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                    aria-invalid={fieldErrors.email ? true : undefined}
                  />
                  {fieldErrors.email && (
                    <p id="email-error" className="contact__field-error" role="alert">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="contact__field">
                <label htmlFor="subject" className="contact__label">
                  {t('contact.form.subject')}
                </label>
                <select
                  id="subject"
                  name="subject"
                  className="contact__select"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  disabled={formState === 'submitting'}
                  aria-describedby={fieldErrors.subject ? 'subject-error' : undefined}
                  aria-invalid={fieldErrors.subject ? true : undefined}
                >
                  <option value="">{t('contact.form.subject')}</option>
                  <option value="collaboration">{t('contact.form.subjects.collaboration')}</option>
                  <option value="freelance">{t('contact.form.subjects.freelance')}</option>
                  <option value="employment">{t('contact.form.subjects.employment')}</option>
                  <option value="speaking">{t('contact.form.subjects.speaking')}</option>
                  <option value="other">{t('contact.form.subjects.other')}</option>
                </select>
                {fieldErrors.subject && (
                  <p id="subject-error" className="contact__field-error" role="alert">{fieldErrors.subject}</p>
                )}
              </div>

              <div className="contact__field">
                <label htmlFor="message" className="contact__label">
                  {t('contact.form.message')}
                </label>
                <textarea
                  id="message"
                  name="message"
                  className="contact__textarea"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  disabled={formState === 'submitting'}
                  aria-describedby={fieldErrors.message ? 'message-error' : undefined}
                  aria-invalid={fieldErrors.message ? true : undefined}
                />
                {fieldErrors.message && (
                  <p id="message-error" className="contact__field-error" role="alert">{fieldErrors.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg contact__submit"
                disabled={formState === 'submitting'}
              >
                {formState === 'submitting' ? (
                  <>
                    <LoaderCircle size={20} className="contact__spinner" aria-hidden="true" />
                    {t('contact.form.sending')}
                  </>
                ) : formState === 'success' ? (
                  <>
                    <Check size={20} aria-hidden="true" />
                    {t('contact.form.success')}
                  </>
                ) : (
                  <>
                    {t('contact.form.send')}
                    <Send size={18} aria-hidden="true" />
                  </>
                )}
              </button>

              {formState === 'error' && Object.keys(fieldErrors).length === 0 && (
                <p className="contact__error" role="alert">
                  {t('contact.form.error')}
                </p>
              )}

              {formState === 'success' && (
                <p className="contact__export-note" role="status">
                  {t('contact.form.exportNote')}
                </p>
              )}

              <a href={mailtoHref} className="btn btn-secondary contact__mailto">
                {profileData.email}
              </a>
            </form>
          </article>

          {/* Contact Info */}
          <article className="contact__info card holo-panel">
            <h3 className="contact__info-title">{t('sections.getInTouch')}</h3>
            <p className="contact__info-desc">{t('sections.getInTouchDesc')}</p>

            <div className="contact__details">
              <a href={`mailto:${profileData.email}`} className="contact__detail">
                <div className="contact__detail-icon" aria-hidden="true">
                  <Mail size={20} />
                </div>
                <div className="contact__detail-content">
                  <span className="contact__detail-label">{t('contact.info.email')}</span>
                  <span className="contact__detail-value bidi-isolate">{profileData.email}</span>
                </div>
              </a>

              {profileData.whatsapp && whatsappHref && (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="contact__detail">
                  <div className="contact__detail-icon" aria-hidden="true">
                    <MessageCircle size={20} />
                  </div>
                  <div className="contact__detail-content">
                    <span className="contact__detail-label">{t('contact.info.whatsapp')}</span>
                    <span className="contact__detail-value bidi-isolate">{profileData.whatsapp}</span>
                  </div>
                </a>
              )}

              <div className="contact__detail">
                <div className="contact__detail-icon" aria-hidden="true">
                  <MapPin size={20} />
                </div>
                <div className="contact__detail-content">
                  <span className="contact__detail-label">{t('contact.info.location')}</span>
                  <span className="contact__detail-value">{profileData.location}</span>
                </div>
              </div>

              <div className="contact__detail">
                <div className="contact__detail-icon" aria-hidden="true">
                  <Clock3 size={20} />
                </div>
                <div className="contact__detail-content">
                  <span className="contact__detail-label">{t('contact.info.availability')}</span>
                  <span className="contact__detail-value">{t('contact.info.availability')}</span>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="contact__social">
              <h4 className="contact__social-title">{t('contact.social')}</h4>
              <div className="contact__social-links">
                {profileData.github && (
                  <a href={profileData.github} target="_blank" rel="noopener noreferrer" className="contact__social-link" aria-label="GitHub">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                    </svg>
                  </a>
                )}
                {profileData.linkedin && (
                  <a href={profileData.linkedin} target="_blank" rel="noopener noreferrer" className="contact__social-link" aria-label="LinkedIn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                )}
{/* X/Twitter intentionally absent — no handle was provided. */}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default Contact;