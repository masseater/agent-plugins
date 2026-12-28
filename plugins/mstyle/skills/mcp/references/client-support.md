---
description: MCP の機能を選ぶ前に、クライアントごとの対応と制限を確かめるときに読む。
---

# クライアントごとの対応と制限

各社の文書に書かれた対応をまとめる。「記載なし」は、対応していないという意味ではなく、文書で確かめられなかったことを示す。「一覧に無い」は、その機能を使える場所を並べた公式の文書に、その製品が載っていないことを示す。

## 機能の対応

| 機能             | Claude（チャット）                       | Claude Code                                                          | Claude のプロジェクトのスレッド | Grok Bot                             | Antigravity | Claude Duet                            | Muse                                  | Gemini Tasks                           |
| ---------------- | ---------------------------------------- | -------------------------------------------------------------------- | ------------------------------- | ------------------------------------ | ----------- | -------------------------------------- | ------------------------------------- | -------------------------------------- |
| ツール           | 対応                                     | 対応                                                                 | 対応                            | 対応                                 | 対応        | 対応。コネクタによっては機能が限られる | 対応。1 つのコネクタにつき 200 個まで | 対応                                   |
| リソース         | 対応                                     | 対応。`claude -p` では `@` で指定できない                            | 記載なし                        | `ui://` だけ。一覧はモデルに見せない | 対応        | 記載なし                               | 記載なし                              | `ui://` だけ記載                       |
| プロンプト       | 対応                                     | 対応                                                                 | 記載なし                        | 使えない                             | 記載なし    | 記載なし                               | 記載なし                              | 記載なし                               |
| elicitation      | 対応                                     | 対応。`claude -p` では答える人がいない                               | 対応。答えは 60 秒以内を見込む  | 対応                                 | 記載なし    | 一覧に無い                             | 記載なし                              | 記載なし                               |
| ファイルの送受信 | 公式の一覧から足し、審査を通ったものだけ | 公式の一覧から足したものだけ                                         | 使えない                        | 記載なし                             | 記載なし    | 一覧に無い                             | 記載なし                              | 記載なし                               |
| Events           | 使えない                                 | 手元の対話だけ。環境変数で有効にする。claude.ai のコネクタは使えない | 使えない                        | 使えない（対応予定）                 | 記載なし    | 記載なし                               | 記載なし                              | 使えない                               |
| Tasks            | 対応                                     | 対応。クラウドでは claude.ai のコネクタだけ                          | 記載なし                        | 記載なし                             | 記載なし    | 一覧に無い                             | 記載なし                              | 記載なし                               |
| Skills over MCP  | 対応                                     | 対応。`claude -p` と定期タスクでは使えない                           | 使えない                        | 記載なし                             | 記載なし    | 一覧に無い                             | 記載なし                              | 記載なし                               |
| MCP Apps         | 対応                                     | 公式の対応表に無い                                                   | 記載なし                        | 対応                                 | 対応        | 一覧に無い                             | 記載なし                              | 対応（ベータ）。表示されないことがある |
| Sampling         | 使えない                                 | 記載なし                                                             | 記載なし                        | 使えない                             | 記載なし    | 記載なし                               | 記載なし                              | 記載なし                               |
| HTTP+SSE         | 対応（廃止予定）                         | 対応（廃止予定）                                                     | 記載なし                        | 対応                                 | 使えない    | 記載なし                               | 記載なし                              | 使えない                               |

### Claude Duet

公式のヘルプが書いているのは、Claude に足したコネクタが使えることと、Slack など一部のコネクタは機能が限られることだけである。ほかに何が限られるかは書かれていないため、ツールだけを使う前提で設計する。

### Muse

- 審査を受けて一覧に載せるコネクタは、MCP サーバーか OpenAPI の仕様で作る。
- 自分だけのコネクタは、Muse に会話で頼んで作らせる。公式の文書は MCP サーバーをつなぐ手順に触れていないため、使える機能は実際につないで確かめる。

### Gemini Tasks

タスクで使うサーバーは、Gemini アプリの「カスタムアプリ」として足す。2026 年 5 月から Spark の名前で試験提供されていたため、古い記事は Spark の名前で探す。

- [`initialize` で始まる古い仕様](github:modelcontextprotocol/modelcontextprotocol/docs/specification/2025-11-25/basic/lifecycle.mdx)だけで接続する。呼び出しごとに版を宣言する新しい仕様だけに応えるサーバーとはつながらない。
- `structuredContent` は読まない。結果は JSON の文字列にして、文字の結果で返す。
- カスタムアプリの認証は、認証なしか OAuth だけである。固定の認証ヘッダーを入れる欄は、公式の手順に無い。
- カスタムアプリを足せるのは、米国にいる 18 歳以上の人の個人アカウントだけで、英語でしか使えない。足せない相手には、同じ口を CLI から呼ばせる。
- MCP Apps の画面は、1 つ 15 MB、サーバー全体で 100 MB までである。

