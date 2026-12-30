# Regalo Site Worker

GitHub Pages版と同じ`dist`をCloudflare Workers Static Assetsへ配置し、`public/_headers`の
HSTS、CSP、X-Content-Type-Options、Referrer-Policy等を実HTTPレスポンスへ適用する構成です。

```powershell
npm ci
npm run build
wrangler deploy --config infrastructure/cloudflare/site-worker/wrangler.toml
```

初回は`workers.dev`で本番相当の表示・ルート・ヘッダーを確認します。公開ドメインの切替は、
既存`www` CNAMEをCloudflareで切り替えられる状態にしてから行います。確認前に
`www.regalocom.net`のDNSを変更しないでください。

本番は、Cloudflareでプロキシ済みにした既存の`www` CNAME
（`regal753.github.io`）の手前へWorker Route `www.regalocom.net/*`を配置します。
CNAMEを削除しないため、ロールバック時はWorker Routeを外すだけでGitHub Pagesへ戻せます。

## BGM特設ページの集計

本番の `/bgm/` から同一オリジンの `POST /api/bgm-count` を呼びます。保存するのは日本時間の日付、流入区分、操作、曲番号別の件数だけです。閲覧者ID、アドレス、参照URL、IPアドレスは集計表に保存しません。計測に失敗しても試聴やメールの作成は続けられます。

* `mail` は共通リンク `?src=mail` を開いたページ、`other` はそれ以外です。送信済みの旧リンクは区別できません。`check` は疎通検査用で実績には含めません。
* 1回のページ表示につき、表示、最初の試聴、コピー成功、新規メールリンクのクリックを各1回まで、試聴開始を曲ごとに1回まで数えます。人数やメール送信数、契約数は分かりません。公開カウンターなので自動アクセスによる誤差もあり得ます。
* SQLite版Durable Objectの集計を読むには、Workerのシークレット `BGM_READ_TOKEN` に暗号学的乱数32バイトの小文字16進表記を設定します。管理用クライアントからのみ同じパスに `GET` を送り、Bearer認証を使います。未設定時は読み取り不可です。公開ビルド、リポジトリ、URLに値を含めないでください。
* Worker Routeを外すと集計が止まります。既存のDurable Objectと移行履歴を残して再デプロイしてください。
