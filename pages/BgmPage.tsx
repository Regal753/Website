import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Copy, Headphones, Mail, Pause, Play } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { getArticleBySlug } from '../utils/articles';
import { markdownHeadingId, parseBlocks } from '../utils/markdown';
import { BGM_ARTICLE_PATH } from '../components/BgmRevenueFlow';
import { SHEET_CLASS } from '../components/Sheet';
import { siteConfig } from '../site.config';
import { photoAt, photoSrcSet, sitePhotos } from '../site.photos';

const photo = sitePhotos.services['music-publishing'];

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
  {
    label: 'なぜ無料で作れるのですか？', heading: 'なぜ無料でできるのか',
    answer: 'BGMの著作権は当社が持ち、管理団体に登録します。YouTubeから管理団体を通じて当社が受け取る使用料のうち、20%で運営費をまかないます。',
  },
  {
    label: '80%は何を基準に計算しますか？', heading: 'お金の流れ',
    answer: '管理団体が手数料を引いた後、対象のBGMについて当社に分配した額の80%です。広告収益はこれまでどおりチャンネルで受け取れます。使用料は再生数や使い方、時期で変わります。',
  },
  {
    label: 'いつ振り込まれますか？', heading: 'ご相談から最初の入金まで',
    answer: '四半期ごとに明細をお見せしてお支払いします。集計に時間がかかり、例えば1〜3月の再生分は翌年1月末のお支払いです。3,000円に届かない期は次の期に繰り越します。',
  },
  {
    label: '途中で解約できますか？', heading: '解約について',
    answer: '契約は1年ごとの自動更新で、いつでも違約金なしで解約できます。公開済みの動画はそのまま残せます。解約後の再生分はお支払いの対象外です。',
  },
].map(({ label, heading, answer }) => {
  const index = blocks.findIndex((block) => block.kind === 'heading' && block.text === heading);
  return { label, answer, to: index < 0 ? BGM_ARTICLE_PATH : `${BGM_ARTICLE_PATH}#${markdownHeadingId(index)}` };
});

const SampleList: React.FC<{ onListen: (sample: Sample) => void }> = ({ onListen }) => {
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState('');
  const [failed, setFailed] = useState('');
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const audio = player.current;
    return () => audio?.pause();
  }, []);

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
        <h2 className="flex items-center gap-2 font-bold">
          <Headphones aria-hidden="true" size={19} className="text-brand-accent-300" /> BGMを試聴する
        </h2>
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
          trackEvent('sample_play', { placement: 'bgm', track: src.split('/').pop()?.replace('.mp3', '') });
        }}
      />
      <p className="border-t border-slate-200 bg-paper-alt px-4 py-3 text-xs leading-6 text-slate-700 sm:px-6 sm:py-4">
        <strong className="block text-sm text-brand-ink">制作費・利用料・月額費は無料です。</strong>
        ご契約後、チャンネルに合わせて一から作曲します。
      </p>
    </div>
  );
};

const ReplyExample: React.FC<{ sample: Sample | null }> = ({ sample }) => {
  const [result, setResult] = useState<'idle' | 'copied' | 'manual'>('idle');
  const request = sample
    ? `${sample.number}曲目の「${sample.title}」に近い雰囲気のBGMを希望しています。`
    : 'チャンネル専用のBGMについて相談したいです。';
  const example = `ご案内ありがとうございます。${request}`;
  const subject = encodeURIComponent('YouTubeチャンネルのBGMについて');
  const body = encodeURIComponent(`${request}\n\nチャンネルURL：\n月の投稿本数と動画の長さ：\n今のBGMの使い方：`);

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
    <section aria-labelledby="consult-title" className="border-l-2 border-brand-accent-500 bg-paper-alt p-4 sm:px-7 sm:py-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <h2 id="consult-title" className="flex items-center gap-2 text-lg font-bold text-brand-ink sm:text-xl">
          <Mail aria-hidden="true" size={20} className="shrink-0 text-brand-primary-700" />
          メールだけで相談できます
        </h2>
        <p className="text-sm leading-6 text-slate-700">面談は不要です。ご案内が届いた方は、そのメールにご返信ください。</p>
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
      <a
        href={`mailto:${siteConfig.contactEmail}?subject=${subject}&body=${body}`}
        className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-primary-700 underline underline-offset-4 hover:text-brand-primary-800"
      >
        初めての方は新規メールで相談する <ArrowRight aria-hidden="true" size={15} />
      </a>
    </section>
  );
};

