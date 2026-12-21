---
name: lessons-fallow
description: fallow の refactoring-target や unused-class-member、security の所見で push が止められたとき、マージ済みのブランチ名でまた push するとき、fallow similar-code を走らせるときに読む。
---

# lessons-fallow

## PATH の先頭に別リポジトリの古い fallow があると、身に覚えのない所見で落ちる

| 項目       | 内容                                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------------------- |
| 起きたこと | masseater.dev で msch が utsushimi の unused-class-member や refactoring-target で落ちた。                       |
| 原因       | PATH の先頭にあった別リポジトリ（awesome-effect-ts-libraries）の `node_modules/.bin` の fallow 3.52 が使われた。 |
| 避け方     | `PATH=<リポジトリ>/node_modules/.bin:$PATH` を付けて push と msch を走らせる。                                   |
| 根拠       | 2026-12-15 のクラウドセッションで、PATH を直すと所見が消えることを確認した。                                     |

## マージ済みのブランチと同じ名前で push すると、main の他人の変更まで refactoring-target に数えられる

| 項目       | 内容                                                                                                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | PR がマージされてリモートのブランチが消えたあと、同じ名前のブランチを push すると、pre-push の fallow が自分の触っていないファイルを refactoring-target として挙げて落ちた。 |
| 原因       | 手元に残った古い `origin/<branch>` を差分の基準にしている。                                                                                                                  |
| 避け方     | `git branch -dr origin/<branch>` で古い追跡ブランチを消してから push する。                                                                                                  |
| 根拠       | 2026-12-15 のクラウドセッションで確認した。                                                                                                                                  |

## fallow security は `Stream.merge(a, b)` を prototype-pollution と誤検知する

| 項目       | 内容                                                                                 |
| ---------- | ------------------------------------------------------------------------------------ |
| 起きたこと | Effect の `Stream.merge(a, b)` を書いた箇所が prototype-pollution として報告された。 |
| 原因       | 関数名 `merge` だけで判定していると推測している。                                    |
| 避け方     | `Stream.mergeAll([a, b])` で書く。                                                   |
| 根拠       | 2026-12-15 の masseater.dev での作業。                                               |

## fallow similar-code をネイティブバイナリで直接走らせると FALLOW_SIMILAR_CODE_NOT_READY で止まる

| 項目       | 内容                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| 起きたこと | ネイティブバイナリを直接呼ぶと `FALLOW_SIMILAR_CODE_NOT_READY` になった。 |
| 原因       | 埋め込みモデルの準備を npm のランチャーが担っていると推測している。       |
| 避け方     | npm のランチャー（`node_modules/.bin/fallow`）から走らせる。              |
| 根拠       | 2026-12-16 の類似コード走査（cross-similar-code）での実測。               |
