---
description: Cloudflare にデプロイするリポジトリのオリジン配置や制約を確認するときに読む。
---

# Cloudflare にデプロイするリポジトリ

Workers Paid プランを前提に設計してよい。クラウド認証は Alchemy プロファイルで管理し、Bot Fight Mode は使わない。`masseater.dev` ゾーンの WAF カスタムルール・Logpush ジョブ・DNS は `masseater/masseater.dev` の `infra/cloudflare-account` だけが所有する。切り出したアプリのスタックはゾーン全体に及ぶ資源を持たない。`APP_NAME` やスタック名を変えるとリソースが作り直される。

## スタックの廃止と改名

コードを先に消すと `alchemy destroy` を回せなくなり、どのリポジトリからも更新されない Worker が本番で応答し続ける。スタックを消すときは、資源を消してからコードを消す。スタック名やステージ名を変えるときは、古い名前で残る資源も同じ変更の中で消す。

コードが先に消えていたら、masseater.dev の `task` ワークフローで、資源を `retire-worker`、共有の状態ストアに残る記録を `alchemy-state-rm` で消す。実行ログは誰でも読めるため、非公開リポジトリのスタックには使わない。

## 設計の見直し

Cloudflare 上のアプリを設計するときは、構成を決める前に Cloudflare 公式プラグイン `cloudflare@cloudflare` の次のスキルで見直す。

- `cloudflare` で、要件ごとに使う製品を選び直す。
- `workers-best-practices` で、Worker の書き方と設定を照らす。
- `durable-objects` で、複数のリクエストや利用者が触る状態をどこで調停するかを決める。

## 公開形態とオリジン配置

同じオリジン（`masseater.dev/<名前>/`）上のサイトは cookie や `localStorage`、IndexedDB、Service Worker を共有する。ログイン機能のあるアプリをパス配下に置くと、別ページの XSS から管理 API を叩かれる。passkey の登録先ドメインや MCP の認可 URL もホスト単位で紐づく。画面のない API・MCP を除く Web 画面は次の表に従って配置する。

| 種別                                       | 配置先と配信構成                                                                                                                           | 追加の決まり                                                                                                                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **ログイン機能のない公開静的ページ**       | `masseater.dev/<名前>/`（別 Worker を `routes` でゾーンに当て、Vite で事前に HTML へビルドして `main` なしの `Website.StaticSite` で配信） | Worker SSR や `runWorkerFirst`、R2 配信、CSP nonce は使わず、インラインスクリプトは Vite プラグインで外部化して `security-headers` の `STATIC_PAGE_HEADERS` を `_headers` で付ける   |
| **独自のログイン・セッションがあるアプリ** | `<名前>.masseater.dev`（独立サブドメイン）                                                                                                 | サブドメインからパス配下へ移すときは新パスの配信確認後に旧 Worker のカスタムドメインを外し、zone スタック（`Dynamic URL Redirects Write` 権限が必要）でパス・クエリ維持の 301 を張る |

### Web Analytics

`masseater.dev` とそのサブドメインのページは、ゾーンに 1 つだけ置いた `Rum.Site`（`autoInstall: true`）がまとめて記録する。宣言は `masseater/masseater.dev` の `infra/cloudflare-account` にある。Worker が返す HTML にも Cloudflare がタグを挿すため、アプリ側にタグ、トークン、解析サイトを置かない。アプリが自分のタグを入れると、Cloudflare のスクリプトは先に動いた 1 つしか送らず、ゾーンの解析からそのアプリの記録が消える。

Content Security Policy を付けるページは、`script-src` で `https://static.cloudflareinsights.com` を許す。`@r_masseater/workers-otel/security-headers` の既定値には入っている。タグは `Accept: text/html` の付いた要求への応答にだけ入るので、`curl` で有無を確かめるときはこのヘッダーを付ける。

## 権限とトークン

Cloudflare の権限やトークンの確認を持ち主に投げない（持ち主の決定）。masseater-mcp の portal にある `cloudflare` サーバーでアカウントの実状態を読み、直し方も自分で決める。権限を推測で断定して持ち主に追加を頼まない。

- このサーバーではトークン一覧の API が 403 になる。トークンの名前（権限が名前に入っている）と、そのトークンが実際に通した操作は監査ログ `/accounts/{id}/logs/audit` で見る。
- API の 10000 `Authentication error` はトークンの失効だけでなく、権限が足りないときにも返る。
- GitHub の `bootstrap` 環境の `CLOUDFLARE_API_TOKEN` は持ち主が手で管理していて、権限はコードにない。

## 全リソースの日本リージョン配置

Alchemy の静的な日本リージョン指定は `msch` が検査する。Durable Object の `get()` に渡す `locationHint: "apac-ne"` は初回作成時のみ有効で、他地域に作られた場合は別名で作り直す必要がある。

既存の D1・R2 リソースは後からリージョンを変更できないため、移すときはデータを捨てずヒント付きの新しいリソースを作ってデータを写す。件数の一致ではなく移し元の全主キー（R2 はキー）が移し先に含まれることを確かめてから切り替え、旧リソースを消す。詳細は [`move-workers-to-japan`](move-workers-to-japan.md) に書いてある。
