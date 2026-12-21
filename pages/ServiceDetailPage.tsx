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
import FaqList from '../components/FaqList';
import PageHero from '../components/PageHero';
import { photoAt, sitePhotos } from '../site.photos';
import { SERVICE_EN } from '../utils/serviceLabels';

// 見出しの帯（PageHero）と左端をそろえるため、本文も同じ幅にする
const CONTAINER = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
// 節の見出し。真鍮色の短い線を頭に付ける
const H2 = 'flex items-center gap-4 text-2xl font-bold leading-[1.35] tracking-[0.02em] text-brand-ink md:text-3xl';
const H2_MARK = <span aria-hidden="true" className="h-px w-8 shrink-0 bg-brand-accent-500" />;
// 箇条書きの点（角丸をやめた四角）
const BULLET = <span aria-hidden="true" className="mt-[0.7rem] h-1.5 w-1.5 shrink-0 bg-brand-accent-500" />;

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

  // 節の順番と背景：
  // 概要（白）→ 納品するもの（灰）→ ご依頼の前に（白）→ 進め方・お見積り（灰）→ 質問・記事（白）→ ご相談（紺）→ その他の事業（白）
  return (
    <div className="bg-paper">
      <PageHero
        eyebrow={`SERVICE 0${serviceNumber} — ${SERVICE_EN[service.slug] ?? ''}`}
        title={service.slug === 'music-publishing' ? (
          <>音楽出版・<br className="md:hidden" />BGM制作</>
        ) : service.title}
        lead={service.detailLead}
        photo={sitePhotos.services[service.slug]}
        back={{ to: '/', label: 'トップへ戻る' }}
      />

      <article>
        <section className="py-14 md:py-24" aria-label="概要">
          <div className={CONTAINER}>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20">
              <div>
                <p className="text-lg leading-9 text-slate-800 md:text-xl md:leading-10">{service.detailSummary}</p>
                {service.slug === 'music-publishing' && (
                  <p className="mt-6 text-sm leading-7 text-slate-600">
                    当社が管理する楽曲の著作権は、音楽著作権の管理団体に管理を委託しています。楽曲の利用を許可するかどうかや使用料は、権利者や管理団体が決めます。
                  </p>
                )}
                <Link
                  to="/contact"
                  className="mt-8 inline-flex items-center gap-3 border border-brand-primary-700 px-6 py-3.5 text-sm font-bold tracking-[0.08em] text-brand-primary-700 transition-colors hover:bg-brand-primary-700 hover:text-white"
                >
                  ご相談・お見積り <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-brand-accent-700">お引き受けすること</p>
                <ol className="mt-3 divide-y divide-slate-200 border-y border-slate-300">
                  {service.items.map((item, index) => (
                    <li key={item} className="flex items-baseline gap-5 py-4 text-base font-semibold text-brand-ink md:text-lg">
                      <span aria-hidden="true" className="text-xs font-bold tabular-nums tracking-[0.08em] text-brand-accent-700">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {service.slug === 'music-publishing' && (
              <section className="mt-16 grid gap-10 md:mt-24 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16" aria-label="BGMの無料制作とお金の流れ">
                <BgmRevenueFlow placement="service_detail" />
                <BgmSamplePlayer placement="service_detail" />
              </section>
            )}

            <section className="mt-16 md:mt-24">
              <h2 className={H2}>{H2_MARK}対応内容</h2>
              <div className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-2">
                {service.detailSections.map((section) => (
                  <div key={section.title} className="border-t-2 border-brand-ink pt-5">
                    <h3 className="text-lg font-bold text-brand-ink">{section.title}</h3>
                    <ul className="mt-4 space-y-2.5">
                      {section.points.map((point) => (
                        <li key={point} className="flex items-start gap-3 text-base leading-8 text-slate-700">
                          {BULLET}
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>

        {relatedCases.length > 0 && (
          <section className="bg-paper-alt py-14 md:py-24">
            <div className={CONTAINER}>
              <h2 className={H2}>{H2_MARK}納品するもの</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">表の中身は架空の記入例です。</p>
              <div className="mt-8 space-y-12">
                {relatedCases.map((item) => (
                  <article key={item.title} className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16">
                    <div>
                      <h3 className="text-xl font-bold leading-snug text-brand-ink md:text-2xl">{item.title}</h3>
                      <p className="mt-4 text-base leading-8 text-slate-700">{item.challenge}</p>
                      <p className="mt-3 text-base font-semibold leading-8 text-brand-ink">{item.outcome}</p>
                      <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-300 text-sm font-semibold text-brand-ink">
                        {item.results.map((result) => (
                          <li key={result} className="py-3">
                            {result}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <DeliverableSample sample={item.sample} />
                  </article>
                ))}
              </div>
              <p className="mt-8 text-xs leading-6 text-slate-600">
                ※ 実際にお手伝いする範囲とお見積りは、
                {service.slug === 'music-publishing' ? '資料・権利関係・今の運用体制' : '資料と今の運用体制'}
                を伺ってからお伝えします。
              </p>
            </div>
          </section>
        )}

        <section className="py-14 md:py-24" aria-labelledby={`${service.slug}-before-title`}>
          <div className={CONTAINER}>
            <h2 id={`${service.slug}-before-title`} className={H2}>{H2_MARK}ご依頼の前に</h2>
            <div className="mt-8 grid gap-10 lg:grid-cols-3 lg:gap-12">
              {[
                { title: '対象となる企業', items: service.audience },
                { title: 'ご相談時に必要な情報', items: service.intakeItems },
                { title: '対応範囲', items: service.boundaries },
              ].map((section) => (
                <div key={section.title} className="border-t-2 border-brand-ink pt-5">
                  <h3 className="text-lg font-bold text-brand-ink">{section.title}</h3>
                  <ul className="mt-4 space-y-3">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm leading-7 text-slate-700">
                        <span aria-hidden="true" className="mt-[0.65rem] h-1.5 w-1.5 shrink-0 bg-brand-accent-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-paper-alt py-14 md:py-24">
          <div className={`${CONTAINER} grid gap-14 lg:grid-cols-2 lg:gap-20`}>
            <div>
              <h2 className={H2}>{H2_MARK}進め方</h2>
              <ol className="mt-8 divide-y divide-slate-200 border-y border-slate-300">
                {service.processSteps.map((step, index) => (
                  <li key={step.title} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 py-5">
                    <span aria-hidden="true" className="text-2xl font-bold leading-8 tabular-nums text-brand-accent-600">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="text-base font-bold leading-8 text-brand-ink">{step.title}</p>
                      <p className="mt-1 text-sm leading-7 text-slate-700">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className={H2}>{H2_MARK}お見積り</h2>
              <p className="mt-8 text-base leading-8 text-slate-700">{service.pricing.summary}</p>
              <ul className="mt-5 space-y-2.5">
                {service.pricing.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-7 text-slate-700">
                    <span aria-hidden="true" className="mt-[0.65rem] h-1.5 w-1.5 shrink-0 bg-brand-accent-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-10 border-t border-slate-300 pt-6">
                <h3 className="text-lg font-bold text-brand-ink">対応可能な環境</h3>
                <p className="mt-3 text-sm leading-7 text-slate-700">
                  使っているツールとアクセス権限を伺い、対応できるかどうかをお見積りのときにお伝えします。
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {service.techStack.map((tech) => (
                    <li key={tech} className="border border-slate-300 bg-paper-card px-3 py-1.5 text-xs font-semibold text-slate-700">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 md:py-24">
          <div className={CONTAINER}>
            <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
              <h2 id={`${service.slug}-faq-title`} className={`${H2} lg:items-start`}>
                <span aria-hidden="true" className="h-px w-8 shrink-0 bg-brand-accent-500 lg:mt-5" />
                よくあるご質問
              </h2>
              <FaqList items={service.faqs} />
            </div>

            {relatedArticles.length > 0 && (
              <div className="mt-16 md:mt-24" aria-labelledby="related-articles-title">
                <h2 id="related-articles-title" className={H2}>{H2_MARK}関連する記事</h2>
                <div className="mt-8">
                  <ArticleList items={relatedArticles} />
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="bg-brand-night py-14 text-white md:py-20" aria-labelledby={`${service.slug}-contact-title`}>
          <div className={`${CONTAINER} flex flex-col gap-8 md:flex-row md:items-end md:justify-between`}>
            <div className="max-w-2xl">
              <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-brand-accent-300">
                <span aria-hidden="true" className="h-px w-8 bg-brand-accent-300" />
                CONTACT
              </p>
              <h2 id={`${service.slug}-contact-title`} className="mt-4 text-2xl font-bold leading-[1.3] tracking-[0.02em] md:text-3xl">
                ご相談・お見積り
              </h2>
              <p className="mt-4 text-base leading-8 text-white/75">
                今の運用状況とご希望を伺い、作業内容・納品物・スケジュール・費用をお見積りでお出しします。
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                to="/contact"
                onClick={() =>
                  trackEvent('cta_click', { placement: 'service_detail', service: service.slug, target: 'contact' })
                }
                className="inline-flex items-center justify-center gap-3 bg-brand-accent-500 px-7 py-4 text-sm font-bold tracking-[0.08em] text-brand-night transition-colors hover:bg-brand-accent-400"
              >
                お問い合わせフォーム
                <ArrowRight className="h-4 w-4" />
              </Link>
              {phoneHref && (
                <a
                  href={`tel:${phoneHref}`}
                  onClick={() => trackEvent('phone_click', { placement: 'service_detail', service: service.slug })}
                  className="inline-flex items-center justify-center gap-2 border border-white/50 px-7 py-4 text-sm font-bold text-white transition-colors hover:bg-white hover:text-brand-night"
                >
                  <Phone className="h-4 w-4" />
                  電話：{phoneDisplay}
                </a>
              )}
            </div>
          </div>
        </section>
      </article>

      <section className="py-14 md:py-24">
        <div className={CONTAINER}>
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-brand-accent-700">
            <span aria-hidden="true" className="h-px w-8 bg-brand-accent-500" />
            OTHER SERVICES
          </p>
          <h2 className="mb-8 mt-4 text-2xl font-bold tracking-[0.02em] text-brand-ink md:text-3xl">その他の事業</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {otherServices.map((item) => {
              const photo = sitePhotos.services[item.slug];
              return (
                <Link
                  key={item.slug}
                  to={`/services/${item.slug}/`}
                  className="group relative isolate flex min-h-[12rem] flex-col justify-end overflow-hidden bg-brand-night p-6 text-white md:min-h-[15rem] md:p-8"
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
                  <span className="mt-1.5 flex items-center justify-between gap-4 text-lg font-bold md:text-xl">
                    {item.title}
                    <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </span>
                  <span className="mt-2 text-sm leading-6 text-white/80">{item.description}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServiceDetailPage;