## 制限時間と大きさ

| クライアント       | 1 回の呼び出し                        | 結果の大きさ                                          |
| ------------------ | ------------------------------------- | ----------------------------------------------------- |
| Claude（チャット） | 240 秒                                | 約 150,000 文字                                       |
| Claude Code        | `MCP_TOOL_TIMEOUT` で変えられる       | 25,000 トークン。`MAX_MCP_OUTPUT_TOKENS` で変えられる |
| Antigravity        | 180 秒。`timeoutSeconds` で変えられる | 記載なし                                              |
| Claude Duet        | 記載なし                              | 記載なし                                              |
| Muse               | 記載なし                              | 記載なし                                              |
| Gemini Tasks       | 上限はあるが、値は記載なし            | 上限はあるが、値は記載なし                            |

## 調べ方

| 調べること                       | 見る場所と間違えやすい点                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 仕様の変更、廃止予定、拡張の段階 | [変更点](github:modelcontextprotocol/modelcontextprotocol/docs/specification/2026-07-28/changelog.mdx)、[廃止予定の一覧](github:modelcontextprotocol/modelcontextprotocol/docs/specification/2026-07-28/deprecated.mdx)、[拡張の一覧](github:modelcontextprotocol/modelcontextprotocol/docs/extensions/overview.mdx)。新しい版の仕様が出ていないかも見る                                                                                                                                                                                                                                                                                                                                                                                                      |
| 拡張とクライアントの対応         | [公式の対応表](github:modelcontextprotocol/modelcontextprotocol/docs/extensions/client-matrix.mdx)。サイトの `.md` 版は対応の印が消えて空欄に見えるため、リポジトリの元のファイルを読む                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Claude                           | [コネクタの作り方](https://web.archive.org/web/20261217223411/https://claude.com/docs/connectors/building)、[人への質問](https://web.archive.org/web/20261218033626/https://claude.com/docs/connectors/building/elicitation)、[ファイルの送受信](https://web.archive.org/web/20261223234310/https://support.claude.com/en/articles/18534325-send-files-to-connected-apps-and-save-files-from-them)、[Claude Code の MCP](https://web.archive.org/web/20261220011409/https://code.claude.com/docs/en/mcp.md)                                                                                                                                                                                                                                                   |
| Grok Bot                         | [MCP の対応表](https://web.archive.org/web/20261211023935/https://docs.grok.com/grok-bot/mcp)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Antigravity                      | [MCP の説明](https://web.archive.org/web/20261210100028/https://antigravity.google/docs/mcp/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Claude Duet                      | [Duet の説明](https://web.archive.org/web/20261227180219/https://support.claude.com/en/articles/17631495-get-started-with-claude-duet)。機能ごとの記載は無いため、[人への質問](https://web.archive.org/web/20261218033626/https://claude.com/docs/connectors/building/elicitation)、[ファイルの送受信](https://web.archive.org/web/20261223234310/https://support.claude.com/en/articles/18534325-send-files-to-connected-apps-and-save-files-from-them)、[Tasks と Skills over MCP](https://web.archive.org/web/20261224212611/https://code.claude.com/docs/en/mcp)、[MCP Apps](https://web.archive.org/web/20261223152943/https://support.claude.com/en/articles/13454812-use-interactive-connectors-in-claude)の使える場所の一覧に Duet が足されたかを見る |
| Muse                             | [コネクタの指針](https://web.archive.org/web/20261109190048/https://platform.muse.ai/docs)、[コネクタのヘルプ](https://web.archive.org/web/20261226074341/https://www.meta.com/help/superintelligence/1687253048996149/)。ヘルプは curl だと 400 を返すため、ブラウザで開く                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Gemini Tasks                     | [MCP の要件](https://web.archive.org/web/20261221214634/https://developers.google.com/connected-apps/mcp/server-optimization)、[登録の手順](https://web.archive.org/web/20261224125207/https://developers.google.com/connected-apps/gpc/perform-the-steps)、[カスタムアプリの足し方](https://web.archive.org/web/20261205012932/https://support.google.com/gemini/answer/17209137?hl=en)。`developers.google.com` のページは、URL の末尾に `.md` を付けると本文だけを読める                                                                                                                                                                                                                                                                                   |

各社の文書へのリンクは保存した写しなので、URL の後半にある元のページで今の内容を確かめる。文書に対応と書かれていても、使う場所と追加の仕方の組で動くかは、実際につないで確かめる。確かめたら、この表を直す。
