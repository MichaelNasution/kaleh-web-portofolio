import { useState } from 'react';
import type { ArticleItem, Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { assetUrl } from '../lib/assetUrl';

interface ArticleReaderProps {
  lang: Lang;
  article: ArticleItem | null;
  nextArticle: ArticleItem | null;
  onBack: () => void;
  onOpenArticle: (slug: string) => void;
}

export function ArticleReader({
  lang,
  article,
  nextArticle,
  onBack,
  onOpenArticle,
}: ArticleReaderProps) {
  const copy = uiCopy[lang].articles;
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // Fallback bila clipboard diblokir di konteks lokal file://
    }
  };

  if (!article) {
    return (
      <main id="kl-main" className="kl-article">
        <button type="button" className="kl-article-back" onClick={onBack}>
          {copy.backHome}
        </button>
        <header>
          <div className="kl-article-meta">
            <span>{copy.sectionTitle}</span>
            <span>{profileData.nickname}</span>
          </div>
          <h1 className="kl-article-title">{copy.notFoundTitle}</h1>
          <div className="kl-article-by">
            <span>
              {copy.writtenBy} {profileData.fullName} ({profileData.nickname})
            </span>
            <button type="button" onClick={handleShare}>
              {shared ? copy.shared : copy.share}
            </button>
          </div>
        </header>
        <figure className="kl-article-cover">
          <img
            src={assetUrl('/images/article-placeholder.svg')}
            alt={copy.notFoundTitle}
          />
        </figure>
        <div className="kl-prose">
          <p>{copy.notFoundDesc}</p>
          <p>{copy.emptyNotice}</p>
          <p>
            {lang === 'id'
              ? 'Halaman baca ini telah disiapkan lengkap dengan tipografi artikel, sampul gambar, kutipan, daftar, blok kode, tag, serta tautan ke artikel berikutnya.'
              : 'This reading view is pre-styled with editorial typography, cover imagery, quotes, lists, code blocks, tags, and next-article navigation.'}
          </p>
        </div>
        <div className="kl-article-tags">
          <span>#ai-engineering</span>
          <span>#kalehh</span>
        </div>
      </main>
    );
  }

  return (
    <main id="kl-main" className="kl-article">
      <button type="button" className="kl-article-back" onClick={onBack}>
        {copy.backToAll}
      </button>

      <header>
        <div className="kl-article-meta">
          <span>{article.category}</span>
          <span>{article.date}</span>
          <span>{article.readTime[lang]}</span>
          <span>{article.languageTag[lang]}</span>
        </div>

        <h1 className="kl-article-title">{article.title}</h1>
        <p className="kl-article-excerpt">{article.excerpt}</p>

        <div className="kl-article-by">
          <span>
            {copy.writtenBy} {profileData.fullName} ({profileData.nickname})
          </span>
          <button type="button" onClick={handleShare}>
            {shared ? copy.shared : copy.share}
          </button>
        </div>
      </header>

      {article.coverImage && (
        <figure className="kl-article-cover">
          <img src={assetUrl(article.coverImage)} alt={article.title} />
        </figure>
      )}

      <div className="kl-prose">
        {article.blocks.map((block, idx) => {
          if (block.type === 'heading' && block.text) {
            return <h2 key={idx}>{block.text}</h2>;
          }
          if (block.type === 'subheading' && block.text) {
            return <h3 key={idx}>{block.text}</h3>;
          }
          if (block.type === 'quote' && block.text) {
            return <blockquote key={idx}>{block.text}</blockquote>;
          }
          if (block.type === 'list' && block.items) {
            return (
              <ul key={idx}>
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{item}</li>
                ))}
              </ul>
            );
          }
          if (block.type === 'code' && block.text) {
            return (
              <pre key={idx}>
                <code>{block.text}</code>
              </pre>
            );
          }
          return block.text ? <p key={idx}>{block.text}</p> : null;
        })}
      </div>

      {article.tags.length > 0 && (
        <div className="kl-article-tags">
          {article.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>
      )}

      {nextArticle && (
        <button
          type="button"
          className="kl-article-next"
          onClick={() => onOpenArticle(nextArticle.slug)}
        >
          <span className="kl-label">{copy.nextArticle}</span>
          <strong>{nextArticle.title} →</strong>
        </button>
      )}
    </main>
  );
}
