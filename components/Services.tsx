import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { serviceCatalog } from '../services.catalog';
import { siteConfig } from '../site.config';
import ServiceVisual from './ServiceVisuals';
import SectionHeading from './SectionHeading';
import { SectionId } from '../types';
import { trackEvent } from '../utils/analytics';

// 事業ごとに「何をするか・何を納品するか」と、仕事の中身が見える図を1つずつ並べる。
// serviceCatalog の先頭を、いま前に出す事業として太い罫線と大きい見出しで見せる。並べ替えれば主力が入れ替わる
const Services: React.FC = () => (
  <section id={SectionId.SERVICES} className="scroll-mt-20 bg-paper py-16 md:py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="SERVICES"
        title="事業内容"
        lead="事業ごとに、お引き受けする仕事と、最後にお渡しするものをまとめています。図の中身は架空の記入例です。"
      />

      <div className="space-y-16 md:space-y-24">
        {serviceCatalog.map((service, index) => {
          const isLead = index === 0;
          const deliverables = siteConfig.cases.find((c) => c.serviceSlug === service.slug)?.deliverables ?? [];
          return (
            <article
              key={service.slug}
              className={`grid gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 ${
                isLead ? 'border-t-2 border-brand-ink' : 'border-t border-slate-300'
              }`}
            >
              <div className="flex flex-col">
                <h3
                  className={`font-bold leading-snug text-brand-ink ${isLead ? 'text-2xl md:text-[2rem]' : 'text-xl md:text-2xl'}`}
                >
                  {service.title}
                </h3>
                <p className="mt-4 text-base leading-8 text-slate-700">{service.description}</p>
                <dl className="mt-6 grid gap-5 text-sm leading-7 sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-brand-ink">お引き受けすること</dt>
                    <dd className="mt-1 text-slate-700">{service.items.join('・')}</dd>
                  </div>
                  {deliverables.length > 0 ? (
                    <div>
                      <dt className="font-semibold text-brand-ink">お渡しするもの</dt>
                      <dd className="mt-1 text-slate-700">{deliverables.join('・')}</dd>
                    </div>
                  ) : null}
                </dl>
                <Link
                  to={`/services/${service.slug}/`}
                  onClick={() => trackEvent('service_detail_click', { placement: 'services_cta', service: service.slug })}
                  className="mt-auto inline-flex w-fit items-center gap-2 pt-7 text-sm font-semibold text-brand-ink transition-colors hover:text-brand-accent-700"
                >
                  詳しく見る
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <ServiceVisual slug={service.slug} />
            </article>
          );
        })}
      </div>
    </div>
  </section>
);

export default Services;
