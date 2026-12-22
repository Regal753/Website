import React from 'react';
import { SectionId } from '../types';
import SectionHeading from './SectionHeading';

type Step = { title: string; description: string; note: string };

type Flow = { id: string; label: string; terms: string; steps: readonly Step[] };

// BGMの提供は無料・契約・四半期ごとの入金、ほかの事業はお見積りのうえ有料。
// 流れがまったく違うので、1本にまとめずに分けて並べる
const FLOWS: readonly Flow[] = [
  {
    id: 'bgm',
    label: 'BGMのご提供',
    terms: '費用はかかりません',
    steps: [
      {
        title: 'お問い合わせ',
        description: 'チャンネルのURL、月の投稿本数と動画の長さ、今のBGMの使い方をお送りください。',
        note: '合うかどうかを先にお返事',
      },
      {
        title: 'ご契約',
        description: 'ご希望の曲調を伺い、契約書を交わします。制作費・月額費はかかりません。',
        note: '1年契約・途中解約の違約金なし',
      },
      {
        title: '制作・動画で使う',
        description: 'チャンネルに合わせて1曲作り、新しく公開する動画でBGMとして使っていただきます。',
        note: '修正に対応',
      },
      {
        title: '四半期ごとのお支払い',
        description: '管理団体の公式の明細をお見せしたうえで、当社に分配された額の80%をお支払いします。',
        note: '1〜3月の再生分は翌年1月末',
      },
    ],
  },
  {
    id: 'paid',
    label: 'YouTube運用・業務自動化のご依頼',
    terms: 'お見積りのうえ有料',
    steps: [
      {
        title: 'お問い合わせ',
        description: '対象のチャンネルや困っている作業を、分かる範囲でお知らせください。',
        note: 'フォーム受付',
      },
      {
        title: '内容確認・ヒアリング',
        description: '原則1営業日以内にご連絡し、資料の有無、お任せいただく範囲、希望の時期を伺います。',
        note: '初回ヒアリング無料',
      },
      {
        title: 'ご提案・お見積り',
        description: '伺った内容をもとに、作業範囲・納品物・スケジュール・費用をお出しします。',
        note: '作業範囲・費用を提示',
      },
      {
        title: 'ご発注・着手',
        description: 'ご発注後、資料の受け渡し方法と、確認をお願いする担当の方を決めて始めます。',
        note: 'ご発注確定後に開始',
      },
    ],
  },
];

// 段ごとの縦線と左の余白。中幅は2列、広い幅は4列で、どちらも左端の段は余白なし・ほかは左に線
const COLUMN_EDGES = [
  'md:pl-0',
  'md:border-l md:border-white/15',
  'md:pl-0 xl:border-l xl:border-white/15 xl:pl-7',
  'md:border-l md:border-white/15',
] as const;

// 紺の帯に、流れを2本並べる。どちらも番号つきの4段階で、スマホでは番号を左に置いて縦に詰める
const Process: React.FC = () => {
  return (
    <section id={SectionId.PROCESS} className="bg-brand-night py-14 text-white md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          size="sub"
          tone="dark"
          eyebrow="FLOW"
          title="ご相談からの流れ"
          lead="BGMのご提供は無料で、ご契約のあとに制作し、使われた分の使用料を四半期ごとにお支払いします。YouTube運用と業務自動化は、お見積りをお出しし、ご発注をいただいてから始めます。"
        />

        <div className="space-y-12 md:space-y-16">
          {FLOWS.map((flow) => (
            <div key={flow.id} aria-labelledby={`flow-${flow.id}`} role="group">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-4">
                <h3 id={`flow-${flow.id}`} className="text-lg font-bold md:text-xl">
                  {flow.label}
                </h3>
                <p className="text-sm font-bold text-brand-accent-300">{flow.terms}</p>
              </div>
              <ol className="grid border-t border-white/20 md:grid-cols-2 xl:grid-cols-4">
                {flow.steps.map((step, index) => (
                  <li
                    key={step.title}
                    className={`grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 border-b border-white/15 py-6 last:border-b-0 md:block md:px-7 md:py-8 md:[&:nth-last-child(-n+2)]:border-b-0 xl:border-b-0 ${COLUMN_EDGES[index]}`}
                  >
                    <span
                      aria-hidden="true"
                      className="text-3xl font-bold leading-none tabular-nums tracking-[0.04em] text-brand-accent-300 md:text-4xl"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="md:mt-6">
                      <h4 className="text-base font-bold md:text-lg">{step.title}</h4>
                      <p className="mt-2 text-sm leading-7 text-white/75 md:mt-3">{step.description}</p>
                      <p className="mt-3 text-xs font-semibold text-brand-accent-200 md:mt-5">{step.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Process;
