import { existsSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ServiceVisual } from './components/ServiceVisuals';

const read = (relativePath: string): string =>
  readFileSync(new URL(relativePath, import.meta.url), 'utf8');

const indexHtml = read('./index.html');
const entrySource = read('./index.tsx');
const privacyHtml = read('./public/privacy.html');
const termsHtml = read('./public/terms.html');
const machoWalkerPrivacyHtml = read('./public/apps/machowalker/privacy/index.html');
const sitemap = read('./public/sitemap.xml');
const contactSource = read('./components/Contact.tsx');
const serviceDetailSource = read('./pages/ServiceDetailPage.tsx');
const homePageSource = read('./pages/HomePage.tsx');
const businessTrustSource = read('./components/BusinessTrust.tsx');
const footerSource = read('./components/Footer.tsx');
const heroSource = read('./components/Hero.tsx');
const corporateCopySource = [
  heroSource,
  read('./components/Header.tsx'),
  read('./components/Services.tsx'),
  read('./components/ServiceVisuals.tsx'),
  read('./components/DeliverableSample.tsx'),
  read('./components/BgmRevenueFlow.tsx'),
  read('./components/BgmSamplePlayer.tsx'),
  businessTrustSource,
  read('./components/Process.tsx'),
  read('./components/BusinessFAQ.tsx'),
  read('./components/News.tsx'),
  read('./components/CompanyInfo.tsx'),
  contactSource,
  footerSource,
  read('./components/LegalRedirect.tsx'),
  serviceDetailSource,
  read('./site.config.ts'),
  read('./services.catalog.ts'),
  read('./App.tsx'),
].join('\n');
const corporateFontStyles = read('./styles/corporate-font.css');
const staticFontInjector = read('./scripts/inject-static-font-styles.mjs');
const pagesWorkflow = read('./.github/workflows/pages.yml');
const cloudflareHeaders = read('./public/_headers');
const cloudflareRedirects = read('./public/_redirects');
const siteWorkerConfig = read('./infrastructure/cloudflare/site-worker/wrangler.toml');
const appSource = read('./App.tsx');
const newsSource = read('./components/News.tsx');
const siteConfigSource = read('./site.config.ts');
const routeGeneratorSource = read('./scripts/generate-spa-routes.mjs');
const processSource = read('./components/Process.tsx');

