---
name: domain-naming
description: コードのクラス、関数、型、モジュールに新しい名前を付けるとき、名前を見直すとき、ドメインモデルをレビューするときに読む。
---

# domain-naming

名前には業務に詳しい人が同じ対象を指すときの言葉を使う。HTTP や DB、CLI との接続層や汎用ユーティリティは仕組みの名前でよい。

まずプロジェクトの用語集を探し、なければ README と既存のコードから業務の言葉を拾う。次に対象が業務で何を表すかを 1 文で書く。書けなければ勝手に名付けず利用者に確かめる。

その 1 文の主語か目的語を名前に採る。用語集に語があればそれを使い、同じ対象に別の語を当てない。新しい概念は用語集に足し、足し方は [mattpocock/skills の domain-modeling](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/domain-modeling/SKILL.md) に従う。

既存の命名を見直すときは [references/smells.md](references/smells.md) の兆候を手がかりに、仕組みで名付けられた箇所を探す。
