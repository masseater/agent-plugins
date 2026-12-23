---
name: lessons-renovate
description: Renovate のプリセットを書くとき、renovate.json の継承設定（extends）にプリセットを足すとき、gitIgnoredAuthors などの配列設定をプリセットとリポジトリの両方に書くとき、Renovate の PR が夜になっても出ないとき、更新の PR で Cargo.lock が古いまま検査が落ちるときに読む。
---

# lessons-renovate

## 配列の設定を 2 つのプリセットに書くと、後から当たったプリセットの値だけが使われる

| 項目       | 内容                                                                                                                                                                                                                                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | msch のプリセットは `gitIgnoredAuthors` に `github-actions[bot]` を、vite-plus-adopt のプリセットは `masseater-manager[bot]` を書いていた。利用側は msch、vite-plus-adopt の順に `extends` するため、有効なのは `masseater-manager[bot]` だけだった。リポジトリ側で `github-actions[bot]` だけを書くと、`masseater-manager[bot]` が抜けた。 |
| 原因       | Renovate が配列を連結するのは `mergeable: true` の設定（`packageRules` など）だけで、それ以外の配列は後から当たった値で丸ごと上書きされる。`gitIgnoredAuthors` には `mergeable` がない。                                                                                                                                                    |
| 避け方     | 連結されない配列設定は、後から当たるプリセットか上書きするリポジトリ側に全要素を書く。各設定に `mergeable` があるかは Renovate 本体の `lib/config/options/index.ts` で確かめる。                                                                                                                                                            |
| 根拠       | https://github.com/renovatebot/renovate/blob/main/lib/config/options/index.ts の `gitIgnoredAuthors` と `packageRules`、https://github.com/renovatebot/renovate/blob/main/lib/config/utils.ts の `mergeChildConfig`                                                                                                                         |

## 深夜の枠の中でジョブの順番が回ってこないリポジトリには、依存の更新の PR が出ない

| 項目       | 内容                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 切り出した 12 のリポジトリに、依存をまとめて上げる PR が何日経っても出なかった。設定は、更新が届いているリポジトリと同じだった。12 のリポジトリで PR をマージしたあとも、全リポジトリの main へのコミットが 1 日に 270 件を超えた 2026 年 12 月 21 日と 22 日の夜は、枠の中で main に変更の無かったリポジトリに、期限の来た更新があっても PR が出なかった。                                                                                                                       |
| 原因       | msch のプリセットの `schedule` は 0 時から 6 時（JST）で、枠の外でジョブが動いても PR は出ない。Mend が動かす Renovate は、PR を 1 本でもマージしたリポジトリのジョブを 4 時間ごとに、まだのリポジトリのジョブを 1 日に 1 回だけ列に積み、無料プランではアカウント全体で 1 つずつ動かす。1 つに数分かかり、main への push でもジョブが積まれるので、push の多い日は列が長くなって順番が枠の外にずれる。列は外から見えないため、順番のずれは PR とコミットの時刻からの推測である。 |
| 避け方     | 枠の中で main へ変更を入れるか、開いている Renovate の PR の本文にある `rebase-check` の欄に印を付けると、そのリポジトリのジョブが列に積まれる。1 本もマージしていないリポジトリでは、出てきた PR を 1 本マージして 4 時間ごとの巡回に変える。push の多い日に出なかった更新は、push が落ち着いた夜に出るのを待つ。                                                                                                                                                                |
| 根拠       | https://docs.renovatebot.com/mend-hosted/job-scheduling/ の「Renovate statuses」、https://docs.renovatebot.com/mend-hosted/overview/ の「Concurrent jobs per Org」、全リポジトリの Renovate の PR とコミットの時刻の突き合わせ                                                                                                                                                                                                                                                    |

## Rust クレートを npm パッケージから読むリポジトリでは、更新の PR の Cargo.lock が古いまま残る

| 項目       | 内容                                                                                                                                                                                                                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `Cargo.toml` が `node_modules/.pnpm-config/` の中のクレートをパスで読む fushi で、依存をまとめて上げる PR が `ERR_PNPM_OUTDATED_LOCKFILE` で落ち続けた。Renovate は「Artifact update problem」のコメントを付け、`Cargo.lock` を作り直していなかった。                                                                 |
| 原因       | Renovate は 1 つのブランチの中で cargo を pnpm より先に動かす。pnpm がクレートを展開する前なので、cargo が `Cargo.toml` を読めずに止まる。同じ巡回で先に処理したブランチがクレートを展開していたときだけ通る。クレートを配る npm パッケージの更新は npm の更新として扱われ、`Cargo.lock` は作り直しの対象にならない。 |
| 避け方     | `main` から作ったブランチに更新の差分を当て、`vp install` でクレートを展開する。リポジトリ直下の `.pnpm/crates/config.toml` を退けて `cargo update --workspace` を流し、ファイルを戻す。`pnpm install` は、既にある `Cargo.lock` を作り直さない。                                                                     |
| 根拠       | https://github.com/masseater/fushi/pull/29 、https://pnpm.io/cargo 、https://github.com/renovatebot/renovate/blob/main/lib/workers/repository/update/branch/index.ts の `getUpdatedPackageFiles` と `getAdditionalFiles` の順番                                                                                       |
