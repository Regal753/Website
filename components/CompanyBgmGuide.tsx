import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Copy, Headphones, Mail, Pause, Play } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { getArticleBySlug } from '../utils/articles';
import { markdownHeadingId, parseBlocks } from '../utils/markdown';
import { BGM_ARTICLE_PATH } from './BgmRevenueFlow';
import { SHEET_CLASS } from './Sheet';

// 案内記事と同じ曲順・見出しを使い、「3曲目」のような返信でも曲が一致するようにする。
const articleSlug = 'bgm-revenue-share-how-we-work';
const blocks = parseBlocks(getArticleBySlug(articleSlug)?.body ?? '');
const samples = blocks.filter((block) => block.kind === 'audio').map(({ src, label }, index) => {
  const [title, usage] = label.replace(/）$/, '').split('（');
  return {
    number: index + 1,
    path: import.meta.env.BASE_URL + src.slice(1),
    title,
    label,
    usage: usage?.replace(/の動画に$/, ''),
  };
});
type Sample = (typeof samples)[number];
const questions = [
  { label: 'なぜ無料？', heading: 'なぜ無料でできるのか' },
  { label: '80%の計算', heading: 'お金の流れ' },
  { label: '入金時期', heading: 'ご相談から最初の入金まで' },
  { label: '解約条件', heading: '解約について' },
].map(({ label, heading }) => {
  const index = blocks.findIndex((block) => block.kind === 'heading' && block.text === heading);
  return { label, to: index < 0 ? BGM_ARTICLE_PATH : `${BGM_ARTICLE_PATH}#${markdownHeadingId(index)}` };
});

