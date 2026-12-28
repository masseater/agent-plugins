---
name: gitbook-pages
description: Markdown で書いた資料を GitBook 風に複数ページの HTML へ変換し、Artifact で公開する。説明資料を HTML で作るときに使う。
---

# gitbook-pages

HTML 資料を作るたびにレイアウトやスタイルを一から書かせると、中身より画面の組み立てに手数を取られる上、サイドバー、目次、ページ間の見た目も資料ごとにばらつく。

AI は中身の Markdown と目次構成だけを書き、どの資料も共通の GitBook 風レイアウトでサイドバーの項目ごとに独立したページとして読める状態を保つ。

## 原稿の構成

資料ごとにスクラッチパッドか作業ディレクトリの下にディレクトリを作り、目次の `outline.ts` と各ページの `.md` を置く。

```ts
import { outline } from "@r_masseater/agent-visualize/site";

export default outline({
  title: "資料の名前",
  groups: [
    {
      title: "グループの名前",
      pages: [
        {
          title: "概要",
          file: "overview.md",
          pages: [{ title: "詳細", file: "overview/detail.md" }],
        },
        { title: "手順", file: "steps.md" },
      ],
    },
  ],
});
```

| 対象             | 仕様と間違いやすい点                                                                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 目次             | 実行されず読み取られるだけなので、変数、展開、`outline` 以外の呼び出しは使えない。グループの `title` は省ける。書ける形は `bunx @r_masseater/agent-visualize guide site` で確かめる |
| 先頭のページ     | 目次の最上段のページが `index.html`（Artifact 本体）になるため、最初に読むページを一番上に置く                                                                                      |
| 各ページの見出し | `# ページの名前` で始める。`##` と `###` が右側の目次「このページ」に並ぶため、見出しは目次として通る語句にする                                                                     |
| 使える記法       | GFM（表、箇条書き、番号付きリスト、コードブロック、リンク、画像）、`> [!NOTE\|TIP\|IMPORTANT\|WARNING\|CAUTION]` だけを使う。生の HTML は文字のまま表示されるため書かない           |
| 図               | <skill:cogload#infographic> に従って SVG で描き、`![図の内容](figure.svg)` で載せる。`mermaid` は図にならないため使わない                                                           |
| ページ間リンク   | `.md` の相対パスで書く。公開後の HTML 名へ自動で変換され、目次に載っていないページへのリンクはビルドエラーになる                                                                    |

## ビルドと公開

```sh
bunx @r_masseater/agent-visualize pages <資料のディレクトリ>/outline.ts <出力先>
```

出力された JSON の `file_path` と `files` をそのまま Artifact の publish に渡す。手直しするときは Markdown を編集して同じ `<出力先>` にビルドし直し、別 URL にならないよう同じ `file_path` で再度 publish する。
