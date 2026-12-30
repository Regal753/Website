import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Pause, Play, Plus } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { makeBgmCounter, type CountBgm } from '../utils/bgmMetrics';
import { getArticleBySlug } from '../utils/articles';
import { markdownHeadingId, parseBlocks } from '../utils/markdown';
import { BGM_ARTICLE_PATH } from '../components/BgmRevenueFlow';
import { siteConfig } from '../site.config';
import recordStyle from '../styles/bgm-record.css?inline';

// 案内記事の掲載順がメールで受け取る曲番号。ジャケットは音源ファイル名に対応させる。
const blocks = parseBlocks(getArticleBySlug('bgm-revenue-share-how-we-work')?.body ?? '');
const samples = blocks.filter((block) => block.kind === 'audio').map(({ src, label }, index) => {
  const [title, usage] = label.replace(/）$/, '').split('（');
  const file = src.split('/').pop()!.replace('.mp3', '');
  return {
    number: index + 1,
    id: String(index + 1).padStart(2, '0'),
    path: import.meta.env.BASE_URL + src.slice(1),
    cover: import.meta.env.BASE_URL + 'images/bgm-record/' + file.replace(/^sample-/, '') + '.svg',
    file,
    title,
    label,
    usage: usage?.replace(/の動画に$/, ''),
  };
});
type Sample = (typeof samples)[number];
const bgmContact = 'support1@regalocom.net';
type ReplyProps = { sample: Sample | null; count: CountBgm };

const questions = [
  {
    label: 'なぜ無料で作れるのですか？', heading: 'なぜ無料でできるのか',
    answer: 'BGMの著作権は当社が持ち、管理団体に登録します。YouTubeから管理団体を通じて当社が受け取る著作権使用料のうち、20%で運営費をまかないます。制作費・利用料・月額費は無料です。',
  },
  {
    label: '動画の広告収益や管理権限はどうなりますか？', heading: '広告収益とチャンネルの権限',
    answer: '動画の広告収益はこれまでどおりチャンネルでお受け取りください。当社が広告収益を受け取ったり、請求したりしないことを契約書に明記しています。チャンネルの管理権限やパスワードも不要です。',
  },
  {
    label: 'どんな曲を、どの動画で使えますか？', heading: '使うときの条件',
    answer: '試聴曲は曲調の見本です。ご契約後、ご希望に合わせて専用の1曲を作り、修正にも応じます。契約期間中に新しく公開する対象動画では、BGMを聞き取れる音量で15秒以上お使いください。対象の範囲や普段の曲との併用は、契約前にご確認いただけます。',
  },
  {
    label: '80%は何を基準に計算しますか？', heading: 'お金の流れ',
    answer: '対象のBGMの利用実績に応じて、管理団体から当社に分配された著作権使用料の80%です。再生数、BGMの使い方や時期で金額は変わります。',
  },
  {
    label: '支払額はどう確認できますか？', heading: 'お支払いについて',
    answer: 'BGMを使った動画は当社で確認し、3か月ごとに一覧をお送りします。分配額の確定から7日以内に、管理団体の公式の明細をお見せします。インボイスの登録状況によって、実際の振込額は変わります。',
  },
  {
    label: '最初の振り込みはいつですか？', heading: 'ご相談から最初の入金まで',
    answer: '管理団体の集計後、四半期ごとにお支払いします。例えば1〜3月の再生分は翌年1月末のお支払いです。3,000円に届かない期は次の期に繰り越します。振込手数料は当社が負担します。',
  },
  {
    label: '解約後も公開済みの動画を残せますか？', heading: '解約について',
    answer: '公開済みの動画はBGMを入れたまま残せます。契約は1年ごとの自動更新で、いつでも違約金なしで解約できます。解約後の再生分はお支払いの対象外です。',
  },
].map(({ label, heading, answer }) => {
  const index = blocks.findIndex((block) => block.kind === 'heading' && block.text === heading);
  return { label, answer, to: index < 0 ? BGM_ARTICLE_PATH : `${BGM_ARTICLE_PATH}#${markdownHeadingId(index)}` };
});

const ReplyExample: React.FC<ReplyProps> = ({ sample, count }) => {
  const [result, setResult] = useState<'idle' | 'copied' | 'manual'>('idle');
  const text = sample ? `${sample.id}のような曲が気になります。` : 'チャンネル専用のBGMについて相談したいです。';
  const phrase = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (result !== 'copied') return;
    const timer = window.setTimeout(() => setResult('idle'), 3500);
    return () => window.clearTimeout(timer);
  }, [result]);

  useEffect(() => {
    if (result === 'manual' && phrase.current) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(phrase.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [result]);

  const copyExample = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult('copied');
      count('copy', sample?.id);
      trackEvent('bgm_reply_copy', { placement: 'bgm', track: sample?.file });
    } catch {
      setResult('manual');
    }
  };

  return (
    <section className="reply" id="reply" aria-label="メールの返信例">
      <p className="reply-sample"><span ref={phrase}>{text}</span></p>
      <button type="button" className="copy" onClick={copyExample}>
        {result === 'copied' ? <Check aria-hidden="true" size={17} /> : <Copy aria-hidden="true" size={17} />}
        <span>{result === 'copied' ? 'コピーしました' : `${sample ? sample.id + 'の' : ''}返信例をコピー`}</span>
      </button>
      <p className="feedback" role="status">
        {result === 'copied' && '元のメールへの返信にお使いください。'}
        {result === 'manual' && '返信例を選んでコピーしてください。'}
      </p>
    </section>
  );
};

