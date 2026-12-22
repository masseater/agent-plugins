---
name: lessons-renovate
description: Renovate のプリセットを書くとき、renovate.json の継承設定（extends）にプリセットを足すとき、gitIgnoredAuthors などの配列設定をプリセットとリポジトリの両方に書くとき、作ったばかりのリポジトリに Renovate の PR が出ないときに読む。
---

# lessons-renovate

## 配列の設定を 2 つのプリセットに書くと、後から当たったプリセットの値だけが使われる

| 項目       | 内容                                                                                                                                                                                                                                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | msch のプリセットは `gitIgnoredAuthors` に `github-actions[bot]` を、vite-plus-adopt のプリセットは `masseater-manager[bot]` を書いていた。利用側は msch、vite-plus-adopt の順に `extends` するため、有効なのは `masseater-manager[bot]` だけだった。リポジトリ側で `github-actions[bot]` だけを書くと、`masseater-manager[bot]` が抜けた。 |
| 原因       | Renovate が配列を連結するのは `mergeable: true` の設定（`packageRules` など）だけで、それ以外の配列は後から当たった値で丸ごと上書きされる。`gitIgnoredAuthors` には `mergeable` がない。                                                                                                                                                    |
| 避け方     | 連結されない配列設定は、後から当たるプリセットか上書きするリポジトリ側に全要素を書く。各設定に `mergeable` があるかは Renovate 本体の `lib/config/options/index.ts` で確かめる。                                                                                                                                                            |
| 根拠       | https://github.com/renovatebot/renovate/blob/main/lib/config/options/index.ts の `gitIgnoredAuthors` と `packageRules`、https://github.com/renovatebot/renovate/blob/main/lib/config/utils.ts の `mergeChildConfig`                                                                                                                         |

## Renovate の PR を 1 本もマージしていないリポジトリには、依存の更新の PR が出ないままになる

| 項目       | 内容                                                                                                                                                                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 切り出した 12 のリポジトリに、依存をまとめて上げる PR が何日経っても出なかった。設定は、更新が届いているリポジトリと同じだった。                                                                                                                  |
| 原因       | Mend が動かす Renovate は、PR を 1 本でもマージしたリポジトリを 4 時間ごとに、まだのリポジトリを 1 日に 1 回だけ巡回する。msch のプリセットの `schedule` は 0 時から 6 時（JST）なので、1 日に 1 回の巡回がこの枠を外れると PR を出さずに終わる。 |
| 避け方     | 枠の中で main へ変更を入れるか、開いている Renovate の PR の本文にある `rebase-check` の欄に印を付けると、その場で巡回が始まる。出てきた PR を 1 本マージすれば、以後は 4 時間ごとの巡回になる。                                                  |
| 根拠       | https://docs.renovatebot.com/mend-hosted/job-scheduling/ の「Renovate statuses」                                                                                                                                                                  |
