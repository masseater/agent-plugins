---
description: masseater.dev や ecosystems から切り出したリポジトリを点検するときに読む。
---

# 切り出したリポジトリを点検する

切り出しは、足場を写して `verify` が通った時点で終わったように見える。しかし元のリポジトリを指す参照、移す途中で緩めた設定、古いまま止まった依存、公開し損ねたパッケージは、CI が緑のままでも残る。下の 7 観点を 1 リポジトリずつ実物で確かめる。

判定は [設計項目の点検](check-project.md) の 4 区分（充足・不足・未確認・対象外）を使い、点検の途中では直さない。コマンドが拒まれた項目は推測で埋めず、拒まれたコマンドと応答を添えて未確認にする。

## 準備

1. 対象を `add_repo`（`access: "push"`）でセッションに足す。足さないと `gh api` が 403 を返す。
2. 作業用ディレクトリへ対象を `git clone --depth 1` し、`vp install` を通す。通らなければ観点 1 の不足にする。
3. 元のリポジトリ（masseater.dev か ecosystems）のクローンで `git fetch --depth=1 origin main` を走らせる。以下では `FETCH_HEAD` を元の最新として読む。
4. 以下のコマンドは次の 2 つの変数を前提にする。

```sh
R=masseater/<名前>
SHA=$(gh api repos/$R/commits/main --jq .sha)
```

## 1. 動いているか

1. main の先頭のチェックを確かめる。`success`・`skipped` 以外があれば不足にする。

   ```sh
   gh api "repos/$R/commits/$SHA/check-runs?per_page=100" --jq '.check_runs[]|[.name,.conclusion]|@tsv'
   ```

2. ワークフローごとの最新の実行を確かめる。`publish <ディレクトリ>` などの最新が `failure` のまま、後の成功で上書きされていなければ不足にする。週に 1 回の定期実行は直近の一覧に入らないので、`event=schedule` でも引く。

   ```sh
   for q in branch=main event=schedule; do
     gh api "repos/$R/actions/runs?$q&per_page=50" --jq '.workflow_runs[]|[.name,.event,.conclusion,.created_at]|@tsv'
   done
   ```

3. デプロイするアプリは、`verify.yml` の `deploy` ジョブの成功と本番 URL の応答を確かめる。URL はアプリの `vite.config.ts` の `servesPage`・`pathSite`・`ownerSite` から拾う。`curl -sS -o /dev/null -w '%{http_code}\n' <URL>` が 200 でなければ不足にする。画面の中と共有用の画像は、masseater.dev の `daily` ワークフローを `monkey-test` だけで動かして確かめる。そのサイトの名前が付いた `page-` の行が出れば不足にする。
4. `private` でないワークスペースごとに npm の公開版を確かめる。最新版が `package.json` の版と違えば不足にする（release PR が開いている間の差は除く）。`repository.url` が元のリポジトリを指していても不足にする。

   ```sh
   curl -s "https://registry.npmjs.org/<名前の / を %2f にしたもの>" | jq '{latest:."dist-tags".latest, repo:.repository.url}'
   ```

5. 公開版の provenance を確かめる。次の出力の `repository` が新しいリポジトリでなければ不足にする。

   ```sh
   curl -s "https://registry.npmjs.org/-/npm/v1/attestations/<名前>@<版>" \
     | jq -r '.attestations[]|select(.predicateType|test("slsa"))|.bundle.dsseEnvelope.payload' \
     | base64 -d | jq '.predicate.buildDefinition.externalParameters.workflow'
   ```

6. ほかのリポジトリから import されるライブラリは、npm に公開されていなければ不足にする。使う側は、元のリポジトリと `gh api -X GET search/code -f q='<パッケージ名> user:masseater'` で探す。

## 2. 残骸がないか

1. 新しいリポジトリの中で、元のリポジトリを指す箇所を探す。

   ```sh
   git grep -nE 'masseater/(masseater\.dev|ecosystems)|github:masseater/(masseater\.dev|ecosystems)'
   ```

   許すのは次の 4 つだけで、ほかは不足にする。
   - ecosystems の composite action と再利用ワークフローの参照（`masseater/ecosystems/.github/...@<sha>`）
   - issue の受付先（`https://github.com/masseater/masseater.dev/issues`）
   - `.claude/settings.json` の `masseater-dev` マーケットプレイス
   - 本番のドメインとしての `masseater.dev`

