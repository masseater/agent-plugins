---
description: 別のセッションへ引き渡す依頼文を出すとき、Claude Projects のキューへ積むときに読む。
metadata:
  keywords: プロンプト, コピペ, 引き渡し, 依頼文, 投げる, send_to_claude, 別スレッド
---

# 作業を別のセッションへ引き渡す

## 前提

- <skill:mstyle-principles#principle-one-place>
- <skill:mstyle-principles#principle-write-only-unknowns>
- <skill:mstyle-principles#principle-write-natural-japanese>

## 手順

1. 目的や完成状態、設計、見つけた欠陥はプロンプトへ書かず、[issue](issue.md) に従って `masseater/masseater.dev` の issue 本文を先に更新する。
2. プロンプトは対象の issue URL だけで指し、issue と重なる仕様や経緯を二重に書かない。実行順序や重複起動の抑止など、その回限りの実行条件がある場合だけ 1〜2 行で添える。
3. Claude Projects へそのまま実装を投げる場面で holon の `send_to_claude` が使えるなら、その短いプロンプトを `send_to_claude` でキューに積む。持ち主が先に issue を確認する場面や `send_to_claude` が使えない環境では、貼り付け用の短いプロンプトとして出す。

## 返事

正本にした issue のリンクと、`send_to_claude` への送信結果（またはそのまま貼り付けられる短いプロンプト）を伝える。
