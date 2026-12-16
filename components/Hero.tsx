import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { siteConfig } from '../site.config';
import { SectionId } from '../types';
import { trackEvent } from '../utils/analytics';

// 試聴曲「落ち着いた曲」（public/audio/samples/sample-calm.mp3）の音量を72区間で測った値。
// 曲を差し替えたら、同じ方法で測り直す。
const WAVEFORM = [
  0.42, 0.54, 0.69, 0.39, 0.76, 0.92, 0.72, 0.99, 0.59, 0.48, 0.68, 0.62, 0.54, 0.53, 0.84, 0.54, 0.54, 0.39,
  0.53, 0.63, 0.53, 0.63, 0.7, 0.56, 0.36, 0.59, 1.0, 0.74, 0.87, 0.59, 0.57, 0.86, 0.53, 0.49, 0.65, 0.56,
  0.5, 0.39, 0.44, 0.81, 0.41, 0.9, 0.76, 0.47, 0.37, 0.41, 0.86, 0.64, 0.81, 0.59, 0.45, 0.78, 0.85, 0.81,
  0.43, 0.78, 0.71, 0.54, 0.49, 0.32, 0.42, 0.51, 0.75, 0.75, 0.58, 1.0, 0.82, 0.46, 0.74, 0.55, 0.28, 0.16,
];
const SAMPLE_SECONDS = 30;

// 記事「YouTubeチャンネルにBGMを無料で提供できる理由と、80%をお支払いする仕組み」と同じ条件
const TERMS = [
  { label: '制作費', value: '無料。月額費もありません' },
  { label: 'お支払い', value: '著作権使用料の80%' },
  { label: '使える場所', value: 'YouTubeと、ほかのSNS' },
  { label: '解約', value: 'いつでも。違約金はありません' },
] as const;

const formatTime = (seconds: number) => `0:${String(Math.floor(seconds)).padStart(2, '0')}`;

const Hero: React.FC = () => {
  const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;
    const onTime = () => setElapsed(audio.currentTime);
    const onEnd = () => {
      setIsPlaying(false);
      setElapsed(0);
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      trackEvent('sample_play', { placement: 'hero', track: 'sample-calm' });
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const progress = elapsed / SAMPLE_SECONDS;

  return (
    <section id={SectionId.HOME} className="bg-brand-night pb-16 pt-28 text-white md:pb-24 md:pt-36">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 lg:px-8">
        <div>
          <h1 className="corporate-display max-w-[13em] text-[2.1rem] font-bold leading-[1.12] tracking-[-0.02em] min-[375px]:text-[2.5rem] sm:text-5xl lg:text-[3.7rem]">
            <span className="block">音楽の権利も、</span>
            <span className="block">YouTube運用も、</span>
            <span className="block">透明に。</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            {siteConfig.positioning.homepageSummary}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
            <Link
              to="/contact"
              onClick={() => trackEvent('cta_click', { placement: 'hero_primary', target: 'contact' })}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-brand-ink transition-colors hover:bg-slate-200"
            >
              お問い合わせ
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`#${SectionId.SERVICES}`}
              onClick={() => trackEvent('cta_click', { placement: 'hero_secondary', target: 'services' })}
              className="inline-block py-3 text-sm font-semibold text-white underline decoration-slate-500 underline-offset-4 transition-colors hover:decoration-white"
            >
              事業内容を見る
            </a>
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 sm:p-7">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={toggle}
              aria-label={isPlaying ? '試聴を止める' : '試聴する（30秒）'}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-brand-ink transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold">当社のBGM・落ち着いた曲</p>
              <p className="mt-0.5 text-xs text-slate-400">暮らし・料理・作業の動画に</p>
            </div>
            <p className="ml-auto shrink-0 text-xs tabular-nums text-slate-400">
              {formatTime(elapsed)} / {formatTime(SAMPLE_SECONDS)}
            </p>
          </div>

          <div className="mt-6 flex h-20 items-center gap-[3px]" aria-hidden="true">
            {WAVEFORM.map((level, index) => (
              <span
                key={index}
                className={`flex-1 rounded-full transition-colors ${
                  index / WAVEFORM.length < progress ? 'bg-brand-accent-400' : 'bg-white/30'
                }`}
                style={{ height: `${Math.round(level * 100)}%` }}
              />
            ))}
          </div>
          <audio ref={audioRef} src={asset('audio/samples/sample-calm.mp3')} preload="none" />

          <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-6 text-sm">
            {TERMS.map((term) => (
              <div key={term.label}>
                <dt className="text-xs text-slate-400">{term.label}</dt>
                <dd className="mt-1 font-semibold leading-6">{term.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-xs leading-6 text-slate-400">
            YouTubeチャンネル向けのBGMの条件です。実際の曲は、チャンネルに合わせて一から制作します。
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
