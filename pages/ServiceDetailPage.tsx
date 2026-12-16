import React, { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { ArrowRight, Phone } from 'lucide-react';
import NotFoundPage from './NotFoundPage';
import { getServiceBySlug, serviceCatalog } from '../services.catalog';
import { siteConfig } from '../site.config';
import { trackEvent } from '../utils/analytics';
import { ArticleServiceSlug, getArticlesByService } from '../utils/articles';
import ArticleList from '../components/ArticleList';
import BgmRevenueFlow from '../components/BgmRevenueFlow';
import BgmSamplePlayer from '../components/BgmSamplePlayer';
import DeliverableSample from '../components/DeliverableSample';
import PageHero from '../components/PageHero';
import { photoAt, sitePhotos } from '../site.photos';
import { SERVICE_EN } from '../utils/serviceLabels';

const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const service = slug ? getServiceBySlug(slug) : undefined;

  useEffect(() => {
    if (slug && service) {
      const canonicalPath = `/services/${service.slug}/`;
      if (location.pathname !== canonicalPath) {
        navigate(canonicalPath, { replace: true });
      }
    }
  }, [slug, service, location.pathname, navigate]);

  const relatedArticles = useMemo(
    () => (service ? getArticlesByService(service.slug as ArticleServiceSlug) : []),
    [service],
  );

  const otherServices = useMemo(() => {
    if (!service) return [];
    return serviceCatalog.filter((item) => item.slug !== service.slug);
  }, [service]);

  const relatedCases = useMemo(() => {
    if (!service) return [];
    return siteConfig.cases.filter((item) => item.serviceSlug === service.slug);
  }, [service]);

  useEffect(() => {
    if (service?.slug) {
      trackEvent('service_detail_view', { service: service.slug });
    }
  }, [service?.slug]);

  if (!service) {
    return <NotFoundPage />;
  }

  const phoneDisplay = siteConfig.companyProfile.phone || '';
  const phoneHref = phoneDisplay.replace(/[^\d+]/g, '');

  const serviceNumber = serviceCatalog.findIndex((item) => item.slug === service.slug) + 1;

  return (
    <section className="bg-paper pb-20 md:pb-24">
      <PageHero
        eyebrow={`SERVICE 0${serviceNumber} — ${SERVICE_EN[service.slug] ?? ''}`}
        title={service.slug === 'music-publishing' ? (
          <>音楽出版・<br className="md:hidden" />BGM制作</>
        ) : service.title}
        lead={service.detailLead}
        photo={sitePhotos.services[service.slug]}
        back={{ to: '/', label: 'トップへ戻る' }}
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <article className="pt-12 md:pt-16">
          <div>
            <div>
              <p className="max-w-3xl text-base leading-8 text-slate-700">
                {service.detailSummary}
              </p>
              {service.slug === 'music-publishing' && (
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-700">
                  当社が管理する楽曲の著作権は、音楽著作権の管理団体に管理を委託しています。楽曲の利用を許可するかどうかや使用料は、権利者や管理団体が決めます。
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                {service.items.map((item) => (
                  <span
                    key={item}
                    className="inline-flex border-l-2 border-slate-300 px-2 py-1 text-xs font-semibold text-slate-700"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <Link to="/contact" className="mt-6 inline-flex items-center gap-2 border-b border-brand-primary-700 pb-1 text-sm font-semibold text-brand-primary-700 hover:text-brand-primary-800">
                ご相談・お見積り <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {service.slug === 'music-publishing' && (
            <section className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-14" aria-label="BGMの無料制作とお金の流れ">
              <BgmRevenueFlow placement="service_detail" />
              <BgmSamplePlayer placement="service_detail" />
            </section>
          )}

          <section className="mt-10 border-y border-slate-200" aria-label="発注前の確認事項">
            <div className="grid lg:grid-cols-3 lg:divide-x lg:divide-slate-200">
              {[
                { title: '対象となる企業', items: service.audience },
                { title: 'ご相談時に必要な情報', items: service.intakeItems },
                { title: '対応範囲', items: service.boundaries },
              ].map((section) => (
                <div key={section.title} className="py-6 lg:px-6 first:lg:pl-0 last:lg:pr-0">
                  <h2 className="text-base font-semibold text-brand-ink">{section.title}</h2>
                  <ul className="mt-4 space-y-3">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm leading-7 text-slate-700">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary-700" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-semibold text-brand-ink">対応内容</h2>
            <div className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-2">
              {service.detailSections.map((section) => (
                <div key={section.title} className="border-t border-slate-300 pt-5">
                  <h3 className="text-lg font-semibold text-brand-ink">{section.title}</h3>
                  <ul className="mt-3 space-y-2">
                    {section.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-900" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {relatedArticles.length > 0 && (
            <section className="mt-10" aria-labelledby="related-articles-title">
              <h2 id="related-articles-title" className="mb-4 text-xl font-semibold text-brand-ink">関連する記事</h2>
              <ArticleList items={relatedArticles} />
            </section>
          )}

          {relatedCases.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-2 text-xl font-semibold text-brand-ink">納品するもの</h2>
              <p className="mb-4 text-sm leading-7 text-slate-700">表の中身は架空の記入例です。</p>
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {relatedCases.map((item) => (
                  <article key={item.title} className="grid gap-4 py-6 lg:grid-cols-[220px_minmax(0,1fr)]">
                    <div>
                      <h3 className="text-lg font-semibold text-brand-ink">{item.title}</h3>
                    </div>
                    <div>
                      <div className="max-w-xl">
                        <DeliverableSample sample={item.sample} />
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">{item.challenge}</p>
                      <p className="mt-3 text-sm font-semibold text-brand-primary-700">{item.outcome}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.results.map((result) => (
                          <span
                            key={result}
                            className="inline-flex border-l-2 border-brand-primary-300 pl-2 text-xs font-medium text-slate-700"
                          >
                            {result}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <p className="mt-4 text-xs leading-6 text-slate-600">
                ※ 実際にお手伝いする範囲とお見積りは、資料・権利関係・今の運用体制を伺ってからお伝えします。
              </p>
            </section>
          )}

          <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="border-t border-slate-300 pt-5">
              <h2 className="text-xl font-semibold text-brand-ink">お見積り</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{service.pricing.summary}</p>
              <ul className="mt-3 space-y-2">
                {service.pricing.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-900" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-300 pt-5">
              <h2 className="text-xl font-semibold text-brand-ink">対応可能な環境</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                使っているツールとアクセス権限を伺い、対応できるかどうかをお見積りのときにお伝えします。
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {service.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center border-b border-slate-300 py-1 text-xs font-semibold text-slate-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-8 border-y border-slate-200 py-6">
            <h2 className="mb-4 text-xl font-semibold text-brand-ink">対応手順</h2>
            <div className="space-y-3">
              {service.processSteps.map((step, index) => (
                <div key={step.title} className="flex gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-brand-primary-200 bg-brand-primary-50 text-xs font-bold text-brand-primary-700">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                    <p className="text-sm leading-relaxed text-slate-600">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8" aria-labelledby={`${service.slug}-faq-title`}>
            <h2 id={`${service.slug}-faq-title`} className="text-xl font-semibold text-brand-ink">
              よくあるご質問
            </h2>
            <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
              {service.faqs.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-brand-ink marker:content-none">
                    {item.question}
                    <span aria-hidden="true" className="text-lg text-brand-primary-700 transition-transform group-open:rotate-45">
                      ＋
                    </span>
                  </summary>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <div className="mt-12 bg-brand-night px-6 py-8 text-white md:px-10 md:py-10">
            <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-brand-accent-300">
              <span aria-hidden="true" className="h-px w-8 bg-brand-accent-300" />
              CONTACT
            </p>
            <h2 className="mt-4 text-2xl font-bold">ご相談・お見積り</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80">
              今の運用状況とご希望を伺い、作業内容・納品物・スケジュール・費用をお見積りでお出しします。
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/contact"
                onClick={() =>
                  trackEvent('cta_click', { placement: 'service_detail', service: service.slug, target: 'contact' })
                }
                className="inline-flex items-center justify-center gap-3 bg-brand-accent-500 px-6 py-3.5 text-sm font-bold tracking-[0.06em] text-brand-night transition-colors hover:bg-brand-accent-400"
              >
                お問い合わせフォーム
                <ArrowRight className="h-4 w-4" />
              </Link>
              {phoneHref && (
                <a
                  href={`tel:${phoneHref}`}
                  onClick={() => trackEvent('phone_click', { placement: 'service_detail', service: service.slug })}
                  className="inline-flex items-center justify-center gap-2 border border-white/50 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white hover:text-brand-night"
                >
                  <Phone className="h-4 w-4" />
                  電話：{phoneDisplay}
                </a>
              )}
            </div>
          </div>
        </article>

        <section className="mt-16">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-brand-accent-700">
            <span aria-hidden="true" className="h-px w-8 bg-brand-accent-500" />
            OTHER SERVICES
          </p>
          <h2 className="mb-6 mt-3 text-xl font-bold text-brand-ink">その他の事業</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {otherServices.map((item) => {
              const photo = sitePhotos.services[item.slug];
              return (
                <Link
                  key={item.slug}
                  to={`/services/${item.slug}/`}
                  className="group relative isolate flex min-h-[11rem] flex-col justify-end overflow-hidden bg-brand-night p-6 text-white"
                >
                  {photo ? (
                    <img
                      src={photoAt(photo, 800)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : null}
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-night via-brand-night/75 to-brand-night/30" />
                  <span className="text-xs font-bold tracking-[0.2em] text-brand-accent-300">{SERVICE_EN[item.slug] ?? ''}</span>
                  <span className="mt-1.5 flex items-center justify-between gap-4 text-lg font-bold">
                    {item.title}
                    <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </span>
                  <span className="mt-2 text-sm leading-6 text-white/80">{item.description}</span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </section>
  );
};

export default ServiceDetailPage;
