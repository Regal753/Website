import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { serviceCatalog } from '../services.catalog';
import { siteConfig } from '../site.config';
import { photoAt, photoSrcSet, sitePhotos } from '../site.photos';
import ServiceVisual from './ServiceVisuals';
import SectionHeading from './SectionHeading';
import { SectionId } from '../types';
import { trackEvent } from '../utils/analytics';
import { SERVICE_EN } from '../utils/serviceLabels';

// 事業ごとに、写真の帯 → 「何をするか・何を納品するか」と仕事の中身が見える図、の順で並べる。
// serviceCatalog の並び順がそのまま表示順になり、先頭がいま前に出す事業になる
const Services: React.FC = () => (
  <section id={SectionId.SERVICES} className="scroll-mt-20 bg-paper py-14 md:py-28">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="SERVICE"
        title="事業内容"
        lead="事業ごとに、お引き受けする仕事と、最後にお渡しするものをまとめています。図の中身は架空の記入例です。"
      />

      <div className="space-y-16 md:space-y-28">
        {serviceCatalog.map((service, index) => {
          const deliverables = siteConfig.cases.find((c) => c.serviceSlug === service.slug)?.deliverables ?? [];
          const photo = sitePhotos.services[service.slug];
          const number = String(index + 1).padStart(2, '0');
          return (
            <article key={service.slug} aria-labelledby={`service-${service.slug}`}>
              <div className="relative isolate flex min-h-[12rem] items-end overflow-hidden bg-brand-night md:min-h-[22rem]">
                {photo ? (
                  <img
                    src={photoAt(photo, 1400)}
                    srcSet={photoSrcSet(photo)}
                    sizes="(min-width: 1280px) 1216px, 100vw"
                    alt={photo.alt}
                    loading="lazy"
                    className="absolute inset-0 -z-10 h-full w-full object-cover"
                  />
                ) : null}
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-night/90 via-brand-night/40 to-transparent" />
                <div className="w-full p-6 text-white md:p-10">
                  <p className="text-xs font-bold tracking-[0.22em] text-brand-accent-300">
                    SERVICE {number} — {SERVICE_EN[service.slug] ?? ''}
                  </p>
                  <h3 id={`service-${service.slug}`} className="mt-3 text-2xl font-bold leading-snug tracking-[0.02em] md:text-4xl">
                    {service.title}
                  </h3>
                </div>
              </div>

              <div className="grid gap-8 pt-8 md:gap-10 md:pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
                <div className="flex flex-col">
                  <p className="text-base leading-8 text-slate-700 md:text-lg md:leading-9">{service.description}</p>
                  {/* スマホでは縦に長くなりすぎるので、この一覧は出さない（右の図と事業ページに同じ内容がある） */}
                  <dl className="mt-8 hidden divide-y divide-slate-200 border-y border-slate-200 text-sm leading-7 md:block">
                    <div className="grid gap-1 py-4 sm:grid-cols-[9rem_minmax(0,1fr)] md:py-5 sm:gap-6">
                      <dt className="font-bold text-brand-ink">お引き受けすること</dt>
                      <dd className="text-slate-700">{service.items.join('・')}</dd>
                    </div>
                    {deliverables.length > 0 ? (
                      <div className="grid gap-1 py-4 sm:grid-cols-[9rem_minmax(0,1fr)] md:py-5 sm:gap-6">
                        <dt className="font-bold text-brand-ink">お渡しするもの</dt>
                        <dd className="text-slate-700">{deliverables.join('・')}</dd>
                      </div>
                    ) : null}
                  </dl>
                  <Link
                    to={`/services/${service.slug}/`}
                    onClick={() => trackEvent('service_detail_click', { placement: 'services_cta', service: service.slug })}
                    className="mt-6 inline-flex w-fit items-center gap-3 border border-brand-primary-700 md:mt-8 px-6 py-3.5 text-sm font-bold tracking-[0.08em] text-brand-primary-700 transition-colors hover:bg-brand-primary-700 hover:text-white"
                  >
                    詳しく見る
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <ServiceVisual slug={service.slug} />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  </section>
);

export default Services;
