import { expect, it } from "@effect/vitest";
import { Array as Arr, pipe } from "effect";

import { markdownPage } from "./markdown-page.ts";
import { pageText } from "./page-text.ts";
import { pageTitle } from "./page-title.ts";
import { externalReferences } from "./self-contained.ts";

const linesOf = (html: string): readonly string[] =>
  pipe(
    externalReferences(html),
    Arr.map(({ line, found }) => `${line}: ${found}`),
  );

it("外から読み込む要素を、行と属性で示す", () => {
  const html = Arr.join("\n")([
    "<!doctype html>",
    '<script src="https://cdn.example.com/a.js"></script>',
    '<link rel="stylesheet" href="//cdn.example.com/a.css">',
    '<img src="http://example.com/a.png">',
    '<img srcset="a.png 1x, https://example.com/b.png 2x">',
    '<template><iframe src="https://example.com/"></iframe></template>',
  ]);

  expect(linesOf(html)).toStrictEqual([
    '2: <script src="https://cdn.example.com/a.js">',
    '3: <link href="//cdn.example.com/a.css">',
    '4: <img src="http://example.com/a.png">',
    '5: <img srcset="a.png 1x, https://example.com/b.png 2x">',
    '6: <iframe src="https://example.com/">',
  ]);
});

it("スクリプトの中の通信を見つけ、文字列やコメントの中の同じ言葉は通す", () => {
  const html = `<script>
const note = "fetch('https://example.com')"; // new WebSocket("wss://example.com")
fetch("/api");
window.fetch("data:text/plain,ok");
navigator.sendBeacon("/log");
new WebSocket("wss://example.com");
</script>
<script type="module">import x from "https://esm.sh/x";</script>`;

  expect(linesOf(html)).toStrictEqual([
    "3: <script> calls fetch",
    "5: <script> calls sendBeacon",
    "6: <script> calls WebSocket",
    '8: <script> calls import "https://esm.sh/x"',
  ]);
});

it("自己完結した HTML と、よそへのリンクは通す", () => {
  expect(
    linesOf(
      '<a href="https://example.com/">x</a><img src="data:image/png;base64,AA=="><script>1+1</script><script src="./app.js"></script>',
    ),
  ).toStrictEqual([]);
});

it("Markdown を読めるページにし、題名と本文を取り出せる", () => {
  const html = markdownPage(
    "# 設計\n\n| a | b |\n| - | - |\n| 1 | <script>x</script> |\n",
    "設計 & 案",
  );

  expect(pageTitle(html)).toMatchObject({ value: "設計 & 案" });
  expect(pageText(html)).toBe("設計 & 案 設計 a b 1 <script>x</script>");
  expect(linesOf(html)).toStrictEqual([]);
});
