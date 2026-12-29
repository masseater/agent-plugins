---
name: lessons-css
description: CSS の `animation` をビルドで縮めるとき、スクロールに連動する CSS アニメーションを書くとき、CSP のある開発サーバーで CSS を当てるとき、文字が画面の外に出ているかをブラウザで測るときに読む。
---

# lessons-css

## `animation: 1s linear both` のように名前のない一括指定を書くと、ビルドで `none` に縮められ、最後のコマが残らない

| 項目       | 内容                                                                                                                                                                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 長さや `both` を共通の規則に置き、`animation-name` だけを要素ごとの規則で足したら、開発中は動くのに、ビルドしたページでは最後のコマと止め絵が消えた。                                                                                   |
| 原因       | 名前のない `animation` は単独では何も動かさないので、Vite のビルドの CSS の縮小が `animation: none` に書き換える。別の規則が名前を足すことは見ていない。                                                                                |
| 避け方     | 名前を別の規則で足すときは、`animation-duration`、`animation-timing-function`、`animation-fill-mode` を 1 つずつ書く。条件で変える値はカスタムプロパティに入れて親で切り替えると、`!important` も詳細度の高いセレクターも要らなくなる。 |
| 根拠       | Vite+ 1.12 の `vp build` の出力。https://github.com/masseater/plover/blob/main/libs/plover/src/design-system/kit.css の `data-act-stage` の規則                                                                                         |

## CSP の `style-src` が `'unsafe-inline'` を許さないと、開発サーバーが当てる CSS は 1 つも効かない

| 項目       | 内容                                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | plover の開発サーバーで `import "./x.css"` した CSS が当たらなかった。ビルドしたページでは当たった。                                                                            |
| 原因       | Vite の開発サーバーは CSS を `<style>` として差し込み、CSP がそれを止める。                                                                                                     |
| 避け方     | `import text from "./x.css?inline"` で文字列として読み、`new CSSStyleSheet()` に `replaceSync` して `document.adoptedStyleSheets` に足す。この形は `style-src` に止められない。 |
| 根拠       | https://github.com/masseater/plover/blob/main/libs/plover/src/split-build/act-preview.ts                                                                                        |

## 文字のはみ出しを要素の `getBoundingClientRect()` で測ると、箱からあふれた文字を見落とす

| 項目       | 内容                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------ |
| 起きたこと | `white-space: nowrap` の長い文が画面の外まで伸びているのに、検査は画面の中にあると答えた。 |
| 原因       | 要素の矩形は箱の大きさで、箱からあふれた文字を含まない。                                   |
| 避け方     | 文字のノードを `Range` で囲み、`range.getClientRects()` で行ごとに測る。                   |
| 根拠       | https://github.com/masseater/plover/blob/main/libs/plover-act/src/replay/words.ts          |
