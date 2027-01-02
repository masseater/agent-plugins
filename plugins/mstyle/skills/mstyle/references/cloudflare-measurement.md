---
description: Cloudflare Workers でトレースや Issues の測定を設定するときに読む。
---

# Cloudflare での測定

[Workers tracing](https://developers.cloudflare.com/workers/observability/traces/) は SDK なしで外向き `fetch`、KV・R2・D1、Durable Objects、他 Worker への呼び出しをスパンにする。[Workers Issues](https://developers.cloudflare.com/workers/observability/issues/) は未捕捉の例外、5xx レスポンス、エラーログを issue にまとめる。Issues は既定で無効で、有効化後のトラフィックしか残らないため最初から有効にする。plover アプリのエラーは `worker-logs` の `issues` で読む。捕捉したエラーは Effect のログに cause 付きで書き、`console.error` は足さない。構造化ログの中のスタックの文字列は Issues に検出されないので、plover の website の Worker の Issues に入るのは Worker 自身の未捕捉の例外と 5xx だけになる。

Effect のアプリには [`@r_masseater/workers-otel`](github:masseater/plover/libs/workers-otel) を入れ（`plover` アプリは組み込み済み）、Effect はすべて付属の `run` か `runner` で実行する。Effect のスパンがプラットフォーム標準のスパンと 1 本のトレースにまとまるので、トレーサーやスパン用ミドルウェアを自作しない。

Alchemy スタックではプロバイダーへ `withWorkersTracing` を渡す。トレース、`issues.enabled: true`、構造化ログが有効になり、`invocationLogs` は `false` になる。各 Worker に個別の `observability` や互換性日付を書かなければ、後から足した Worker も自動でトレースされる。`telemetry-sink` のような受信 Worker は自己ループを避けるため `traces.enabled` と `invocationLogs` を `false` にし、`issues.enabled: true` だけ残す。

フレームワークに載らない素の Worker は、Alchemy の Effect Worker として `*.worker.ts` に書き、`Cloudflare.Telemetry()` を渡す。受信 Worker では `Cloudflare.Telemetry({ enabled: false })` にする。Effect のスパンを Workers のトレースへ写すのは Alchemy の `CloudflareTracer` であり、`workers-otel` の `run` と `runner` もこれを使う。自前のトレーサーは書かない。Effect のスパンの id は Workers のスパンの id と異なるため、Workers の trace id は `cloudflare:workers` の `tracing.getActiveSpan()` から読む。Wide Event と `runWorkersAi` はこの方法で読んでいる。

## In-Isolate Tail Sampling

`workers-otel/workers-tracing/effect` と plover の Worker 実行境界は、構造化ログと子スパンをファイバー単位でメモリに溜め、リクエスト終了時に出すかを決める。

- 失敗（失敗 Cause・未捕捉例外・HTTP 4xx/5xx）、`slowThresholdMs` 超過、`workers-traces` の検証マーカー付きリクエストは全件出す。
- それ以外は `tailSampleRate`（既定 `0.01`）の確率で 1 件の Wide Event JSON として出し、選ばれなければ 0 バイトで捨てる。

## ブラウザ計装と CI でのスパン検証

ブラウザのスパンとログ（Web Vitals やクリックなど）は、OpenTelemetry Browser SDK の OTLP JSON エクスポーターからアプリ自身の Worker へ送る。Worker は `workers-otel` の `browserSpans` と `browserLogs` で受けて Workers Logs に書く。受信ルート自体はトレース対象から外す。Workers のトレースはリモートの親スパンを受け付けないため、Worker 側のリクエストスパンの `http.request.header.traceparent` 属性でブラウザのトレースと結ぶ。

CI のスパン検証には自前の sink を使わず、[`@r_masseater/workers-tracing`](github:masseater/plover/libs/workers-tracing) の `workers-traces` を各デプロイ後に回す。引数は `--request <url> --expect <span> --wait <seconds>` である。検証マーカー付きリクエストは強制的に出される。そのため `head_sampling_rate < 1` の Worker でも、届くはずのスパンが途絶えた時点でデプロイジョブを落とせる。Telemetry Query API（`POST /accounts/{account_id}/workers/observability/telemetry/query`）を直接叩くときは `view: "events"` と `parameters: { datasets: ["otel"] }` の両方が要る。

## Analytics Engine と R2 への保存の使い分け

| 用途                                                                     | 手段                                                                                                                             | 特徴                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 定型メトリクス（ルート・ステータス・所要時間・キャッシュ成否・bot 区分） | `@r_masseater/workers-otel/analytics-engine` 経由で Workers Analytics Engine（`writeDataPoint`）へ書く                           | Observability の枠を消費せず母集団 100% で集計できる（3 か月保持）                                                                                                                                                                                  |
| 全量トレース・生ログの 7 日超保持                                        | `@r_masseater/workers-otel/workers-tracing/effect` の `withTailSampling` に `tailSampleRate: 1` と、R2 へ書く `onFlush` を渡す   | リクエストごとのログとスパンの要約が 1 件の Wide Event として R2 に残る。`onFlush` は標準のログ出力と置き換わるので、直近 7 日を Telemetry Query API や plover の `worker-logs`（`tools/cloudflare-logs`）でも引くなら `onFlush` の中でログにも出す |
| 外部 OTLP バックエンドへの転送のみ                                       | [export destinations](https://developers.cloudflare.com/workers/observability/exporting-opentelemetry-data/) と `persist: false` | ダッシュボード側に控えを残さず送れる（有料の Workers プランが必要で、メトリクスはエクスポートできない）                                                                                                                                             |

## ランタイムと分析の補足

- Workers のランタイムは I/O 発生時にしかクロックを進めないため、所要時間が 0 と出るスパンがある。サービスバインディング越しや Durable Objects への呼び出しは別トレースになる。
- D1 の分析には [GraphQL Analytics API](https://developers.cloudflare.com/d1/observability/metrics-analytics/) の `d1QueriesAdaptiveGroups` でクエリごとの所要時間と読み書き行数を取る。CLI では `wrangler d1 insights`（実験的でオプションは変わりうる）。
- 実際の訪問者の体感値は Cloudflare Web Analytics で見る。
