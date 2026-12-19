# Claude Code 作業指示書

Regalo公式サイト（https://www.regalocom.net）のリポジトリ。React + Vite + TypeScript で作り、ビルド時に主要ページを事前描画する。

## 進め方

- サイトのデザイン、構成、文言、実装はClaudeが自分で考えて作る。Codexへの委任は既定にしない。
- 依頼から目標・成果物・検収基準を読み取り、手段は自分で選ぶ。「続けて」を待たずに検収まで進める。基準を満たさなければ原因を調べて直し、同じ基準で確かめ直す。依頼の範囲内で見つけた修正は尋ねずに行う。
- 依頼者の判断を求めるのは、公開に関わる操作（push、PRのmerge、`wrangler deploy`）と、見た目の方向の採否だけ。どちらも、作業ツリーで仕上げた画面を見せてから求める。

## 公開の流れ

- このリポジトリは公開されている。pushした時点で誰でも内容を見られるため、push、merge、deployは依頼者の了承を得てから行う。
- 本番は Cloudflare Worker `regalo-site` が `dist` を配信している（`infrastructure/cloudflare/site-worker/wrangler.toml`）。mergeやGitHub Pagesへの反映だけでは本番は変わらない。
- 手順：作業ツリーで修正 → 画面を見せて了承 → task branchをpushしてPR → CIの合格とレビューの会話の解決 → squash merge → 最新の `origin/main` で `npm run build` → `wrangler deploy --config infrastructure/cloudflare/site-worker/wrangler.toml --message "<PR>"` → 本番でページと画像を確認。
- 戻すときは `wrangler rollback`。

## 検収

- `npm run typecheck`、`npm test`、`npm run build` が通る（CIと同じ）。
- 変更したページをブラウザで開き、スマホ幅と広い画面で崩れがなく、コンソールにエラーがないことを確かめる。
- 新しい文字を足して `font.coverage.test.ts` が落ちたら、`scripts/build-font-supplement.py` でフォントの補助分を作り直す。
- 秘密情報をコミットしない。`.env` は除外し、`.env.example` だけを置く。`dist/` にも秘密情報を入れない。

## 見た目と文言

- 紺と真鍮色、全面の写真に紺のグラデーション、事業ごとの写真の帯、英字の小見出し、四角いボタン。写真のない文字だけの版にはしない。
- AI生成画像は使わない。
- 強みを自称する見出しやキャッチは書かない。成果物の見本、お金の流れ、できないことの線引き、日付と出典で伝える。
- 会社を1つの事業に固定せず、事業ごとに分けて並べる。今はBGM事業を先に出す。トップにBGMの試聴は置かず、事業ごとの宣伝は事業の枠と事業ページに置く。
- 個人の体験談や経歴はそのまま載せず、考え方の記事にする。

## 構成の手がかり

- お問い合わせ：`components/Contact.tsx` が `https://contact-api.regalocom.net`（`infrastructure/cloudflare/contact-worker`）の稼働を確かめてからフォームを出す。止まっていればGoogleフォームとメールに切り替える。
- 会社情報と共通の文言は `site.config.ts`、事業一覧は `services.catalog.ts`、写真は `site.photos.ts`。
- 線画の原本は `design/illustrations/*.svg`。書き出しは `scripts/render-illustrations.py`。
- 事前描画は `entry-server.tsx` と `scripts/generate-spa-routes.mjs`。
