import React from 'react';
import BgmSamplePlayer from './BgmSamplePlayer';

// 事業ごとの「仕事の中身が見えるもの」。どれも濃い色のカード1枚で、事業の並び順を変えても成立する。
// 中身は架空の記入例で、お客さまの実績ではない。

const STAGES = ['企画', '台本', '編集', '承認', '公開'] as const;

// 架空の記入例：動画ごとに、いまどの工程にあるか（STAGES の番号）
const VIDEOS = [
  { date: '12/20', title: '年末のまとめ', stage: 3 },
  { date: '12/27', title: '冬の献立5品', stage: 2 },
  { date: '1/03', title: '新年の目標', stage: 1 },
] as const;

const ProductionBoard: React.FC = () => (
  <figure className="rounded-2xl bg-brand-night p-5 text-white sm:p-7">
    <figcaption className="flex items-baseline justify-between gap-4">
      <span className="text-sm font-semibold">動画の進行表</span>
      <span className="text-xs text-slate-400">架空の記入例</span>
    </figcaption>
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[20rem] border-collapse text-left text-[13px]">
        <thead>
          <tr className="text-xs text-slate-400">
            <th scope="col" className="pb-3 pr-3 font-medium">公開日・動画</th>
            {STAGES.map((stage) => (
              <th key={stage} scope="col" className="pb-3 text-center font-medium">
                {stage}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {VIDEOS.map((video) => (
            <tr key={video.title} className="border-t border-white/10">
              <th scope="row" className="py-3.5 pr-3 font-semibold">
                <span className="mr-2 tabular-nums text-slate-400">{video.date}</span>
                {video.title}
              </th>
              {STAGES.map((stage, index) => (
                <td key={stage} className="px-1 py-3.5">
                  <span
                    aria-label={index < video.stage ? `${stage}済み` : index === video.stage ? `${stage}中` : `${stage}前`}
                    className={`block h-1.5 rounded-full ${
                      index < video.stage ? 'bg-white/70' : index === video.stage ? 'bg-brand-accent-400' : 'bg-white/15'
                    }`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="mt-5 text-xs leading-6 text-slate-400">
      どの動画がどの工程にあり、誰の確認待ちかを、制作側とチャンネル側で同じ表で見ます。
    </p>
  </figure>
);

// 架空の記入例：素材が届いてから承認されるまで。自動で動く所と、人が判断する所を分けて見せる
const FLOW = [
  { who: '自動', what: '共有フォルダに届いた素材を検知する' },
  { who: '自動', what: '進捗表の状態を「確認待ち」に変える' },
  { who: '自動', what: '担当者にチャットで確認を依頼する' },
  { who: '人', what: '担当者が内容を確認し、承認か差し戻しを決める' },
  { who: '自動', what: '承認した日時と担当者を記録する' },
] as const;

const AutomationFlow: React.FC = () => (
  <figure className="rounded-2xl bg-brand-night p-5 text-white sm:p-7">
    <figcaption className="flex items-baseline justify-between gap-4">
      <span className="text-sm font-semibold">素材が届いてから承認まで</span>
      <span className="text-xs text-slate-400">架空の記入例</span>
    </figcaption>
    <ol className="mt-6 space-y-3">
      {FLOW.map((step) => {
        const isHuman = step.who === '人';
        return (
          <li
            key={step.what}
            className={`flex items-center gap-4 rounded-lg px-4 py-3 text-[13px] leading-6 ${
              isHuman ? 'bg-white text-brand-ink' : 'bg-white/[0.06]'
            }`}
          >
            <span
              className={`w-9 shrink-0 text-xs font-bold ${isHuman ? 'text-brand-accent-700' : 'text-slate-400'}`}
            >
              {step.who}
            </span>
            <span className={isHuman ? 'font-semibold' : ''}>{step.what}</span>
          </li>
        );
      })}
    </ol>
    <p className="mt-5 text-xs leading-6 text-slate-400">
      判断が要る所だけを人に残し、連絡と記録は仕組みに任せます。
    </p>
  </figure>
);

export const ServiceVisual: React.FC<{ slug: string }> = ({ slug }) => {
  if (slug === 'music-publishing') return <BgmSamplePlayer placement="home_services" />;
  if (slug === 'sns-management') return <ProductionBoard />;
  if (slug === 'workflow-automation') return <AutomationFlow />;
  return null;
};

export default ServiceVisual;
