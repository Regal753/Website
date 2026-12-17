import React from 'react';
import { SectionId } from '../types';
import SectionHeading from './SectionHeading';

const STEPS = [
  {
    title: 'お問い合わせ',
    description: '対象の楽曲やチャンネル、困っている作業を、分かる範囲でお知らせください。',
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
] as const;

// 段ごとの縦線と左の余白。中幅は2列、広い幅は4列で、どちらも左端の段は余白なし・ほかは左に線
const COLUMN_EDGES = [
  'md:pl-0',
  'md:border-l md:border-white/15',
  'md:pl-0 xl:border-l xl:border-white/15 xl:pl-7',
  'md:border-l md:border-white/15',
] as const;

// 紺の帯に、番号つきの4段階を並べる。スマホでは番号を左に置いて縦に詰める
const Process: React.FC = () => {
  return (
    <section id={SectionId.PROCESS} className="bg-brand-night py-14 text-white md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          size="sub"
          tone="dark"
          eyebrow="FLOW"
          title="ご発注までの流れ"
          lead="まず資料とご希望を伺い、お手伝いできる範囲と費用をお出しします。作業は、ご発注をいただいてから始めます。"
        />

        <ol className="grid border-t border-white/20 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step, index) => (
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
                <h3 className="text-lg font-bold md:text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-white/75 md:mt-3">{step.description}</p>
                <p className="mt-3 text-xs font-semibold text-brand-accent-200 md:mt-5">{step.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Process;
