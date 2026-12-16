import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '../site.config';
import { serviceCatalog } from '../services.catalog';
import { SectionId } from '../types';
import { trackEvent } from '../utils/analytics';

// 会社全体の顔。特定の事業の宣伝は置かず、何をしている会社かと、事業への入口だけを出す
const Hero: React.FC = () => (
  <section id={SectionId.HOME} className="bg-brand-night pt-28 text-white md:pt-32">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16">
        <h1 className="corporate-display text-[2.1rem] font-bold leading-[1.18] tracking-[-0.02em] min-[375px]:text-[2.5rem] sm:text-5xl lg:text-[4rem]">
          <span className="block">音楽の権利も、</span>
          <span className="block">YouTube運用も、</span>
          <span className="block">透明に。</span>
        </h1>
        <div className="lg:pb-2">
          <p className="text-base leading-8 text-slate-300 sm:text-lg">{siteConfig.positioning.homepageSummary}</p>
          <Link
            to="/contact"
            onClick={() => trackEvent('cta_click', { placement: 'hero_primary', target: 'contact' })}
            className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-brand-ink transition-colors hover:bg-slate-200"
          >
            お問い合わせ
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <nav aria-label="事業一覧" className="mt-14 grid border-t border-white/15 md:mt-16 md:grid-cols-3">
        {serviceCatalog.map((service, index) => (
          <Link
            key={service.slug}
            to={`/services/${service.slug}/`}
            onClick={() => trackEvent('service_detail_click', { placement: 'hero_index', service: service.slug })}
            className={`group flex items-center justify-between gap-4 border-b border-white/15 py-5 md:border-b-0 md:py-8 ${
              index > 0 ? 'md:border-l md:pl-8' : ''
            } ${index < serviceCatalog.length - 1 ? 'md:pr-8' : ''}`}
          >
            <span className="text-lg font-semibold md:text-xl">{service.title}</span>
            <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-white" />
          </Link>
        ))}
      </nav>
    </div>
  </section>
);

export default Hero;
