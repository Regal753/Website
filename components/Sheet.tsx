import React from 'react';

// 事業ごとの図（試聴・進行表・手順書）に共通の「書類」の外枠。
// 管理画面の作り物に見せず、実際にお渡しする紙の書類の形で見せる。中身は架空の記入例。
// min-w-0：段組みの中で表の幅に押し広げられないようにする（狭い画面では表だけが横に送れる）
export const SHEET_CLASS = 'min-w-0 border border-slate-300 bg-white shadow-[0_18px_40px_-28px_rgba(15,36,64,0.45)]';

// id：見出し全体（題名・注記）の id。表の aria-labelledby から指して、表へ直接移動しても何の表か読まれるようにする
type HeaderProps = { id: string; title: string; meta: string; as?: 'figcaption' | 'div' };

export const SheetHeader: React.FC<HeaderProps> = ({ id, title, meta, as: Tag = 'figcaption' }) => (
  <Tag id={id} className="flex items-baseline justify-between gap-4 border-b-2 border-brand-ink px-5 pb-3 pt-5 sm:px-6">
    <span className="text-base font-bold tracking-[0.04em] text-brand-ink">{title}</span>
    <span className="shrink-0 text-xs text-slate-600">
      {meta}・<span>架空の記入例</span>
    </span>
  </Tag>
);

// 狭い画面で表だけを横に送る枠。キーボードでも選んで送れるよう、名前とフォーカス枠を付ける
export const SCROLL_REGION_CLASS =
  'overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink';
