import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { getServiceBySlug } from '../services.catalog';
import { articles, formatArticleDate } from '../utils/articles';
import '../styles/journal.css';
import NotFoundPage from './NotFoundPage';

const ArticlesPage: React.FC = () => {
  if (articles.length === 0) return <NotFoundPage />;

  return (
    <section className="journal-index">
      <div className="journal-shell">
        <header className="journal-masthead">
          <h1>記事</h1>
          <p>BGMの権利やYouTube運用について、実務で気をつけていることを書いています。</p>
        </header>

        <ul className="journal-grid">
          {articles.map((article) => {
            const service = article.service ? getServiceBySlug(article.service) : undefined;
            const headingId = `article-${article.slug}`;
            return (
              <li key={article.slug}>
                <Link to={`/articles/${article.slug}/`} className="journal-card" aria-labelledby={headingId}>
                  {service && (
                    <div className="journal-card-art">
                      <img src={import.meta.env.BASE_URL + service.media.listImage} alt="" width={1350} height={900} />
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