2. 元のリポジトリのパスを指す箇所を `git grep -nE '(apps|libs|tools)/[a-z0-9-]+'` で探す。新しいリポジトリに存在しないパスを指すものは不足にする。
3. `renovate.json` の `extends` が指すプリセットの置き場所を確かめる。`github>owner/repo//path` ごとに `gh api repos/<owner>/<repo>/contents/<path>.json` を引き、404 なら不足にする。プリセットが別のリポジトリへ移っていれば、移った先を修正案に書く。
4. ワークフローと中身を突き合わせ、使われないワークフローやジョブを不足にする。公開ワークスペースの無い `publish.yml` や、`deploy:production` タスクの無い `deploy` ジョブが当たる。
5. secret の一覧はプロキシが読ませないので、ワークフローの `secrets.` 参照を挙げる。`credentials` アクションのハブシークレット以外を使っていれば不足にする。
6. Cloudflare のリソースをアプリ名で突き合わせる。`api.cloudflare.com` の次の一覧から、名前がアプリ名で始まるものを抜き出す。新しいリポジトリの Alchemy のスタックが作らないもの（切り出し前のステージ名のバケットなど）は不足にする。
   - `/accounts/<アカウント ID>/workers/scripts`
   - `/accounts/<アカウント ID>/d1/database`
   - `/accounts/<アカウント ID>/r2/buckets`
   - `/accounts/<アカウント ID>/storage/kv/namespaces`
7. どのリポジトリからも更新されなくなったスタックを探す。前の項目の Worker の一覧から、`tags` にある `alchemy:stack:<スタック名>` と `alchemy:stage:<ステージ名>` を集める。全リポジトリの main の `alchemy*.ts` が作らないものは不足にする。切り出した先で作り直されて名前ごと変わったアプリの残りは、アプリ名では見つからない。
8. 元のリポジトリに同じものが残っていないかを確かめる。`git -C <元> ls-tree -d --name-only FETCH_HEAD apps/ libs/ tools/` に切り出したワークスペースが残っていれば不足にする。
9. 元のリポジトリが切り出したパッケージを使い続けるなら、npm の版を指していることを確かめる。`workspace:` で指していれば不足にする。

   ```sh
   git -C <元> grep -n '"<パッケージ名>"' FETCH_HEAD -- '*package.json' pnpm-workspace.yaml
   ```

10. masseater.dev の IaC に新しいリポジトリが載っているかを確かめる。見る先は次の 3 つである。
    - `infra/repositories/alchemy.github.ts` の `PUBLIC_PROFILES` の description（公開ページがあれば homepage も）
    - アーカイブするリポジトリなら同じファイルの `ARCHIVES`
    - `libs/exposure-protocol` の `PUBLISHES` の ID

11. 丸ごと写した設定から、何にも当たらない行を探す。次のどれかに当たれば不足にする。
    - `tsconfig.json` の `allowedExperimentalApis`・`allowedUnstableApis` と `minimumReleaseAgeExclude` に、`pnpm-lock.yaml` に無いパッケージが並んでいる。
    - `.gitattributes` と fallow の `entry`・`overrides` に、`git ls-files` のどのファイルにも当たらないパターンが並んでいる。
    - `renovate.json` に、使っていないパッケージの規則か、`extends` するプリセットと同じ規則がある。
    - `.claude/settings.json` の `enabledPlugins` に、マーケットプレイスの `marketplace.json` に無いプラグインが並んでいる。