const BgmPage: React.FC = () => {
  const [lastSample, setLastSample] = useState<Sample | null>(null);
  return (
    <article id="bgm" aria-labelledby="bgm-title">
      <div className="relative isolate overflow-hidden bg-brand-night">
        <img
          src={photoAt(photo, 1600)}
          srcSet={photoSrcSet(photo)}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-night via-brand-night/90 to-brand-night/60 md:bg-gradient-to-r md:via-brand-night/85 md:to-brand-night/40" />
        <div className="mx-auto grid max-w-7xl items-center gap-7 px-4 pb-9 pt-28 sm:px-6 md:grid-cols-[1.1fr_1fr] md:gap-8 md:pb-16 md:pt-36 lg:gap-16 lg:px-8 xl:gap-24 xl:pb-20 xl:pt-40">
          <div className="text-white">
            <p className="flex items-center gap-3 text-sm font-bold tracking-[0.05em] text-brand-accent-300">
              <span aria-hidden="true" className="h-px w-7 shrink-0 bg-brand-accent-300" />
              YouTubeチャンネル向けBGM収益化
            </p>
            <h1 id="bgm-title" className="mt-4 text-[clamp(1.5rem,7.4vw,2.5rem)] font-bold leading-[1.3] md:text-[3.5vw] xl:text-5xl xl:leading-[1.3]">
              広告収益はそのまま。<br />BGMで新たな収益を。
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/90 lg:text-base lg:leading-8">
              新しい動画でチャンネル専用のBGMを使うと、利用実績に応じて著作権使用料も受け取れます。
            </p>
            <figure className="mt-5 max-w-lg border-t border-white/25 pt-4 md:mt-7">
              <figcaption className="sr-only">BGMの著作権使用料の分け方</figcaption>
              <dl className="flex items-end justify-between gap-3 text-xs font-semibold sm:text-sm">
                <div className="flex flex-col-reverse gap-1 lg:flex-row-reverse lg:items-baseline lg:gap-3">
                  <dt>チャンネル運営者へ</dt>
                  <dd className="text-4xl font-bold leading-none text-brand-accent-300 lg:text-5xl">80%</dd>
                </div>
                <div className="flex flex-col-reverse gap-1 text-right lg:flex-row lg:items-baseline lg:gap-2">
                  <dt>当社の運営費</dt>
                  <dd className="text-xl font-bold leading-none lg:text-2xl">20%</dd>
                </div>
              </dl>
              <div aria-hidden="true" className="mt-3 flex h-2 bg-white/60">
                <span className="w-4/5 border-r-2 border-brand-night bg-brand-accent-300" />
              </div>
              <p className="mt-2 text-xs leading-6 text-white/90">管理団体の手数料を引いた後の当社受取額が基準です。</p>
            </figure>
          </div>
          <SampleList onListen={setLastSample} />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-14 pt-7 sm:px-6 md:pb-20 md:pt-10 lg:px-8">
        <ReplyExample key={lastSample?.path ?? 'initial'} sample={lastSample} />
        <section className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-[1fr_2fr] lg:gap-16" aria-labelledby="bgm-terms">
          <div>
            <h2 id="bgm-terms" className="text-2xl font-bold text-brand-ink md:text-3xl">ご利用条件</h2>
            <p className="mt-4 text-sm leading-7 text-slate-700">
              契約期間中に新しく公開する動画が対象です。チャンネルの管理権限やパスワードも不要です。
            </p>
            <Link to={BGM_ARTICLE_PATH} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-primary-700 underline underline-offset-4 hover:text-brand-primary-800">
              仕組みと契約条件を詳しく読む <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
          <dl className="divide-y divide-slate-200 border-y border-slate-300">
            {questions.map(({ label, answer, to }) => (
              <div key={label} className="pb-5 pt-2">
                <dt>
                  <Link
                    to={to}
                    onClick={() => trackEvent('article_click', { placement: 'bgm', target: articleSlug, section: label })}
                    className="flex min-h-11 items-center justify-between gap-3 text-base font-bold leading-6 text-brand-ink hover:text-brand-primary-700 hover:underline"
                  >
                    {label} <ArrowRight aria-hidden="true" size={18} className="shrink-0 text-brand-accent-700" />
                  </Link>
                </dt>
                <dd className="mt-1 text-sm leading-7 text-slate-700">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </article>
  );
};

export default BgmPage;
