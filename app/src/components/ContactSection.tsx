import { useRef, useState, type FormEvent } from 'react';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { useCopyEmail } from '../hooks/useCopyEmail';
import { ContactPortrait } from './ContactPortrait';

interface ContactSectionProps {
  lang: Lang;
}

export function ContactSection({ lang }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const copy = uiCopy[lang].contact;
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const { available: hasEmail, email: targetEmail, state: copyState, copy: handleCopyEmail } =
    useCopyEmail();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasEmail) return;

    const subject = encodeURIComponent(
      `[Portofolio ${profileData.nickname}] Pesan dari ${name.trim() || 'Pengunjung'}`
    );
    const body = encodeURIComponent(
      `Nama: ${name.trim()}\nEmail: ${senderEmail.trim()}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-choreo="true"
      className="kl-contact"
      aria-labelledby="kl-contact-title"
    >
      <span className="kl-choreo-rule" data-draw-rule="true" aria-hidden="true" />
      <ContactPortrait sectionRef={sectionRef} />
      <div className="kl-section-head" data-draw-eyebrow="true">
        <span className="kl-label">{copy.eyebrow}</span>
        <span className="kl-label">
          <span className="kl-dot kl-dot--live" aria-hidden="true" />
          {profileData.availability[lang]}
        </span>
      </div>

      <h2 id="kl-contact-title" className="kl-contact-title" data-reveal="true">
        {copy.titleLine1}
        <br />
        {copy.titleLine2}
      </h2>

      <div className="kl-contact-grid" data-reveal-group="true">
        <form data-reveal="true" onSubmit={handleSubmit}>
          <label className="kl-field">
            <span>{copy.nameLabel}</span>
            <input
              required
              autoComplete="name"
              placeholder={copy.namePlaceholder}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <label className="kl-field">
            <span>{copy.emailLabel}</span>
            <input
              required
              type="email"
              autoComplete="email"
              placeholder={copy.emailPlaceholder}
              value={senderEmail}
              onChange={(event) => setSenderEmail(event.target.value)}
            />
          </label>

          <label className="kl-field">
            <span>{copy.messageLabel}</span>
            <textarea
              required
              rows={4}
              placeholder={copy.messagePlaceholder}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </label>

          <button type="submit" className="kl-btn-outline" disabled={!hasEmail}>
            <span>{copy.submitBtn}</span>
            <span aria-hidden="true">↗</span>
          </button>

          {!hasEmail && <p className="kl-form-note">{copy.submitPending}</p>}
        </form>

        <div data-reveal="true">
          <span className="kl-field" style={{ margin: 0 }}>
            <span>{copy.directLabel}</span>
          </span>

          {hasEmail ? (
            <a className="kl-email" href={`mailto:${targetEmail}`}>
              {targetEmail}
            </a>
          ) : (
            <span className="kl-email kl-email--pending">
              {profileData.emailPlaceholder}
            </span>
          )}

          <button
            type="button"
            className="kl-copy"
            disabled={!hasEmail}
            onClick={handleCopyEmail}
          >
            {copyState === 'copied'
              ? copy.copied
              : copyState === 'failed'
                ? uiCopy[lang].nav.emailCopyFailed
                : copy.copyEmail}
          </button>

          {!hasEmail && <p className="kl-form-note">{copy.emailPendingHint}</p>}

          <span className="kl-field" style={{ margin: '48px 0 0' }}>
            <span>{copy.onlineLabel}</span>
          </span>

          <ul className="kl-links">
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
                      <span>{social.label}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span className="kl-link-pending">
                      <span>{social.label}</span>
                      <small>{copy.socialPending}</small>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
