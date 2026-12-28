---
name: lessons-renovate
description: Renovate のプリセットを書くとき、renovate.json の継承設定（extends）にプリセットを足すとき、gitIgnoredAuthors などの配列設定をプリセットとリポジトリの両方に書くとき、Renovate の PR が時間の枠の中で出ないとき、更新の PR で Cargo.lock や pnpm-lock.yaml が古いまま検査が落ちるとき、patchedDependencies の鍵を書くとき、同じ版で出る npm パッケージとクレートや Git タグをそろえて上げるときに読む。
---

# lessons-renovate

## 配列の設定を 2 つのプリセットに書くと、後から当たったプリセットの値だけが使われる

| 項目       | 内容                                                                                                                                                                                                                                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | msch のプリセットは `gitIgnoredAuthors` に `github-actions[bot]` を、vite-plus-adopt のプリセットは `masseater-manager[bot]` を書いていた。利用側は msch、vite-plus-adopt の順に `extends` するため、有効なのは `masseater-manager[bot]` だけだった。リポジトリ側で `github-actions[bot]` だけを書くと、`masseater-manager[bot]` が抜けた。 |
| 原因       | Renovate が配列を連結するのは `mergeable: true` の設定（`packageRules` など）だけで、それ以外の配列は後から当たった値で丸ごと上書きされる。`gitIgnoredAuthors` には `mergeable` がない。                                                                                                                                                    |
| 避け方     | 連結されない配列設定は、後から当たるプリセットか上書きするリポジトリ側に全要素を書く。各設定に `mergeable` があるかは Renovate 本体の `lib/config/options/index.ts` で確かめる。                                                                                                                                                            |
| 根拠       | https://github.com/renovatebot/renovate/blob/main/lib/config/options/index.ts の `gitIgnoredAuthors` と `packageRules`、https://github.com/renovatebot/renovate/blob/main/lib/config/utils.ts の `mergeChildConfig`                                                                                                                         |

## 時間の枠が巡回の間隔より短いと、枠の中で巡回の来ないリポジトリに依存の更新の PR が出ない

| 項目       | 内容                                                                                                                                                                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 起きたこと | msch のプリセットの `schedule` が 0 時から 6 時（JST）だったあいだ、枠の中で main に変更の無かったリポジトリには、期限の来た更新があっても PR が出なかった。main へのコミットが少なかった 2026 年 12 月 23 日の夜も、届いたのは 34 リポジトリのうち 15 だった。                            |
| 原因       | 枠の外でジョブが動いても PR は出ない。Mend が動かす Renovate の無料プランは、アカウント全体でジョブを 1 つずつ動かす。案内では 4 時間ごとの巡回が、リポジトリの多いこのアカウントでは 12.5 時間から 14.5 時間おきになっていた。間隔は、Renovate がブランチと PR を更新した時刻から測った。 |
| 避け方     | `schedule` の枠を、測った巡回の間隔より長く取る。プリセットの枠は 0 時から 15 時に広げた。急ぐときは、枠の中で main へ変更を入れるか、開いている Renovate の PR の本文にある `rebase-check` の欄に印を付けると、そのリポジトリのジョブがすぐ積まれる。                                     |
| 根拠       | https://github.com/masseater/msch/pull/74 、https://docs.renovatebot.com/mend-hosted/job-scheduling/ の「Renovate statuses」、https://docs.renovatebot.com/mend-hosted/overview/ の「Concurrent jobs per Org」                                                                             |

## `patchedDependencies` の鍵に版をぴったり書くと、更新の PR で pnpm-lock.yaml が作られない

| 項目       | 内容                                                                                                                                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | effect を 4.2.2 へ上げる PR が、鍵を `effect@4.2.1` と書いたリポジトリで「Artifact update problem」になり、`pnpm-lock.yaml` が古いまま赤く止まった。                                                                                        |
| 原因       | 版が上がると鍵に当たるパッケージが無くなり、pnpm が `ERR_PNPM_UNUSED_PATCH` で落ちる。Renovate はパッチの鍵を書き換えない。                                                                                                                 |
| 避け方     | 鍵を `effect@^4.2.2` のような範囲で書き、パッチのファイル名にも版を入れない。行末の `# exit:` は、次のマイナー版の `npm:effect@>=4.3.0` にする。範囲の中の版でパッチの行がずれたときは install が落ちるので、当たらないまま通ることは無い。 |
| 根拠       | https://github.com/masseater/mosaic/pull/22 、https://pnpm.io/cli/patch 、https://github.com/masseater/msch/pull/74                                                                                                                         |

## Rust クレートを npm パッケージから読むリポジトリでは、更新の PR の Cargo.lock が古いまま残る

| 項目       | 内容                                                                                                                                                                                                                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `Cargo.toml` が `node_modules/.pnpm-config/` の中のクレートをパスで読む fushi で、依存をまとめて上げる PR が `ERR_PNPM_OUTDATED_LOCKFILE` で落ち続けた。Renovate は「Artifact update problem」のコメントを付け、`Cargo.lock` を作り直していなかった。                                                                 |
| 原因       | Renovate は 1 つのブランチの中で cargo を pnpm より先に動かす。pnpm がクレートを展開する前なので、cargo が `Cargo.toml` を読めずに止まる。同じ巡回で先に処理したブランチがクレートを展開していたときだけ通る。クレートを配る npm パッケージの更新は npm の更新として扱われ、`Cargo.lock` は作り直しの対象にならない。 |
| 避け方     | `main` から作ったブランチに更新の差分を当て、`vp install` でクレートを展開する。リポジトリ直下の `.pnpm/crates/config.toml` を退けて `cargo update --workspace` を流し、ファイルを戻す。`pnpm install` は、既にある `Cargo.lock` を作り直さない。                                                                     |
| 根拠       | https://github.com/masseater/fushi/pull/29 、https://pnpm.io/cargo 、https://github.com/renovatebot/renovate/blob/main/lib/workers/repository/update/branch/index.ts の `getUpdatedPackageFiles` と `getAdditionalFiles` の順番                                                                                       |

## 同じ版の npm パッケージと Git タグを 1 つの組で上げても、公開の直後は片方だけが上がる

| 項目       | 内容                                                                                                                                                                                                                                                                                                            |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | npm の `@r_masseater/vpa-lintframe` と、`Cargo.toml` の `tag = "vpa-lintframe-v…"` を同じ `groupName` で上げていた fu4 で、npm だけが 0.11.1 に上がり、タグが 0.11.0 のまま残って main のテストが落ちた。Renovate が走ったのは、タグができて 11 分後だった。                                                    |
| 原因       | Renovate は npm の版の一覧を 15 分、GitHub のタグの一覧を 30 分、別々にキャッシュする。`groupName` は見つかった更新を 1 つの PR にまとめるだけで、版がそろうことは保証しない。                                                                                                                                  |
| 避け方     | 片方の `packageRules` に `overrideDatasource` と `overridePackageName` を書き、両方の版を 1 つのデータソースから決める。タグの接頭辞は `versionCompatibility` で外す。タグが npm より後にできるなら、両方に同じ `minimumReleaseAge` を付けて待つ。直したプリセットは msch の `libs/msch/renovate.json` にある。 |
| 根拠       | https://github.com/masseater/fu4/pull/58 、https://github.com/masseater/msch/pull/164 、Renovate 45.47.1 の `lib/modules/datasource/index.ts` と `lib/util/github/graphql/datasource-fetcher.ts`                                                                                                                |