describe('site audit remediation', () => {
  it('does not block first paint on external font CSS or an unrelated image preload', () => {
    expect(indexHtml).not.toContain('fonts.googleapis.com');
    expect(indexHtml).not.toContain('fonts.gstatic.com');
    expect(indexHtml).not.toContain('rel="preload" as="image"');
    for (const html of [privacyHtml, termsHtml, machoWalkerPrivacyHtml]) {
      expect(html).not.toContain('fonts.googleapis.com');
      expect(html).not.toContain('fonts.gstatic.com');
    }
  });

  it('keeps the Vite module entry resolvable when a deployment base path is configured', () => {
    expect(indexHtml).toContain('src="/index.tsx"');
    expect(indexHtml).not.toContain('%BASE_URL%index.tsx');
  });

  it('self-hosts one corporate Japanese typeface across the SPA and legal pages', () => {
    expect(entrySource).toContain("./styles/corporate-font.css");
    expect(corporateFontStyles).toContain("font-family: 'Regalo Corporate Sans'");
    expect(corporateFontStyles).toContain('noto-sans-jp-regalo-home.woff2');
    expect(corporateFontStyles).toContain('noto-sans-jp-regalo-extra.woff2');
    expect(corporateFontStyles).toContain('font-display: swap');
    expect(corporateFontStyles).toContain('unicode-range:');
    expect(indexHtml).toContain("font-family: 'Regalo Corporate Sans'");
    expect(indexHtml).toContain('font-synthesis: none');
    expect(heroSource).toContain('corporate-display');
    expect(heroSource).not.toContain("tracking-[-0.04em]");
    for (const html of [privacyHtml, termsHtml, machoWalkerPrivacyHtml]) {
      expect(html).toContain('Regalo Corporate Sans');
      expect(html).toContain("style-src 'self' 'unsafe-inline'");
      expect(html).toContain("font-src 'self' data:");
    }
    expect(staticFontInjector).toContain("'privacy.html'");
    expect(staticFontInjector).toContain("'terms.html'");
    expect(staticFontInjector).toContain("'machowalker'");
    expect(staticFontInjector).toContain('rel="preload"');
    expect(staticFontInjector).toContain('as="font"');
  });

  it('ships browser-enforced policy metadata and legal-page favicons', () => {
    for (const html of [indexHtml, privacyHtml, termsHtml, machoWalkerPrivacyHtml]) {
      expect(html).toContain('Content-Security-Policy');
      expect(html).toContain('strict-origin-when-cross-origin');
      expect(html).toContain('rel="icon"');
    }
  });

  it('presents support examples without defensive disclaimers', () => {
    expect(serviceDetailSource).toContain('納品するもの');
    expect(serviceDetailSource).not.toContain('顧客実績ではありません');
    expect(serviceDetailSource).not.toContain('公開している改善事例');
  });

  it('keeps service images and publishes pre-contract scope information', () => {
    // 線画のイラストはやめ、トップと同じ写真の見出しの帯（PageHero）に事業の写真を敷く
    expect(serviceDetailSource).toContain('<PageHero');
    expect(serviceDetailSource).toContain('photo={sitePhotos.services[service.slug]}');
    expect(serviceDetailSource).not.toContain('サービス内容を表すイラスト');
    expect(serviceDetailSource).not.toContain('業務イメージ');
    expect(serviceDetailSource).toContain('対象となる企業');
    expect(serviceDetailSource).toContain('ご相談時に必要な情報');
    expect(serviceDetailSource).toContain('対応範囲');
    expect(serviceDetailSource).toContain('対応可能な環境');
    expect(serviceDetailSource).not.toContain('>ギャラリー</h2>');
    expect(serviceDetailSource).not.toContain('>使用技術</h2>');
  });

  it('keeps the inquiry flow estimate-first without publishing a price table', () => {
    // 見出しは頭に真鍮色の線（H2_MARK）を付けるので、閉じタグ側で確かめる
    expect(serviceDetailSource).toContain('お見積り</h2>');
    expect(serviceDetailSource).not.toContain('料金</h2>');
  });

  it('uses calm public contact copy', () => {
    expect(contactSource).not.toContain('送信できない画面');
    expect(contactSource).toContain('ご都合のよい方法をお選びください');
    expect(contactSource).toContain('最初の返信のあとで共有方法をお伝えします');
    expect(contactSource).not.toContain('メールへ直接添付してください');
  });

  it('keeps sitemap update evidence current for every canonical route', () => {
    const lastModifiedDates = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(
      (match) => match[1],
    );
    const urlCount = [...sitemap.matchAll(/<url>/g)].length;
    expect(urlCount).toBe(10);
    expect(sitemap).toContain('<loc>https://www.regalocom.net/bgm/</loc>');
    expect(lastModifiedDates).toHaveLength(urlCount);
    for (const date of lastModifiedDates) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const parsed = new Date(`${date}T00:00:00Z`);
      expect(Number.isNaN(parsed.getTime())).toBe(false);
      expect(parsed.toISOString().slice(0, 10)).toBe(date);
      expect(parsed.getTime()).toBeLessThanOrEqual(Date.now());
    }
  });

  it('publishes decision-ready corporate trust information without inventing customer proof', () => {
    expect(homePageSource).toContain('<BusinessTrust />');
    expect(homePageSource).not.toContain('<MusicRightsReview />');
    expect(businessTrustSource).toContain('会社情報');
    expect(businessTrustSource).toContain('クラウドワークスの企業インタビュー');
    expect(businessTrustSource).toContain('siteConfig.verificationLinks.mediaCoverage');
    expect(businessTrustSource).not.toContain('返信目安');
    expect(corporateCopySource).toContain('国税庁 法人番号公表サイト');
    expect(businessTrustSource).not.toMatch(/導入社数|顧客満足度|成功率|実績\s*\d+/);
    expect(footerSource).toContain('法人情報・外部確認先を見る');
    expect(footerSource).toContain('法人番号');
    expect(footerSource).toContain('電話受付 9:00-20:00');
    expect(footerSource).not.toContain('>お問い合わせ</Link>');
  });

  it('keeps service imagery and corporate trust information without duplicate proof cards', () => {
    expect(heroSource).not.toContain('主な確認内容');
    expect(heroSource).not.toContain('楽曲・権利情報と運用手順を整理');
    expect(heroSource).not.toContain('PROOF_POINTS.map');
    expect(homePageSource).toContain('<BusinessTrust />');
    expect(processSource).not.toContain('お見積り前の確認事項');
  });

  it('uses direct corporate headings and excludes vague campaign copy', () => {
    expect(corporateCopySource).toContain('会社情報');
    expect(corporateCopySource).not.toContain('法人情報と発注前の確認事項');
    expect(corporateCopySource).toContain('お渡しするもの');
    expect(corporateCopySource).not.toContain('ご相談の例');
    expect(corporateCopySource).toContain('ご相談からの流れ');

    for (const phrase of [
      'まずは、',
      '現在地',
      '稟議前',
      '止まらない運用',
      '一気通貫',
      '伴走',
      '現場で回る',
      '実務で回る',
      '相談の入口',
      '事業フェーズ',
      '最適な支援内容',
      '支援設計のサンプル',
      '京都発の実務チーム',
    ]) {
      expect(corporateCopySource).not.toContain(phrase);
    }
  });

  it('shows deliverables as labeled fictional samples, not customer proof', () => {
    const casesSource = read('./components/Services.tsx') + read('./components/ServiceVisuals.tsx');
    const sampleSource = read('./components/DeliverableSample.tsx');
    expect(casesSource).toContain('図の中身は架空の記入例です。');
    // 進行表と手順書は、それぞれ実際に描いた結果に「架空の記入例」が出て、表がその見出しで名前付けされている
    for (const slug of ['sns-management', 'workflow-automation']) {
      const html = renderToStaticMarkup(createElement(ServiceVisual, { slug }));
      expect(html, slug).toContain('架空の記入例');
      const headingId = html.match(/<figcaption id="([^"]+)"/)?.[1];
      expect(headingId, slug).toBeTruthy();
      expect(html, slug).toContain(`<table aria-labelledby="${headingId}"`);
    }
    expect(serviceDetailSource).toContain('表の中身は架空の記入例です。');
    expect(sampleSource).toContain('架空の記入例');
    expect(casesSource + sampleSource).not.toMatch(/導入社数|顧客満足度|成功率|実績\s*\d+/);
  });

  it('keeps the BGM money flow identical to the published article', () => {
    const flowSource = read('./components/BgmRevenueFlow.tsx');
    const article = read('./content/articles/bgm-revenue-share-how-we-work.md');
    // トップは会社全体の顔なので、BGMのお金の流れはBGM事業ページにだけ置く
    expect(homePageSource).not.toContain('BgmRevenueFlow');
    expect(serviceDetailSource).toContain('<BgmRevenueFlow placement="service_detail" />');
    expect(flowSource).toContain("'/articles/bgm-revenue-share-how-we-work/'");
    for (const fact of ['80%', '制作費も月額費もいただきません', '手数料を差し引', '見込み額のお約束はしていません']) {
      expect(flowSource).toContain(fact);
      expect(article).toContain(fact);
    }
    expect(flowSource).toContain('管理団体が手数料を差し引いて当社に分配した額に対する割合です');
    expect(article).toContain('管理団体が手数料を差し引いて当社に分配した額に対する割合です');
  });

  it('describes the legal entity in Organization structured data', () => {
    expect(indexHtml).toContain('"@id": "https://www.regalocom.net/#organization"');
    expect(indexHtml).toContain('"legalName": "株式会社Regalo"');
    expect(indexHtml).toContain('"foundingDate": "2024-06-10"');
    expect(indexHtml).toContain('"name": "塩田玲央"');
    expect(indexHtml).toContain('houjin-bangou.nta.go.jp');
    expect(indexHtml).toContain('crowdworks.jp/times/interview/28780/');
  });

  it('keeps legal pages aligned with the current corporate identity', () => {
    for (const html of [privacyHtml, termsHtml]) {
      expect(html).toContain('<span>株式会社Regalo</span>');
      expect(html).toContain('class="site-header"');
      expect(html).toContain('class="legal-footer"');
      expect(html).toContain('最終改定日：2026年9月28日');
      expect(html).not.toContain('京都発の実務チーム');
      expect(html).not.toMatch(/>\s*Regalo（以下「当社」）/);
    }
  });

  it('publishes service-specific social images and structured data', () => {
    expect(appSource).toContain("imagePath: `/${service.media.listImage}`");
    expect(appSource).toContain("'@type': 'Service'");
    expect(appSource).toContain("'@type': 'BreadcrumbList'");
    // 書き出すHTMLのメタ情報は App.tsx と同じ定義から作り、スクリプトに文言や画像を手書きしない
    expect(routeGeneratorSource).toContain('getRouteMeta(entry.source)');
    expect(routeGeneratorSource).toContain('getRouteStructuredData(entry.source, siteUrl)');
    expect(routeGeneratorSource).not.toMatch(/description:\s*'/);
    expect(routeGeneratorSource).not.toContain('/images/');
    expect(routeGeneratorSource).toContain('id="route-structured-data"');
  });

  it('supports optional privacy-first production analytics without a secret', () => {
    expect(pagesWorkflow).toContain('VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN');
    expect(indexHtml).toContain('https://static.cloudflareinsights.com');
  });

  it('defines production response headers for the Cloudflare static deployment', () => {
    expect(cloudflareHeaders).toContain('Strict-Transport-Security: max-age=31536000');
    expect(cloudflareHeaders).toContain('X-Content-Type-Options: nosniff');
    expect(cloudflareHeaders).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(cloudflareHeaders).toContain("frame-ancestors 'none'");
    expect(indexHtml).toContain('https://contact-api.regalocom.net');
    expect(cloudflareHeaders).toContain('https://contact-api.regalocom.net');
    expect(cloudflareHeaders).toContain('https://*.workers.dev');
  });

  it('uses permanent canonical redirects and a real HTTP 404 fallback', () => {
    expect(cloudflareRedirects).toContain('/services/rights-management /services/music-publishing/ 301');
    expect(cloudflareRedirects).toContain('/services/sns-operations /services/sns-management/ 301');
    expect(cloudflareRedirects).toContain('/services/ai-marketing-strategy /services/workflow-automation/ 301');
    expect(siteWorkerConfig).toContain('not_found_handling = "404-page"');
    // 事業一覧ページはまだないので、/services/ は空の殻を書き出さずトップへ転送する
    expect(cloudflareRedirects).toMatch(/^\/services \/ 301\r?$/m);
    expect(cloudflareRedirects).toMatch(/^\/services\/ \/ 301\r?$/m);
    expect(read('./scripts/generate-spa-routes.mjs')).not.toContain("writeEntrypoint('services/index.html'");
    expect(appSource).toContain('path="/services/rights-management" element={<Navigate to="/services/music-publishing/"');
  });

  it('publishes service-specific questions and a current factual update', () => {
    expect(serviceDetailSource).toContain('よくあるご質問');
    // 質問の一覧はトップと共通の部品（FaqList）で出す
    expect(serviceDetailSource).toContain('<FaqList items={service.faqs} />');
    expect(read('./components/BusinessFAQ.tsx')).toContain('<FaqList items={faqs} />');
    expect(siteConfigSource).toContain("date: '2026.08.15'");
    expect(siteConfigSource).toContain('発注前のFAQ、法務ページを更新');
    expect(newsSource).toContain('siteConfig.newsItems');
  });

  it('keeps the hero company-wide and puts the BGM sample in the BGM business slots', () => {
    const playerSource = read('./components/BgmSamplePlayer.tsx');
    expect(heroSource).toContain('serviceCatalog.map');
    expect(heroSource).not.toContain('BgmSamplePlayer');
    expect(heroSource).not.toContain('sample-calm');
    expect(read('./components/ServiceVisuals.tsx')).toContain('<BgmSamplePlayer placement="home_services" />');
    expect(read('./components/Services.tsx')).toContain('<ServiceVisual slug={service.slug} />');
    expect(serviceDetailSource).toContain('<BgmSamplePlayer placement="service_detail" />');
    expect(playerSource).toContain('const WAVEFORM = [');
    expect(playerSource).toContain('preload="none"');
    expect(playerSource).toContain('当社が受け取る分配額の80%');
    expect(playerSource).toContain('いつでも可能・違約金なし');
    expect(playerSource).toContain('3,000円に届かない期は次の期に繰り越します');
    expect(playerSource).toContain('BGM_ARTICLE_PATH');
    expect(read('./content/articles/bgm-revenue-share-how-we-work.md')).toContain('違約金はありません');
    // 事業の写真は site.photos.ts で一元管理する（出どころを記録した写真だけを使う）
    expect(read('./components/Services.tsx')).toContain('sitePhotos.services[service.slug]');
    expect(read('./components/Services.tsx')).not.toContain('coverVariant');
    expect(read('./site.photos.ts')).not.toMatch(/gallery|placeholders|hero-illustration/);
    // 写真はサイト内に保存したものだけを使い、外部から直接読み込まない
    expect(read('./site.photos.ts')).toContain('images/photos/');
    expect(read('./site.photos.ts')).not.toContain('`https://images.unsplash.com/${');
    for (const name of ['meeting-room', 'music-publishing', 'sns-management', 'workflow-automation']) {
      for (const width of [800, 1600]) {
        expect(existsSync(`./public/images/photos/${name}-${width}.jpg`)).toBe(true);
      }
    }
    expect(read('./components/Header.tsx')).toContain('images/logo-80.webp');
  });

  it('prerenders canonical pages into the static HTML and hydrates them', () => {
    expect(read('./package.json')).toContain('vite build --ssr entry-server.tsx --outDir dist-ssr');
    expect(read('./entry-server.tsx')).toContain('StaticRouter basename={basename}');
    expect(routeGeneratorSource).toContain('withPrerenderedBody');
    expect(routeGeneratorSource).toContain("render('/')");
    expect(entrySource).toContain('hydrateRoot');
    // 404ページから戻ったときなど、書き出したURLと違うページでは引き継がない
    expect(routeGeneratorSource).toContain('data-prerendered-path');
    expect(entrySource).toContain('matchesPrerenderedPath(rootElement)');
  });

  it('keeps small text at WCAG AA contrast on the cream palette', () => {
    const sources = ['ServiceVisuals', 'BusinessTrust', 'News', 'CompanyInfo', 'Contact', 'Footer', 'BusinessFAQ']
      .map((component) => read(`./components/${component}.tsx`))
      .concat(serviceDetailSource)
      .join('\n');
    expect(sources).not.toContain('text-slate-500');
    expect(footerSource).not.toMatch(/text-white\/(40|50)\b/);
    expect(read('./components/Header.tsx')).toContain('alt=""');
  });

  it('offers one inquiry type per service that the contact worker can route', () => {
    expect(contactSource).toContain('選択してください');
    expect(contactSource).toContain("'楽曲の権利情報・利用条件の確認について'");
    expect(contactSource).not.toContain('YouTube BGM・権利運用');
    expect(contactSource).toContain("nextFieldErrors.type = 'お問い合わせ種別を選択してください。'");
  });

  it('keeps one section-heading pattern and a small surface palette', () => {
    for (const component of ['Services', 'Process', 'BusinessFAQ', 'News']) {
      expect(read(`./components/${component}.tsx`)).toContain('<SectionHeading');
    }
    const homeSources = ['Hero', 'Services', 'ServiceVisuals', 'BgmSamplePlayer', 'BusinessTrust', 'Process', 'BusinessFAQ', 'News', 'Header', 'Footer']
      .map((component) => read(`./components/${component}.tsx`))
      .join('\n');
    expect(homeSources).not.toMatch(/bg-\[#(fbf8ee|e1e2d2|eeeee0|f3f1e7|fffde9)\]/);
    expect(homeSources).not.toContain('rounded-[28px]');
    expect(homeSources).not.toContain('blur-3xl');
    expect(indexHtml).toContain('<meta name="theme-color" content="#ffffff" />');
  });
});
