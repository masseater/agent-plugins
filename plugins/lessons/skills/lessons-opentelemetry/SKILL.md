---
name: lessons-opentelemetry
description: Effect の OTLP で一度に多くのスパンを送るとき、Rust の tracing のスパンを OpenTelemetry に載せるとき、Node.js のアドオンの中を計測するとき、送ったはずのスパンが足りないとき、Worker から別の Worker を呼ぶ画面のスパンを配備の後に確かめるときに読む。
---

# lessons-opentelemetry

## Effect の OTLP の送信側に数千件のスパンを同期で渡すと、あふれた分が黙って消える

| 項目       | 内容                                                                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 起きたこと | アドオンから受け取った 1 万件のスパンを 1 つの `for` で `tracer.span` と `end` に渡すと、受け口に 6,048 件しか届かなかった。警告は出ない。                                                                               |
| 原因       | `effect/observability` の `OtlpExporter` は待ち行列が 2,048 件までで、1,000 件ずつの送信を同時に 4 つまでしか始めない。同期の処理の間は送信が進まないので、それを超えた分を捨てる。                                      |
| 避け方     | 1,000 件ごとに `Effect.serviceOption(OtlpExporter.Flusher)` で得た `flush` を待つ。vpa-lintframe の `callAddon` は 0.13.0 からこうしている。件数を数えるテストは、本物の送信側からローカルの HTTP サーバーへ送って書く。 |
| 根拠       | <https://github.com/masseater/vpa/pull/107>                                                                                                                                                                              |

## `tracing_opentelemetry::layer()` を絞り込まずに使うと、依存クレートの debug のスパンに自分のスパンが押し出される

| 項目       | 内容                                                                                                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | wism の収集を計測すると、約 3,200 件のうち 2,019 件しか `wism.file` が届かなかった。送った量は 29.8 MB で、大半が oxc_resolver の `find_tsconfig` などだった。1 回の収集も 95〜193 ms かかった。    |
| 原因       | 絞り込みのない層は依存クレートの debug のスパンまで受け取り、送信の待ち行列をあふれさせる。                                                                                                         |
| 避け方     | `LevelFilter::INFO` を同じ subscriber に重ねる。wism では 1.2 MB に減り、3,207 件すべてが届き、1 回の収集は 34〜45 ms になった。vpa-lintframe の `telemetry` は 0.13.0 から info 以上だけを集める。 |
| 根拠       | <https://github.com/masseater/vpa/pull/107>                                                                                                                                                         |

## Worker が別の Worker を呼ぶときに確認用の印を渡さないと、`workers-traces --expect` は呼ばれた側のスパンを見つけられない

| 項目       | 内容                                                                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 画面を描く Worker が binding で別の Worker に問い合わせる形へ替えると、`workers-traces` がその問い合わせ先のスパンを待ち続ける。                               |
| 原因       | `workers-traces --request` が読むのは、要求のヘッダー `x-trace-verify` の印が付いたログだけで、RPC の呼び出しにはヘッダーが付かない。                          |
| 避け方     | `@r_masseater/workers-otel/workers-tracing/effect` の `verifyMarkerIn` で印を取り出し、cookie と同じように呼び出しの引数で渡す。呼ばれた側はその印を記録する。 |
| 根拠       | <https://github.com/masseater/mirucord/blob/main/apps/site/src/dashboard-api/ask-dashboard.server.ts>                                                          |
