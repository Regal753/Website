import React, { useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Mail, Pause, Play } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { getArticleBySlug } from '../utils/articles';
import { markdownHeadingId, parseBlocks } from '../utils/markdown';
import { BGM_ARTICLE_PATH } from './BgmRevenueFlow';
import { SHEET_CLASS } from './Sheet';

// 案内記事と同じ曲順・見出しを使い、「3曲目」のような返信でも曲が一致するようにする。
const articleSlug = 'bgm-revenue-share-how-we-work';
const blocks = parseBlocks(getArticleBySlug(articleSlug)?.body ?? '');
const samples = blocks.filter((block) => block.kind === 'audio');
const questions = [
  { label: 'なぜ無料？', heading: 'なぜ無料でできるのか' },
  { label: '80%の計算', heading: 'お金の流れ' },
  { label: '入金時期', heading: 'ご相談から最初の入金まで' },
  { label: '解約条件', heading: '解約について' },
].map(({ label, heading }) => {
  const index = blocks.findIndex((block) => block.kind === 'heading' && block.text === heading);
  return { label, to: index < 0 ? BGM_ARTICLE_PATH : `${BGM_ARTICLE_PATH}#${markdownHeadingId(index)}` };
});

const SampleList: React.FC = () => {
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState('');
  const [failed, setFailed] = useState('');

  const toggle = (src: string) => {
    const audio = player.current;
    if (!audio) return;
    if (audio.getAttribute('src') === src && !audio.paused) {
      audio.pause();
      return;
    }
    setFailed('');
    if (audio.getAttribute('src') !== src || audio.error) audio.src = src;
    void audio.play().catch((error: Error) => {
      if (error.name !== 'AbortError' && audio.getAttribute('src') === src) setFailed(src);
    });
  };

  return (
    <div className={SHEET_CLASS}>
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-brand-ink px-4 py-3 sm:px-6 sm:py-4">
        <h3 className="font-bold text-brand-ink">BGMを試聴する</h3>
        <span className="text-xs font-medium text-slate-600">{samples.length}曲・各30秒</span>
      </div>
      <ol className="divide-y divide-slate-200 px-4 sm:px-6">
        {samples.map(({ src, label }, index) => {
          const path = import.meta.env.BASE_URL + src.slice(1);
          const active = playing === path;
          const [title, usage] = label.replace(/）$/, '').split('（');
          return (
            <li key={src}>
              <button
                type="button"
                onClick={() => toggle(path)}
                aria-label={`${index + 1}曲目、${label}を${active ? '一時停止' : '試聴'}`}
                className="group flex w-full items-center gap-3 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary-700 sm:gap-4 sm:py-4"
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center ${active ? 'bg-brand-accent-300 text-brand-night' : 'bg-brand-night text-white group-hover:bg-brand-primary-700'}`}>
                  {active ? <Pause aria-hidden="true" size={17} /> : <Play aria-hidden="true" size={17} />}
                </span>
                <span>
                  <span className="block text-sm font-bold text-brand-ink">{title}</span>
                  {usage && <span className="mt-1 block text-xs text-slate-600">{usage.replace(/の動画に$/, '')}</span>}
                </span>
                <span aria-hidden="true" className="ml-auto text-sm font-semibold tabular-nums text-brand-accent-700">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </button>
              {failed === path && (
                <p role="alert" className="pb-3 text-sm text-brand-ink">
                  再生できませんでした。<a href={path} className="underline">音源を直接開く</a>
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <audio
        ref={player}
        preload="none"
        onPause={() => setPlaying('')}
        onEnded={() => setPlaying('')}
        onPlaying={(event) => {
          const src = event.currentTarget.getAttribute('src') ?? '';
          setPlaying(src);
          trackEvent('sample_play', { placement: 'company', track: src.split('/').pop()?.replace('.mp3', '') });
        }}
      />
      <p className="border-t border-slate-200 bg-paper-alt px-4 py-3 text-xs leading-6 text-slate-700 sm:px-6 sm:py-4">
        ご契約後、チャンネルに合わせて一から作曲します。
      </p>
    </div>
  );
};

const CompanyBgmGuide: React.FC = () => (
  <section id="bgm" aria-labelledby="bgm-title" className="scroll-mt-20 border-t border-slate-300 py-8 md:py-16">
    <div className="grid items-start gap-4 md:gap-7 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div>
        <p className="flex items-center gap-3 text-sm font-bold text-brand-accent-700">
          <span aria-hidden="true" className="h-px w-7 shrink-0 bg-brand-accent-600" />
          BGMのご案内メールを受け取った方へ
        </p>
        <h2 id="bgm-title" className="mt-4 text-2xl font-bold leading-snug text-brand-ink md:text-3xl md:leading-snug">
          <span className="inline-block">いつもの動画に、</span><span className="inline-block">もうひとつの収益源を。</span>
        </h2>
        <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-sm leading-6 sm:leading-7">
          <div className="grid gap-x-4 py-2.5 sm:grid-cols-[8.5rem_1fr] sm:py-3">
            <dt className="font-semibold text-brand-ink">YouTubeの広告収益</dt>
            <dd>これまでどおり、ご自身で受け取れます。</dd>
          </div>
          <div className="grid gap-x-4 py-2.5 sm:grid-cols-[8.5rem_1fr] sm:py-3">
            <dt className="font-semibold text-brand-ink">BGMの収益</dt>
            <dd>管理団体が手数料を引いて当社に分配した著作権使用料の<strong className="text-base text-brand-accent-700">80%</strong>をお支払いします。</dd>
          </div>
          <div className="grid gap-x-4 py-2.5 sm:grid-cols-[8.5rem_1fr] sm:py-3">
            <dt className="font-semibold text-brand-ink">費用と権限</dt>
            <dd>制作費・利用料・月額費は無料です。チャンネルの管理権限やパスワードも不要です。</dd>
          </div>
        </dl>
        <nav aria-label="BGMの仕組みと契約条件" className="mt-2 flex flex-wrap items-center justify-between gap-x-2 sm:justify-start sm:gap-x-6">
          {questions.map(({ label, to }) => (
            <Link
              key={label}
              to={to}
              onClick={() => trackEvent('article_click', { placement: 'company_bgm', target: articleSlug, section: label })}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-primary-700 underline underline-offset-4 hover:text-brand-primary-800"
            >
              {label} <ArrowRight aria-hidden="true" size={14} className="hidden sm:block" />
            </Link>
          ))}
        </nav>
      </div>
      <SampleList />
    </div>
    <div className="mt-5 flex items-start gap-4 border-l-2 border-brand-accent-500 bg-paper-alt p-4 sm:mt-7 sm:px-6 sm:py-5">
      <Mail aria-hidden="true" size={21} className="mt-0.5 hidden shrink-0 text-brand-primary-700 sm:block" />
      <div>
        <h3 className="font-bold text-brand-ink">ご相談はメールだけで進められます</h3>
        <p className="mt-1 text-sm leading-6 text-slate-700 sm:leading-7">
          「3曲目のような曲を希望」など、届いたメールにそのままご返信ください。面談は不要です。
        </p>
      </div>
    </div>
  </section>
);

export default CompanyBgmGuide;