12. 説明が元のリポジトリのまま残っていないかを確かめる。`AGENTS.md`・`README.md`・各 `description`・公開パッケージの `skills/` が書く中身、使う側、公開のしかたを実物と照らし、違えば不足にする。公開ページがあるのに、`README.md` のリンクがサイトのトップを指しているものも不足にする。
13. 切り出したアプリの CI だけが使っていた資格情報を、元のリポジトリが受け取り続けていないかを確かめる。masseater.dev の `infra/repositories/src/credential/credential-grants.ts` にある元のリポジトリの行に残っていれば不足にする。
14. リポジトリの中身を外から読むサービスが、新しいリポジトリを見ているかを確かめる。元のリポジトリを見たままなら不足にする。
    - Zenn の連携先は `https://zenn.dev/api/articles/<slug>` の `github_url` に出る。持ち主は記事の連携先を masseater.dev の `zenn` ブランチのままにすると決めたので、masseater/zenn を見ていなくても不足にしない。
    - Cloudflare の Git 連携は、連携先のリポジトリの main のコミットに `Workers Builds` のチェックを付ける。

15. 書き込めないリポジトリへのリンクを探す。issue を受け付けるのは masseater.dev だけなので、ほかのリポジトリの `issues` を指す `bugs.url` や画面の連絡先は不足にする。アーカイブ済みのリポジトリへのリンクも、中身の移った先があれば不足にする。コードが組み立てるリンクは URL の検索に掛からないので、リポジトリ名でも探す。

    ```sh
    git grep -nE 'github\.com/masseater/[a-z0-9.-]+/issues' -- . ':!*CHANGELOG.md' | grep -v 'masseater/masseater\.dev/issues'
    ```

16. 未完の issue が、切り出す前の置き場所を指していないかを確かめる。issue は masseater.dev に集めてあり、切り出しでは書き直されない。元のリポジトリの名前とパス、切り出しで変わったパッケージ名を本文に持つもの、対象を元のリポジトリだけに絞ったものを不足にする。直すときは本文を今の置き場所に書き直す。

    ```sh
    gh api 'repos/masseater/masseater.dev/issues?state=open&per_page=100' --jq '.[]|select(.pull_request|not)|[.number,.title,.body]|@json'
    ```

## 3. 依存の形

1. 公開パッケージを `workspace:` で使っていないかを確かめる。同じリポジトリの中でも公開版を npm から使う。`git grep -n '"workspace:' -- '**/package.json'` に出た名前が `private` でないワークスペースなら不足にする。
2. `@r_masseater` 同士が固定の版かを確かめる。peer も対象である。次の出力に行が出たら不足にする。`pnpm-workspace.yaml` の catalog で `@r_masseater/` に範囲を書いた行も不足にする。

   ```sh
   git grep -nE '"@r_masseater/[^"]+": *"[\^~<>]'
   ```

3. 上流からの逸脱を一覧にする。対象は `pnpm-workspace.yaml` の `overrides`・`patchedDependencies`・`packageExtensions`・`allowBuilds`・`peerDependencyRules` である。各項目に `# exit:` の撤退条件があるかを見る。条件が無いもの、条件を満たしたのに残るもの、元のリポジトリの事情で写しただけのものは不足にする。
4. 同じパッケージが 2 版入っていないかを確かめる。`vp why @r_masseater/node-repo` のように自スコープの共有ライブラリを引き、2 版あれば不足にする。

## 4. 依存が最新か

1. `vp outdated -r --format json` で、入っている版と npm の最新版の差を全部出す。
2. 差のある項目ごとに、最新版の公開日時を `curl -s https://registry.npmjs.org/<名前> | jq -r '.time["<最新版>"]'` で引く。待機の長さは、`renovate.json` が extends するプリセットの `minimumReleaseAge` と、`pnpm-workspace.yaml` の `minimumReleaseAge` から読む。待機より新しい版は、待機中として充足にする。待機の除外にある名前は、公開から 1 日以内だけを待機中とみなす。
3. Renovate が待たずに上げるパッケージを、pnpm も待たずに入れるかを確かめる。共有プリセットの規則のうち `minimumReleaseAge` が `null` のものに当たり、`pnpm-lock.yaml` にあるパッケージを挙げる。`pnpm-workspace.yaml` の `minimumReleaseAgeExclude` に無ければ不足にする。公開から 1 日たたない版へ上げる PR は、CI のインストールが `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` で落ちる。
4. `renovate.json` の `packageRules` に `allowedVersions` と理由の `description` がある据え置きは充足にする。
5. 上流の固定 peer で上げられないものは、上流の `peerDependencies` を `curl` で示せれば充足にする。例は、msch が `@r_masseater/node-repo` を固定の版で要求する場合である。
6. 残りは不足にし、上げる先の版を修正案に書く。
7. Renovate が動いているかを確かめる。リポジトリを作ってから 1 日経っても、次の出力にマージされた PR が 1 本も無ければ不足にする。PR が出ない原因と出し方は <skill:lessons#lessons-renovate> にある。開いたまま 1 日を過ぎた Renovate の PR も、落ちているチェックを添えて不足にする。

   ```sh
   gh api "repos/$R/pulls?state=all&per_page=100" --jq '.[]|select(.user.login|test("renovate"))|[.number,.state,.created_at,.merged_at,.title]|@tsv'
   ```

