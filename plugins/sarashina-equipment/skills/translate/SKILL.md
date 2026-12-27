---
name: translate
description: Markdown 文書を Sarashina3.2 translate で日英・英日翻訳する。コードフェンス、表、インラインコード、素の URL を壊さずに構造を保ったまま訳すときに使う。
argument-hint: "<input.md> [--from en|ja] [--to ja|en] [--style auto|plain|polite] [--out <output.md>]"
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/translate.ts *)
---

# translate

見出し・箇条書き・引用の構造とコード要素を保ったまま、Markdown 文書を Sarashina3.2 translate API（5,000 コードポイント単位のチャンク分割）で日英・英日翻訳する。

## 実行と挙動

```bash
node ${CLAUDE_SKILL_DIR}/scripts/translate.ts <input.md> --from en --to ja --style plain --out <output.md>
```

| 観点                             | 挙動・対処                                                                                                     |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 構造の保持                       | コードフェンス、GFM 表、区切り線、インラインコード、素の URL は訳さずそのまま残す                              |
| 分割と再試行                     | 5,000 Unicode コードポイント以下へまとめて送信し、429 応答では `Retry-After` 秒だけ待機して最大 2 回再試行する |
| 訳せなかった行（終了コード `3`） | 該当行が原文のまま残り、標準エラーに `untranslated:` として出るため、その行だけを手直しする                    |
