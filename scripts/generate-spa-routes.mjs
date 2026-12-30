import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const distDir = path.resolve('dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const ssrEntryPath = path.resolve('dist-ssr', 'entry-server.js');
const EMPTY_ROOT = '<div id="root"></div>';
const siteUrl = 'https://www.regalocom.net';

// 書き出すページ。タイトル・説明文・共有画像・構造化データは App.tsx の getRouteMeta と
// getRouteStructuredData から作り、ブラウザで動くときと同じ内容にする（ここで文言を書かない）。
const routeEntrypoints = [
  { path: 'bgm/index.html', source: '/bgm/' },
  { path: 'company/index.html', aliases: ['company.html'], source: '/company' },
  { path: 'contact/index.html', aliases: ['contact.html'], source: '/contact' },
  { path: 'services/sns-management/index.html', source: '/services/sns-management/' },
  { path: 'services/music-publishing/index.html', source: '/services/music-publishing/' },
  { path: 'services/workflow-automation/index.html', source: '/services/workflow-automation/' },
  // 旧URLは今の事業ページの canonical を持つ（_redirects の301で移るため本文は書き出さない）
  { path: 'services/sns-operations/index.html', source: '/services/sns-operations/' },
  { path: 'services/music-publishing-bgm/index.html', source: '/services/music-publishing-bgm/' },
  { path: 'services/bgm-production/index.html', source: '/services/bgm-production/' },
  { path: 'services/rights-management/index.html', source: '/services/rights-management/' },
  { path: 'services/ai-marketing-strategy/index.html', source: '/services/ai-marketing-strategy/' },
];

const redirectAliases = {
  // Legacy service detail URLs
  'services/sns-operations.html': '/services/sns-management/',
  'services/music-publishing-bgm.html': '/services/music-publishing/',
  'services/bgm-production.html': '/services/music-publishing/',
  'services/rights-management.html': '/services/music-publishing/',
  'services/ai-marketing-strategy.html': '/services/workflow-automation/',
  'services/workflow-automation.html': '/services/workflow-automation/',
};

const writeEntrypoint = async (relativePath, content) => {
  const absolutePath = path.join(distDir, relativePath);
  await mkdir(path.dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, content, 'utf8');
};

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const routeUrl = (canonicalPath) =>
  canonicalPath === '/' ? `${siteUrl}/` : `${siteUrl}${canonicalPath}`;

const replaceMeta = (html, attribute, value, content) => {
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${value}")[^>]*>`, 's');
  return html.replace(pattern, `<meta ${attribute}="${value}" content="${escapeHtml(content)}" />`);
};

const withRouteMeta = (html, route) => {
  const canonicalUrl = routeUrl(route.canonicalPath);

  const metaHtml = [
    (value) =>
      value.replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(route.title)}</title>`),
    (value) => replaceMeta(value, 'name', 'description', route.description),
    (value) => replaceMeta(value, 'property', 'og:url', canonicalUrl),
    (value) => replaceMeta(value, 'property', 'og:title', route.title),
    (value) => replaceMeta(value, 'property', 'og:description', route.description),
    (value) => replaceMeta(value, 'name', 'twitter:title', route.title),
    (value) => replaceMeta(value, 'name', 'twitter:description', route.description),
    (value) => route.imagePath ? replaceMeta(value, 'property', 'og:image', `${siteUrl}${route.imagePath}`) : value,
    (value) => route.imageAlt ? replaceMeta(value, 'property', 'og:image:alt', route.imageAlt) : value,
    (value) => route.imagePath ? replaceMeta(value, 'name', 'twitter:image', `${siteUrl}${route.imagePath}`) : value,
    (value) =>
      value.replace(
        /<link\b(?=[^>]*\brel="canonical")[^>]*>/s,
        `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
      ),
  ].reduce((current, transform) => transform(current), html);

  const structuredData = route.structuredData;
  if (!structuredData) return metaHtml;

  const serialized = JSON.stringify(structuredData).replace(/</g, '\\u003c');
  return metaHtml.replace(
    '</head>',
    `    <script id="route-structured-data" type="application/ld+json">${serialized}</script>\n  </head>`,
  );
};

const createRedirectHtml = (relativeTarget) => {
  const escapedTarget = escapeHtml(relativeTarget);
  const escapedCanonical = escapeHtml(routeUrl(relativeTarget));
  return `<!DOCTYPE html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Redirecting...</title>
    <meta name="robots" content="noindex,follow" />
    <link rel="canonical" href="${escapedCanonical}" />
    <meta http-equiv="refresh" content="0; url=${escapedTarget}" />
    <script>
      (function () {
        var target = new URL(${JSON.stringify(relativeTarget)}, window.location.href).toString();
        window.location.replace(target);
      })();
    </script>
  </head>
  <body>
    <p>Redirecting. If you are not redirected automatically, open <a href="${escapedTarget}">this page</a>.</p>
  </body>
</html>
`;
};

