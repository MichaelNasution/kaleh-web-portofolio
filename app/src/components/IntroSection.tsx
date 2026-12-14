import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';

interface IntroSectionProps {
  lang: Lang;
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
        {profileData.introLead[lang]}
      </p>
      <div className="kl-intro-side" data-reveal="true">
        <h3>{copy.eyebrow}</h3>
        <h4>{copy.focusTitle}</h4>
        <p>{profileData.introFocus[lang]}</p>
        <h4>{copy.approachTitle}</h4>
        <p>{profileData.introApproach[lang]}</p>
      </div>
    </section>
  );
}
