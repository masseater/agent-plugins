---
name: lessons-css
description: CSS の `animation` をビルドで縮めるとき、スクロールに連動する CSS アニメーションを書くとき、`calc()` にカスタムプロパティを渡すとき、CSP のある開発サーバーで CSS を当てるとき、Effect UI や dorvelin を `style-src 'self'` のページやブラウザ拡張機能で使うとき、文字が画面の外に出ているかをブラウザで測るときに読む。
---

# lessons-css

## `animation: 1s linear both` のように名前のない一括指定を書くと、ビルドで `none` に縮められ、最後のコマが残らない

| 項目       | 内容                                                                                                                                                                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 長さや `both` を共通の規則に置き、`animation-name` だけを要素ごとの規則で足したら、開発中は動くのに、ビルドしたページでは最後のコマと止め絵が消えた。                                                                                   |
| 原因       | 名前のない `animation` は単独では何も動かさないので、Vite のビルドの CSS の縮小が `animation: none` に書き換える。別の規則が名前を足すことは見ていない。                                                                                |
| 避け方     | 名前を別の規則で足すときは、`animation-duration`、`animation-timing-function`、`animation-fill-mode` を 1 つずつ書く。条件で変える値はカスタムプロパティに入れて親で切り替えると、`!important` も詳細度の高いセレクターも要らなくなる。 |
| 根拠       | Vite+ 1.12 の `vp build` の出力。<https://github.com/masseater/plover/blob/a9cabd8d8afd0b28794cb8ec10bee52fc49d0946/libs/plover/src/design-system/kit.css> の `data-act-stage` の規則                                                   |

## CSP の `style-src` が `'unsafe-inline'` を許さないと、開発サーバーが当てる CSS は 1 つも効かない

| 項目       | 内容                                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | plover の開発サーバーで `import "./x.css"` した CSS が当たらなかった。ビルドしたページでは当たった。                                                                            |
| 原因       | Vite の開発サーバーは CSS を `<style>` として差し込み、CSP がそれを止める。                                                                                                     |
| 避け方     | `import text from "./x.css?inline"` で文字列として読み、`new CSSStyleSheet()` に `replaceSync` して `document.adoptedStyleSheets` に足す。この形は `style-src` に止められない。 |
| 根拠       | <https://github.com/masseater/plover/blob/13064f1729456ef1c72b8a427cf82c885baf5557/libs/plover/src/split-build/act-preview.ts>                                                  |

## CSP の `style-src` が `'unsafe-inline'` を許さないと、`setAttribute("style", …)` は効かず、`element.style` への代入は効く

| 項目       | 内容                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 起きたこと | `style-src 'self'` の拡張機能のページで、Chrome の拡張機能のエラー一覧に「Applying inline style violates…」が並んだ。読み上げ用に隠すはずの要素にも style が当たらない。                                                                                                                                                                                                                                                                                                       |
| 原因       | CSP は `style` 属性の文字列を止め、CSSOM への代入は止めない。effect 4.2.3 の `BrowserRouter` と `@r_masseater/dorvelin` 0.4.0 の `live-region` は、読み上げ用の要素を `setAttribute("style", …)` で隠す。Effect UI の `.style({ … })` は CSSOM を使うので止められない。                                                                                                                                                                                                        |
| 避け方     | CSP は緩めず、`element.style.cssText = …` か `element.style.setProperty(…)` に替える。ライブラリの中なら、直った版が出るまで `patchedDependencies` で替える。テストでは `context.on("console")` で `chrome-extension:` から出た `error` を集め、1 件でもあれば落とす。                                                                                                                                                                                                         |
| 根拠       | Chromium 159 の `style-src 'self'` の拡張機能のページで、`setAttribute` と `innerHTML` の中の `style` は無効、`cssText` と `setProperty` は有効だった。パッチは <https://github.com/masseater/nicovault/blob/933f008a84ec7fdda625024d88e6f39247ba89c1/patches/dorvelin.patch> と同じ場所の `effect.patch`、検査は <https://github.com/masseater/nicovault/blob/933f008a84ec7fdda625024d88e6f39247ba89c1/apps/nicovault-extension/src/e2e/extension.fixture.ts> の `errorsIn`。 |

## 文字のはみ出しを要素の `getBoundingClientRect()` で測ると、箱からあふれた文字を見落とす

| 項目       | 内容                                                                                                                    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `white-space: nowrap` の長い文が画面の外まで伸びているのに、検査は画面の中にあると答えた。                              |
| 原因       | 要素の矩形は箱の大きさで、箱からあふれた文字を含まない。                                                                |
| 避け方     | 文字のノードを `Range` で囲み、`range.getClientRects()` で行ごとに測る。                                                |
| 根拠       | <https://github.com/masseater/plover/blob/804d4f106207d442faadd7f40cf4c8dc158143fd/libs/plover-act/src/replay/words.ts> |

## `scroll-padding` を持つページでは、`view()` の始まりと終わりがその分ずれる

| 項目       | 内容                                                                                                                                            |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `scroll-padding-top` のあるページへ `view()` の動きを移したら、元のページと同じ割合を書いても、動きの始まりと終わりがヘッダーの高さだけずれた。 |
| 原因       | `view-timeline-inset` の既定の `auto` は 0 ではなく、スクロールする箱の `scroll-padding` を使う。                                               |
| 避け方     | `view-timeline-inset: 0` を書くか、`view(block 0px)` のように端の値を渡す。                                                                     |
| 根拠       | <https://drafts.csswg.org/scroll-animations-1/#view-timeline-inset> 、<https://github.com/masseater/plover/pull/187>                            |

## カスタムプロパティに単位のない `0` を入れて `calc()` で足すと、その宣言が丸ごと無効になる

| 項目       | 内容                                                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `--x: 0` を位置の計算 `calc(-50% + var(--x))` に渡した要素だけ、ほかの移動も含めて動かなかった。エラーは出ない。           |
| 原因       | `calc()` の中の `0` は数で、長さではない。数と長さは足せないので、値を計算する時点で宣言が無効になり、位置は初期値に戻る。 |
| 避け方     | 長さとして使うカスタムプロパティには `0px` と書く。                                                                        |
| 根拠       | <https://drafts.csswg.org/css-values-4/#calc-type-checking>                                                                |
