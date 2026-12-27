import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Option } from "effect";

import {
  CODE_RERANK_INSTRUCTION,
  WEB_RERANK_INSTRUCTION,
  extractSearchCandidates,
  extractSearchQuery,
  rerankInstructionFor,
} from "./search-extract.ts";

/** @hime5 sarashina-equipment.hooks.lib.search-extract.test.zero */
const ZERO = 0;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.test.two */
const TWO = 2;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.test.three */
const THREE = 3;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.test.four */
const FOUR = 4;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.test.twenty */
const TWENTY = 20;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.test.twenty-five */
const TWENTY_FIVE = 25;

const makeLines = (count: number): string =>
  Arr.makeBy(count, (idx) => `src/file${idx}.ts:10:const x = ${idx};`).join("\n");

describe("search-extract code tools", () => {
  it("groups Grep lines per file and supports 0/3/4/20/25 candidate counts", () => {
    const grouped = extractSearchCandidates(
      "Grep",
      "src/a.ts:1:foo\nsrc/a.ts:5:bar\nsrc/b.ts:2:baz",
    );

    expect(extractSearchCandidates("Grep", "")).toStrictEqual([]);
    expect(extractSearchCandidates("Grep", makeLines(THREE))).toHaveLength(THREE);
    expect(extractSearchCandidates("Grep", makeLines(FOUR))).toHaveLength(FOUR);
    expect(extractSearchCandidates("Grep", makeLines(TWENTY))).toHaveLength(TWENTY);
    expect(extractSearchCandidates("Grep", makeLines(TWENTY_FIVE))).toHaveLength(TWENTY_FIVE);
    expect(grouped).toStrictEqual([
      { id: "src/a.ts", title: "src/a.ts", snippet: "1:foo | 5:bar" },
      { id: "src/b.ts", title: "src/b.ts", snippet: "2:baz" },
    ]);
  });

  it("extracts Glob filenames from object, array, and string forms", () => {
    expect(extractSearchCandidates("Glob", { filenames: ["a.ts", "b.ts", "a.ts"] })).toHaveLength(
      TWO,
    );
    expect(extractSearchCandidates("Glob", ["x.ts", "y.ts"])).toHaveLength(TWO);
    expect(extractSearchCandidates("Glob", "p.ts\nq.ts\n")).toHaveLength(TWO);
    expect(extractSearchCandidates("Glob", { malformed: 123 })).toStrictEqual([]);
  });
});

describe("search-extract web and queries", () => {
  it("extracts WebSearch results from structured objects and markdown links", () => {
    const structured = extractSearchCandidates("WebSearch", {
      results: [
        { title: "Docs", url: "https://docs.example.com", snippet: "Official" },
        { title: "Blog", url: "https://blog.example.com", snippet: "Post" },
      ],
    });
    const firstStructured = Option.map(Arr.get(structured, ZERO), (item) => item.title);
    const markdown = extractSearchCandidates(
      "WebSearch",
      "See [Sarashina Docs](https://docs.sarashina.ai/) and [Press](https://example.com/press).",
    );
    const firstMarkdown = Option.map(Arr.get(markdown, ZERO), (item) => item.id);

    expect(structured).toHaveLength(TWO);
    expect(firstStructured).toStrictEqual(Option.some("Docs"));
    expect(markdown).toHaveLength(TWO);
    expect(firstMarkdown).toStrictEqual(Option.some("https://docs.sarashina.ai/"));
  });

  it("extracts queries and selects instructions by tool", () => {
    expect(extractSearchQuery("Grep", { pattern: "foo", path: "src" })).toBe("foo src");
    expect(extractSearchQuery("WebSearch", { query: "sarashina api" })).toBe("sarashina api");
    expect(rerankInstructionFor("Grep")).toBe(CODE_RERANK_INSTRUCTION);
    expect(rerankInstructionFor("WebSearch")).toBe(WEB_RERANK_INSTRUCTION);
  });
});
