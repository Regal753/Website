export type CountBgm = (action: 'view' | 'listen' | 'play' | 'copy' | 'compose', track?: string) => void;

// One set per mounted page. Never persist a visitor ID or send a URL, title, or reply text.
export function makeBgmCounter(): CountBgm {
  const seen = new Set<string>();
  return (action, track = '00') => {
    try {
      if (window.location.origin !== 'https://www.regalocom.net' ||
          navigator.doNotTrack === '1' ||
          (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
      const key = action === 'play' ? action + track : action;
      if (seen.has(key)) return;
      const source = new URLSearchParams(window.location.search).get('src') === 'mail' ? 'mail' : 'other';
      seen.add(key);
      void fetch('/api/bgm-count', {
        method: 'POST', credentials: 'omit', referrerPolicy: 'origin', keepalive: true,
        mode: 'same-origin', redirect: 'error', cache: 'no-store',
        headers: { 'Content-Type': 'text/plain', 'X-Bgm-Count': '1' },
        body: [source, action, track].join('.'),
      }).catch(() => {});
    } catch {
      // Measurement is optional, even when the browser disables storage or requests.
    }
  };
}
