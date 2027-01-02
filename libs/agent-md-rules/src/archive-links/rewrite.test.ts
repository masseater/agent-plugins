import { differs, oracleProperty, pass } from "@tanstack/oracles";
import type { Observation } from "@tanstack/oracles";
import { Array as Arr, pipe } from "effect";
import { array, boolean, constantFrom, record } from "fast-check";

import { withOriginals } from "./rewrite.ts";

/** @hime5 agent-md-rules.test.rewrite.runs */
const RUNS = 100;

/** @hime5 agent-md-rules.test.rewrite.fixed-seed */
const FIXED_SEED = 1;

/** @hime5 agent-md-rules.test.rewrite.fixed-seeds */
const FIXED_SEEDS: readonly number[] = [FIXED_SEED];

/** @hime5 agent-md-rules.test.rewrite.authority */
const AUTHORITY = "libs/agent-md-rules/README.md, the command that archives links";

/** @hime5 agent-md-rules.test.rewrite.returned */
const RETURNED = "result";

/** @hime5 agent-md-rules.test.rewrite.page */
interface Page {
  readonly url: string;
  readonly escaped: string;
}

/** @hime5 agent-md-rules.test.rewrite.first-page */
const FIRST_PAGE: Page = {
  url: "https://example.com/article",
  escaped: "https://example.com/article",
};

/** @hime5 agent-md-rules.test.rewrite.second-page */
const SECOND_PAGE: Page = {
  url: "https://example.com/other?q=$&r=$1",
  escaped: "https://example.com/other?q=$&amp;r=$1",
};

/** @hime5 agent-md-rules.test.rewrite.timestamp */
const TIMESTAMP = "20260101000000";

/** @hime5 agent-md-rules.test.rewrite.archive */
const ARCHIVE = `https://web.archive.org/web/${TIMESTAMP}/`;

/** @hime5 agent-md-rules.test.rewrite.byte-order-mark */
const BYTE_ORDER_MARK = "\uFEFF";

/** @hime5 agent-md-rules.test.rewrite.link-shape */
type LinkShape = "link" | "titled" | "autolink" | "reference" | "footnote";

/** @hime5 agent-md-rules.test.rewrite.other-shape */
type OtherShape = "longer" | "inside" | "bare" | "code" | "fence" | "prose";

/** @hime5 agent-md-rules.test.rewrite.piece */
interface Piece {
  readonly shape: LinkShape | OtherShape;
  readonly page: Page;
}

/** @hime5 agent-md-rules.test.rewrite.plan */
interface Plan {
  readonly pieces: readonly Piece[];
  readonly isFirstArchived: boolean;
  readonly isSecondArchived: boolean;
  readonly hasMark: boolean;
}

/** @hime5 agent-md-rules.test.rewrite.target */
interface Target {
  readonly page: Page;
  readonly before: string;
  readonly label: number;
}

const observedResult = (observations: readonly Observation[]): unknown => {
  for (const entry of observations) {
    if (entry.checkpoint === RETURNED) {
      return entry.value;
    }
  }
  return { missingCheckpoint: RETURNED };
};

const isArchived = (plan: Plan, page: Page): boolean =>
  (page.url === FIRST_PAGE.url && plan.isFirstArchived) ||
  (page.url === SECOND_PAGE.url && plan.isSecondArchived);

/** @hime5 agent-md-rules.test.rewrite.written */
const WRITTEN: Readonly<Record<Piece["shape"], (target: Target) => string>> = {
  link: ({ page, before }) => `[page](${before}${page.escaped})`,
  titled: ({ page, before }) => `[page](<${before}${page.escaped}> "${page.escaped}")`,
  autolink: ({ page, before }) => `<${before}${page.url}>`,
  reference: ({ page, before, label }) =>
    `[page][r${label}]\n- [r${label}]: ${before}${page.escaped}`,
  footnote: ({ page, before, label }) => `[^f${label}]: [page](${before}${page.escaped})`,
  longer: ({ page }) => `<${page.url}/more>`,
  inside: ({ page }) => `<https://example.org/?to=${ARCHIVE}${page.url}>`,
  bare: ({ page }) => `${ARCHIVE}${page.url}`,
  code: ({ page }) => `\`${ARCHIVE}${page.url}\``,
  fence: ({ page }) => `~~~\n  ${ARCHIVE}${page.url}\n  ~~~`,
  prose: () => "prose",
};

const documentOf = (plan: Plan, beforeOf: (page: Page) => string): string => {
  const body = pipe(
    plan.pieces,
    Arr.map(({ shape, page }, label) => {
      const text = WRITTEN[shape]({ page, before: beforeOf(page), label });
      return `- ${text}\n`;
    }),
    Arr.join(""),
  );
  if (plan.hasMark) {
    return `${BYTE_ORDER_MARK}${body}`;
  }
  return body;
};

const archiveBefore =
  (plan: Plan) =>
  (page: Page): string => {
    if (isArchived(plan, page)) {
      return ARCHIVE;
    }
    return "";
  };

/** @hime5 agent-md-rules.test.rewrite.piece-arbitrary */
const piece = record({
  shape: constantFrom<Piece["shape"][]>(
    "link",
    "titled",
    "autolink",
    "reference",
    "footnote",
    "longer",
    "inside",
    "bare",
    "code",
    "fence",
    "prose",
  ),
  page: constantFrom(FIRST_PAGE, SECOND_PAGE),
});

/** @hime5 agent-md-rules.test.rewrite.pieces-arbitrary */
const pieces = array(piece, { maxLength: 8 });

oracleProperty({
  id: "agent-md-rules.rewrite.with-originals",
  owns: ["src/archive-links/rewrite.ts#withOriginals"],
  law: {
    statement:
      "withOriginals points every link to an archived copy at the page itself, however the link is written, and changes no other character: links to a page, longer URLs, and copies inside other URLs, in plain text and in code stay as they are.",
    authority: AUTHORITY,
    limits:
      "Evaluated on lists of up to 8 lines over two pages, each archived or not, with and without a byte order mark.",
  },
  histories: {
    arbitrary: record({
      pieces,
      isFirstArchived: boolean(),
      isSecondArchived: boolean(),
      hasMark: boolean(),
    }),
    runs: RUNS,
    fixedSeeds: FIXED_SEEDS,
  },
  model: (plan: Plan) => documentOf(plan, () => ""),
  driver: (plan: Plan, observe) => {
    const document = documentOf(plan, archiveBefore(plan));
    observe(RETURNED, withOriginals(document));
  },
  check: (_plan, observations, expected) =>
    differs(RETURNED, "links to copies are rewritten", observedResult(observations), expected) ??
    pass,
});
