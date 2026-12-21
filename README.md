# Regalo Website (React + Vite)

Regalo のコーポレートサイトです。  
React + Vite + TypeScript で構成されています。

## 開発

```bash
npm ci
npm run dev
```

## ビルド

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

## ルーティングと配信

- `BrowserRouter` を利用
- 主要ページと記事は、ビルド時に事前描画したHTMLを `dist` に書き出す（`scripts/generate-spa-routes.mjs`）
- 本番は Cloudflare Workers の静的配信（`infrastructure/cloudflare/site-worker`）で `dist` を配信する
- 応答ヘッダーは `public/_headers`、旧URLの転送は `public/_redirects` で設定する
- 見つからないURLには `public/404.html` を返す

## 問い合わせフォーム

フロントは、`VITE_CONTACT_ENDPOINT` が設定され、GET health check が
`{"ok":true,"accepting":true}` を返す場合だけサイト内フォームを表示します。
未設定・タイムアウト・異常応答の場合は、壊れた入力欄を表示せず、確認済みのGoogleフォームと
入力内容を引き継ぐメール導線を表示します。第三者サービスへ自動送信はしません。

`.env` 例:

```env
VITE_CONTACT_ENDPOINT=https://contact-api.regalocom.net
VITE_SITE_URL=https://www.regalocom.net
```

本番のCloudflare Workerは`https://contact-api.regalocom.net`で公開しています。
フロントはこのURLのhealth checkに成功した場合だけサイト内フォームを表示し、異常時は
Googleフォームとメールの明示導線へ切り替わるため、問い合わせ導線は停止しません。

Cloudflare Worker 版の実装とセットアップは以下:

- `infrastructure/cloudflare/contact-worker/README.md`

## アクセス解析

Cloudflare Web AnalyticsのサイトトークンをGitHub Actions repository variable
`VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN`へ設定した場合だけ、公式beaconを読み込みます。
未設定時は外部解析スクリプトを読み込まず、表示や問い合わせ導線にも影響しません。
このbeaconはSPAのページ遷移と実利用時の表示性能を計測します。フォームの入力値はイベントへ渡しません。
