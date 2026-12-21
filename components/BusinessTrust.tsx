import React from 'react';
import { Link } from 'react-router';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { siteConfig } from '../site.config';
import { trackEvent } from '../utils/analytics';
import SectionHeading from './SectionHeading';

const LABEL = 'text-xs font-bold tracking-[0.08em] text-brand-accent-700';
const TEXT_LINK =
  'inline-flex items-center gap-2 border-b border-brand-primary-700 pb-1 text-sm font-semibold text-brand-primary-700 hover:text-brand-primary-800';

// 取材記事の掲載日（お知らせの同じ記事の日付から取る）。例：2026.03.30 → 2026年3月30日
const coverageDate = (() => {
  const item = siteConfig.newsItems.find((news) => news.href === siteConfig.verificationLinks.mediaCoverage);
  const match = item?.date.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
  return match ? `${match[1]}年${Number(match[2])}月${Number(match[3])}日` : null;
})();

// 会社の基本情報と、外から確かめられる関係（取材・事業協力）を並べる
const BusinessTrust: React.FC = () => (
  <section className="bg-paper-alt py-14 md:py-24" aria-labelledby="business-trust-title">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20">
        <div>
          <SectionHeading
            id="business-trust-title"
            size="sub"
            flush
            eyebrow="COMPANY"
            title="会社情報"
            lead="株式会社Regaloは京都府長岡京市を拠点に、音楽出版・BGM制作、YouTube運用、制作進行の自動化を行っています。"
          />
          <dl className="mt-8 grid grid-cols-2 gap-5 border-t border-slate-300 pt-6 sm:grid-cols-3">
            <div>
              <dt className={LABEL}>設立</dt>
              <dd className="mt-1.5 text-base font-semibold text-brand-ink">{siteConfig.companyProfile.established}</dd>
            </div>
            <div>
              <dt className={LABEL}>代表</dt>
              <dd className="mt-1.5 text-base font-semibold text-brand-ink">{siteConfig.companyProfile.representative}</dd>
            </div>
            <div>
              <dt className={LABEL}>所在地</dt>
              <dd className="mt-1.5 text-base font-semibold text-brand-ink">京都府長岡京市</dd>
            </div>
          </dl>
          <Link to="/company" className={`mt-8 ${TEXT_LINK}`}>
            会社概要を見る <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="bg-paper-card p-7 md:p-10">
          <p className={LABEL}>
            取材
            {coverageDate && (
              <span className="ml-3 font-semibold tracking-normal text-slate-600">{coverageDate}掲載</span>
            )}
          </p>
          <h3 className="mt-3 text-xl font-bold leading-snug text-brand-ink md:text-2xl">
            外部制作者の選定・発注について、<br className="hidden sm:block" />取材を受けました。
          </h3>
          <p className="mt-4 text-sm leading-7 text-slate-700">
            クラウドワークスの企業インタビューで、動画編集や台本制作を依頼する際の考え方を紹介しています。
          </p>
          <a
            href={siteConfig.verificationLinks.mediaCoverage}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent('external_link_click', { platform: 'crowdworks_media', placement: 'business_trust' })}
            className={`mt-5 ${TEXT_LINK}`}
          >
            掲載記事を読む <ExternalLink className="h-4 w-4" />
          </a>
          <p className="mt-4 text-xs leading-6 text-slate-600">掲載内容はクラウドワークスの利用についての取材です。</p>

          <div className="mt-8 border-t border-slate-200 pt-7">
            <p className={LABEL}>事業協力</p>
            <a
              href={siteConfig.businessCooperation.acrCloud.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ACRCloud公式サイト（ロゴ）"
              onClick={() => trackEvent('external_link_click', { platform: 'acrcloud', placement: 'business_trust_logo' })}
              className="mt-4 inline-flex items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary-700"
            >
              <img
                src={siteConfig.businessCooperation.acrCloud.logo}
                alt="ACRCloud"
                width={384}
                height={127}
                loading="lazy"
                decoding="async"
                className="h-auto w-36 max-w-full"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default BusinessTrust;
