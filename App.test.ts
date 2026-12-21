import { existsSync } from 'node:fs';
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
      imagePath: '/images/og/music-publishing.jpg',
    });
  });

  it('points every page at a social image that exists', () => {
    const paths = [
      '/',
      '/company',
      '/contact',
      '/privacy',
      '/terms',
      '/articles/',
      '/services/music-publishing/',
      '/services/sns-management/',
      '/services/workflow-automation/',
      '/nonexistent-page',
    ];
    for (const path of paths) {
      const { imagePath } = getRouteMeta(path);
      expect(imagePath).toMatch(/^\/images\/og\/[a-z-]+\.jpg$/);
      expect(existsSync(`./public${imagePath}`)).toBe(true);
    }
  });

  it('lists the music business first in the contact description', () => {
    expect(getRouteMeta('/contact').description.startsWith('音楽出版・BGM制作')).toBe(true);
  });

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

  it('keeps unknown pages out of search results', () => {
    expect(getRouteMeta('/services/')).toMatchObject({ noindex: true });
    expect(getRouteMeta('/nonexistent-page')).toMatchObject({ noindex: true });
    for (const path of ['/', '/company', '/contact', '/services/music-publishing/']) {
      expect(getRouteMeta(path).noindex).toBeFalsy();
    }
  });

  it('does not add service schema to non-service pages', () => {
    expect(getRouteStructuredData('/company')).toBeNull();
  });
});
