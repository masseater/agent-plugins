---
description: Effect UI のコンポーネント、クエリ、コマンドを書くときに読む。
---

# Effect UI のコンポーネントやクエリ、コマンドを書く

Effect UI では、コンポーネントの Model、Atom、クエリのキャッシュ、要素に結び付いた処理のどこにでも値を置けるため、データが少なく回線の速いうちはどこに置いても動くように見える。しかし同じ値を 2 か所に持つと、通信の遅れや連続操作が重なったときに片方だけが古いまま残り、表示の巻き戻りや送信の重複として表に出る。

あらゆる状態の置き場所を 1 つに定め、非同期処理や重い描画が走っても利用者の操作と外枠の表示を止めない。API の仕様は `effect/ui` の各モジュールの宣言で確かめる。

## 状態の置き場所

| 扱いたい対象                                                  | 使う手段                                                                                                                                                                              | 使わない手段                                  |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 1 つのコンポーネントで閉じる一時状態やフォームの値            | そのコンポーネントの Model と `update`                                                                                                                                                | モジュールに置いた可変の変数                  |
| 親子の受け渡し                                                | 下へは props、上へは `events` を `$.emit` で送る                                                                                                                                      | 親と子の Model に同じ値を持つ形               |
| コンポーネントをまたぐブラウザの状態                          | `effect/reactivity` の Atom。plover では `subscribe` で読む（[`use-atoms`](github:masseater/plover/libs/plover-skills/skills/use-atoms/SKILL.md)）                                    | `@effect/atom-react`、2 つ目の `AtomRegistry` |
| サーバーのデータ                                              | クエリ。plover では宣言と `*.server.ts` の実装に分ける（[`write-server-code`](github:masseater/plover/libs/plover-skills/skills/write-server-code/SKILL.md)）                         | Model や Atom へ写して手で同期する形          |
| サーバーのデータの変更                                        | コマンド。変わるクエリを `invalidates`、画面への即時反映を `optimistic` で宣言する（[`keep-ui-current`](github:masseater/plover/libs/plover-skills/skills/keep-ui-current/SKILL.md)） | 自作の保留フラグやロールバック用の状態        |
| 「〜の間」続く外部の流れ（時計、WebSocket、サービスの購読）   | `subscriptions` に返す `Subscription`                                                                                                                                                 | 捕まえたグローバルを源にする Stream           |
| 要素に結び付く処理（canvas の描画、大きさの計測、外部の部品） | `Mount` を作り、要素の `onMount` に渡す                                                                                                                                               | `document` から要素を探して触る処理           |

部品の状態も親が持つ。部品は受け取った props を描き、変えたいときは要求のイベントを出す。自分で部品を作るときも、dorvelin の部品と同じこの形にする。

## 非同期処理

ウォーターフォールの避け方と外枠の描き方は [`async-waterfalls`](../references/async-waterfalls.md) を参照する。他の性能改善より先に、まず非同期のウォーターフォールをなくす。

### 並列起動の原則

直前の結果を使わない処理は `Effect.all` や `Effect.forEach` に `{ concurrency: "unbounded" }` を渡して同時に走らせる。一部だけが前の結果に依存するときは `Effect.flatMap` でつないだ枝を同じ `Effect.all` に並べる。実行順そのものが仕様に含まれるときだけ `{ concurrency: 1 }` を明記する。

### 連続操作

同じコマンドを続けて出したときの扱いは、コマンドの `mode` で決める。入力のたびに走る検索のように最後の結果だけが要る処理は `"switch"`、出した順にすべて反映する処理は `"queue"` にする。タイマーで遅らせるデバウンスは書かない。

実行中かどうかは `h.isRunning` で読む。送信中にボタンを `disabled` で塞いで連続操作を妨げず、2 回目の送信を受け付けない状態は Model に持つ。plover のフォームでは `CommandForm` がこれを受け持つ。

## 名付け

メッセージとイベントには、`ClickedSave` や `RequestedOpen`、`Picked` のように起きたことを過去形で表す名前を付ける。真偽値の props には `open` や `disabled`、`checked` のように先頭の `is` を省いた形容詞か過去分詞を使い、省略時の値を `false` にする。
