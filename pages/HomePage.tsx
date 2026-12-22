import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import ArticlesPreview from '../components/ArticlesPreview';
import BusinessTrust from '../components/BusinessTrust';
import BusinessFAQ from '../components/BusinessFAQ';
import Hero from '../components/Hero';
import News from '../components/News';
import Process from '../components/Process';
import Services from '../components/Services';
import { trackEvent } from '../utils/analytics';

// トップは会社全体の顔。見出しには今いちばん前に出す事業（BGM）の条件だけを書き、細かい条件や試聴は事業内容の枠・記事・各事業ページに置く。
// 順番：会社 → 事業と納品物 → 会社情報・協業 → 流れ・FAQ → 記事 → お知らせ → お問い合わせ
// 背景は 白 → 灰 → 紺 → 白 → 灰 → 白 → 紺 と交互にして、文字だけの節が同じ色で続かないようにする
const HomePage: React.FC = () => (
  <>
    <Hero />
    <Services />
    <BusinessTrust />
    <Process />
    <BusinessFAQ />
    <ArticlesPreview />
    <News />
    <section className="bg-brand-night py-14 text-white md:py-20" aria-labelledby="home-contact-title">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-brand-accent-300">
            <span aria-hidden="true" className="h-px w-8 bg-brand-accent-300" />
            CONTACT
          </p>
          <h2 id="home-contact-title" className="mt-4 text-2xl font-bold leading-[1.3] tracking-[0.02em] md:text-3xl">
            ご相談・お問い合わせ
          </h2>
          <p className="mt-4 text-base leading-8 text-white/75">
            BGMのご提供は、チャンネルのURLをお送りいただければ、合うかどうかを先にお返事します。YouTube運用や業務自動化は、頼みたいことが固まっていなくても構いません。分かる範囲で内容をお送りいただければ、お手伝いできる範囲と費用をお返しします。
          </p>
        </div>
        <Link
          to="/contact"
          onClick={() => trackEvent('cta_click', { placement: 'home_closing', target: 'contact' })}
          className="inline-flex w-fit shrink-0 items-center gap-3 bg-brand-accent-500 px-7 py-4 text-sm font-bold tracking-[0.08em] text-brand-night transition-colors hover:bg-brand-accent-400"
        >
          お問い合わせ
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  </>
);

export default HomePage;
