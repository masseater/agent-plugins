---
name: rerank
description: 候補文書やファイル一覧を Sarashina3 rerank でクエリとの関連度順に並べ替える。独自の日本語基準（CUSTOMIZE）で上位候補だけを絞りたいときに使う。
argument-hint: "--query <query> [--instruction <text>] [--top <N>] [--input <file>] [--format json|markdown]"
---

# rerank

検索候補やファイル抜粋を `sarashina3-rerank` に渡し、クエリとの関連度順に並べ替える。`instruction` を付けると `CUSTOMIZE` モードで独自の日本語の優先指示を使える。

## 実行と挙動

同梱 MCP サーバー `sarashina` の `rerank_candidates` ツールに `query` と候補（`candidates` 配列または `inputPath`）を渡す。独自の順位基準や件数・出力形式を変えたいときは `instruction`・`top`・`format`（`markdown` / `json`）を指定する。

| 観点           | 挙動・対処                                                                                |
| -------------- | ----------------------------------------------------------------------------------------- |
| 入力形式       | `candidates` に文字列配列を直接渡すか、JSON 配列／改行区切りファイルを `inputPath` で渡す |
| 20 件超の候補  | 20 件ごとに分割してスコアを取得し、全件を降順で統合して上位 `top` 件だけを返す            |
| スコアの読み方 | 絶対値が 0.9 以上に寄りやすいため、閾値で切らず順位の上位 K 件を使う                      |
