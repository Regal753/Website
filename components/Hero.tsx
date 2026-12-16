import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '../site.config';
import { serviceCatalog } from '../services.catalog';
import { photoAt, sitePhotos } from '../site.photos';
import { SectionId } from '../types';
import { trackEvent } from '../utils/analytics';
import { SERVICE_EN } from '../utils/serviceLabels';

// 会社全体の顔。全面の写真に紺を重ね、見出し・会社の説明・3事業への入口だけを出す
const Hero: React.FC = () => {
  const photo = sitePhotos.hero;
  return (
    <section id={SectionId.HOME} className="relative isolate overflow-hidden bg-brand-night text-white">
      <img
        src={photoAt(photo, 1600)}
        srcSet={`${photoAt(photo, 800)} 800w, ${photoAt(photo, 1600)} 1600w, ${photoAt(photo, 2400)} 2400w`}
        sizes="100vw"
        alt={photo.alt}
        fetchPriority="high"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-night via-brand-night/85 to-brand-night/40" />

      <div className="mx-auto flex min-h-[92svh] max-w-7xl flex-col px-4 pt-32 sm:px-6 md:pt-40 lg:px-8">
        <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-brand-accent-300">
          <span aria-hidden="true" className="h-px w-8 bg-brand-accent-300" />
          REGALO INC. — KYOTO
        </p>
        <h1 className="corporate-display mt-6 max-w-[14em] text-[2.1rem] font-bold leading-[1.25] tracking-[0.02em] min-[375px]:text-[2.4rem] sm:text-5xl lg:text-[3.6rem]">
          <span className="block">音楽の権利も、</span>
          <span className="block">YouTube運用も、</span>
          <span className="block">透明に。</span>
        </h1>
        <p className="mt-8 max-w-xl text-base leading-8 text-white/80 sm:text-[1.05rem]">
          {siteConfig.positioning.homepageSummary}
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Link
            to="/contact"
            onClick={() => trackEvent('cta_click', { placement: 'hero_primary', target: 'contact' })}
            className="inline-flex items-center gap-3 bg-brand-accent-500 px-7 py-4 text-sm font-bold tracking-[0.08em] text-brand-night transition-colors hover:bg-brand-accent-400"
          >
            お問い合わせ
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={`#${SectionId.SERVICES}`}
            onClick={() => trackEvent('cta_click', { placement: 'hero_secondary', target: 'services' })}
            className="inline-flex items-center gap-3 border border-white/50 px-7 py-4 text-sm font-bold tracking-[0.08em] text-white transition-colors hover:bg-white hover:text-brand-night"
          >
            事業内容を見る
          </a>
        </div>

        <nav aria-label="事業一覧" className="mt-auto grid border-t border-white/20 pt-0 md:grid-cols-3">
          {serviceCatalog.map((service, index) => (
            <Link
              key={service.slug}
              to={`/services/${service.slug}/`}
              onClick={() => trackEvent('service_detail_click', { placement: 'hero_index', service: service.slug })}
              className={`group flex items-center justify-between gap-4 border-b border-white/20 py-5 md:border-b-0 md:py-7 ${
                index > 0 ? 'md:border-l md:pl-7' : ''
              } ${index < serviceCatalog.length - 1 ? 'md:pr-7' : ''}`}
            >
              <span>
                <span className="block text-xs font-bold tracking-[0.2em] text-brand-accent-300">
                  {SERVICE_EN[service.slug] ?? ''}
                </span>
                <span className="mt-1.5 block text-base font-bold md:text-lg">{service.title}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-white/60 transition-transform group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default Hero;
