---
name: lessons-msch
description: msch や vp run verify で push が止められたとき、検査がまとめて「Bus error」や「Linting could not start」で落ちたとき、msch の指摘で Effect.fn の名前を消すとき、公開パッケージの export を足して使う側も変えるとき、Workers の OpenTelemetry が依存するライブラリの Vitest を設定するとき、クラウドセッションで msch publish を動かすとき、パッケージの依存の向き先を npm と workspace の間で変えたあとにテストを流すとき、`lapse()` を使うリポジトリが CI でだけ落ちるとき、ベンチや計測のスクリプトをリポジトリに置こうとするときに読む。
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
| 根拠       | <https://github.com/masseater/masseater.dev/pull/2417>                                   |

## workers-otel が依存するライブラリの Vitest に otlp() を入れると、main の verify が落ちる

| 項目       | 内容                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| 起きたこと | quinvaro の Vitest に `otlp()` を入れると test タスクが循環し、main の verify が落ちた。                  |
| 原因       | `otlp()` は workers-otel を使うため、workers-otel が依存するライブラリ（quinvaro・node-repo）と循環する。 |
| 避け方     | workers-otel が依存するライブラリの Vitest には `otlp()` を入れない。                                     |
| 根拠       | <https://github.com/masseater/ecosystems/pull/683>                                                        |

## クラウドセッションで `msch publish dispatch` が GraphQL の拒否で落ちる

| 項目       | 内容                                                                                    |
| ---------- | --------------------------------------------------------------------------------------- |
| 起きたこと | `msch publish dispatch` が中で呼ぶ `gh repo view` が落ちた。                            |
| 原因       | クラウドセッションの GitHub 接続は GraphQL を通さず、`gh repo view` は GraphQL を使う。 |
| 避け方     | `GITHUB_REPOSITORY=<owner>/<repo>` を付けて走らせる。                                   |
| 根拠       | クラウドセッションで確認した。                                                          |

## msch の指摘で `Effect.fn` の名前を消すと、effect にパッチの無いリポジトリではスパンが消える

| 項目       | 内容                                                                                                                                                                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | mirucord の本番で、関数ごとのスパンが 2 日間 1 本も記録されていなかった。検査もテストも通っていた。                                                                                                                                     |
| 原因       | msch の `effect-fn-unnamed` は、スパンには関数の名前が付くという理由で、`Effect.fn` に名前を渡すことを禁じる。関数の名前を付けているのは effect へのパッチで、パッチの無い effect は、名前を渡さない `Effect.fn` のスパンを記録しない。 |
| 避け方     | 名前を消す前に、リポジトリの `pnpm-workspace.yaml` に effect のパッチがあるかを確かめる。無ければ masseater/masseater.dev の `patches/effect.patch` を写し、スパンの名前を確かめるテストを足す。                                        |
| 根拠       | <https://github.com/masseater/mirucord/pull/1076> 、<https://github.com/masseater/masseater.dev/issues/2678>                                                                                                                            |

## ディスクの空きが足りないと、`vp run verify` の検査がまとめて「Bus error」で落ちる

| 項目       | 内容                                                                                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | クラウドセッションの plover で、`attw` と 10 個を超える `check` が「Linting could not start」と「Bus error」で落ち、push が止まった。同じ `check` を 1 つだけ流すと通った。                                                     |
| 原因       | ディスクの空きが無くなっていた。`compat` の検査は、公開パッケージごとに仮のプロジェクトを `/tmp` に作る。plover では 4 つ同時に作られ、合わせて約 7 GB になる。途中で落ちた検査の分は消えずに残り、次に流すときの空きも減らす。 |
| 避け方     | 「Bus error」が出たら、コードを疑う前に `df -h /` で空きを見る。落ちた検査が残した `/tmp/??????/consumer` のあるディレクトリと、作り直せる `target` と `node_modules/.vite` を消し、10 GB 空けてから流し直す。                  |
| 根拠       | クラウドセッションで確認した。                                                                                                                                                                                                  |

## ベンチや計測のスクリプトをリポジトリに置くと、msch が置き場所で弾く

| 項目       | 内容                                                                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 起きたこと | vpa-lintframe の Rust 版と Blood 版を比べるベンチを `bench/` に置くと `structure/placement` で、`src/` に置くと `allowed-src-files` と `no-test-only-internal-modules` で verify が落ちた。                  |
| 原因       | msch は TypeScript のモジュールを `src/` の中にだけ置かせ、`src/` の中にはテストかテストから以外も使われるモジュールしか置かせない。                                                                         |
| 避け方     | 計測のスクリプトはリポジトリの外（claude.ai Project のプロジェクトファイルなど）に置き、計測の条件、コマンド、結果はコミットメッセージと PR に書く。リポジトリに残すのは、出力の一致を確かめるテストにする。 |
| 根拠       | <https://github.com/masseater/vpa/pull/93>                                                                                                                                                                   |

## 依存を npm から workspace へ変えても、`vp test run --since-last-run` はそれを使うテストを選ばない

| 項目       | 内容                                                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 8 つのパッケージの依存を npm の版から `workspace:*` へ変えたあとに流すと、`related to 0 changed files` と出て、前に落ちたテストだけが動いた。 |
| 原因       | 変わったのが `package.json` とロックファイルだけで、テストが読み込むソースとしては数えられなかった（推測）。                                  |
| 避け方     | 依存の向き先を変えたときは、絞り込まずに `vp test run` を流す。                                                                               |
| 根拠       | <https://github.com/masseater/plover/pull/112> の作業。                                                                                       |

## `@r_masseater/workers-otel` 0.23 以前の `lapse()` は、OpenTelemetry の SDK が無いと CI でだけ落ちる

| 項目       | 内容                                                                                                                                                                                                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 起きたこと | 手元の `vp install`、テスト、push 前の verify は通り、CI だけが `Failed to import custom OpenTelemetry SDK script` で落ちた。ecosystems では依存を workspace から npm の版へ替えたときに、kiridashi では新しいリポジトリの最初の `vp install`（prepare の `vp test list`）で起きた。                                                 |
| 原因       | 0.23 以前の `lapse()` は `OTEL_EXPORTER_OTLP_ENDPOINT` があるときだけ SDK を読み込み、手元にはその変数がない。SDK は省略できる peer なので、使う側が入れないと見つからない。                                                                                                                                                         |
| 避け方     | `lapse()` を SDK なしで動くように変えた版（0.23.3 の次に出る版）へ上げ、`@opentelemetry/sdk-node` と `@opentelemetry/exporter-trace-otlp-http` を外す。上げられない間は `lapse()` を書いた `vite.config.ts` と同じ場所の devDependencies に 2 つを入れ、`OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318 vp test run` で確かめる。 |
| 根拠       | <https://github.com/masseater/ecosystems/pull/984> 、<https://github.com/masseater/kiridashi/pull/4> 、<https://github.com/masseater/plover/pull/261>                                                                                                                                                                                |
