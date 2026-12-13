import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';

interface IntroSectionProps {
  lang: Lang;
}

export function IntroSection({ lang }: IntroSectionProps) {
  const copy = uiCopy[lang].intro;

  return (
    <section className="kl-intro" aria-label={copy.sectionAria}>
      <p className="kl-intro-lead">{profileData.introLead[lang]}</p>
      <div className="kl-intro-side">
        <h3>{copy.eyebrow}</h3>
        <h4>{copy.focusTitle}</h4>
        <p>{profileData.introFocus[lang]}</p>
        <h4>{copy.approachTitle}</h4>
        <p>{profileData.introApproach[lang]}</p>
      </div>
    </section>
  );
}
