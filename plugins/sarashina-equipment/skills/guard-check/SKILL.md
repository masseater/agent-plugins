---
name: guard-check
description: 公開する記事・PR 本文・投稿テキストを Sarashina3 guard で検査し、有害カテゴリ（T1〜T12）の有無を判定する。
argument-hint: "[<file>]"
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/guard-check.ts *)
---

# guard-check

公開予定のテキストを `sarashina3-guard` に渡し、安全か有害（カテゴリ T1〜T12）かを判定する。

## 実行と挙動

```bash
node ${CLAUDE_SKILL_DIR}/scripts/guard-check.ts <draft.md>
```

ファイルを省くと標準入力を読む。

| 終了コード | 結果                                                                 |
| ---------- | -------------------------------------------------------------------- |
| `0`        | 安全（標準出力に `安全`）                                            |
| `2`        | 有害（標準エラーに `有害:` と該当カテゴリ T1〜T12 の日本語名を出力） |
| `1`        | API キー未設定、空入力、API エラー、応答形式異常                     |
