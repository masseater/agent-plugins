---
description: npm にパッケージを公開する、名前を取る、公開の設定を変えるときに読む。
metadata:
  keywords: npm, publish, 公開, パッケージ, Trusted Publishing, リリース
---

# npm に公開する、書き込む

## 前提

- <skill:mstyle-principles#principle-proceed-without-asking>

## 手順

1. 公開するパッケージが [公開パッケージの基準](../references/published-packages.md) と [入口の決まり](../references/entry-points.md) を満たすか確かめる。
2. [公開の手順](../references/publish-npm-package.md) に従って設定し、バージョンは上げずに PR を main へ入れる。版は `msch publish propose` のリリース PR が上げる。リリース PR をマージすると、`release.yml` の `msch publish dispatch` が依存の揃った未公開ワークスペースの `publish.yml` を並列に起動する。公開を終えた `publish.yml` が `release.yml` を起動し直して次の段へ進むため、手元から dispatch しない。
3. 新しい名前の確保、Trusted Publisher の登録、deprecate が要るときは、<skill:mstyle#npm-web-auth> に従い、承認リンクを 1 通にまとめて持ち主に渡す。
4. 公開されたバージョンをレジストリで確かめる。

## 返事

公開したバージョンを伝える。持ち主の承認が要るときは、承認依頼をまとめた 1 通だけを送る。
