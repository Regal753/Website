import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '../site.config';
import { serviceCatalog } from '../services.catalog';
import { photoAt, photoSrcSet, sitePhotos } from '../site.photos';
import { SectionId } from '../types';
import { trackEvent } from '../utils/analytics';
import { SERVICE_EN } from '../utils/serviceLabels';

// 条件・お金の流れ・入金までを1本にまとめた記事。見出しの「80%」が何に対する割合かも、ここで確かめられる
const BGM_TERMS_PATH = '/articles/bgm-revenue-share-how-we-work/';

// 会社の顔。見出しは今いちばん前に出す事業（BGM）の条件そのものを書き、ほかの事業は下の入口から選べるようにする
const Hero: React.FC = () => {
  const photo = sitePhotos.hero;
  return (
    <section id={SectionId.HOME} className="relative isolate overflow-hidden bg-brand-night text-white">
      <img
        src={photoAt(photo, 1600)}
        srcSet={photoSrcSet(photo)}
        sizes="100vw"
        alt={photo.alt}
        fetchPriority="high"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      {/* 紺の重ね方は、画面の端ではなく文章の位置に合わせる。
          画面の左端から暗くすると、広い画面では左の余白が平らな紺の壁になり、文章が真ん中に浮いて見えるため */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-brand-night/80 md:bg-transparent md:bg-[linear-gradient(90deg,rgba(15,36,64,0.72)_0%,rgba(15,36,64,0.9)_calc(50%-240px),rgba(15,36,64,0.78)_calc(50%+160px),rgba(15,36,64,0.4)_100%)]"
      />

      {/* 高さは画面いっぱいにせず上限を設ける。縦に長い画面で、ボタンと事業の入口の間が空きすぎないようにする */}
      <div className="mx-auto flex max-w-7xl flex-col px-4 pt-32 sm:px-6 md:min-h-[min(88svh,840px)] md:pt-40 lg:px-8">
        <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-brand-accent-300">
          <span aria-hidden="true" className="h-px w-8 bg-brand-accent-300" />
          REGALO INC. — KYOTO
        </p>
        <h1 className="corporate-display mt-6 max-w-[14em] text-[2.1rem] font-bold leading-[1.25] tracking-[0.02em] min-[375px]:text-[2.4rem] sm:text-5xl lg:text-[3.6rem]">
          <span className="block">BGMを無料で作り、</span>
          <span className="block">使用料の80%を</span>
          <span className="block">お支払いします。</span>
        </h1>
        <p className="mt-8 max-w-xl text-base leading-8 text-white/85">
          {siteConfig.positioning.homepageOffer}
        </p>
        <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">
          {siteConfig.positioning.homepageOtherServices}
        </p>
        <div className="mb-16 mt-9 flex flex-wrap gap-4 md:mb-20">
          <Link
            to="/contact"
            onClick={() => trackEvent('cta_click', { placement: 'hero_primary', target: 'contact' })}
            className="inline-flex items-center gap-3 bg-brand-accent-500 px-7 py-4 text-sm font-bold tracking-[0.08em] text-brand-night transition-colors hover:bg-brand-accent-400"
          >
            お問い合わせ
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to={BGM_TERMS_PATH}
            onClick={() => trackEvent('cta_click', { placement: 'hero_secondary', target: 'bgm_terms' })}
            className="inline-flex items-center gap-3 border border-white/50 px-7 py-4 text-sm font-bold tracking-[0.08em] text-white transition-colors hover:bg-white hover:text-brand-night"
          >
            BGMの条件を見る
          </Link>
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
