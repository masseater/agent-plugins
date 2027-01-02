---
name: suggest-workspaces
description: kogane が既存のワークスペースと導入済みの依存をプロンプトに並べる仕組みと、その候補の扱い方を説明する。「kogane:」で始まる一覧が届いたとき、kogane を入れるとき、候補が出ない原因を調べるとき、kogane が照合に使う package.json の description を書くときに読む。
---

# suggest-workspaces

kogane はプロンプトの内容に近い `description` を `package.json` に持つワークスペースと導入済みの依存を探し、短い一覧にしてプロンプトに添える。対象の依存はルートと各ワークスペースが直接挙げているもので、`node_modules` から読む。

一覧は `kogane:` で始まり、各行に種類（`workspace` か `dependency`）とディレクトリの絶対パスが付く。

## 候補が届いたとき

1. 新しいコードを書く前に、候補がワークスペースなら AGENTS.md か README を、依存なら README と同梱のスキルを読む。
2. 候補で用が足りるなら、そのワークスペースを使うか広げる。依存ならそのまま使う。
3. 候補を確かめ終えるまでは、「そのようなツールは無い」と答えない。

候補は手がかりにすぎない。合わなければ使わずに作業を進める。

## 見つかる description の書き方

kogane がプロンプトと比べるのは `description` だけである。ワークスペースが何をするものかを、それを探す人が使う言葉で 1 文にまとめる。`description` の無いワークスペースと依存は候補にならない。

## 入れ方

```sh
claude plugin marketplace add masseater/agent-plugins
claude plugin install kogane@masseater
```

最初のプロンプトで裏のサーバーが起動するため、そのプロンプトには候補が付かない。サーバーはモデル（約 200 MB）を一度だけダウンロードし、プロンプトが 30 分途絶えるまで約 1 GB のメモリに載せておく。`description` のベクトルは `~/.cache/kogane/` に保存されるので、起動し直しても新しいものと変わったものだけを計算する。

## 候補が出ないとき

- 候補が一度も出ない: プラグインのディレクトリで `node hooks/ask-suggestions/server.ts` を実行し、サーバーが止まる理由を見る。
- 特定のワークスペースが出ない: その `package.json` に `description` があるかを確かめる。

このスキルは [`hooks`](../../hooks)、[`plugin.ts`](../../plugin.ts)、[`README.md`](../../README.md) の内容を説明している。
