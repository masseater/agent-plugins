---
description: 持ち主のリポジトリに issue を立てるとき、issue を書き直すときに読む。
metadata:
  keywords: issue, 起票, 目的, 完成状態, body, ラベル, label
---

# issue を立てる

上流のリポジトリに出す issue は [上流](upstream.md) に従う。

`masseater/masseater.dev` 以外のリポジトリでは issue 機能を無効にしているため、どのリポジトリに関する作業でも持ち主の issue は `masseater/masseater.dev` に立てる。

## 前提

- <skill:mstyle-principles#principle-write-only-unknowns>
- <skill:mstyle-principles#principle-one-place>
- <skill:mstyle-principles#principle-write-natural-japanese>

## 手順

1. `gh api -X GET search/issues -f q='repo:masseater/masseater.dev <キーワード> is:issue'` で重複を探す。あれば新しく立てず、その issue の body を書き直す。
2. タイトルに完成状態を 1 文で書く。
3. body には `## 目的` と `## 完成状態` の 2 節だけを書き、経緯や現状の説明は入れない。[ドメインと境界を設計する](domain-design.md) で確定した事前設計がある issue では、`## 設計` 節を足してその設計を書く。`## 設計` には定義のインターフェースと定義例まで載せ、issue だけで設計が読める形にする。持ち主は issue だけを別のモデルに渡して設計をレビューさせる。
4. 完成状態は達成したかを客観的に判定できる文で箇条書きにする。
5. 他製品の評価や批判（「作りが悪い」など）は書かず、不採用のものは「〜は使わない」と決定事実だけを書く。
6. 「作る予定はない」のような見込みを書かない。
7. body だけで完結させ、コメント（リプライ）で補足しない。内容を改めるときは body 自体を書き換える。
8. ラベルは最大 1 個とし、次の順で最初に当てはまる 1 つだけを `--label` で付ける。どれにも当てはまらない運用・承認・名称変更・ダッシュボード等にはラベルを付けず、新しいラベルも作らない。
   - `project`：まだ存在しない新しいアプリ・サービス・独立ツールをゼロから作る
   - `bug`：落ちる・誤動作する・誤判定する・権限や情報が漏れる欠陥を正す
   - `feature`：既存のプロダクト・ツールに新しい画面・API・コマンド・設定項目を足す
   - `improve`：機能は増やさず、速度・費用・精度・使い勝手など外から測れる品質を上げる
   - `refactor`：外から見える機能は変えず、重複統合・不要物撤去・移設・検査強制で内部を整える

## 返事

issue のリンクを伝える。
