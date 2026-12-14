import { describe, expect, it } from 'vitest';
import { getRouteMeta, getRouteStructuredData } from './App';

describe('route metadata', () => {
  it.each([
    ['/company/', '会社情報 | Regalo', '/company'],
    ['/contact/', 'お問い合わせ | Regalo', '/contact'],
    ['/privacy/', 'プライバシーポリシー | Regalo', '/privacy'],
    ['/terms/', '利用規約 | Regalo', '/terms'],
  ])('normalizes the trailing slash for %s', (path, title, canonicalPath) => {
    expect(getRouteMeta(path)).toMatchObject({ title, canonicalPath });
  });

  it('keeps canonical service paths with a trailing slash', () => {
    expect(getRouteMeta('/services/music-publishing/')).toMatchObject({
      title: '音楽出版・BGM制作 | Regalo',
      canonicalPath: '/services/music-publishing/',
      imagePath: '/images/services/music-cover.webp',
      imageWidth: 1350,
      imageHeight: 900,
    });
  });

  it.each(['/articles/', '/articles/bgm-revenue-share/'])(
    'sets the hero image dimensions for %s after leaving a service',
    (path) => {
      expect(getRouteMeta(path)).toMatchObject({
        canonicalPath: path,
        imagePath: '/images/hero.webp',
        imageWidth: 1200,
        imageHeight: 630,
      });
    },
  );

  it('publishes Service and BreadcrumbList data for canonical and legacy service paths', () => {
    for (const path of ['/services/music-publishing/', '/services/rights-management']) {
      const data = getRouteStructuredData(path);
      expect(data?.map((item) => item['@type'])).toEqual(['Service', 'BreadcrumbList']);
      expect(data?.[0]).toMatchObject({
        name: '音楽出版・BGM制作',
        url: 'https://www.regalocom.net/services/music-publishing/',
      });
    }
  });

  it('does not add service schema to non-service pages', () => {
    expect(getRouteStructuredData('/company')).toBeNull();
  });
});
