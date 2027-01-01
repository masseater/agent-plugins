---
name: build-ui
description: アプリの画面を作る、直す、レビューするときに読む。
argument-hint: "[作る画面や調整したい要素]"
---

# build-ui

同じ画面の書き方は何通りもあり、データが少なく回線の速いうちはどれでも動く。データ量が増え、通信や処理に時間がかかるようになると、状態の置き場所や手組みの要素の違いが入力の引っかかりとして表に出る。状態の巻き戻りやアプリごとの見た目のばらつきが起き、リロードや右クリックメニューなどブラウザ特有の挙動も残る。

どの状態も置き場所が 1 つに決まり、同じ役割の要素には共通の部品を使う。重い処理が走っても外枠の表示や利用者の操作を止めない。デスクトップアプリは出荷先の各 OS の作法に沿って動き、利用者の作業を失わせたり待たせたりしない。

## 画面の土台

| 画面                                                    | 組み方                                                                                                                            | 先に読むスキル                                                                                   |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Cloudflare Workers で動くアプリ                         | Effect UI（`effect/ui`）と plover。部品は `@r_masseater/plover/ui` のものだけを使い、見た目は `src/theme.ts` と部品の引数で決める | [`start-plover-app`](github:masseater/plover/libs/plover/skills/start-plover-app/SKILL.md)       |
| plover を使わない画面（Tauri のデスクトップアプリなど） | Effect UI と `@r_masseater/dorvelin` の部品                                                                                       | [`use-dorvelin-parts`](github:masseater/plover/libs/dorvelin/skills/use-dorvelin-parts/SKILL.md) |

React の画面は新しく作らない。React が残るリポジトリでは、置き換えを頼まれるまでそのリポジトリの現行規則に従う。

## 体験が悪いと言われたとき

持ち主が場所を名指しせずに体験の悪さを伝えてきたら、部品ごとの手直しを並べず、画面全体を使う場面から組み直す。使う人がいつ開き、何をして閉じるかを先に書き、その場面で毎回使うものを前に、設定や管理の操作を奥に置く。持ち主は手直しの一覧を「そこじゃなくて、全体的に普通に体験悪い」「ユーザー視点に立って考えて」と退けている。

## ユースケース

| ユースケース                                                                                        | 使う場面                                                                                          |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [`write-effect-ui`](usecases/write-effect-ui.md)                                                    | Effect UI のコンポーネントやクエリ、コマンドを書く、直す、レビューする                            |
| [`choose-ui-component`](usecases/choose-ui-component.md)                                            | 絞り込みチップやラベル、見出し、表、入力欄、ページの枠を作る前に、場面の一覧から共有部品を選ぶ    |
| [`desktop-app-quality`](usecases/desktop-app-quality.md)                                            | デスクトップアプリを設計、開発、レビューし、各 OS の作法と日本語入力を確かめる                    |
| [`tune-plover-theme`](github:masseater/plover/libs/plover-skills/skills/tune-plover-theme/SKILL.md) | plover のアプリの色や角丸、密度、文字を、持ち主に画面を触って決めてもらい `src/theme.ts` へ入れる |

## 出典

- [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/063bee94c3f4df8453406c830b0a7df0f2860278/skills/react-best-practices)
