import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { serviceCatalog } from '../services.catalog';
import SectionHeading from './SectionHeading';
import { SectionId } from '../types';
import { trackEvent } from '../utils/analytics';

// 事業は並び順だけで主力を示す（serviceCatalog の先頭が主力）。絵は使わず、文字だけで組む
const Services: React.FC = () => (
  <section id={SectionId.SERVICES} className="scroll-mt-20 bg-paper-alt py-16 md:py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="SERVICES" title="事業内容" />

      <div className="grid gap-10 md:grid-cols-3 md:gap-8">
        {serviceCatalog.map((service) => (
          <article key={service.slug} className="flex flex-col border-t-2 border-brand-ink pt-6">
            <h3 className="text-xl font-bold leading-snug text-brand-ink md:text-2xl">{service.title}</h3>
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
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default Services;
