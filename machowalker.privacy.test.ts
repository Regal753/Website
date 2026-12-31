import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const privacyPage = readFileSync(
  new URL('./public/apps/machowalker/privacy/index.html', import.meta.url),
  'utf8',
);

describe('MachoWalker app privacy page', () => {
  it('uses the stable canonical App Store URL', () => {
    expect(privacyPage).toContain(
      '<link rel="canonical" href="https://www.regalocom.net/apps/machowalker/privacy/" />',
    );
  });

  it('states the current local-only data behavior and support contact', () => {
    expect(privacyPage).toContain('当社または第三者のサーバーへ送信しません');
    expect(privacyPage).toContain('利用者情報を収集しません');
    expect(privacyPage).toContain('contact@regalocom.net');
    expect(privacyPage).toContain('Motion &amp; Fitness');
    expect(privacyPage).toContain('Appleの共有シート');
    expect(privacyPage).toContain('「号外をシェア」を選んだ場合に限り');
    expect(privacyPage).toContain('歩数、日付、端末識別子は含みません');
    expect(privacyPage).not.toContain('完成歩数');
    expect(privacyPage).toContain('本アプリが自動的に送信することはありません');
  });
});
