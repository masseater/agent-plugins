---
description: ドメイン構造やシステム境界の事前設計が必要な作業を始めるときに読む。
metadata:
  keywords: 事前設計, ドメイン設計, アーキテクチャ, 仕様, 構成案, スキーマ, 境界, 方針策定
---

# ドメインと境界を設計する

画面の見た目や部品の調整は <skill:mstyle#build-ui>、完成前提のランディングページ（LP）は <skill:cogload#landing-page> に従い、アート作品の造形探索は <skill:art-workflow#core> に従う。単一モジュール内に閉じて下記の境界が変わらない変更はここを通さず、[機能、画面、アプリを作る](build-feature.md) や [バグを直す](fix-bug.md)、[減らす、まとめる](simplify.md) へ直接進む。

次のいずれかに当たる作業は事前設計を必須とする。事前設計は Gemini が専任で担い、Claude は設計しない。

- 新しいプロジェクトを立ち上げる（[新しくプロジェクトを作る](create-project.md)）
- 後から変えにくい境界（公開 URL・オリジン配置・認証と認可・公開範囲・DB スキーマと保存先・公開入口や契約・従量課金経路）を新設または変更する
- 複数のワークスペースやリポジトリをまたいで統合・移行するか旧手段を廃止する
- 持ち主から設計や定義を求められた

Claude が上記の作業を受けたとき、対象 issue に `## 設計` 節があれば設計をやり直さず実装ユースケースへ進む。`## 設計` 節が無ければ自分で設計を補完して実装に入らず、実物コードで確認した現状事実と未決の設計境界だけを短く返して止まる。

## 前提

- <skill:mstyle-principles#principle-build-only-for-owner>
- <skill:mstyle-principles#principle-find-before-build>
- <skill:mstyle-principles#principle-split-on-facts>
- 費用を見積もるとき：<skill:mstyle-principles#principle-estimate-worst-case>
- <skill:mstyle-principles#principle-one-place>

## 手順

1. 持ち主が求める完成状態を客観的に合否判定できる文で書き出し、第三者向けの汎用化や後方互換の分岐を削る。対象リポジトリの実物コードと `masseater/masseater.dev` の関連 issue を読み、[既存の手段の探し方](../references/find-before-build.md) の順で既存実装を走査する。
2. 後から変えると作り直しやリソース再作成になる境界を先に確定させる。[プロジェクト設計の判定基準](../references/project-criteria.md) と [`cloudflare`](../references/cloudflare.md)・[`cloudflare-caution`](../references/cloudflare-caution.md) に照らし、全ページ・API の公開範囲とオリジンおよびデータの正本（1 か所）を決める。あわせて日本リージョンと復旧手段、最悪頻度での課金見積もりと上限設定、失敗時の冪等性、[認証経路](../references/auth-paths.md) を確定させる。
3. 新しい規約の導入や旧手段の置き換えを伴う場合は、[やらかしを防ぐ手段の一覧](../references/means.md) を第 1 層から順に当てはめる。文章の注意書きに頼らず、型・`oxlint`・`wism`・`msch`・`fallow` のどこで旧手段や違反を機械的に封じるかを設計に含める。
4. 実装を担う Claude に迷う余地を残さない粒度まで、最終完成状態の構造だけを書く。PR の分け方や段階的な移行手順といった作業の段取りは書かない。変更対象のワークスペースとモジュール配置（[`module-layout`](../references/module-layout.md)）、公開入口の型・Effect `Schema`、削除・置換する旧実装、検証手法（[`choose-test-technique`](../references/choose-test-technique.md)）を言い切る。コードを読めば分かる既存構造の写しや経緯は省き、データフローや権限境界など文章だけでは誤読しやすい構造には図を添える。
5. 空のコンテキストの別視点から、作業の段取りではなく「最終完成状態の過不足」と「実物コード・既存原則・過去依頼との整合」だけを照合する。ずれを潰してから確定させ、持ち主へ設計確認を回さず推奨案で決める。
6. [issue を立てる](issue.md) に従い、`masseater/masseater.dev` の issue に `## 目的`・`## 完成状態`・`## 設計` を集約する（既存 issue があれば本文全体を今の姿に書き直す）。そのまま実装へ流すときは [引き渡す](handoff.md) に従い、holon の `send_to_claude` で issue の URL を Claude Projects へ送る。持ち主が先に設計を見る場面では issue のリンクを返して止まる。

## 返事

正本にした issue のリンクと Claude Projects への送信状態（未設計で止めた場合は不足している設計境界）を伝える。