const SampleList: React.FC<{ onListen: (sample: Sample) => void }> = ({ onListen }) => {
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState('');
  const [failed, setFailed] = useState('');
  const [elapsed, setElapsed] = useState(0);

  const toggle = (src: string) => {
    const audio = player.current;
    if (!audio) return;
    if (audio.getAttribute('src') === src && !audio.paused) {
      audio.pause();
      return;
    }
    setFailed('');
    if (audio.getAttribute('src') !== src || audio.error) {
      setPlaying('');
      setElapsed(0);
      audio.src = src;
    }
    void audio.play().catch((error: Error) => {
      if (error.name !== 'AbortError' && audio.getAttribute('src') === src) setFailed(src);
    });
  };

  return (
    <div className={SHEET_CLASS}>
      <div className="flex items-center justify-between gap-3 bg-brand-night px-4 py-3 text-white sm:px-6 sm:py-4">
        <h3 className="flex items-center gap-2 font-bold">
          <Headphones aria-hidden="true" size={19} className="text-brand-accent-300" /> BGMを試聴する
        </h3>
        <span className="text-xs font-medium text-brand-primary-100">{samples.length}曲・各30秒</span>
      </div>
      <ol className="divide-y divide-slate-200 px-4 sm:px-6">
        {samples.map(({ path, title, usage, label, number }) => {
          const active = playing === path;
          return (
            <li key={path}>
              <button
                type="button"
                onClick={() => toggle(path)}
                aria-label={`${number}曲目、${label}を${active ? '一時停止' : '試聴'}`}
                className="group relative flex w-full items-center gap-3 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary-700 sm:gap-4 sm:py-4"
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center ${active ? 'bg-brand-accent-300 text-brand-night' : 'bg-brand-night text-white group-hover:bg-brand-primary-700'}`}>
                  {active ? <Pause aria-hidden="true" size={17} /> : <Play aria-hidden="true" size={17} />}
                </span>
                <span>
                  <span className="block text-sm font-bold text-brand-ink">{title}</span>
                  {usage && <span className="mt-1 block text-xs text-slate-600">{usage}</span>}
                </span>
                <span aria-hidden="true" className="ml-auto shrink-0 text-sm font-semibold tabular-nums text-brand-accent-700">
                  {active ? `0:${String(Math.floor(elapsed)).padStart(2, '0')}` : String(number).padStart(2, '0')}
                </span>
                {active && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand-accent-500"
                    style={{ transform: `scaleX(${Math.min(1, elapsed / 30)})` }} />
                )}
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
        onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
        onPause={() => setPlaying('')}
        onEnded={() => setPlaying('')}
        onError={(event) => {
          setPlaying('');
          setFailed(event.currentTarget.getAttribute('src') ?? '');
        }}
        onPlaying={(event) => {
          const src = event.currentTarget.getAttribute('src') ?? '';
          const sample = samples.find((item) => item.path === src);
          if (!sample) return;
          onListen(sample);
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

const ReplyExample: React.FC<{ sample: Sample | null }> = ({ sample }) => {
  const [result, setResult] = useState<'idle' | 'copied' | 'manual'>('idle');
  const example = sample
    ? `ご案内ありがとうございます。${sample.number}曲目の「${sample.title}」に近い雰囲気のBGMを希望しています。`
    : 'ご案内ありがとうございます。チャンネル専用のBGMについて相談したいです。';

  useEffect(() => {
    if (result !== 'copied') return;
    const timer = window.setTimeout(() => setResult('idle'), 3000);
    return () => window.clearTimeout(timer);
  }, [result]);

  const copyExample = async () => {
    try {
      await navigator.clipboard.writeText(example);
      setResult('copied');
    } catch {
      setResult('manual');
    }
  };

  return (
    <div className="mt-5 border-l-2 border-brand-accent-500 bg-paper-alt p-4 sm:mt-7 sm:px-6 sm:py-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <h3 className="flex items-center gap-2 font-bold text-brand-ink">
          <Mail aria-hidden="true" size={20} className="shrink-0 text-brand-primary-700" />
          メールだけで相談できます
        </h3>
        <p className="text-sm leading-6 text-slate-700">面談は不要です。届いたメールにそのままご返信ください。</p>
      </div>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1 border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-brand-ink">
          <span className="block text-xs font-semibold text-slate-600">
            返信例{!sample && '（試聴した曲に合わせて変わります）'}
          </span>
          <p className="mt-1 select-all" aria-live="polite">{example}</p>
        </div>
        <button
          type="button"
          onClick={copyExample}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 bg-brand-night px-5 py-3 text-sm font-semibold text-white hover:bg-brand-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary-700"
        >
          {result === 'copied' ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
          <span aria-live="polite">{result === 'copied' ? 'コピーしました' : '返信例をコピー'}</span>
        </button>
      </div>
      {result === 'manual' && <p role="status" className="mt-2 text-sm text-brand-ink">返信例の文章を選んでコピーしてください。</p>}
    </div>
  );
};

const CompanyBgmGuide: React.FC = () => {
  const [lastSample, setLastSample] = useState<Sample | null>(null);
  return (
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
          <p className="mt-4 text-sm leading-7 text-slate-700 sm:text-base sm:leading-8">
            YouTubeの広告収益はこれまでどおり。新しい動画で専用BGMを使うと、利用実績に応じて著作権使用料も受け取れます。
          </p>
          <figure className="my-4 border-y border-slate-200 py-4">
            <figcaption className="text-sm font-bold text-brand-ink">BGMの著作権使用料の分け方</figcaption>
            <dl className="mt-2 flex items-end justify-between gap-3 text-xs font-semibold text-brand-ink sm:text-sm">
              <div className="flex flex-col-reverse sm:flex-row-reverse sm:items-baseline sm:gap-2">
                <dt>チャンネル運営者へ</dt>
                <dd className="text-3xl font-bold leading-tight text-brand-primary-700">80%</dd>
              </div>
              <div className="flex flex-col-reverse text-right sm:flex-row sm:items-baseline sm:gap-2">
                <dt>当社の運営費</dt>
                <dd className="text-xl font-bold text-brand-accent-700">20%</dd>
              </div>
            </dl>
            <div aria-hidden="true" className="mt-2 flex h-2 bg-brand-accent-300">
              <span className="w-4/5 border-r-2 border-white bg-brand-primary-700" />
            </div>
            <p className="mt-2 text-xs leading-6 text-slate-600">管理団体の手数料を引いた後の当社受取額が基準です。</p>
          </figure>
          <p className="text-sm leading-6 text-slate-700">
            制作費・利用料・月額費は無料です。チャンネルの管理権限やパスワードも不要です。
          </p>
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
        <SampleList onListen={setLastSample} />
      </div>
      <ReplyExample key={lastSample?.path ?? 'initial'} sample={lastSample} />
    </section>
  );
};

export default CompanyBgmGuide;
