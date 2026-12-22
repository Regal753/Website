import React from 'react';
import BgmSamplePlayer from './BgmSamplePlayer';
import { SCROLL_REGION_CLASS, SHEET_CLASS, SheetHeader } from './Sheet';

// 事業ごとの「仕事の中身が見えるもの」。3つとも同じ書類の外枠を使い、事業の並び順を変えても成立する。
// 中身は架空の記入例で、お客さまの実績ではない。

const STAGES = ['企画', '台本', '編集', '承認', '公開'] as const;

// 架空の記入例：動画ごとに、いまどの工程にあるか（STAGES の番号）と、誰の確認待ちか
const VIDEOS = [
  { date: '12/20', title: '年末のまとめ', stage: 3, waiting: 'チャンネル' },
  { date: '12/27', title: '冬の献立5品', stage: 2, waiting: '制作' },
  { date: '12/30', title: '新年の目標', stage: 1, waiting: '制作' },
] as const;

// スマホでは全動画で同じ表示になる「企画」（済）と「公開」（未着手）の列、公開日の列を畳み、要点の「確認待ち」を画面内に収める
// （公開日は動画名の下に出す）
const stageVisibility = (index: number) => (index === 0 || index === STAGES.length - 1 ? 'hidden sm:table-cell' : '');

const ProductionBoard: React.FC = () => {
  const headingId = React.useId();
  return (
  <figure className={SHEET_CLASS}>
    <SheetHeader id={headingId} title="動画の進行表" meta="12月分" />
    <div className="px-5 pb-5 sm:px-6">
    <div role="region" aria-labelledby={headingId} tabIndex={0} className={SCROLL_REGION_CLASS}>
      <table aria-labelledby={headingId} className="w-full border-collapse text-left text-[13px] sm:min-w-[26rem] sm:text-sm">
        <thead>
          <tr className="whitespace-nowrap border-b border-slate-300 text-xs text-slate-600">
            <th scope="col" className="hidden py-2.5 pr-3 font-semibold sm:table-cell">公開日</th>
            <th scope="col" className="py-2.5 pr-2 font-semibold sm:pr-3">動画</th>
            {STAGES.map((stage, index) => (
              <th key={stage} scope="col" className={`w-9 py-2.5 text-center font-semibold sm:w-12 ${stageVisibility(index)}`}>
                {stage}
              </th>
            ))}
            <th scope="col" className="py-2.5 pl-2 font-semibold sm:pl-3">確認待ち</th>
          </tr>
        </thead>
        <tbody>
          {VIDEOS.map((video) => (
            <tr key={video.title} className="border-b border-slate-200">
              <td className="hidden py-3 pr-3 tabular-nums text-slate-600 sm:table-cell">{video.date}</td>
              <th scope="row" className="whitespace-nowrap py-3 pr-2 font-semibold text-brand-ink sm:pr-3">
                {video.title}
                <span className="block text-xs font-normal tabular-nums text-slate-600 sm:hidden">{video.date}公開</span>
              </th>
              {STAGES.map((stage, index) => {
                if (index < video.stage) {
                  return (
                    <td key={stage} className={`py-3 text-center text-slate-700 ${stageVisibility(index)}`}>
                      済
                    </td>
                  );
                }
                if (index === video.stage) {
                  return (
                    <td key={stage} className={`whitespace-nowrap bg-brand-accent-50 py-3 text-center text-xs font-bold text-brand-accent-700 ${stageVisibility(index)}`}>
                      作業中
                    </td>
                  );
                }
                return (
                  <td key={stage} className={`py-3 text-center text-slate-600 ${stageVisibility(index)}`}>
                    <span aria-hidden="true">—</span>
                    <span className="sr-only">未着手</span>
                  </td>
                );
              })}
              <td className="whitespace-nowrap py-3 pl-2 text-slate-700 sm:pl-3">{video.waiting}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
      <p className="mt-4 text-xs leading-6 text-slate-600">
        制作側とチャンネル側が同じ表を見て、どの動画が誰の確認待ちかを揃えます。
      </p>
    </div>
  </figure>
  );
};

// 架空の記入例：素材が届いてから承認されるまで。自動で動く所と、人が判断する所を分けて見せる
const FLOW = [
  { who: '自動', what: '共有フォルダに届いた素材を検知する' },
  { who: '自動', what: '進行表の状態を「確認待ち」に変える' },
  { who: '自動', what: '担当者にチャットで確認を依頼する' },
  { who: '担当者', what: '内容を確認し、承認か差し戻しを決める' },
  { who: '自動', what: '承認した日時と担当者を記録する' },
] as const;

const AutomationFlow: React.FC = () => {
  const headingId = React.useId();
  return (
  <figure className={SHEET_CLASS}>
    <SheetHeader id={headingId} title="素材の受け取りから承認まで" meta="手順書" />
    <div className="px-5 pb-5 sm:px-6">
      <table aria-labelledby={headingId} className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-300 text-xs text-slate-600">
            <th scope="col" className="w-12 py-2.5 font-semibold">No.</th>
            <th scope="col" className="w-20 py-2.5 font-semibold">担当</th>
            <th scope="col" className="py-2.5 font-semibold">内容</th>
          </tr>
        </thead>
        <tbody>
          {FLOW.map((step, index) => {
            const isHuman = step.who !== '自動';
            return (
              <tr key={step.what} className={`border-b border-slate-200 ${isHuman ? 'bg-brand-accent-50' : ''}`}>
                <td className="py-3 pl-1 tabular-nums text-slate-600">{String(index + 1).padStart(2, '0')}</td>
                <td className={`py-3 ${isHuman ? 'font-bold text-brand-accent-700' : 'text-slate-600'}`}>{step.who}</td>
                <td className={`py-3 leading-6 ${isHuman ? 'font-semibold text-brand-ink' : 'text-slate-700'}`}>{step.what}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-4 text-xs leading-6 text-slate-600">
        判断が要る所だけを人に残し、連絡と記録は仕組みに任せます。
      </p>
    </div>
  </figure>
  );
};

export const ServiceVisual: React.FC<{ slug: string }> = ({ slug }) => {
  if (slug === 'music-publishing') return <BgmSamplePlayer placement="home_services" />;
  if (slug === 'sns-management') return <ProductionBoard />;
  if (slug === 'workflow-automation') return <AutomationFlow />;
  return null;
};

export default ServiceVisual;
