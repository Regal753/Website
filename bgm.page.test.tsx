import React from 'react';
import { existsSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes, getRouteMeta } from './App';
import { BGM_ARTICLE_PATH } from './components/BgmRevenueFlow';
import { getArticleBySlug } from './utils/articles';
import { parseBlocks } from './utils/markdown';

const renderPage = (path: string) => renderToStaticMarkup(
  <MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>,
);

describe('standalone YouTube BGM page', () => {
  const company = renderPage('/company');
  const page = renderPage('/bgm/');
  const guide = page.match(/<article id="bgm"[^>]*>([\s\S]+?)<\/article>/)?.[1] ?? '';

  it('leaves only the usual site navigation to BGM on the company page', () => {
    expect(company).toContain('会社概要');
    const main = company.match(/<main[^>]*>([\s\S]+?)<\/main>/)?.[1];
    expect(main).toContain('会社情報');
    expect(main).not.toMatch(/id="bgm"|href="[^"]*bgm[/"]|BGMのご案内|<audio|返信例|80%/);
  });

  it('has its own canonical route, title, navigation and share image', () => {
    expect(getRouteMeta('/bgm')).toEqual(getRouteMeta('/bgm/'));
    const meta = getRouteMeta('/bgm/');
    expect(meta.canonicalPath).toBe('/bgm/');
    expect(meta.title).toContain('BGM収益化');
    expect(existsSync('public' + meta.imagePath)).toBe(true);
    expect(page.match(/<h1[ >]/g)).toHaveLength(1);
    const activeLinks = Array.from(page.matchAll(/<a [^>]*aria-current="page"[^>]*>/g), ([tag]) => tag);
    expect(activeLinks).toHaveLength(1);
    for (const tag of activeLinks) expect(tag).toContain('href="/bgm/"');
    expect(guide).toMatch(/<header[\s\S]*?href="\/"[\s\S]*?href="#terms"[\s\S]*?href="#reply"/);
    expect(page).toMatch(/<footer[\s\S]*href="\/bgm\/"/);
    expect(guide).not.toContain('会社概要');
    for (const path of ['/', '/services/music-publishing/']) {
      expect(renderPage(path)).toMatch(/<a [^>]*href="\/bgm\/"[^>]*>3曲を試聴してメールで相談する/);
    }
  });

  it('lets recipients reply and new visitors start an email', () => {
    expect(guide).toContain('YouTubeチャンネル向けBGM収益化');
    expect(guide).toContain('そのメールにご返信ください');
    expect(guide).toContain('id="reply" aria-label="メールの返信例"');
    expect(guide).not.toMatch(/<form|href="\/contact/);
    const email = guide.match(/href="(mailto:[^"]+)"/)?.[1];
    expect(email).toBeTruthy();
    const url = new URL(email!.replaceAll('&amp;', '&'));
    expect(url.pathname).toBe('support1@regalocom.net');
    expect(guide).toContain('>support1@regalocom.net</span>');
    expect(guide).toContain('聞き取れる音量で15秒以上');
    expect(guide).toContain('インボイスの登録状況によって、実際の振込額は変わります。');
    expect(url.searchParams.get('body')).toContain('チャンネルURL');
    expect(url.searchParams.get('body')).not.toContain('ご案内ありがとうございます');
  });

  it('distinguishes advertising revenue from the share of net royalties', () => {
    expect(guide).toContain('広告収益はそのまま');
    expect(guide).toContain('利用実績に応じて');
    expect(guide).toContain('BGMの著作権使用料の分け方');
    expect(guide).toMatch(/<dt>チャンネル運営者へ<\/dt><dd[^>]*>80%<\/dd>/);
    expect(guide).toMatch(/<dt>当社の運営費<\/dt><dd[^>]*>20%<\/dd>/);
    expect(guide).toContain('管理団体の手数料を引いた後の当社受取額が基準です');
    expect(guide).toContain('制作費・利用料・月額費は無料');
    expect(guide).toContain('チャンネルの管理権限やパスワードも不要');
    expect(guide).toContain('翌年1月末');
    expect(guide).toContain('3,000円に届かない期は次の期に繰り越します');
    expect(guide).toContain('解約後の再生分はお支払いの対象外');
  });

  it('offers a copyable inquiry without assuming a track choice or a contract', () => {
    expect(guide).toContain('返信例をコピー');
    expect(guide).toContain('チャンネル専用のBGMについて相談したいです');
    expect(guide).not.toMatch(/\d曲目の「/);
    expect(guide).not.toContain('type="submit"');
  });

  it('keeps the record design and its navigation local to the BGM route', () => {
    expect(guide).toContain('あなたの動画に、');
    expect(guide).toContain('一曲書き下ろします。');
    expect(guide).toContain('class="sleeve"');
    for (const path of ['/', '/company', '/contact', '/services/music-publishing/', BGM_ARTICLE_PATH]) {
      const other = renderPage(path);
      expect(other).not.toMatch(/images\/bgm-record|一曲書き下ろします|bgm-disc-turn/);
      expect(other).toMatch(/<header[\s\S]*?href="\/bgm\/"[\s\S]*?<\/header>/);
      expect(other).toMatch(/<footer[\s\S]*?href="\/bgm\/"/);
    }
  });

  it('explains how to verify the offer before making any commitment', () => {
    expect(guide.indexOf('class="press-list"')).toBeLessThan(guide.indexOf('id="reply"'));
    expect(guide.indexOf('id="reply"')).toBeLessThan(guide.indexOf('id="terms"'));
    expect(guide).not.toMatch(/気になる曲の番号をご返信ください|面談は不要|ご返信だけで契約は成立しません|consult-title/);
    expect(guide).toContain('当社から広告収益を請求しないことを契約書に明記');
    expect(guide).toContain('管理団体の公式の明細');
    expect(guide).toContain('再生数、BGMの使い方や時期で金額は変わります。');
    expect(guide).not.toContain('金額の保証はありません');
    expect(guide).toContain('href="/company"');
    expect(guide).toContain('https://www.houjin-bangou.nta.go.jp/henkorireki-johoto.html?selHouzinNo=4130001077277');
    expect(guide.match(/<details>/g)).toHaveLength(7);
  });

  it('only allows record rotation when the user accepts motion', () => {
    const css = readFileSync(new URL('./styles/bgm-record.css', import.meta.url), 'utf8');
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{\s*#bgm\.audible \.label\s*\{\s*animation:\s*bgm-disc-turn/);
    expect(css.match(/animation:\s*bgm-disc-turn/g)).toHaveLength(1);
  });

  it('uses the published article’s sample order with a single idle player', () => {
    const article = getArticleBySlug('bgm-revenue-share-how-we-work')!;
    const tracks = parseBlocks(article.body).filter((block) => block.kind === 'audio');
    expect(tracks).toHaveLength(3);
    expect(guide.match(/<button [^>]*aria-label="\d+曲目、/g)).toHaveLength(tracks.length);
    tracks.forEach(({ label, src }, index) => {
      expect(guide).toContain(`aria-label="${index + 1}曲目、${label}を試聴"`);
      expect(existsSync(`public${src}`)).toBe(true);
      const cover = src.replace('/audio/samples/sample-', '/images/bgm-record/').replace('.mp3', '.svg');
      expect(guide).toContain(`src="${cover}"`);
      expect(existsSync(`public${cover}`)).toBe(true);
      expect(guide).toContain(`class="num">0${index + 1}<`);
    });
    expect(guide.match(/<audio /g)).toHaveLength(1);
    expect(guide).toContain('preload="none"');
    expect(guide).not.toMatch(/<audio[^>]*(?:autoPlay|src=)/i);
  });

  it('takes readers straight to each relevant heading in the published article', () => {
    const article = renderPage(BGM_ARTICLE_PATH);
    for (const heading of ['なぜ無料でできるのか', '広告収益とチャンネルの権限', '使うときの条件', 'お金の流れ', 'お支払いについて', 'ご相談から最初の入金まで', '解約について']) {
      const id = article.match(new RegExp(`<h2 id="([^"]+)"[^>]*>${heading}</h2>`))?.[1];
      expect(id, heading).toBeTruthy();
      expect(guide).toContain(`href="${BGM_ARTICLE_PATH}#${id}"`);
    }
  });
});