const Terms: React.FC<ReplyProps> = ({ sample, count }) => {
  const subject = encodeURIComponent('YouTubeチャンネルのBGMについて');
  const request = sample
    ? `試聴曲${sample.id}「${sample.title}」のような雰囲気のBGMについて相談したいです。`
    : 'チャンネル専用のBGMについて相談したいです。';
  const body = encodeURIComponent(`${request}\n\nチャンネルURL：\n月の投稿本数と動画の長さ：\n今のBGMの使い方：`);
  return (
    <div className="wrap">
      <section className="assurance" aria-labelledby="before-consult">
        <h2 id="before-consult">ご相談の前に</h2>
        <div>
          <p><strong>動画の広告収益は、これまでどおり受け取れます。</strong> 当社から広告収益を請求しないことを契約書に明記しています。チャンネルの管理権限やパスワードをお預かりすることもありません。</p>
          <p>ご案内が届いた方は、そのメールにご返信ください。曲調や利用条件をメールで確認し、ご納得いただいてから契約書を交わします。</p>
          <a className="link" href={`mailto:${bgmContact}?subject=${subject}&body=${body}`}
            onClick={() => {
              count('compose', sample?.id);
              trackEvent('bgm_inquiry_open', { placement: 'bgm', track: sample?.file });
            }}>
            初めての方は新規メールで相談する <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <span className="bgm-address">{bgmContact}</span>
        </div>
      </section>
      <section className="terms" id="terms" aria-labelledby="bgm-terms">
        <div className="terms-intro">
          <h2 id="bgm-terms">仕組みと条件</h2>
          <figure className="share">
            <figcaption>BGMの著作権使用料の分け方</figcaption>
            <dl>
              <div><dt>チャンネル運営者へ</dt><dd>80%</dd></div>
              <div><dt>当社の運営費</dt><dd>20%</dd></div>
            </dl>
            <div className="bar" aria-hidden="true" />
            <p>管理団体の手数料を引いた後の当社受取額が基準です。</p>
          </figure>
          <Link className="link" to={BGM_ARTICLE_PATH}>仕組みと契約条件を詳しく読む <ArrowRight aria-hidden="true" size={16} /></Link>
        </div>
        <div className="questions">
          {questions.map(({ label, answer, to }) => (
            <details key={label}>
              <summary>{label}<Plus aria-hidden="true" size={18} /></summary>
              <p>{answer}<Link className="more" to={to} aria-label={`${label} 詳しい説明`}>詳しく読む</Link></p>
            </details>
          ))}
        </div>
      </section>
      <footer className="foot">
        <div className="operator">
          <strong>{siteConfig.companyProfile.legalName}</strong>
          <a href={siteConfig.verificationLinks.corporateRegistry} target="_blank" rel="noreferrer">
            法人番号 {siteConfig.companyProfile.corporateNumber}（国税庁）<ArrowUpRight aria-hidden="true" size={13} />
          </a>
        </div>
        <nav aria-label="関連ページ">
          <Link to="/company">会社情報</Link>
          <Link to="/privacy">プライバシー</Link>
          <Link to="/bgm/" aria-current="page" onClick={() => window.scrollTo(0, 0)}>BGM収益化 <ArrowUp aria-hidden="true" size={14} /></Link>
        </nav>
      </footer>
    </div>
  );
};

