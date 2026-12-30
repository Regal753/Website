import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { BGM_ARTICLE_PATH } from './BgmRevenueFlow';
import { SHEET_CLASS } from './Sheet';

// 試聴曲「落ち着いた曲」（public/audio/samples/sample-calm.mp3）の音量を72区間で測った値。
// 曲を差し替えたら、同じ方法で測り直す。
const WAVEFORM = [
  0.42, 0.54, 0.69, 0.39, 0.76, 0.92, 0.72, 0.99, 0.59, 0.48, 0.68, 0.62, 0.54, 0.53, 0.84, 0.54, 0.54, 0.39,
  0.53, 0.63, 0.53, 0.63, 0.7, 0.56, 0.36, 0.59, 1.0, 0.74, 0.87, 0.59, 0.57, 0.86, 0.53, 0.49, 0.65, 0.56,
  0.5, 0.39, 0.44, 0.81, 0.41, 0.9, 0.76, 0.47, 0.37, 0.41, 0.86, 0.64, 0.81, 0.59, 0.45, 0.78, 0.85, 0.81,
  0.43, 0.78, 0.71, 0.54, 0.49, 0.32, 0.42, 0.51, 0.75, 0.75, 0.58, 1.0, 0.82, 0.46, 0.74, 0.55, 0.28, 0.16,
];
const SAMPLE_SECONDS = 30;

// 記事「YouTubeチャンネルにBGMを無料で提供できる理由と、80%をお支払いする仕組み」と同じ条件。
// 80%は、管理団体が手数料を差し引いて当社に分配した額に対する割合（記事の「お金の流れ」の節）
const TERMS = [
  { label: '制作費', value: '無料・月額費なし' },
  { label: 'お支払い', value: '当社が受け取る分配額の80%' },
  { label: '使える場所', value: 'YouTube・ほかのSNS' },
  { label: '解約', value: 'いつでも可能・違約金なし' },
] as const;

const formatTime = (seconds: number) => `0:${String(Math.floor(seconds)).padStart(2, '0')}`;

type Props = { placement: 'home_services' | 'service_detail' };

// BGM事業の試聴と条件。書類1枚で完結させ、置き場所を選ばないようにする
const BgmSamplePlayer: React.FC<Props> = ({ placement }) => {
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
      trackEvent('sample_play', { placement, track: 'sample-calm' });
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const progress = elapsed / SAMPLE_SECONDS;
  const termsHeadingId = React.useId();

  // 進行表・手順書と同じ書類の外枠。こちらは実際の試聴曲と実際の条件なので「架空の記入例」は付けない
  return (
    <div className={SHEET_CLASS}>
      <div className="flex items-baseline justify-between gap-4 border-b-2 border-brand-ink px-5 pb-3 pt-5 sm:px-6">
        <p id={termsHeadingId} className="text-base font-bold tracking-[0.04em] text-brand-ink">試聴と条件</p>
        <p className="shrink-0 text-xs text-slate-600">YouTubeチャンネル向けBGM</p>
      </div>

      <div className="px-5 pb-6 pt-5 sm:px-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggle}
            aria-label={isPlaying ? '試聴を止める' : '試聴する（30秒）'}
            className="flex h-11 w-11 shrink-0 items-center justify-center bg-brand-ink text-white transition-colors hover:bg-brand-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-ink"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
          </button>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-brand-ink">当社のBGM・落ち着いた曲</p>
            <p className="mt-0.5 text-xs text-slate-600">暮らし・料理・作業の動画に</p>
          </div>
          <p className="ml-auto shrink-0 text-xs tabular-nums text-slate-600">
            {formatTime(elapsed)} / {formatTime(SAMPLE_SECONDS)}
          </p>
        </div>

        <div className="mt-5 flex h-14 items-center gap-[2px] border-y border-slate-200 py-2" aria-hidden="true">
          {WAVEFORM.map((level, index) => (
            <span
              key={index}
              className={`flex-1 transition-colors ${index / WAVEFORM.length < progress ? 'bg-brand-accent-600' : 'bg-slate-300'}`}
              style={{ height: `${Math.round(level * 100)}%` }}
            />
          ))}
        </div>
        <audio ref={audioRef} src={`${import.meta.env.BASE_URL}audio/samples/sample-calm.mp3`} preload="none" />

        <table aria-labelledby={termsHeadingId} className="mt-5 w-full border-collapse text-left text-sm">
          <tbody>
            {TERMS.map((term) => (
              <tr key={term.label} className="border-b border-slate-200">
                <th scope="row" className="w-24 py-2.5 pr-4 text-xs font-semibold text-slate-600">
                  {term.label}
                </th>
                <td className="py-2.5 font-semibold leading-6 text-brand-ink">{term.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs leading-6 text-slate-600">
          実際の曲は、チャンネルに合わせて一から制作します。契約は1年の自動更新で、3,000円に届かない期は次の期に繰り越します。
        </p>
        <Link
          to="/bgm/"
          className="mt-5 flex min-h-11 items-center justify-between gap-2 bg-brand-primary-700 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-primary-800"
        >
          3曲を試聴してメールで相談する <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </Link>
        <Link
          to={BGM_ARTICLE_PATH}
          onClick={() => trackEvent('article_click', { placement: `bgm_player_${placement}`, target: 'bgm-revenue-share-how-we-work' })}
          className="mt-4 inline-flex items-center gap-2 border-b border-brand-ink pb-0.5 text-sm font-semibold text-brand-ink hover:border-brand-accent-600 hover:text-brand-accent-700"
        >
          分配額の計算・お支払い・解約後の扱いを読む <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default BgmSamplePlayer;
