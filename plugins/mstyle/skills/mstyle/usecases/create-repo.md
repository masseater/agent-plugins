---
description: 新しいリポジトリを作るとき、アプリやライブラリを別リポジトリに切り出すときに読む。
metadata:
  keywords: リポジトリを作る, 新規リポジトリ, 切り出し, 分割, 公開, gh api user/repos, IaC
---

# リポジトリを作る

## 前提

- <skill:mstyle-principles#principle-split-on-facts>
- <skill:mstyle-principles#principle-proceed-without-asking>
- <skill:mstyle-principles#principle-one-place>

## 手順

1. [リポジトリの役割](../references/repositories.md) の一覧と照合し、既存のどのリポジトリにも当てはまらないことを確かめる。当てはまるならそのリポジトリのワークスペースに置いて終える。
2. 既存リポジトリから切り出す場合は、分割で改善する数値（CI 時間など）を実測し、移行対象の対応表を持ち主に出して承認を得る。
3. 作業中のクラウドセッションから `gh api user/repos -f name=<名前> -F private=true` で作成し、セッションに追加する。クラウドの GitHub 接続は private でしか作れず、GitHub App トークンは個人アカウントに作れない。セッションが設定したリポジトリに縛られていて 403 になるときは、作れるセッション（コーディネーター）に空の private リポジトリを作って ID を渡してもらう。
4. `msch ci` が書いたワークフローを新しいリポジトリのデフォルトブランチへ push してから、返ってきたリポジトリ ID を masseater.dev の次の 3 か所に足して main へ入れる。infra がそのリポジトリを public に切り替え、CI が資格情報を取れるようにする。
   - `PUBLISHES`（`libs/exposure-protocol/src/declare-public-repository/public-repositories.ts`）
   - `PUBLIC_PROFILES`（`infra/repositories/alchemy.github.ts`）に説明と公開先
   - `infra/repositories/src/credential/credential-grants.ts` の `CREDENTIAL_GRANTS`（Cloudflare の権限が要るとき）か `VERIFY_ONLY_REPOSITORIES`。足し忘れると `verify` と `cache` の `credentials` の段がブローカーの 401 で止まる

   必須チェックは配備した時点で登録済みのワークフローからだけ作られる。登録が先になると規則に必須チェックが入らず、`verify-renovate` に落ちた Renovate の PR もキューが main へ入れる。

5. 変更履歴を残す対象は履歴ごと移し、複数リポジトリで共有するコードは、[リポジトリの役割](../references/repositories.md) の分け方で決めた置き場所（ecosystems か agent-plugins の `libs/`）の公開パッケージに切り出して npm 経由で使う。
6. 既存の分離済みリポジトリと同じ構成で、`AGENTS.md`、mstyle と原則プラグインを有効化した `.claude/settings.json`、Vite+ の `verify`・`ci` タスク、msch、pre-push フックを揃える。公開するワークスペースが無ければ、`verify.yml` を写すときに `release` ジョブと、`finished` の `needs` にある `release` を外し、`release.yml` は置かない。ルートには ecosystems と同じ AGPL-3.0 の `LICENSE` を置く。
7. 作成後のリポジトリの設定や公開、アーカイブは masseater.dev の `infra/repositories/alchemy.github.ts` で管理し、持ち主に手作業を頼まない。
8. `gh api repos/masseater/<名前>/rules/branches/main --jq '.[].type'` に `required_status_checks` が出ることを確かめる。出なければ `infra/repositories` をもう一度配備する。必須チェックが入ったあとは main へ直接 push できないので、以後の変更は PR で入れる。
9. 空のコンテナに新しくクローンして `vp install` と `vp run verify` が通ることを確かめる。
10. [リポジトリの役割](../references/repositories.md) の一覧に新しいリポジトリを追記する。
11. 切り出したリポジトリは、main の CI とデプロイが通ったあと [切り出したリポジトリの点検](../references/check-split-repo.md) で点検する。

## 返事

作成したリポジトリの URL、移した対象、公開設定の状態を伝える。
