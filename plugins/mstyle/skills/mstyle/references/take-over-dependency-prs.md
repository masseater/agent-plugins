---
description: 依存更新 PR や放置 PR を引き取ってリリースまで進めるときの手順を確認するときに読む。
---

# 依存更新 PR と放置 PR をリリースまで進め、新機能へ書き換える

依存更新 PR をマージしただけではバージョン番号が上がるだけで、誰かがリリースノートを読んで書き換えない限りコードは古い書き方のまま残る。またボットの更新で壊れた PR や担当スレッドが離れた PR は放置され、`main` だけが先へ進んでいく。

開いているすべての依存更新 PR と放置 PR がマージ・リリースまで完了し、導入済みバージョンの新機能へ既存コードが移行されて機械的に強制され、理由なく開いたままの PR が 1 本もない状態を保つ。

## 更新マージと新機能取り込みの規則

このスキルは実際にコードを変更し、PR 作成・`verify`・マージキュー投入まで自分でやり切る（サブエージェントは使わずメインセッションだけで完結させる。override やパッチなど上流逸脱の撤去は日次監査の領分）。ただし更新 PR が逸脱のせいで通らないときは、下の「更新でパッチが使われなくなった PR」に従ってここで外す。

### 全オープン PR の処理とリリース確認

持ち主の非アーカイブ・非フォーク全リポジトリをその場で列挙し、ボットの依存更新 PR と誰も作業していない PR をすべて拾う。更新で壊れた箇所は生成物の再生成などでその場で原因から直し、放置や監視タスクの追加はしない。公開パッケージを含む PR は、マージ後に `msch publish propose` のリリース PR を入れて公開まで見届け、マージ時点では完了とみなさない。

### リリースノートの精読

更新された全パッケージについて、記憶に頼らず最新バージョンまでのリリースノートと changelog を読む。利用中の pnpm・Node.js・TypeScript、Effect・oxlint・Vite+、Alchemy と `@tanstack/*` は必ず網羅し、他のライブラリもできる限り読む。Effect・Alchemy・oxc は `raw.githubusercontent.com` から、pnpm は `unpkg` から、Vite+ と TypeScript は Web 取得エージェントで読む。

### 新機能への移行と機械強制

導入済みバージョンの機能で実装をより効率的・簡潔に書ける箇所を探して書き換え、既存コードの移行と lint・型検査による機械的な強制まで一括で済ませる。

### 完了報告

マージ・リリースまで終えた PR と、理由があって開いたまま残した PR（理由つき）を報告し、全 PR の処理か理由記録が済んだ時点で完了とする。

### 公開直後の自作パッケージに上げる

カタログと `minimumReleaseAgeExclude` に `新 || 旧` の形で両方のバージョンを書いて `vp install` し、旧バージョンを外してもう一度 `vp install` する。ミラーが古い etag で 304 を返すと公開直後のバージョンが「No matching version」になるため、`~/.cache/pnpm/v12/metadata/<registry>/` から該当パッケージのファイルを消す。

### Renovate の PR

Renovate は 0〜15 時（JST）の枠で更新を 1 つの PR（`all dependencies`）にまとめ、自スコープの `@r_masseater/**` は待機期間なしで `msch` 組にまとめる。`fallow`・`oxlint and effect-tsgo`・`effect and alchemy` の各組も別の PR に分ける。設定は `masseater/msch` の `libs/msch/renovate.json` のプリセットにある。Renovate 自身は自動マージせず、手元の `verify` も回さず、`verify-renovate` を通ったものをキューが入れる。壊れたら、バージョンを戻さずに main で直す。

検査が落ちて止まった Renovate の PR は、`main` から作ったブランチに `git merge --squash origin/renovate/all` で差分だけを当て、差し替え PR にする。コミットごと取り込んだ PR は、キューが Renovate の PR に積んだものと見なし、元の PR が閉じるまで入れない。

### 赤い PR と公開失敗の上流順点検

非アーカイブ・非フォークの全リポジトリを対象に、赤で止まったオープン PR（Renovate や `chore(release)` や放置分）と、デフォルトブランチ最新コミットで失敗中の `release`・`publish` ワークフローを列挙する。

失敗原因が `own-peer-version` または `bin-standalone-install` だけのオープン PR があるときは、食い違っている `@r_masseater/*` パッケージの上流リポジトリを確認する。未マージの更新 PR か `chore(release)` PR、または実行中・失敗中の `publish` ワークフローがあれば公開波の途中とみなし、下流 PR には触れず待機理由だけを記録する。

修正が要るリポジトリは、次の依存順で上流から扱う。同じ層のリポジトリは並列で進める。

1. `masseater/ecosystems`（基盤パッケージ）
2. `masseater/vpa`
3. `masseater/fu4`・`masseater/h56m`・`masseater/hime5`・`masseater/wism`・`masseater/y8`・`masseater/oxlint-typed-rules`・`masseater/oxlint-plugin-decision`
4. `masseater/agent-plugins` の `libs/`（`y8` を peer に固定する `agent-md-rules` の再公開が要るとき）
5. `masseater/msch`
6. `masseater/plover`・`masseater/agent-plugins` のプラグイン・`masseater/masseater.dev` とその他のアプリやサイト

定期タスク「赤い PR の日次点検」のスレッドは、点検から修正、マージ、公開完了までを自分で行い、修正スレッドの作成は頼まない。修正はこの手順に従い、`main` から切った差し替え PR で進める。ほかのプロジェクトやスレッドが作業中の PR には触れず、URL と失敗の内容をコーディネーターに伝える。

### 更新でパッチが使われなくなった PR

`patchedDependencies` のキーは版を含むため、Renovate がその版より先へ上げるとパッチがどのパッケージにも当たらなくなる。pnpm はこれを `ERR_PNPM_UNUSED_PATCH` で止めるので、Renovate は lockfile を作り直せない。Renovate は「Artifact update problem」のコメントを付け、`pnpm-workspace.yaml` だけを変えた PR を残す。lockfile が古い版のままなので、msch の `# exit:` 判定も撤退条件に届かず、放っておくと誰も気づかない。oxlint 1.97.0 のパッチでは、ecosystems・vpa・fu4・y8・h56m の更新が 12-15 から 6 日止まった。

このコメントを見たら、main から自分のブランチを作って Renovate の差分を当てる。コメントに名前が出たパッチについて、`patchedDependencies` の行とパッチファイルを消す。`vp install` で lockfile を作り直し、差し替え PR にする。上げた先の版でも直っていない不具合なら、パッチは消さず新しい版向けに作り直し、キーと `# exit:` もその版へ合わせる。

### バージョンを下げない

バージョンを下げず、`version-downgrade` の検査に例外も足さない。上流の食い違いで install が止まったら、原因を直す。上げた版に別の依存がまだ対応していないだけなら、対応版が出るのを待たず、対応していない側にパッチを当てて通す（持ち主の決定）。下げてよいかを持ち主に聞かない。