const BgmPage: React.FC = () => {
  const player = useRef<HTMLAudioElement>(null);
  const [count] = useState(makeBgmCounter);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState('');
  const [lastSample, setLastSample] = useState<Sample | null>(null);
  const [failed, setFailed] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const current = samples[index];
  const audible = playing === current.path;

  useEffect(() => {
    count('view');
    const audio = player.current;
    const pause = () => audio?.pause();
    const onVisibility = () => { if (document.hidden) pause(); };
    window.addEventListener('pagehide', pause);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', pause);
      document.removeEventListener('visibilitychange', onVisibility);
      pause();
    };
  }, [count]);

  const select = (next: number, browseOnly = false) => {
    const audio = player.current;
    if (!audio) return;
    const { path } = samples[next];
    const sameTrack = audio.getAttribute('src') === path && !audio.error;
    if (sameTrack && !audio.paused) {
      audio.pause();
      return;
    }
    setIndex(next);
    setFailed('');
    if (next !== index) setElapsed(0);
    // Browsing the jackets before listening should not start or download a track.
    if (browseOnly && audio.paused) return;
    if (!sameTrack) {
      setPlaying('');
      setElapsed(0);
      audio.src = path;
    } else if (audio.ended) {
      audio.currentTime = 0;
    }
    void audio.play().catch((error: Error) => {
      if (error.name !== 'AbortError' && audio.getAttribute('src') === path) setFailed(path);
    });
  };
  const step = (delta: number) => select((index + delta + samples.length) % samples.length, true);

  return (
    <article id="bgm" aria-labelledby="bgm-title" data-index={index} className={audible ? 'audible' : undefined}>
      <style>{recordStyle}</style>
      <header className="mast">
        <div className="wrap mast-row">
          <Link className="mast-logo" to="/" aria-label="Regalo トップページ">
            <img src={import.meta.env.BASE_URL + 'images/logo-80.webp'} width="39" height="39" alt="" />
            <span>Regalo</span>
          </Link>
          <nav aria-label="BGMページ内の案内">
            <a href="#terms">仕組みと条件</a>
            <a className="mast-consult" href="#reply">メールで相談 <ArrowUpRight aria-hidden="true" size={15} /></a>
          </nav>
        </div>
      </header>
      <div className="wrap edition">
        <div className="press-intro">
          <p className="eyebrow"><span aria-hidden="true" />YouTubeチャンネル向けBGM収益化</p>
          <h1 id="bgm-title">あなたの動画に、<br />一曲書き下ろします。</h1>
          <p className="pitch">
            チャンネル専用のBGMを無料で制作します。<br />
            広告収益はそのまま。当社が受け取る<br className="pitch-break" />
            著作権使用料の<strong>80<span>%</span></strong>を還元します。
          </p>
        </div>
        <figure className="album">
          <div className="pack">
            <div className="disc" aria-hidden="true">
              <div className="grooves" />
              <div className="label"><span>Regalo</span><b>{current.id}</b></div>
            </div>
            <div className="sleeve" aria-hidden="true">
              {samples.map(({ cover }, i) => (
                <img key={cover} className={`art art${i}`} width="600" height="600" alt="" src={cover} />
              ))}
              <div className="spine" />
            </div>
            <button type="button" data-disc="" onClick={() => select(index)} aria-pressed={audible}
              aria-label={`ジャケットの曲 ${current.id}「${current.title}」を${audible ? '一時停止' : '試聴'}`} />
          </div>
          <figcaption>
            <button type="button" onClick={() => step(-1)} aria-label="前の曲のジャケット"><ArrowLeft aria-hidden="true" size={20} /></button>
            <span className="album-caption" aria-live="polite"><em>{current.id}</em><span>{current.title}</span></span>
            <button type="button" onClick={() => step(1)} aria-label="次の曲のジャケット"><ArrowRight aria-hidden="true" size={20} /></button>
          </figcaption>
        </figure>
        <section className="press-list" aria-labelledby="listen-title">
          <h2 id="listen-title" className="list-head"><span>試聴する</span><span>全{samples.length}曲・各30秒</span></h2>
          <ol>
            {samples.map(({ id, number, title, label, path, usage }, i) => {
              const active = playing === path;
              const showTime = i === index && (active || elapsed > 0);
              const Icon = active ? Pause : Play;
              return (
                <li key={path}>
                  <button type="button" onClick={() => select(i)} aria-pressed={active}
                    className={i === index ? 'track current' : 'track'}
                    aria-label={`${number}曲目、${label}を${active ? '一時停止' : '試聴'}`}>
                    <span className="control"><Icon aria-hidden="true" size={14} fill="currentColor" strokeWidth={1} /></span>
                    <span className="num">{id}</span>
                    <span className="track-name">{title}</span>
                    <span className="use">{usage}</span>
                    <span className="clock time" aria-hidden="true">
                      {showTime ? `0:${String(Math.floor(elapsed)).padStart(2, '0')}` : '0:30'}
                    </span>
                    <span className="progress" aria-hidden="true" style={{ width: showTime ? `${Math.min(100, elapsed / 30 * 100)}%` : '0%' }} />
                  </button>
                  {failed === path && <p className="playback-error" role="alert">再生できませんでした。<a href={path}>音源を直接開く</a></p>}
                </li>
              );
            })}
          </ol>
          <audio
            ref={player}
            preload="none"
            onTimeUpdate={({ currentTarget }) => {
              if (currentTarget.getAttribute('src') === current.path) setElapsed(currentTarget.ended ? 0 : currentTarget.currentTime);
            }}
            onPause={() => setPlaying('')}
            onEnded={() => { setPlaying(''); setElapsed(0); }}
            onError={({ currentTarget }) => { setPlaying(''); setFailed(currentTarget.getAttribute('src') ?? ''); }}
            onPlaying={({ currentTarget }) => {
              const sample = samples.find((item) => item.path === currentTarget.getAttribute('src'));
              if (!sample || currentTarget.paused) return;
              setPlaying(sample.path);
              setLastSample(sample);
              count('listen');
              count('play', sample.id);
              trackEvent('sample_play', { placement: 'bgm', track: sample.file });
            }}
          />
        </section>
      </div>
      <div className="wrap">
        <ReplyExample key={lastSample?.path ?? 'initial'} sample={lastSample} count={count} />
      </div>
      <Terms sample={lastSample} count={count} />
    </article>
  );
};

export default BgmPage;
