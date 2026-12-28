# sarashina-equipment

無償ベータ版の Sarashina API（`https://api.sarashina.ai`）単体で完結し、翻訳・関連コード自動注入・検索リランキング・図表読解・公開前の安全性検査・用語バイアス付き文字起こしを提供するプラグインである。

`/plugin install sarashina-equipment@masseater` で導入すると、`sarashina_api_key` の入力が求められる。`https://sarashina.ai` の API Keys 画面で発行した Secret Key を入力する。フックと同梱 MCP サーバー `sarashina` の両方が同じ `userConfig` を参照し、API キーは資格情報ストアへ安全に保存される。各装備の有効化と文体は `/plugin configure sarashina-equipment@masseater` で変更できる。`~/.claude/settings.json` の `pluginConfigs["sarashina-equipment@masseater"].options` でも設定できる。環境変数 `SARASHINA_API_KEY` も参照する。

無償ベータ版では利用規約上、入出力データがモデル改善に使われ、日本国外 IP からは `403 Forbidden` になる。フックは API エラー・`429`・`403`・タイムアウト時にセッションを止めず無介入で通過させる。

## スキル

<!-- skills:generated -->

| 呼び出し                                                                                                                              | 使う場面                                                                                                                  | 本体のスキル                       |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `/sarashina-equipment:display-mode [on\|off\|status]`                                                                                 | 日本語表示モードを切り替える。                                                                                            |                                    |
| `/sarashina-equipment:do-display [on\|off\|status]`                                                                                   | 日本語表示モードを切り替える。                                                                                            | `sarashina-equipment:display-mode` |
| `/sarashina-equipment:guard-check [<file>]`                                                                                           | 公開する記事・PR 本文・投稿テキストを Sarashina3 guard で検査し、有害カテゴリ（T1〜T12）の有無を判定する。                |                                    |
| `/sarashina-equipment:rerank --query <query> [--instruction <text>] [--top <N>] [--input <file>] [--format json\|markdown]`           | 候補文書やファイル一覧を Sarashina3 rerank でクエリとの関連度順に並べ替える。                                             |                                    |
| `/sarashina-equipment:transcribe <audio-path> [--keywords <file>] [--readings <file>] [--threshold 0.5] [--out <file>] [--cwd <dir>]` | 日本語音声を Sarashina3.2 ASR で書き起こす。                                                                              |                                    |
| `/sarashina-equipment:translate <input.md> [--from en\|ja] [--to ja\|en] [--style auto\|plain\|polite] [--out <output.md>]`           | Markdown 文書を Sarashina3.2 translate で日英・英日翻訳する。                                                             |                                    |
| `/sarashina-equipment:vision-read <image-path> [--prompt <text>] [--effort low\|medium\|high]`                                        | 日本語の図表・スクリーンショット・書類画像を Sarashina3.2v nano thinking に渡し、構造化テキストや Markdown 表へ変換する。 |                                    |

<!-- /skills:generated -->
