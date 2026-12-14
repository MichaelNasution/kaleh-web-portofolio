import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Lang, ProjectItem } from './data/types';
import { articlesData, getPublishedArticles } from './data/articles';
import { profileData } from './data/profile';
import { useLenisScroll } from './hooks/useLenisScroll';
import { usePageReady } from './hooks/usePageReady';
import { useScrollChoreo } from './hooks/useScrollChoreo';
import { refreshAnimeScrollObservers } from './lib/scrollEngine';
import { Navbar, type NavSection } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FlyingIdCard } from './components/FlyingIdCard';
import { IntroSection } from './components/IntroSection';
import { StatementSection } from './components/StatementSection';
import { AboutStepsSection } from './components/AboutStepsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ArticlesSection } from './components/ArticlesSection';
import { ArticleReader } from './components/ArticleReader';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { MobileDock, type DockTab } from './components/MobileDock';
import { PageLoader } from './components/PageLoader';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ScrollRuler } from './components/ScrollRuler';

function readArticleSlugFromLocation(): string | null {
  const pathMatch = window.location.pathname.match(/\/articles\/([^/?#]+)/);
  if (pathMatch?.[1]) {
    return decodeURIComponent(pathMatch[1]);
  }
  const hashMatch = window.location.hash.match(/^#\/articles\/([^/?#]+)/);
  if (hashMatch?.[1]) {
    return decodeURIComponent(hashMatch[1]);
  }
  return null;
}

export function App() {
  // Bahasa awal sesuai spesifikasi: Indonesia ('id')
  const [lang, setLang] = useState<Lang>('id');
  const [menuOpen, setMenuOpen] = useState(false);
  const [navSolid, setNavSolid] = useState(false);
  const [activeDock, setActiveDock] = useState<DockTab>('home');
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [articleSlug, setArticleSlug] = useState<string | null>(() =>
    readArticleSlugFromLocation()
  );
  const cardParallaxRef = useRef<HTMLDivElement | null>(null);

  const publishedArticles = useMemo(() => getPublishedArticles(), []);
  const hasArticles = publishedArticles.length > 0;

  const pageReady = usePageReady();
  const isOverlayOpen = menuOpen || selectedProject !== null;
  const lenisRef = useLenisScroll(!pageReady.isReady || isOverlayOpen);

  useScrollChoreo(`${articleSlug ?? 'home'}-${lang}-${hasArticles ? '1' : '0'}`);

  // Sinkronkan atribut lang & judul tab browser
  useEffect(() => {
    document.documentElement.lang = lang;

    if (articleSlug) {
      const found = articlesData.find((item) => item.slug === articleSlug);
      if (found) {
        document.title = `${found.title} — ${profileData.nickname}`;
        return;
      }
    }

    document.title = `${profileData.fullName} (${profileData.nickname}) — ${profileData.role}`;
  }, [lang, articleSlug]);

  // Dengarkan tombol back/forward browser untuk rute artikel
  useEffect(() => {
    const onPopState = () => {
      setArticleSlug(readArticleSlugFromLocation());
      setMenuOpen(false);
      setSelectedProject(null);
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  // Pantau posisi scroll untuk latar navbar & indikator dock mobile
  useEffect(() => {
    const updateScrollUi = () => {
      const y = window.scrollY;
      setNavSolid(y > 40 || articleSlug !== null);

      if (articleSlug !== null) {
        setActiveDock(hasArticles ? 'articles' : 'home');
        setActiveSection(hasArticles ? 'articles' : 'home');
        return;
      }

      const contactEl = document.getElementById('contact');
      const articlesEl = document.getElementById('articles');
      const workEl = document.getElementById('work');
      const aboutEl = document.getElementById('about');
      const midpoint = y + window.innerHeight * 0.42;

      if (hasArticles && articlesEl && midpoint >= articlesEl.offsetTop) {
        setActiveDock('articles');
      } else if (workEl && midpoint >= workEl.offsetTop) {
        setActiveDock('work');
      } else {
        setActiveDock('home');
      }

      if (contactEl && midpoint >= contactEl.offsetTop) {
        setActiveSection('contact');
      } else if (hasArticles && articlesEl && midpoint >= articlesEl.offsetTop) {
        setActiveSection('articles');
      } else if (workEl && midpoint >= workEl.offsetTop) {
        setActiveSection('work');
      } else if (aboutEl && midpoint >= aboutEl.offsetTop) {
        setActiveSection('about');
      } else {
        setActiveSection('home');
      }
    };

    updateScrollUi();
    window.addEventListener('scroll', updateScrollUi, { passive: true });
    window.addEventListener('resize', updateScrollUi, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollUi);
      window.removeEventListener('resize', updateScrollUi);
    };
  }, [articleSlug, hasArticles]);

  const scrollToElement = useCallback(
    (sectionId: string) => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target =
        sectionId === 'home' ? null : document.getElementById(sectionId);

      // Buka kunci scroll terlebih dahulu sebelum Lenis/browser menjalankan scroll
      // agar navigasi dari menu mobile atau drawer proyek tidak diabaikan oleh Lenis.
      document.body.style.overflow = '';
      if (lenisRef.current) {
        if (lenisRef.current.isStopped) {
          lenisRef.current.start();
        }
        lenisRef.current.resize();
      }

      if (lenisRef.current && !reduced) {
        if (target) {
          lenisRef.current.scrollTo(target, { offset: 0 });
        } else {
          lenisRef.current.scrollTo(0);
        }
        return;
      }

      if (target) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }
    },
    [lenisRef]
  );

  const navigateToSection = useCallback(
    (sectionId: string) => {
      setSelectedProject(null);
      setMenuOpen(false);

      if (articleSlug !== null) {
        if (window.location.protocol !== 'file:') {
          window.history.pushState({}, '', import.meta.env.BASE_URL);
        } else {
          window.location.hash = '';
        }
        setArticleSlug(null);
        window.requestAnimationFrame(() => {
          refreshAnimeScrollObservers();
          scrollToElement(sectionId);
        });
        return;
      }

      scrollToElement(sectionId);
    },
    [articleSlug, scrollToElement]
  );

  const openArticle = useCallback((slug: string) => {
    setSelectedProject(null);
    setMenuOpen(false);
    if (window.location.protocol !== 'file:') {
      window.history.pushState(
        {},
        '',
        `${import.meta.env.BASE_URL}articles/${encodeURIComponent(slug)}`
      );
    } else {
      window.location.hash = `#/articles/${encodeURIComponent(slug)}`;
    }
    setArticleSlug(slug);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const currentArticle = useMemo(() => {
    if (!articleSlug) return null;
    return articlesData.find((item) => item.slug === articleSlug) ?? null;
  }, [articleSlug]);

  const nextArticle = useMemo(() => {
    if (!currentArticle || publishedArticles.length < 2) return null;
    const idx = publishedArticles.findIndex((item) => item.slug === currentArticle.slug);
    if (idx === -1) return publishedArticles[0];
    return publishedArticles[(idx + 1) % publishedArticles.length];
  }, [currentArticle, publishedArticles]);

  return (
    <div className="kl">
      <PageLoader
        lang={lang}
        phase={pageReady.phase}
        progress={pageReady.progress}
        steps={pageReady.steps}
      />

      <Navbar
        lang={lang}
        onLangChange={setLang}
        solid={navSolid}
        menuOpen={menuOpen}
        isArticle={articleSlug !== null}
        activeSection={activeSection}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        onCloseMenu={() => setMenuOpen(false)}
        onNavigateSection={navigateToSection}
        hasArticles={hasArticles}
      />

      {articleSlug ? (
        <ArticleReader
          lang={lang}
          article={currentArticle}
          nextArticle={nextArticle}
          onBack={() => navigateToSection(hasArticles ? 'articles' : 'home')}
          onOpenArticle={openArticle}
        />
      ) : (
        <main id="kl-main">
          <HeroSection
            lang={lang}
            onNavigateSection={navigateToSection}
            cardParallaxRef={cardParallaxRef}
          />
          <FlyingIdCard lang={lang} parallaxRef={cardParallaxRef} />
          <IntroSection lang={lang} />
          <StatementSection lang={lang} />
          <AboutStepsSection lang={lang} lenisRef={lenisRef} />
          <ProjectsSection lang={lang} onSelectProject={setSelectedProject} />
          <ArticlesSection
            lang={lang}
            articles={publishedArticles}
            onOpenArticle={openArticle}
          />
          <ContactSection lang={lang} />
        </main>
      )}

      <Footer
        lang={lang}
        hasArticles={hasArticles}
        onNavigateSection={navigateToSection}
      />

      <ScrollRuler
        lang={lang}
        lenisRef={lenisRef}
        hasArticles={hasArticles}
        hidden={isOverlayOpen || !pageReady.isReady}
        articleSlug={articleSlug}
      />

      <MobileDock
        lang={lang}
        activeTab={activeDock}
        hidden={isOverlayOpen || !pageReady.isReady}
        hasArticles={hasArticles}
        onNavigateSection={navigateToSection}
      />

      <ProjectDrawer
        lang={lang}
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
      />
    </div>
  );
}

export default App;
