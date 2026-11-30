import React from 'react';
import { serviceCatalog } from '../services.catalog';
import { siteConfig } from '../site.config';
import { SectionId } from '../types';
import SectionHeading from './SectionHeading';

const Cases: React.FC = () => (
  <section id={SectionId.CASES} className="bg-paper py-16 md:py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="CASES" title="ご相談の例" />

      <div className="grid gap-8 lg:grid-cols-3 lg:gap-8">
        {siteConfig.cases.map((c) => {
          const service = serviceCatalog.find((item) => item.slug === c.serviceSlug);
          if (!service) return null;

          return (
            <article key={c.title} className="border-t-2 border-slate-300 pt-5">
              <p className="text-xs font-semibold text-slate-600">{service.title}</p>
              <h3 className="mt-3 text-xl font-semibold leading-snug text-brand-ink md:text-2xl">{c.title}</h3>
              <dl className="mt-4 divide-y divide-slate-200 border-y border-slate-200 text-sm leading-7">
                <div className="py-4">
                  <dt className="font-semibold text-brand-ink">相談内容</dt>
                  <dd className="mt-1 text-slate-700">{c.challenge}</dd>
                </div>
                <div className="hidden py-4 lg:block">
                  <dt className="font-semibold text-brand-ink">対応内容</dt>
                  <dd className="mt-1 text-slate-700">{c.scope}</dd>
                </div>
                <div className="py-4">
                  <dt className="font-semibold text-brand-ink">納品物</dt>
                  <dd className="mt-1 text-slate-700">{c.deliverables.join('・')}</dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>
    </div>
  </section>
);

export default Cases;
