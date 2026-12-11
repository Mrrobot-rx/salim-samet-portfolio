/**
 * Header Component
 * Navigation, language selector, and assistant trigger
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Logo } from '../Logo';
import { locales, type SupportedLocale, isRTL } from '../../locales';
import { useLanguage } from '../../hooks/useLanguage';
import { useAssistant } from '../../hooks/useAssistant';
import './Header.css';

interface NavItem {
  id: string;
  /** Translation key under `nav.*` (camelCase where the key differs from the section id). */
  labelKey: string;
  href: string;
}

const navItems: NavItem[] = [
  { id: 'signal', labelKey: 'nav.signal', href: '#signal' },
  { id: 'mindset', labelKey: 'nav.mindset', href: '#mindset' },
  { id: 'journey', labelKey: 'nav.journey', href: '#journey' },
  { id: 'capabilities', labelKey: 'nav.capabilities', href: '#capabilities' },
  { id: 'lab', labelKey: 'nav.lab', href: '#lab' },
  { id: 'knowledge', labelKey: 'nav.knowledge', href: '#knowledge' },
  { id: 'connections', labelKey: 'nav.connections', href: '#connections' },
  { id: 'next-signal', labelKey: 'nav.nextSignal', href: '#next-signal' },
];

export function Header() {
  const { locale, setLocale, t } = useLanguage();
  const { isOpen: isAssistantOpen, toggle: toggleAssistant } = useAssistant();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('signal');
  const headerRef = useRef<HTMLElement>(null);

  // Lock page scroll while the mobile menu is open (menu scrolls itself).
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMobileMenuOpen]);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Active section detection
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      }
    );

    navItems.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavClick = useCallback((href: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setIsMobileMenuOpen(false);
      // Update URL without scroll
      history.pushState(null, '', href);
    }
  }, []);

  const handleLanguageChange = (newLocale: SupportedLocale) => {
    setLocale(newLocale);
    document.documentElement.lang = newLocale;
    document.documentElement.dir = isRTL(newLocale) ? 'rtl' : 'ltr';
  };

  return (
    <header
      ref={headerRef}
      className={`header ${isScrolled ? 'header--scrolled' : ''} ${isMobileMenuOpen ? 'header--mobile-open' : ''}`}
      role="banner"
    >
      <div className="header__container container">
        {/* Logo */}
        <a href="#signal" className="header__logo" aria-label={t('nav.signal')}>
          <Logo size="lg" animated={true} />
          <span className="header__logo-text">
            <span className="header__logo-name">SALIM SAMET</span>
            <span className="header__logo-tagline">THE DIGITAL WORLD</span>
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav className="header__nav" role="navigation" aria-label={t('nav.signal')}>
          <ul className="header__nav-list">
            {navItems.map((item) => (
              <li key={item.id} className="header__nav-item">
                <a
                  href={item.href}
                  className={`header__nav-link ${activeSection === item.id ? 'header__nav-link--active' : ''}`}
                  onClick={(e) => handleNavClick(item.href, e)}
                  aria-current={activeSection === item.id ? 'page' : undefined}
                >
                  <span className="header__nav-label">{t(item.labelKey)}</span>
                  <span className="header__nav-indicator" aria-hidden="true"></span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Actions */}
        <div className="header__actions">
          {/* Language Selector */}
          <div className="header__language">
            <button
              className="header__language-trigger btn btn-ghost btn-sm"
              aria-haspopup="listbox"
              aria-expanded={false}
              aria-label={`Current language: ${locales.find(l => l.code === locale)?.nativeName}`}
            >
              <span className="header__language-flag" aria-hidden="true">
                {locales.find(l => l.code === locale)?.flag}
              </span>
              <span className="header__language-code">{locale.toUpperCase()}</span>
              <svg className="header__language-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <ul className="header__language-dropdown" role="listbox" aria-label="Select language">
              {locales.map((l) => (
                <li key={l.code} role="option" aria-selected={l.code === locale}>
                  <button
                    className={`header__language-option ${l.code === locale ? 'header__language-option--active' : ''}`}
                    onClick={() => handleLanguageChange(l.code)}
                    dir={l.rtl ? 'rtl' : 'ltr'}
                  >
                    <span className="header__language-option-flag" aria-hidden="true">{l.flag}</span>
                    <span className="header__language-option-name">{l.nativeName}</span>
                    <span className="header__language-option-code">{l.code}</span>
                    {l.code === locale && (
                      <svg className="header__language-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Assistant Trigger */}
          <button
            className="header__assistant-trigger btn btn-primary"
            onClick={toggleAssistant}
            aria-expanded={isAssistantOpen}
            aria-label={t('assistant.title')}
          >
            <svg className="header__assistant-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8" />
              <path d="M12 17v4" />
            </svg>
            <span className="header__assistant-label">{t('assistant.title')}</span>
            {isAssistantOpen && <span className="header__assistant-pulse" aria-hidden="true"></span>}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            className="header__mobile-toggle btn btn-ghost btn-icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            <svg className="header__mobile-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {isMobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <>
                  <path d="M3 12h18" />
                  <path d="M3 6h18" />
                  <path d="M3 18h18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav
        id="mobile-nav"
        className="header__mobile-nav"
        role="navigation"
        aria-label="Mobile navigation"
        aria-hidden={!isMobileMenuOpen}
        inert={!isMobileMenuOpen}
      >
        <ul className="header__mobile-nav-list">
          {navItems.map((item) => (
            <li key={item.id} className="header__mobile-nav-item">
              <a
                href={item.href}
                className={`header__mobile-nav-link ${activeSection === item.id ? 'header__mobile-nav-link--active' : ''}`}
                onClick={(e) => handleNavClick(item.href, e)}
              >
                {t(item.labelKey)}
              </a>
            </li>
          ))}
        </ul>
        <div className="header__mobile-actions">
          <div className="header__mobile-language">
            <label htmlFor="mobile-language" className="visually-hidden">Select language</label>
            <select
              id="mobile-language"
              value={locale}
              onChange={(e) => handleLanguageChange(e.target.value as SupportedLocale)}
              className="header__mobile-language-select"
            >
              {locales.map((l) => (
                <option key={l.code} value={l.code} dir={l.rtl ? 'rtl' : 'ltr'}>
                  {l.flag} {l.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Header;