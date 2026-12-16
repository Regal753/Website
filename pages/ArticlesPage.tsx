import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { getServiceBySlug } from '../services.catalog';
import { articles, formatArticleDate } from '../utils/articles';
import '../styles/journal.css';
import NotFoundPage from './NotFoundPage';
import PageHero from '../components/PageHero';
import { photoAt, sitePhotos } from '../site.photos';

const ArticlesPage: React.FC = () => {
  if (articles.length === 0) return <NotFoundPage />;

  return (
    <section className="journal-index">
      <PageHero
        eyebrow="ARTICLES"
        title="記事"
        lead="BGMの権利やYouTube運用について、実務で気をつけていることを書いています。"
      />
      <div className="journal-shell">
        <ul className="journal-grid">
          {articles.map((article) => {
            const service = article.service ? getServiceBySlug(article.service) : undefined;
            const photo = service ? sitePhotos.services[service.slug] : undefined;
            const headingId = `article-${article.slug}`;
            return (
              <li key={article.slug}>
                <Link to={`/articles/${article.slug}/`} className="journal-card" aria-labelledby={headingId}>
                  {photo && (
                    <div className="journal-card-art">
                      <img src={photoAt(photo, 800)} alt="" width={800} height={533} loading="lazy" decoding="async" />
                    </div>
                  )}
                  <div className="journal-card-copy">
                    {service && <p className="journal-category">{service.title}</p>}
                    <h2 id={headingId}>{article.title}</h2>
                    <p className="journal-card-summary">{article.description}</p>
                    <div className="journal-card-meta">
                      <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
                      <ArrowRight size={18} aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default ArticlesPage;