## 5. 検査を元と同じだけ回しているか

1. ルートの `vite.config.ts` と `pnpm-workspace.yaml` を元の最新と比べる。元にあって新しいリポジトリに無い検査や設定と、元がもう消した設定を挙げる。前者は、対象のファイルやパッケージが新しいリポジトリに無いと示せなければ不足にする。後者は、残す理由を示せなければ不足にする。切り出したあとに元へ入った変更は切り出し先のどの PR にも出ないので、切り出した時点では無かった差もここで見つける。

   ```sh
   for f in vite.config.ts pnpm-workspace.yaml; do diff <(git -C <元> show FETCH_HEAD:$f) $f; done
   ```

2. 緩めた設定を探す。次の出力の各項目について元のリポジトリに同じ設定があるかを見て、切り出しで足されたものは不足にする。

   ```sh
   git grep -nE '"off"|ignore|exclude|allow' -- '*vite.config.ts' '.oxlintrc*' pnpm-workspace.yaml
   ```

3. 抑止コメントを数える。次の件数を、同じワークスペースの切り出し直前の元のコミットと比べ、増えていれば不足にする。

   ```sh
   git grep -cE '(oxlint|eslint)-disable|@ts-(expect-error|ignore)|hime5-ignore'
   ```

4. 切り出し後に設定を変えたコミットを読み、検査を外したものや範囲を狭めたものを探す。

   ```sh
   git log --oneline -- '*vite.config.ts' pnpm-workspace.yaml '.github/workflows/*'
   ```

5. `verify.yml` と `cache.yml` が呼ぶ共有アクションの sha が、元のリポジトリの同じファイルより古くないかを確かめる。
6. `.vite-hooks/pre-push` が `vp run verify` を回すことと、`vp install` 後の `git config core.hooksPath` がそのディレクトリを指すことを確かめる。

## 6. リポジトリの体裁

1. `gh api repos/$R --jq '{description,license:.license.spdx_id,archived,visibility}'` を引く。description が英語で中身を説明しているか、`license` があるかを確かめる。
2. ルートの `README.md` を確かめる。見出しで始まり、見出しの直後に `.github/logo.svg` を載せ、英語で書く。初めて読む人が目的と入れ方・使い方まで分かり、内部で呼ぶツールにリンクがあることも見る。
3. `AGENTS.md` があり、`CLAUDE.md` が `AGENTS.md` へのシンボリックリンク（`test -L CLAUDE.md`）かを確かめる。
4. `.claude/settings.json` の `enabledPlugins` で、`mstyle@masseater` と `mstyle-principles@masseater` が `true` かを確かめる。
5. npm の名前とディレクトリ名の対応を確かめる。各ワークスペースの `package.json` の `name` からスコープを除いた部分が、ディレクトリ名と違えば不足にする。`@masseater.dev/*` のような元のリポジトリのスコープが残っていれば不足にする。

## 7. 内部の構造

ワークスペースごとに、`src/` の最上位のモジュールと `exports` を並べる。1 つのワークスペースに別のドメインが同居している箇所と、1 つのドメインが複数のワークスペースに割れている箇所を挙げる。判定は付けず、根拠のファイルと import の向きを添えて、リファクタリング案を受け持つスレッドへ渡す。

## まとめる

リポジトリごとに、不足と未確認だけを観点ごとに書く。1 項目は「確かめた事実（コマンドと出力の要点）」と「修正案（どのファイルをどう変えるか、上げる先の版）」の組にし、表は使わない。修正は点検した本人ではなく別のスレッドが行う。
