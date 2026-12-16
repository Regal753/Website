import React from 'react';

type SectionHeadingProps = {
  id?: string;
  // 英字の小見出しは表示しない（各節の目印としてコードにだけ残す）
  eyebrow: string;
  title: string;
  lead?: string;
  // main：事業内容など主要な節。sub：流れ・FAQ・お知らせなど補助の節
  size?: 'main' | 'sub';
};

// トップの各節で共通の見出し：大きな見出し＋任意の説明文（左揃え）
const SectionHeading: React.FC<SectionHeadingProps> = ({ id, eyebrow, title, lead, size = 'main' }) => (
  <div className={`max-w-3xl ${size === 'main' ? 'mb-10 md:mb-14' : 'mb-8 md:mb-10'}`} data-section={eyebrow.toLowerCase()}>
    <h2
      id={id}
      className={`font-bold leading-[1.2] tracking-[-0.01em] text-brand-ink ${
        size === 'main' ? 'text-[1.85rem] md:text-[2.6rem]' : 'text-2xl md:text-[1.85rem]'
      }`}
    >
      {title}
    </h2>
    {lead ? <p className="mt-4 text-base leading-8 text-slate-600">{lead}</p> : null}
  </div>
);

export default SectionHeading;
