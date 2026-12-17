import React from 'react';
import { Plus } from 'lucide-react';

type FaqItem = { question: string; answer: string };

// よくある質問の一覧。トップと事業ページで同じ見た目（線で区切った行）にそろえる
const FaqList: React.FC<{ items: readonly FaqItem[] }> = ({ items }) => (
  <div className="divide-y divide-slate-200 border-y border-slate-300">
    {items.map((item) => (
      <details key={item.question} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-base font-semibold leading-7 text-brand-ink marker:content-none [&::-webkit-details-marker]:hidden">
          <span>{item.question}</span>
          <Plus
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-brand-accent-600 transition-transform duration-200 group-open:rotate-45"
          />
        </summary>
        <p className="max-w-3xl pb-6 text-sm leading-7 text-slate-700">{item.answer}</p>
      </details>
    ))}
  </div>
);

export default FaqList;
