import React from 'react';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '../site.config';

type LegalRedirectProps = {
  title: string;
  target: string;
};

const LegalRedirect: React.FC<LegalRedirectProps> = ({ title, target }) => {
  return (
    <section className="bg-paper-alt pt-28 pb-20 md:pb-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="border border-slate-300 bg-white p-8 md:p-10">
          <p className="text-xs font-bold tracking-[0.12em] text-brand-accent-700">規約・方針</p>
          <h1 className="mt-4 text-3xl font-semibold text-brand-ink md:text-4xl">{title}へ移動しています</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 md:text-base">
            法務ページは専用レイアウトで表示します。自動で切り替わらない場合は、下のリンクから開いてください。
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={target}
              className="inline-flex items-center justify-center gap-2 bg-brand-primary-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-800"
            >
              {title}を開く
              <ArrowRight className="h-4 w-4" />
            </a>
            <p className="text-xs text-slate-600">{siteConfig.companyName} / 京都府長岡京市に本社</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LegalRedirect;
