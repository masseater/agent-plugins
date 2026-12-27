---
name: rerank
description: 候補文書やファイル一覧を Sarashina3 rerank でクエリとの関連度順に並べ替える。独自の日本語基準（CUSTOMIZE）で上位候補だけを絞りたいときに使う。
argument-hint: "--query <query> [--instruction <text>] [--top <N>] [--input <file>] [--format json|markdown]"
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/rerank.ts *)
---

# rerank

検索候補やファイル抜粋を `sarashina3-rerank` に渡し、クエリとの関連度順に並べ替える。`--instruction` を付けると `CUSTOMIZE` モードで独自の日本語の優先指示を使える。

## 実行と挙動

```bash
node ${CLAUDE_SKILL_DIR}/scripts/rerank.ts --query "<検索意図>" --instruction "実装本体を優先する" --top 8 --input candidates.json --format markdown
```

| 観点           | 挙動・対処                                                                       |
| -------------- | -------------------------------------------------------------------------------- |
| 入力形式       | JSON 文字列配列または改行区切りのテキストを `--input` か標準入力から渡す         |
| 20 件超の候補  | 20 件ごとに分割してスコアを取得し、全件を降順で統合して上位 `--top` 件だけを返す |
| スコアの読み方 | 絶対値が 0.9 以上に寄りやすいため、閾値で切らず順位の上位 K 件を使う             |
