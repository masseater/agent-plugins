---
description: 新しいプロダクト、アプリ、Worker、CLI、公開パッケージをゼロから立ち上げるときに読む。
metadata:
  keywords: 新規プロジェクト, 新しく作る, 立ち上げ, 新プロダクト, 新アプリ, 新パッケージ, 初期構築
---

# 新しくプロジェクトを作る

既存プロジェクトへの機能や画面の追加は [機能、画面、アプリを作る](build-feature.md) に従う。

新しいプロジェクトの立ち上げは事前設計を必須とするため、手順 1〜3 を Gemini が担って issue に `## 設計` を書き、手順 4〜7 をその issue を受け取った Claude が実行する。Claude が `## 設計` の無い立ち上げ依頼を受けたときは実装に入らず止まる。

## 前提

- <skill:mstyle-principles#principle-build-only-for-owner>
- <skill:mstyle-principles#principle-split-on-facts>
- <skill:mstyle-principles#principle-naming>
- <skill:mstyle-principles#principle-find-before-build>
- <skill:cogload#landing-page>

## 手順

1. [リポジトリの役割](../references/repositories.md) に照らして置き場所を決める。既定では新しいリポジトリを作らず、`masseater.dev`（複数リポジトリが npm で使うなら `ecosystems`・Claude 拡張なら `agent-plugins`）のワークスペースに置く。共有できるコードが残っておらず実測の負担も効いている例外だけ [リポジトリを作る](create-repo.md) を設計に含める。
2. 新しいプロダクト名・公開パッケージ名・概念名を付けるときは、<skill:mstyle-principles#principle-naming> に沿った造語を選ぶ。既存名と衝突しないことと `@r_masseater/<name>` が空いていることを確かめる。
3. [ドメインと境界を設計する](domain-design.md) に従い、後から変えるとリソース再作成や URL 破壊になる初期境界を確定させる。次の 4 点を固めて `masseater/masseater.dev` の issue に `project` ラベル付きで書き、Claude Projects へ引き渡す。
   - ログインなしの静的ページは `masseater.dev/<名前>/` の `Website.StaticSite` に置き、セッションを持つアプリは `<名前>.masseater.dev` に分離して全ページ・API の公開範囲を分類する。
   - [`cloudflare`](../references/cloudflare.md) に従い、データの正本（1 か所）と日本リージョン指定、`APP_NAME`・スタック名、復旧手段を決める。
   - [`cloudflare-caution`](../references/cloudflare-caution.md) に従い、公開配信での従量課金ゼロ、`limits.cpuMs`、レート制限、AI Gateway 経由と支出上限、最悪頻度での費用見積もりを固める。
   - [`auth-paths`](../references/auth-paths.md) に従って AI が持ち主と同じ経路で入る認証を組み、最初に作る完成前提 LP（<skill:cogload#landing-page>）の主役にする実物 UI または入出力デモと Sashi の参照例・`DESIGN.md` のトークン方針を決める。
4. issue の `## 設計` に従い、[技術スタック](../references/tech-stack.md)・[モジュール構成](../references/module-layout.md)・[設定とツールの作り方](../references/tooling.md) に沿ってルートの `vite.config.ts` と pnpm `catalogs`、`module-tree` を結線する。OpenTelemetry、Web Analytics（公開画面がある場合）、`plover`（画面がある場合）を最初から組み込み、空の骨格で `vp run verify` が通ることを確かめる。
5. 内部の本実装より先に、<skill:cogload#landing-page> を読んで完成前提の LP を作る。経緯や内部用語を知らない人向けの実物 HTML で組み、トークンはルートの `DESIGN.md` へ記録したうえで決定論的検査を通す。
6. [機能、画面、アプリを作る](build-feature.md) に従って `## 完成状態` を満たす実装を本番まで通し、持ち主と同じ認証経路で動かして確かめる。
7. [設計項目の点検](../references/check-project.md) で「不足」が 0 件であることを実物で確かめ、PR を出して main へ入れる。

## 返事

Gemini は正本にした issue のリンクと引き渡し状態を伝える。Claude は立ち上げたワークスペース、公開先 URL、実測値と実物点検の結果を伝える。