// 正規URLのページだけ本文をHTMLへ書き出す（旧URLは _redirects の301で正規URLへ移るため空のまま）
const withPrerenderedBody = (html, markup, prerenderedPath) => {
  if (!html.includes(EMPTY_ROOT)) {
    throw new Error('dist/index.html does not contain an empty #root to prerender into');
  }
  // どのURLの本文を書き出したかを残し、ブラウザ側で一致するときだけ引き継ぐ（index.tsx）
  return html.replace(
    EMPTY_ROOT,
    `<div id="root" data-prerendered-path="${escapeHtml(prerenderedPath)}">${markup}</div>`,
  );
};

const isCanonicalEntrypoint = (route) =>
  route.path === `${route.canonicalPath.replace(/^\//, '').replace(/\/$/, '')}/index.html`;

// 公開する記事の一覧ページと各記事ページ。記事が1本もなければ何も書き出さない
const createArticleEntrypoints = (articles) => {
  if (articles.length === 0) return [];
  return [
    { path: 'articles/index.html', source: '/articles/' },
    ...articles.map((article) => ({
      path: `articles/${article.slug}/index.html`,
      source: `/articles/${article.slug}/`,
      lastmod: article.updated ?? article.date,
    })),
  ];
};

// public/sitemap.xml をもとに、記事のURLを dist/sitemap.xml へ足す
const appendArticlesToSitemap = async (entrypoints) => {
  if (entrypoints.length === 0) return;
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const sitemap = await readFile(sitemapPath, 'utf8');
  const latest = entrypoints.reduce((max, route) => (route.lastmod && route.lastmod > max ? route.lastmod : max), '');
  const urls = entrypoints
    .map((route) => `  <url>\n    <loc>${escapeHtml(routeUrl(route.canonicalPath))}</loc>\n    <lastmod>${route.lastmod ?? latest}</lastmod>\n  </url>\n`)
    .join('');
  await writeFile(sitemapPath, sitemap.replace('</urlset>', `${urls}</urlset>`), 'utf8');
};

const main = async () => {
  const indexHtml = await readFile(indexHtmlPath, 'utf8');
  const { render, getArticleEntrypoints, getRouteMeta, getRouteStructuredData } = await import(
    pathToFileURL(ssrEntryPath).href
  );
  // source（サイト内のパス）から、ブラウザ側と同じメタ情報と構造化データを付ける
  const resolveRoute = (entry) => ({
    ...entry,
    ...getRouteMeta(entry.source),
    structuredData: getRouteStructuredData(entry.source, siteUrl),
  });
  const routes = routeEntrypoints.map(resolveRoute);
  const articleEntrypoints = createArticleEntrypoints(getArticleEntrypoints(siteUrl)).map(resolveRoute);

  // /services/ は事業一覧ページがないため HTML を書き出さず、_redirects の301でトップへ移す
  const homeHtml = withRouteMeta(indexHtml, resolveRoute({ source: '/' }));
  await writeFile(indexHtmlPath, withPrerenderedBody(homeHtml, render('/'), '/'), 'utf8');
  let prerenderedCount = 1;

  for (const route of routes) {
    let routeHtml = withRouteMeta(indexHtml, route);
    if (isCanonicalEntrypoint(route)) {
      routeHtml = withPrerenderedBody(routeHtml, render(route.canonicalPath), route.canonicalPath);
      prerenderedCount += 1;
    }
    await writeEntrypoint(route.path, routeHtml);

    for (const aliasPath of route.aliases ?? []) {
      await writeEntrypoint(aliasPath, routeHtml);
    }
  }

  for (const route of articleEntrypoints) {
    const routeHtml = withPrerenderedBody(withRouteMeta(indexHtml, route), render(route.canonicalPath), route.canonicalPath);
    await writeEntrypoint(route.path, routeHtml);
    prerenderedCount += 1;
  }
  await appendArticlesToSitemap(articleEntrypoints);

  for (const [aliasPath, redirectTarget] of Object.entries(redirectAliases)) {
    await writeEntrypoint(aliasPath, createRedirectHtml(redirectTarget));
  }

  const flatEntrypointCount = routeEntrypoints.reduce(
    (count, route) => count + (route.aliases?.length ?? 0),
    0,
  );
  console.info(
    `[build:routes] generated ${routeEntrypoints.length + flatEntrypointCount + articleEntrypoints.length + 1} SPA entrypoints (${prerenderedCount} prerendered, ${articleEntrypoints.length} article pages) and ${Object.keys(redirectAliases).length} redirect aliases`,
  );
};

main().catch((error) => {
  console.error('[build:routes] failed to generate SPA entrypoints');
  console.error(error);
  process.exit(1);
});

