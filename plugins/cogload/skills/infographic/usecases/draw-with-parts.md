---
description: agent-visualize に部品がある型の図を描くときに読む。
---

# 部品での描画

型に対応する部品が用意されている図は HTML と SVG を手で書かず、[`@r_masseater/agent-visualize`](https://github.com/masseater/agent-plugins/blob/acde69135ebba8ac815b96b2dce20016952447e9/libs/agent-visualize/README.md) で描く。配置は内容から自動で決まり、色と形は [palette.md](../references/palette.md) と同じ値で出る。

## 部品と型

| 型                       | 部品        |
| ------------------------ | ----------- |
| フロー（主役の数字つき） | `flow`      |
| 分岐つきのフロー         | `fork`      |
| サイクル                 | `cycle`     |
| 漏斗                     | `funnel`    |
| タイムライン             | `timeline`  |
| 構成図                   | `sysmap`    |
| ツリー                   | `tree`      |
| 入れ子の箱               | `nested`    |
| 2 軸の位置づけ図         | `quadrant`  |
| 注記付きの絵             | `annotated` |
| 折れ線                   | `trend`     |
| 棒グラフ、基準線つきの棒 | `bars`      |
| 積み上げ棒               | `stacked`   |
| サンキー図               | `sankey`    |
| 同じ記号の列             | `isotype`   |

16 種の型のうち絵そのものを描く図や既存部品の組み合わせにない構図は、[SKILL.md](../SKILL.md) の手順どおり HTML とインライン SVG で手書きし、agent-visualize に部品として追加できないかもあわせて検討する。

## 手順

まず [SKILL.md](../SKILL.md) に従って、図の主役と場面を決める。

次に `bunx @r_masseater/agent-visualize guide figure` を実行し、書ける形と各部品の引数を確かめる。

確かめたら、`@r_masseater/agent-visualize/figure` から部品を 1 つ import し、それを `export default` するファイルを `figure.ts` に書く。部品へ渡す要素に `kind`、`icon`、短い `body` を指定する。`kind` は `person`、`system`、`data`、`amount`、`condition`、`outside` のいずれかを選び、`icon` には Material Symbols の名前を入れる。ファイルは実行されず読み取られるだけなので、変数、展開、部品以外の関数の呼び出しは使えない。部品ごとの見本は [agent-visualize のスキル](https://github.com/masseater/agent-plugins/blob/acde69135ebba8ac815b96b2dce20016952447e9/libs/agent-visualize/skills/draw-infographic/references/parts.md) にある。

`bunx @r_masseater/agent-visualize figure figure.ts` を実行すると、`figure.light.svg` と `figure.dark.svg` ができる。生成された SVG をブラウザで開いて PNG に書き出し、[SKILL.md](../SKILL.md) と同じ観点で画像を目で見て確かめる。

## 文字の扱い

出力される SVG では文字が `<text>` ではなく図形の輪郭になる。検索、翻訳、音声読み上げで文字を拾わせたい箇所には `--format pdf` で書き出した PDF を使うこと。日本語の描画には Noto Sans CJK JP を入れておく。また `trend`、`stacked`、`funnel`、`sankey` は初回描画時に Typst の配布元から primaviz を取得するため、ネットワーク接続が要る。
