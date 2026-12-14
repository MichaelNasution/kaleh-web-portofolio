import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { projectsData } from '../data/projects';
import { useCopyEmail } from '../hooks/useCopyEmail';

export type NavSection = 'home' | 'about' | 'work' | 'articles' | 'contact';

interface NavbarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  solid: boolean;
  menuOpen: boolean;
  isArticle: boolean;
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
  isArticle,
  activeSection,
  onToggleMenu,
  onCloseMenu,
  onNavigateSection,
  hasArticles,
}: NavbarProps) {
  const copy = uiCopy[lang].nav;
  const headerRef = useRef<HTMLElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const firstMobileItemRef = useRef<HTMLButtonElement | null>(null);
  const [compact, setCompact] = useState(false);
  const lastYRef = useRef(0);
  const { available: emailAvailable, state: copyState, copy: copyEmail } = useCopyEmail();

  // Deteksi arah scroll untuk mode adaptif ringkas saat pengguna menggulir turun di desktop.
  useEffect(() => {
    const updateCompact = () => {
      const y = window.scrollY;
      const prev = lastYRef.current;

      if (menuOpen || isArticle || window.innerWidth <= 768 || y < 120) {
        setCompact(false);
      } else if (y - prev > 4) {
        setCompact(true);
      } else if (prev - y > 4) {
        setCompact(false);
      }

      lastYRef.current = y;
    };

    lastYRef.current = window.scrollY;
    updateCompact();
    window.addEventListener('scroll', updateCompact, { passive: true });
    window.addEventListener('resize', updateCompact, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateCompact);
      window.removeEventListener('resize', updateCompact);
    };
  }, [menuOpen, isArticle]);

  // Hitung progres scroll langsung ke CSS variable --nav-p tanpa memicu re-render React.
  useEffect(() => {
    let rafId = 0;

    const writeProgress = () => {
      rafId = 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
      headerRef.current?.style.setProperty('--nav-p', progress.toFixed(4));
    };

    const scheduleWrite = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(writeProgress);
      }
    };

    writeProgress();
    window.addEventListener('scroll', scheduleWrite, { passive: true });
    window.addEventListener('resize', scheduleWrite, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleWrite);
      window.removeEventListener('resize', scheduleWrite);
    };
  }, [isArticle]);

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

  const navItems = useMemo(() => {
    const base: Array<{ id: NavSection; label: string; count?: number }> = [
      { id: 'home', label: copy.home },
      { id: 'about', label: copy.about },
      { id: 'work', label: copy.projects, count: projectsData.length },
    ];
    if (hasArticles) {
      base.push({ id: 'articles', label: copy.articles });
    }
    return base;
  }, [copy.home, copy.about, copy.projects, copy.articles, hasArticles]);

  const sectionOrder = useMemo<NavSection[]>(() => {
    const order: NavSection[] = ['home', 'about', 'work'];
    if (hasArticles) order.push('articles');
    order.push('contact');
    return order;
  }, [hasArticles]);

  const sectionLabels: Record<NavSection, string> = {
    home: copy.home,
    about: copy.about,
    work: copy.projects,
    articles: copy.articles,
    contact: copy.contact,
  };

  const activeIndex = Math.max(0, sectionOrder.indexOf(activeSection));
  const activeNumber = String(activeIndex + 1).padStart(2, '0');
  const showHeroStatus = activeSection === 'home' && !solid && !isArticle;

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    event.preventDefault();
    onCloseMenu();
    onNavigateSection(sectionId);
  };

  const handleMobileJump = (sectionId: string) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onCloseMenu();
    onNavigateSection(sectionId);
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`kl-nav${solid && !menuOpen ? ' kl-nav--solid' : ''}${
          compact && !menuOpen && !isArticle ? ' kl-nav--compact' : ''
        }${menuOpen ? ' kl-nav--inverted' : ''}`}
      >
        <div className="kl-nav-left">
          <a
            href="#home"
            className="kl-brand"
            aria-label={`${profileData.fullName} (${profileData.nickname})`}
            onClick={(event) => handleLinkClick(event, 'home')}
          >
            {profileData.nickname}.
          </a>

          {!menuOpen &&
            (showHeroStatus ? (
              <a
                href="#contact"
                className="kl-nav-status"
                onClick={(event) => handleLinkClick(event, 'contact')}
              >
                <span className="kl-dot kl-dot--static" aria-hidden="true" />
                <span>{profileData.availability[lang]}</span>
              </a>
            ) : (
              <span className="kl-nav-where" aria-hidden="true">
                / {activeNumber} {sectionLabels[activeSection]}
              </span>
            ))}
        </div>

        <nav className="kl-nav-links" aria-label={copy.mainAria}>
          {navItems.map((item, idx) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={activeSection === item.id ? 'page' : undefined}
              onClick={(event) => handleLinkClick(event, item.id)}
            >
              <span className="kl-nav-num" aria-hidden="true">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{item.label}</span>
              {item.count !== undefined && (
                <sup className="kl-nav-count">{item.count}</sup>
              )}
            </a>
          ))}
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
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => onLangChange('en')}
            >
              EN
            </button>
          </div>

          {emailAvailable && (
            <button
              type="button"
              className={`kl-nav-copy${copyState !== 'idle' ? ` is-${copyState}` : ''}`}
              onClick={copyEmail}
              aria-live="polite"
            >
              {copyState === 'copied'
                ? copy.emailCopied
                : copyState === 'failed'
                  ? copy.emailCopyFailed
                  : copy.copyEmail}
            </button>
          )}

          <a
            href="#contact"
            className="kl-contact-link"
            aria-current={activeSection === 'contact' ? 'page' : undefined}
            onClick={(event) => handleLinkClick(event, 'contact')}
          >
            {copy.contactCta}
          </a>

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
          className={activeSection === 'about' ? 'is-active' : undefined}
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => handleMobileJump('about')}
        >
          {copy.about}
        </button>
        <button
          type="button"
          className={activeSection === 'work' ? 'is-active' : undefined}
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => handleMobileJump('work')}
        >
          {copy.projects}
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
