---
name: lessons-msch
description: msch や vp run verify で push が止められたとき、公開パッケージの export を足して使う側も変えるとき、Workers の OpenTelemetry が依存するライブラリの Vitest を設定するとき、クラウドセッションで msch publish を動かすときに読む。
---

# lessons-msch

## pre-push の verify はコミットではなく作業ツリーを検査する

| 項目       | 内容                                                                       |
| ---------- | -------------------------------------------------------------------------- |
| 起きたこと | コミットしていない作業途中の変更が原因で push が止められた。               |
| 原因       | pre-push の `vp run verify` は作業ツリーにあるファイルをそのまま検査する。 |
| 避け方     | 作業途中の変更を `git stash push -u` で退けてから push する。              |
| 根拠       | masseater.dev での作業。                                                   |

## `pnpm update` のあと verify が「Failed to find executable dotnet」や unlinked-tool で落ちる

| 項目       | 内容                                                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 依存を更新したあと、verify が `Failed to find executable dotnet` や msch の unlinked-tool で落ちた。                         |
| 原因       | `vite.config.ts` の `tools` が `node_modules/.bin` に張るリンク（dotnet・otelcol・weaver）を、prepare を飛ばした更新が消す。 |
| 避け方     | `vp exec msch --prepare` でリンクを張り直す。                                                                                |
| 根拠       | masseater.dev での作業。                                                                                                     |

## 新しい公開 export と、それを使う側の変更を同じ PR に入れると compat が落ちる

| 項目       | 内容                                                                                     |
| ---------- | ---------------------------------------------------------------------------------------- |
| 起きたこと | 公開パッケージに export を足し、同じ PR で別パッケージから使うと compat の検査が落ちた。 |
| 原因       | 使う側は公開済みの版と組み合わせて検査される。                                           |
| 避け方     | 公開する PR と使う側を変える PR の 2 段に分ける。                                        |
| 根拠       | https://github.com/masseater/masseater.dev/pull/2417                                     |

## workers-otel が依存するライブラリの Vitest に otlp() を入れると、main の verify が落ちる

| 項目       | 内容                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| 起きたこと | quinvaro の Vitest に `otlp()` を入れると test タスクが循環し、main の verify が落ちた。                  |
| 原因       | `otlp()` は workers-otel を使うため、workers-otel が依存するライブラリ（quinvaro・node-repo）と循環する。 |
| 避け方     | workers-otel が依存するライブラリの Vitest には `otlp()` を入れない。                                     |
| 根拠       | https://github.com/masseater/ecosystems/pull/683                                                          |

## クラウドセッションで `msch publish dispatch` が GraphQL の拒否で落ちる

| 項目       | 内容                                                                                    |
| ---------- | --------------------------------------------------------------------------------------- |
| 起きたこと | `msch publish dispatch` が中で呼ぶ `gh repo view` が落ちた。                            |
| 原因       | クラウドセッションの GitHub 接続は GraphQL を通さず、`gh repo view` は GraphQL を使う。 |
| 避け方     | `GITHUB_REPOSITORY=<owner>/<repo>` を付けて走らせる。                                   |
| 根拠       | クラウドセッションで確認した。                                                          |
