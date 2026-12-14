import { useRef } from 'react';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { InkWordmark } from './InkWordmark';

interface FooterProps {
  lang: Lang;
  hasArticles: boolean;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ lang, hasArticles, onNavigateSection }: FooterProps) {
  const navCopy = uiCopy[lang].nav;
  const copy = uiCopy[lang].footer;
  const footerRef = useRef<HTMLElement | null>(null);

  return (
    <footer ref={footerRef} className="kl-footer">
      <div className="kl-footer-cols">
        <div>
          <h4>{copy.menuTitle}</h4>
          <ul>
            <li>
              <button type="button" onClick={() => onNavigateSection('home')}>
                {navCopy.home}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigateSection('about')}>
                {navCopy.about}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigateSection('work')}>
                {copy.workLabel}
              </button>
            </li>
            {hasArticles && (
              <li>
                <button type="button" onClick={() => onNavigateSection('articles')}>
                  {navCopy.articles}
                </button>
              </li>
            )}
            <li>
              <button type="button" onClick={() => onNavigateSection('contact')}>
                {navCopy.contact}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4>{copy.socialTitle}</h4>
          <ul>
            {profileData.socials.map((social) => {
              const active = Boolean(social.url.trim());
              return (
                <li key={social.id}>
                  {active ? (
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {social.label} ↗
                    </a>
                  ) : (
                    <span className="kl-footer-social-pending">
                      {social.label} ({uiCopy[lang].contact.socialPending})
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="kl-footer-status">
          <h4>{copy.statusTitle}</h4>
          <p style={{ margin: '0 0 18px' }}>{profileData.footerStatus[lang]}</p>
          <button type="button" onClick={() => onNavigateSection('home')}>
            {copy.backToTop}
          </button>
        </div>
      </div>

      <InkWordmark text={profileData.nickname} footerRef={footerRef} />

      <div className="kl-footer-bottom">
        <span>{copy.copyright}</span>
        <span>{copy.builtBy}</span>
      </div>
    </footer>
  );
}
