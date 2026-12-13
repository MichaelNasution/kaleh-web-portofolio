import { useEffect, useRef } from 'react';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';

export type NavSection = 'home' | 'about' | 'work' | 'articles' | 'contact';

interface NavbarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  solid: boolean;
  menuOpen: boolean;
  activeSection: NavSection;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onNavigateSection: (sectionId: string) => void;
  hasArticles: boolean;
}

export function Navbar({
  lang,
  onLangChange,
  solid,
  menuOpen,
  activeSection,
  onToggleMenu,
  onCloseMenu,
  onNavigateSection,
  hasArticles,
}: NavbarProps) {
  const copy = uiCopy[lang].nav;
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const firstMobileItemRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const rafId = window.requestAnimationFrame(() => {
      firstMobileItemRef.current?.focus();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMenu();
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, onCloseMenu]);

  const handleMobileJump = (sectionId: string) => {
    onCloseMenu();
    onNavigateSection(sectionId);
  };

  return (
    <>
      <header
        className={`kl-nav${solid && !menuOpen ? ' kl-nav--solid' : ''}${
          menuOpen ? ' kl-nav--inverted' : ''
        }`}
      >
        <a
          href="#home"
          className="kl-brand"
          aria-label={`${profileData.fullName} (${profileData.nickname})`}
          onClick={(event) => {
            event.preventDefault();
            onCloseMenu();
            onNavigateSection('home');
          }}
        >
          {profileData.nickname}.
        </a>

        <nav className="kl-nav-links" aria-label={copy.mainAria}>
          <button
            type="button"
            aria-current={activeSection === 'home' ? 'page' : undefined}
            onClick={() => onNavigateSection('home')}
          >
            {copy.home}
          </button>
          <button
            type="button"
            aria-current={activeSection === 'work' ? 'page' : undefined}
            onClick={() => onNavigateSection('work')}
          >
            {copy.projects}
          </button>
          <button
            type="button"
            aria-current={activeSection === 'about' ? 'page' : undefined}
            onClick={() => onNavigateSection('about')}
          >
            {copy.about}
          </button>
          {hasArticles && (
            <button
              type="button"
              aria-current={activeSection === 'articles' ? 'page' : undefined}
              onClick={() => onNavigateSection('articles')}
            >
              {copy.articles}
            </button>
          )}
        </nav>

        <div className="kl-nav-right">
          <div className="kl-lang" role="group" aria-label={copy.langAria}>
            <button
              type="button"
              aria-pressed={lang === 'id'}
              onClick={() => onLangChange('id')}
            >
              ID
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => onLangChange('en')}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            className="kl-contact-link"
            onClick={() => onNavigateSection('contact')}
          >
            {copy.contactCta}
          </button>

          <button
            ref={menuBtnRef}
            type="button"
            className="kl-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="kl-mobile-menu"
            onClick={onToggleMenu}
          >
            {menuOpen ? copy.close : copy.menu}
          </button>
        </div>
      </header>

      <div
        id="kl-mobile-menu"
        className={`kl-mobile-menu${menuOpen ? ' kl-mobile-menu--open' : ''}`}
        role={menuOpen ? 'dialog' : undefined}
        aria-modal={menuOpen ? true : undefined}
        aria-label={copy.mainAria}
        aria-hidden={!menuOpen}
      >
        <button
          ref={firstMobileItemRef}
          type="button"
          className={activeSection === 'home' ? 'is-active' : undefined}
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => handleMobileJump('home')}
        >
          {copy.home}
        </button>
        <button
          type="button"
          className={activeSection === 'work' ? 'is-active' : undefined}
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => handleMobileJump('work')}
        >
          {copy.projects}
        </button>
        <button
          type="button"
          className={activeSection === 'about' ? 'is-active' : undefined}
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => handleMobileJump('about')}
        >
          {copy.about}
        </button>
        {hasArticles && (
          <button
            type="button"
            className={activeSection === 'articles' ? 'is-active' : undefined}
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => handleMobileJump('articles')}
          >
            {copy.articles}
          </button>
        )}
        <button
          type="button"
          className={activeSection === 'contact' ? 'is-active' : undefined}
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => handleMobileJump('contact')}
        >
          {copy.contact}
        </button>
      </div>
    </>
  );
}
