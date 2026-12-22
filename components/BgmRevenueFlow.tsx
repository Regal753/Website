import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

// 記事「YouTubeチャンネルにBGMを無料で提供できる理由と、80%をお支払いする仕組み」と同じ内容を図にしたもの。
// 数字や条件を変えるときは、記事と必ず一緒に直す。
export const BGM_ARTICLE_PATH = '/articles/bgm-revenue-share-how-we-work/';

export const BGM_REVENUE_STEPS = [
  { who: 'チャンネル', what: '当社のBGMを使った動画を公開する' },
  { who: 'YouTube', what: '音楽著作権の管理団体に使用料を支払う' },
  { who: '管理団体', what: '手数料を差し引き、権利者である当社に分配する' },
  { who: '当社', what: '分配額の80%をチャンネル運営者にお支払いする' },
] as const;

type Props = { placement: 'home' | 'service_detail' };

const BgmRevenueFlow: React.FC<Props> = ({ placement }) => (
  <div>
    <h2 className="max-w-3xl text-2xl font-bold leading-[1.35] tracking-[0.02em] text-brand-ink md:text-3xl">
      <span className="inline-block">BGMを無料で制作して、</span>
      <span className="inline-block">80%をお支払いできる理由</span>
    </h2>
    <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
      制作費も月額費もいただきません。BGMの著作権は当社が持ち、音楽著作権の管理団体に登録しています。動画で使われると、お金は次の順に流れます。
    </p>

    <ol className={`mt-10 grid gap-6 md:gap-x-0 ${placement === 'service_detail' ? 'md:grid-cols-2 md:gap-y-8' : 'md:grid-cols-4 md:gap-y-0'}`}>
      {BGM_REVENUE_STEPS.map((step, index) => {
        const isLast = index === BGM_REVENUE_STEPS.length - 1;
        return (
          <li
            key={step.who}
            className={`border-l-2 pl-5 md:border-l-0 md:border-t-2 md:pl-0 md:pr-6 md:pt-5 ${
              isLast ? 'border-brand-accent-600' : 'border-slate-300'
            }`}
          >
            <p className={`flex items-center gap-2.5 text-sm font-bold ${isLast ? 'text-brand-accent-700' : 'text-slate-600'}`}>
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 items-center justify-center text-xs tabular-nums ${
                  isLast ? 'bg-brand-accent-600 text-white' : 'bg-slate-200 text-brand-ink'
                }`}
              >
                {index + 1}
              </span>
              {step.who}
            </p>
            <p className={`mt-1.5 text-base leading-7 ${isLast ? 'font-semibold text-brand-ink' : 'text-slate-700'}`}>
              {step.what}
            </p>
          </li>
        );
      })}
    </ol>

    <div className="mt-10 flex flex-col gap-5 border-t border-slate-200 pt-6 md:flex-row md:items-start md:justify-between">
      <p className="max-w-2xl text-sm leading-7 text-slate-600">
        80%は、管理団体が手数料を差し引いて当社に分配した額に対する割合です。金額は再生数や使い方で変わるため、見込み額のお約束はしていません。
      </p>
      <Link
        to={BGM_ARTICLE_PATH}
        onClick={() => trackEvent('article_click', { placement: `bgm_flow_${placement}`, target: 'bgm-revenue-share-how-we-work' })}
        className="inline-flex shrink-0 items-center gap-2 border-b border-brand-ink pb-1 text-sm font-semibold text-brand-ink hover:border-brand-accent-600 hover:text-brand-accent-700"
      >
        仕組みと契約の条件を読む <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  </div>
);

export default BgmRevenueFlow;
