import React from 'react';

type SectionHeadingProps = {
  id?: string;
  // 英字の小見出し（真鍮色・字間を広げて表示）
  eyebrow: string;
  title: string;
  lead?: string;
  // main：事業内容など主要な節。sub：流れ・FAQ・お知らせなど補助の節
  size?: 'main' | 'sub';
  // dark：紺の帯の上に置くとき
  tone?: 'light' | 'dark';
  // 見出しの下の余白を付けない（左に見出し・右に中身、と横に並べるとき）
  flush?: boolean;
};

// 各節で共通の見出し：英字の小見出し＋大きな見出し＋任意の説明文（左揃え）
const SectionHeading: React.FC<SectionHeadingProps> = ({
  id,
  eyebrow,
  title,
  lead,
  size = 'main',
  tone = 'light',
  flush = false,
}) => {
  const dark = tone === 'dark';
  const margin = flush ? '' : size === 'main' ? 'mb-10 md:mb-14' : 'mb-8 md:mb-10';
  return (
    <div className={`max-w-3xl ${margin}`} data-section={eyebrow.toLowerCase()}>
      <p
        className={`flex items-center gap-3 text-xs font-bold tracking-[0.22em] ${
          dark ? 'text-brand-accent-300' : 'text-brand-accent-700'
        }`}
      >
        <span aria-hidden="true" className={`h-px w-8 ${dark ? 'bg-brand-accent-300' : 'bg-brand-accent-500'}`} />
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`mt-4 font-bold leading-[1.3] tracking-[0.02em] ${dark ? 'text-white' : 'text-brand-ink'} ${
          size === 'main' ? 'text-3xl md:text-[2.5rem]' : 'text-2xl md:text-3xl'
        }`}
      >
        {title}
      </h2>
      {lead ? (
        <p className={`mt-5 text-base leading-8 ${dark ? 'text-white/75' : 'text-slate-600'}`}>{lead}</p>
      ) : null}
    </div>
  );
};

export default SectionHeading;
