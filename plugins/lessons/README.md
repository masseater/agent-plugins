# lessons

作業中に AI が見つけた失敗事例と経緯を、AI 自身が書き溜めるプラグインである。`/plugin install lessons@masseater` で導入する。

失敗事例は持ち主の決定事項ではなく AI が観測した事実なので、AI が書いて持ち主のレビューを待たずに main へ入れる。原則（mstyle-principles の `principle-` で始まるスキル）は、持ち主が `/do-principle enable` で編集を許可したセッションで持ち主と AI が一緒に書くときだけ変更する。失敗事例が原則と食い違うときは、原則を変えずにここへ記録する。

## スキル

<!-- skills:generated -->

| 呼び出し                            | 使う場面                                                                                                                                                                                                                                                                                                                                          | 本体のスキル |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `/lessons:lessons-fallow`           | fallow の refactoring-target や unused-class-member、security の所見で push が止められたとき、マージ済みのブランチ名でまた push するとき、fallow similar-code を走らせるときに読む。                                                                                                                                                              |              |
| `/lessons:lessons-github`           | GitHub の PR をマージするとき、gh api で PR を操作するとき、クラウドセッションの自動判定で GitHub の操作が止められたとき、main に入れる前の変更を GitHub Actions で確かめたいとき、公開リポジトリのコードやコミット、PR で非公開リポジトリに触れるときに読む。                                                                                    |              |
| `/lessons:lessons-msch`             | msch や vp run verify で push が止められたとき、検査がまとめて「Bus error」や「Linting could not start」で落ちたとき、msch の指摘で Effect.fn の名前を消すとき、公開パッケージの export を足して使う側も変えるとき、Workers の OpenTelemetry が依存するライブラリの Vitest を設定するとき、クラウドセッションで msch publish を動かすときに読む。 |              |
| `/lessons:lessons-playwright`       | Playwright でページの切り替えの動き（view transition）を確かめるとき、リクエストを止めたり差し替えたりしながらサイトを点検するとき、ページを離れるときに送る計測やビーコンが届くかを確かめるときに読む。                                                                                                                                          |              |
| `/lessons:lessons-plugin-hooks`     | このマーケットプレイスのプラグインの PreToolUse フックに Bash やファイル操作を止められたとき、止められない読み取りコマンドを書くとき、ガード用フックを書くとき、フックが依存の import で落ちたとき、hooks.json にコマンドフックを足すとき、クラウドセッションでフックの出力が届かないときに読む。                                                 |              |
| `/lessons:lessons-pnpm`             | pnpm-workspace.yaml の Cargo 連携や configDependencies を設定するとき、Cargo のパス依存を node_modules の中へ向けるとき、Rust クレート同梱のパッケージを扱うとき、新規クローンで初回インストールするときに読む。                                                                                                                                  |              |
| `/lessons:lessons-renovate`         | Renovate のプリセットを書くとき、renovate.json の継承設定（extends）にプリセットを足すとき、gitIgnoredAuthors などの配列設定をプリセットとリポジトリの両方に書くとき、Renovate の PR が時間の枠の中で出ないとき、更新の PR で Cargo.lock や pnpm-lock.yaml が古いまま検査が落ちるとき、patchedDependencies の鍵を書くときに読む。                 |              |
| `/lessons:lessons-repository-split` | ツールやアプリを別のリポジトリへ切り出すとき、切り出したものを元のリポジトリへ戻すか判断するときに読む。                                                                                                                                                                                                                                          |              |
| `/lessons:record-lesson`            | 作業中に想定外の失敗に遭ったとき、ツールやサービスが想定と違う動きをして時間を失ったとき、同じ失敗を繰り返しそうになったとき、判断の経緯を次のセッションに残したいとき、原則と食い違う事例に出会ったときに使う。                                                                                                                                  |              |

<!-- /skills:generated -->
