import React from 'react';

type SectionHeadingProps = {
  id?: string;
  // 英字の小見出しは表示しない（各節の目印としてコードにだけ残す）
  eyebrow: string;
  title: string;
  lead?: string;
};

// トップの各節で共通の見出し：大きな見出し＋任意の説明文（左揃え）
const SectionHeading: React.FC<SectionHeadingProps> = ({ id, eyebrow, title, lead }) => (
  <div className="mb-10 max-w-3xl md:mb-14" data-section={eyebrow.toLowerCase()}>
    <h2 id={id} className="text-[1.85rem] font-bold leading-[1.2] tracking-[-0.01em] text-brand-ink md:text-[2.6rem]">
      {title}
    </h2>
    {lead ? <p className="mt-4 text-base leading-8 text-slate-600">{lead}</p> : null}
  </div>
);

export default SectionHeading;
