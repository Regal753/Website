import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

// 記事「YouTubeチャンネルにBGMを無料で提供できる理由と、80%をお支払いする仕組み」と同じ内容を図にしたもの。
// 数字や条件を変えるときは、記事と必ず一緒に直す。
export const BGM_ARTICLE_PATH = '/articles/bgm-revenue-share-how-we-work/';

const STEPS = [
  { who: 'チャンネル', what: '当社のBGMを使った動画を公開する' },
  { who: 'YouTube', what: '音楽著作権の管理団体に使用料を支払う' },
  { who: '管理団体', what: '手数料を差し引き、権利者である当社に分配する' },
  { who: '当社', what: '分配額の80%をチャンネル運営者にお支払いする' },
] as const;

type Props = { placement: 'home' | 'service_detail' };

const BgmRevenueFlow: React.FC<Props> = ({ placement }) => (
  <div className="rounded-lg border border-slate-300 bg-paper-card p-6 md:p-8">
    <p className="text-xs font-semibold tracking-[0.12em] text-brand-primary-700">BGM</p>
    <h2 className="mt-2 text-2xl font-semibold leading-snug text-brand-ink md:text-3xl">
      <span className="inline-block">YouTubeチャンネル向けの</span>
      <span className="inline-block">BGMを、</span>
      <span className="inline-block">無料で制作しています</span>
    </h2>
    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-700 md:text-base">
      制作費も月額費もいただきません。BGMを使った動画から生まれる著作権使用料の80%を、チャンネル運営者の方にお支払いします。お金は次の順に流れます。
    </p>

    <ol className="mt-6 grid gap-3 md:grid-cols-4 md:gap-0">
      {STEPS.map((step, index) => {
        const isLast = index === STEPS.length - 1;
        return (
          <li
            key={step.who}
            className={`relative border-l-2 py-1 pl-4 md:border-l-0 md:border-t-2 md:pl-0 md:pr-5 md:pt-4 ${
              isLast ? 'border-brand-primary-700' : 'border-slate-300'
            }`}
          >
            <p className={`text-xs font-semibold ${isLast ? 'text-brand-primary-700' : 'text-slate-600'}`}>
              {index + 1}. {step.who}
            </p>
            <p className={`mt-1 text-sm leading-6 ${isLast ? 'font-semibold text-brand-ink' : 'text-slate-700'}`}>
              {step.what}
            </p>
          </li>
        );
      })}
    </ol>

    <p className="mt-5 text-xs leading-6 text-slate-600">
      80%は、管理団体が手数料を差し引いて当社に分配した額に対する割合です。金額は再生数や使い方で変わるため、見込み額のお約束はしていません。
    </p>
    <Link
      to={BGM_ARTICLE_PATH}
      onClick={() => trackEvent('article_click', { placement: `bgm_flow_${placement}`, target: 'bgm-revenue-share-how-we-work' })}
      className="mt-5 inline-flex items-center gap-2 border-b border-brand-primary-700 pb-1 text-sm font-semibold text-brand-primary-700 hover:text-brand-primary-800"
    >
      仕組みと契約の条件を読む <ArrowRight className="h-4 w-4" />
    </Link>
  </div>
);

export default BgmRevenueFlow;
