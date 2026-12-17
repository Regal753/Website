import React from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getServiceBySlug } from '../services.catalog';
import { formatArticleDate, getArticleBySlug } from '../utils/articles';
import { Markdown, markdownHeadingId, parseBlocks } from '../utils/markdown';
import '../styles/journal.css';
import NotFoundPage from './NotFoundPage';
import { photoAt, sitePhotos } from '../site.photos';

const ArticlePage: React.FC = () => {
  const { slug = '' } = useParams();
  const article = getArticleBySlug(slug);
  if (!article) return <NotFoundPage />;

  const service = article.service ? getServiceBySlug(article.service) : undefined;
  const sections = parseBlocks(article.body).flatMap((block, index) =>
    block.kind === 'heading' && block.level === 2
      ? [{ id: markdownHeadingId(index), text: block.text }]
      : [],
  );

  const sectionLinks = (
    <ul>
      {sections.map(({ id, text }) => (
        <li key={id}><a href={`#${id}`}>{text}</a></li>
      ))}
    </ul>
  );

  return (
    <article className="journal-article">
      <div className="journal-shell">
        <div className="journal-article-bar">
          <Link to="/articles/" className="journal-back">
            <ArrowLeft size={16} aria-hidden="true" />
            記事一覧
          </Link>
          <div className="journal-article-meta">
            {service && <span className="journal-category">{service.title}</span>}
            <p>
              <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
              {article.draft ? ' 下書き' : ' 公開'}
              {article.updated && (
                <>・<time dateTime={article.updated}>{formatArticleDate(article.updated)}</time> 更新</>
              )}
            </p>
          </div>
        </div>

        <header className="journal-article-header">
          <div className="journal-heading">
            <h1>{article.title}</h1>
            <p className="journal-lead">{article.description}</p>
            <p className="journal-byline">株式会社Regalo</p>
          </div>
          {service && sitePhotos.services[service.slug] && (
            <div className="journal-header-art">
              <img src={photoAt(sitePhotos.services[service.slug], 800)} alt="" width={800} height={533} decoding="async" />
            </div>
          )}
        </header>

        {sections.length > 1 && (
          <details className="journal-mobile-contents">
            <summary>目次</summary>
            {sectionLinks}
          </details>
        )}

        <div className="journal-reading">
          <div className="journal-reading-column">
            <div className="journal-prose">
              <Markdown source={article.body} />
            </div>
            <aside className="journal-contact" aria-labelledby="journal-contact-title">
              <h2 id="journal-contact-title">
                {service ? `${service.title}について相談する` : 'この内容について相談する'}
              </h2>
              <p>対象の楽曲やチャンネルが決まっていなくても、分かる範囲からご相談いただけます。初回のヒアリングは無料です。</p>
              <div className="journal-contact-actions">
                <Link to="/contact" className="journal-contact-button">
                  お問い合わせ <ArrowRight size={16} aria-hidden="true" />
                </Link>
                {service && (
                  <Link to={`/services/${service.slug}/`} className="journal-contact-service">
                    {service.title}の詳細を見る
                  </Link>
                )}
              </div>
            </aside>
          </div>

          {sections.length > 1 && (
            <nav className="journal-contents" aria-label="目次">
              <p>目次</p>
              {sectionLinks}
            </nav>
          )}
        </div>
      </div>
    </article>
  );
};

export default ArticlePage;
