import React from 'react';
import { existsSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './App';
import { BGM_ARTICLE_PATH } from './components/BgmRevenueFlow';
import { getArticleBySlug } from './utils/articles';
import { parseBlocks } from './utils/markdown';

const renderPage = (path: string) => renderToStaticMarkup(
  <MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>,
);

describe('company page BGM guide', () => {
  const company = renderPage('/company');
  const guide = company.match(/<section id="bgm"[^>]*>([\s\S]+?)<\/section>/)?.[1] ?? '';
  const copy = guide.replace(/<[^>]+>/g, '');

  it('keeps the company facts and gives email recipients a direct, unique destination', () => {
    expect(company).toContain('会社概要');
    expect(company).toContain('href="#bgm"');
    expect(company.match(/id="bgm"/g)).toHaveLength(1);
    expect(guide).toContain('BGMのご案内メールを受け取った方へ');
    expect(copy).toContain('届いたメールにそのままご返信ください');
    expect(copy).toContain('面談は不要');
    expect(guide).not.toMatch(/<form|href="mailto:|href="\/contact/);
  });

  it('distinguishes advertising revenue from the share of net royalties', () => {
    expect(copy).toContain('YouTubeの広告収益');
    expect(copy).toContain('管理団体が手数料を引いて当社に分配した著作権使用料の80%');
    expect(copy).toContain('制作費・利用料・月額費は無料');
    expect(copy).toContain('チャンネルの管理権限やパスワードも不要');
  });

  it('uses the published article’s sample order with a single idle player', () => {
    const article = getArticleBySlug('bgm-revenue-share-how-we-work')!;
    const tracks = parseBlocks(article.body).filter((block) => block.kind === 'audio');
    expect(tracks).toHaveLength(3);
    expect(guide.match(/<button /g)).toHaveLength(tracks.length);
    tracks.forEach(({ label, src }, index) => {
      expect(guide).toContain(`aria-label="${index + 1}曲目、${label}を試聴"`);
      expect(existsSync(`public${src}`)).toBe(true);
    });
    expect(guide.match(/<audio /g)).toHaveLength(1);
    expect(guide).toContain('preload="none"');
    expect(guide).not.toMatch(/<audio[^>]*(?:autoPlay|src=)/i);
  });

  it('takes readers straight to each relevant heading in the published article', () => {
    const article = renderPage(BGM_ARTICLE_PATH);
    for (const heading of ['なぜ無料でできるのか', 'お金の流れ', 'ご相談から最初の入金まで', '解約について']) {
      const id = article.match(new RegExp(`<h2 id="([^"]+)"[^>]*>${heading}</h2>`))?.[1];
      expect(id, heading).toBeTruthy();
      expect(guide).toContain(`href="${BGM_ARTICLE_PATH}#${id}"`);
    }
  });
});
