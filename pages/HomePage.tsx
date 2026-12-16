import React from 'react';
import ArticlesPreview from '../components/ArticlesPreview';
import BgmRevenueFlow from '../components/BgmRevenueFlow';
import BusinessTrust from '../components/BusinessTrust';
import BusinessFAQ from '../components/BusinessFAQ';
import Cases from '../components/Cases';
import Hero from '../components/Hero';
import News from '../components/News';
import Process from '../components/Process';
import Services from '../components/Services';

const HomePage: React.FC = () => (
  <>
    <Hero />
    <section className="bg-paper pb-16 md:pb-24" aria-label="BGMの無料制作とお金の流れ">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BgmRevenueFlow placement="home" />
      </div>
    </section>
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
