import React from 'react';
import ArticlesPreview from '../components/ArticlesPreview';
import BusinessTrust from '../components/BusinessTrust';
import BusinessFAQ from '../components/BusinessFAQ';
import Cases from '../components/Cases';
import Hero from '../components/Hero';
import News from '../components/News';
import Process from '../components/Process';
import Services from '../components/Services';

// トップは会社全体の顔。事業ごとの宣伝（BGMの試聴や条件など）は事業内容の枠と各事業ページに置く
const HomePage: React.FC = () => (
  <>
    <Hero />
    <Services />
    <Cases />
    <ArticlesPreview />
    <BusinessTrust />
    <Process />
    <BusinessFAQ />
    <News />
  </>
);

export default HomePage;
