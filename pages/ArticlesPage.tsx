import React from 'react';
import { articles } from '../utils/articles';
import NotFoundPage from './NotFoundPage';
import ArticleList from '../components/ArticleList';
import PageHero from '../components/PageHero';

// 記事の一覧。トップや事業ページと同じ行の形（ArticleList）で並べる。
// 以前は事業の写真つきカードだったが、同じ写真が何枚も並ぶのでやめた
const ArticlesPage: React.FC = () => {
  if (articles.length === 0) return <NotFoundPage />;

  return (
    <div className="bg-paper">
      <PageHero
        eyebrow="ARTICLES"
        title="記事"
        lead="BGMの権利やYouTube運用について、実務で気をつけていることを書いています。"
      />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <ArticleList items={articles} />
      </div>
    </div>
  );
};

export default ArticlesPage;
