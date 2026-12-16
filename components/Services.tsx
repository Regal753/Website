import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { serviceCatalog } from '../services.catalog';
import BgmSamplePlayer from './BgmSamplePlayer';
import SectionHeading from './SectionHeading';
import { SectionId } from '../types';
import { trackEvent } from '../utils/analytics';

type Service = (typeof serviceCatalog)[number];

const ServiceText: React.FC<{ service: Service; large?: boolean }> = ({ service, large }) => (
  <div className="flex flex-col">
    <h3 className={`font-bold leading-snug text-brand-ink ${large ? 'text-2xl md:text-[2rem]' : 'text-xl md:text-2xl'}`}>
      {service.title}
    </h3>
    <p className="mt-4 text-base leading-8 text-slate-700">{service.description}</p>
    <ul className="mt-5 space-y-2 text-sm text-slate-700">
      {service.items.map((item) => (
        <li key={item} className="flex items-baseline gap-3">
          <span aria-hidden="true" className="h-px w-3 shrink-0 translate-y-[-0.25em] bg-slate-400" />
          {item}
        </li>
      ))}
    </ul>
    <Link
      to={`/services/${service.slug}/`}
      onClick={() => trackEvent('service_detail_click', { placement: 'services_cta', service: service.slug })}
      className="mt-auto inline-flex w-fit items-center gap-2 pt-7 text-sm font-semibold text-brand-ink transition-colors hover:text-brand-accent-700"
    >
      詳しく見る
      <ArrowRight className="h-4 w-4" />
    </Link>
  </div>
);

// serviceCatalog の先頭を、いま前に出す事業として広い枠で見せる。並べ替えれば主力が入れ替わる。
// 先頭が音楽出版・BGM制作のときだけ、試聴と条件を添える
const Services: React.FC = () => {
  const [lead, ...rest] = serviceCatalog;
  return (
    <section id={SectionId.SERVICES} className="scroll-mt-20 bg-paper-alt py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="SERVICES" title="事業内容" />

        <article className="grid gap-10 border-t-2 border-brand-ink pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <ServiceText service={lead} large />
          {lead.slug === 'music-publishing' ? <BgmSamplePlayer placement="home_services" /> : null}
        </article>

        <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-8">
          {rest.map((service) => (
            <article key={service.slug} className="flex flex-col border-t-2 border-brand-ink pt-6">
              <ServiceText service={service} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
