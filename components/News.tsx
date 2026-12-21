import React, { useMemo } from 'react';
import { Link } from 'react-router';
import { siteConfig } from '../site.config';
import { shouldDisplayNews, sortValidNewsItems } from '../utils/news';
import SectionHeading from './SectionHeading';

// トップには新しい順に3件だけ出す
const HOME_NEWS_LIMIT = 3;

const linkClassName =
  'mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-primary-700 transition-colors hover:text-brand-primary-800';

const News: React.FC = () => {
  const items = useMemo(() => sortValidNewsItems(siteConfig.newsItems).slice(0, HOME_NEWS_LIMIT), []);

  if (!shouldDisplayNews(items)) return null;

  return (
    <section className="bg-paper py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
          <SectionHeading
            size="sub"
            flush
            eyebrow="NEWS"
            title="お知らせ"
            lead="事業内容の更新や、外部メディアへの掲載をお知らせします。"
          />

          <ul className="divide-y divide-slate-200 border-y border-slate-300">
            {items.map((item) => {
              const isExternalLink = typeof item.href === 'string' && /^https?:\/\//.test(item.href);

              return (
                <li
                  key={`${item.date}-${item.title}-${item.href ?? 'no-link'}`}
                  className="flex flex-col gap-2 py-5 sm:flex-row sm:items-baseline sm:gap-8"
                >
                  <time className="w-28 shrink-0 text-sm font-semibold tabular-nums text-slate-600">
                    {item.date}
                  </time>
                  <div className="flex-1">
                    <p className="text-base leading-7 text-brand-ink">{item.title}</p>
                    {item.href && isExternalLink ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className={linkClassName}
                      >
                        掲載記事を見る
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : item.href ? (
                      <Link to={item.href} className={linkClassName}>
                        詳しく見る
                        <span aria-hidden="true">→</span>
                      </Link>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default News;
