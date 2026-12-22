import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { BGM_REVENUE_STEPS } from './BgmRevenueFlow';

// 記事の本文に入れる図。Markdownでは「@figure[図の名前]」の1行で呼び出す（utils/markdown.tsx）。
// 写真やAI生成の画像ではなく、文字と図形で描く。数字や条件は記事の本文と必ず一緒に直す。

const FigureFrame: React.FC<{ title: string; note?: string; children: React.ReactNode }> = ({ title, note, children }) => (
  <figure className="mt-8 border border-slate-200 bg-paper-alt px-4 py-5 sm:px-6 sm:py-6">
    <figcaption className="text-sm font-bold leading-6 text-brand-ink">{title}</figcaption>
    <div className="mt-4">{children}</div>
    {note && <p className="mt-4 text-xs leading-6 text-slate-600">{note}</p>}
  </figure>
);

// 記事「…80%をお支払いする仕組み」：お金の流れと、分配額の分け方
const BgmMoneyFlowFigure: React.FC = () => (
  <FigureFrame title="BGMが使われたときのお金の流れ">
    <ol className="grid gap-2 sm:grid-cols-[repeat(4,minmax(0,1fr))] sm:gap-0">
      {BGM_REVENUE_STEPS.map((step, index) => {
        const isLast = index === BGM_REVENUE_STEPS.length - 1;
        return (
          <li key={step.who} className="flex flex-col sm:flex-row sm:items-stretch">
            <div
              className={`flex-1 border bg-white px-3 py-3 ${
                isLast ? 'border-brand-accent-600 border-t-4' : 'border-slate-200 border-t-4 border-t-slate-300'
              }`}
            >
              <p className={`text-xs font-bold ${isLast ? 'text-brand-accent-700' : 'text-slate-600'}`}>
                <span className="mr-1.5 tabular-nums">{index + 1}</span>
                {step.who}
              </p>
              <p className={`mt-1 text-sm leading-6 ${isLast ? 'font-semibold text-brand-ink' : 'text-slate-700'}`}>{step.what}</p>
            </div>
            {!isLast && (
              <span aria-hidden="true" className="flex items-center justify-center py-1 text-slate-400 sm:px-0.5 sm:py-0">
                <ChevronDown className="h-4 w-4 sm:hidden" />
                <ChevronRight className="hidden h-4 w-4 sm:block" />
              </span>
            )}
          </li>
        );
      })}
    </ol>

    <div className="mt-6 border-t border-slate-200 pt-5">
      <p className="text-xs font-semibold text-slate-600">当社に分配された額を100とすると</p>
      <div aria-hidden="true" className="mt-2 flex h-10 text-base font-bold tabular-nums">
        <div className="flex w-4/5 items-center bg-brand-ink px-3 text-white">80</div>
        <div className="flex w-1/5 items-center justify-center bg-brand-accent-300 text-brand-ink">20</div>
      </div>
      <dl className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 whitespace-nowrap text-sm leading-6 [overflow-wrap:normal]">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 shrink-0 bg-brand-ink" />
          <dt className="text-slate-700">チャンネル運営者へ</dt>
          <dd className="sr-only">80</dd>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 shrink-0 bg-brand-accent-300" />
          <dt className="text-slate-700">当社の運営費</dt>
          <dd className="sr-only">20</dd>
        </div>
      </dl>
    </div>
  </FigureFrame>
);

// 記事「…80%をお支払いする仕組み」：1〜3月の再生分が翌年1月末に支払われるまで
const PAYOUT_COLUMNS = 'repeat(12, minmax(0, 1fr)) minmax(2.75rem, 1.6fr)';

const BgmPayoutTimelineFigure: React.FC = () => (
  <FigureFrame title="例：1〜3月の再生分が届くまで">
    <div className="grid gap-y-1.5 text-xs text-slate-600" style={{ gridTemplateColumns: PAYOUT_COLUMNS }}>
      <p className="border-b border-slate-300 pb-1 font-semibold" style={{ gridColumn: '1 / span 12' }}>その年</p>
      <p className="border-b border-slate-300 pb-1 pl-1 font-semibold">翌年</p>
      {Array.from({ length: 12 }, (_, index) => (
        <p key={index} className="text-center tabular-nums">{index + 1}</p>
      ))}
      <p className="text-center tabular-nums">1</p>

      <div aria-hidden="true" className="h-7 bg-brand-accent-300" style={{ gridColumn: '1 / span 3' }} />
      <div aria-hidden="true" className="ml-0.5 h-7 bg-slate-200" style={{ gridColumn: '4 / span 9' }} />
      <div aria-hidden="true" className="ml-0.5 h-7 bg-brand-ink" />

      <p className="pt-1 text-sm font-semibold leading-5 text-brand-ink" style={{ gridColumn: '1 / span 3' }}>再生</p>
      <p className="pl-1 pt-1 text-sm leading-5 text-slate-700" style={{ gridColumn: '4 / span 6' }}>集計・分配</p>
      <p className="pt-1 text-right text-sm font-semibold leading-5 text-brand-ink" style={{ gridColumn: '10 / span 4' }}>1月末にお支払い</p>
    </div>
  </FigureFrame>
);

// 記事「『90%還元』は何の90%？」：還元率を掛ける前の金額がどの段階かで、届く額が変わる
const REVENUE_STAGES = [
  { label: 'YouTubeから管理団体に支払われた使用料の総額', width: 100 },
  { label: '管理団体の手数料を差し引いたあと、権利者へ分配された額', width: 76 },
  { label: 'そのうち、BGM会社が受け取る取り分だけ', width: 50 },
] as const;

const RevenueBaseStagesFigure: React.FC = () => (
  <FigureFrame
    title="同じ「90%」でも、どの段階のお金に掛けるかで届く額が変わる"
    note="幅は説明のための模式図で、実際の手数料や取り分の割合を表すものではありません。割合は管理団体や契約によって異なります。"
  >
    <ol className="space-y-4">
      {REVENUE_STAGES.map((stage, index) => (
        <li key={stage.label}>
          <p className="text-sm leading-6 text-slate-700">
            <span className="mr-1.5 font-bold tabular-nums text-brand-ink">{index + 1}</span>
            {stage.label}
          </p>
          <div aria-hidden="true" className="mt-1.5 h-7 bg-slate-200" style={{ width: `${stage.width}%` }}>
            <div className="flex h-full items-center justify-end bg-brand-ink pr-2 text-xs font-bold text-white" style={{ width: '90%' }}>
              90%
            </div>
          </div>
        </li>
      ))}
    </ol>
    <ul className="mt-4 space-y-1 text-sm leading-6 text-slate-700">
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="h-3 w-3 shrink-0 bg-slate-200" />
        還元率を掛ける前の金額
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="h-3 w-3 shrink-0 bg-brand-ink" />
        チャンネル側に届く額（その90%）
      </li>
    </ul>
  </FigureFrame>
);

export const ARTICLE_FIGURES: Record<string, React.FC> = {
  'bgm-money-flow': BgmMoneyFlowFigure,
  'bgm-payout-timeline': BgmPayoutTimelineFigure,
  'revenue-base-stages': RevenueBaseStagesFigure,
};
