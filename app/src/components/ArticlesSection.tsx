import type { ArticleItem, Lang } from '../data/types';
import { uiCopy } from '../data/i18n';

interface ArticlesSectionProps {
  lang: Lang;
  articles: ArticleItem[];
  onOpenArticle: (slug: string) => void;
}

export function ArticlesSection({
  lang,
  articles,
  onOpenArticle,
}: ArticlesSectionProps) {
  const copy = uiCopy[lang].articles;
  const countWord = articles.length === 1 ? copy.countSingle : copy.countPlural;

  return (
    <section
      id="articles"
      data-choreo="true"
      className="kl-writing"
      aria-labelledby="kl-articles-title"
    >
      <span className="kl-choreo-rule" data-draw-rule="true" aria-hidden="true" />
      <div className="kl-section-head" data-draw-eyebrow="true">
        <h2 id="kl-articles-title" className="kl-label" style={{ margin: 0 }}>
          {copy.sectionTitle}
        </h2>
        <span className="kl-label">
          <span className="kl-dot" aria-hidden="true" />
          {articles.length} {countWord}
        </span>
      </div>

      {articles.length === 0 ? (
        <p className="kl-empty" data-reveal="true">
          {copy.emptyNotice}
        </p>
      ) : (
        <ul className="kl-rows" data-reveal="true" style={{ marginTop: '24px' }}>
          {articles.map((article) => (
            <li key={article.slug}>
              <a
                className="kl-row"
                href={`/articles/${article.slug}`}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenArticle(article.slug);
                }}
              >
                <span className="kl-row-muted">{article.date}</span>
                <span>
                  {article.title}
                  <span className="kl-lang-tag">{article.languageTag[lang]}</span>
                </span>
                <span className="kl-row-muted kl-row-cat">{article.category}</span>
                <span className="kl-row-muted kl-row-year">
                  {article.readTime[lang]}
                </span>
                <span className="kl-row-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
