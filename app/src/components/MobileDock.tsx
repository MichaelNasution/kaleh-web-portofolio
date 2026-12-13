import type { CSSProperties } from 'react';
import { BookOpen, Home, LayoutGrid } from 'lucide-react';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';

export type DockTab = 'home' | 'work' | 'articles';

interface MobileDockProps {
  lang: Lang;
  activeTab: DockTab;
  hidden: boolean;
  hasArticles: boolean;
  onNavigateSection: (sectionId: string) => void;
}

export function MobileDock({
  lang,
  activeTab,
  hidden,
  hasArticles,
  onNavigateSection,
}: MobileDockProps) {
  const copy = uiCopy[lang].dock;

  const items: Array<{ id: DockTab; label: string; icon: 'home' | 'work' | 'articles' }> = [
    { id: 'home', label: copy.home, icon: 'home' },
    { id: 'work', label: copy.projects, icon: 'work' },
    ...(hasArticles ? [{ id: 'articles' as const, label: copy.articles, icon: 'articles' as const }] : []),
  ];

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeTab)
  );

  const dockStyle = {
    '--n': items.length,
    '--i': activeIndex,
  } as CSSProperties;

  return (
    <nav
      className={`kl-dock${hidden ? ' kl-dock--hidden' : ''}`}
      aria-label={copy.ariaLabel}
      style={dockStyle}
    >
      <span className="kl-dock-glow" aria-hidden="true" />
      {items.map((item) => {
        const isActive = item.id === activeTab;
        const strokeWidth = isActive ? 2.2 : 1.8;
        return (
          <button
            key={item.id}
            type="button"
            className={`kl-dock-item${isActive ? ' is-active' : ''}`}
            aria-current={isActive ? 'true' : undefined}
            onClick={() => onNavigateSection(item.id)}
          >
            {item.icon === 'home' && <Home size={18} strokeWidth={strokeWidth} aria-hidden="true" />}
            {item.icon === 'work' && (
              <LayoutGrid size={18} strokeWidth={strokeWidth} aria-hidden="true" />
            )}
            {item.icon === 'articles' && (
              <BookOpen size={18} strokeWidth={strokeWidth} aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
