import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';

interface IntroSectionProps {
  lang: Lang;
}

const INTRO_HIGHLIGHTS = [
  profileData.fullName,
  profileData.nickname,
  'Institut Teknologi Del',
  'Del Institute of Technology',
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedLead(text: string) {
  const pattern = new RegExp(`(${INTRO_HIGHLIGHTS.map(escapeRegExp).join('|')})`, 'g');
  return text.split(pattern).map((part, index) =>
    INTRO_HIGHLIGHTS.includes(part) ? (
      <mark key={`${part}-${index}`} className="kl-intro-mark">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function IntroSection({ lang }: IntroSectionProps) {
  const copy = uiCopy[lang].intro;

  return (
    <section
      id="intro"
      data-choreo="true"
      data-reveal-group="true"
      className="kl-intro"
      aria-label={copy.sectionAria}
    >
      <span className="kl-choreo-rule" data-draw-rule="true" aria-hidden="true" />
      <p className="kl-intro-lead" data-reveal="true">
        {renderHighlightedLead(profileData.introLead[lang])}
      </p>
      <div className="kl-intro-side" data-reveal="true">
        <h2>{copy.eyebrow}</h2>
        <h3>{copy.focusTitle}</h3>
        <p>{profileData.introFocus[lang]}</p>
        <h3>{copy.approachTitle}</h3>
        <p>{profileData.introApproach[lang]}</p>
      </div>
    </section>
  );
}
