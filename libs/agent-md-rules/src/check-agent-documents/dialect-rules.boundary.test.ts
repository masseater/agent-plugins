import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { testRepository } from "@r_masseater/vpa-lintframe/testing";
import { y8 } from "@r_masseater/y8";
import { recommended } from "@r_masseater/y8-rules";
import { Array as Arr, Effect, FileSystem, Option, Order, Path, Schema, pipe } from "effect";
import { expect } from "vite-plus/test";

import { agentMdRules } from "./agent-md-rules-preset.ts";

/** @hime5 agent-md-rules.test.dialect-rules.fixtures */
const FIXTURES = new URL("../../fixtures", import.meta.url).pathname;

/** @hime5 agent-md-rules.test.dialect-rules.expected */
const EXPECTED = "expected.json";

/** @hime5 agent-md-rules.test.dialect-rules.line */
const LINE = "\n";

/** @hime5 agent-md-rules.test.dialect-rules.config */
const CONFIG: ReturnType<typeof agentMdRules> = { extends: [recommended(), agentMdRules()] };

/** @hime5 agent-md-rules.test.dialect-rules.shown */
const SHOWN =
  /^(?:agent-md\/|docs\/link-target-exists$|skill-md\/script-commands-outside-skill-md$)/u;

/** @hime5 agent-md-rules.test.dialect-rules.reported-schema */
const Reported = Schema.Struct({ rule: Schema.String, file: Schema.String, line: Schema.Finite });

/** @hime5 agent-md-rules.test.dialect-rules.expected-schema */
const Expected = Reported.pipe(Schema.Array, Schema.fromJsonString);

const byPlace = Order.combine(
  Order.mapInput(Order.String, (reported: typeof Reported.Type) => reported.file),
  Order.mapInput(Order.Number, (reported: typeof Reported.Type) => reported.line),
);

const lintFixture = Effect.fn(function* lintFixture(name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const { root, lint } = yield* testRepository(y8(), {});
  yield* fs.copy(path.join(FIXTURES, name), root);
  const text = yield* fs.readFileString(path.join(root, EXPECTED));
  yield* fs.remove(path.join(root, EXPECTED));
  return { text, findings: yield* lint(CONFIG) };
});

const reportsExpected = Effect.fn(function* reportsExpected(name: string) {
  const { text, findings } = yield* lintFixture(name);
  const expected = yield* Schema.decodeEffect(Expected)(text);
  const reported = pipe(
    findings,
    Arr.filter(({ rule }) => SHOWN.test(rule)),
    Arr.map(({ rule, file, line }) => ({
      rule,
      file,
      line: Option.getOrThrow(Option.fromUndefinedOr(line)),
    })),
    Arr.sortWith((each) => each, byPlace),
  );

  expect(reported).toStrictEqual(expected);
}, Effect.scoped);

layer(nodeServices)("the agent-md dialect", (it) => {
  it.effect("reports nothing for skills that follow the dialect", () => reportsExpected("valid"));

  it.effect("reports frontmatter outside the dialect", () => reportsExpected("frontmatter"));

  it.effect("reports skill references outside the dialect", () => reportsExpected("references"));

  it.effect("reports misspelled and empty sections", () => reportsExpected("headings"));

  it.effect("reports links that are broken or not pinned", () => reportsExpected("links"));

  it.effect("reports commands of a skill's scripts outside SKILL.md", () =>
    reportsExpected("scripts"),
  );

  it.effect("reports the frontmatter and sections of the documents a skill bundles", () =>
    reportsExpected("documents"),
  );

  it.effect("keeps the references of a published package free of frontmatter", () =>
    reportsExpected("published"),
  );

  it.effect("judges a skill of a package that stands in a directory named skills", () =>
    reportsExpected("nested"),
  );
});

layer(nodeServices)("the list of archived copies", (it) => {
  it.effect("is reported on a linked page when it is not readable", () =>
    reportsExpected("unreadable-archive"),
  );

  it.effect("is named in the finding when it is not readable", () =>
    Effect.gen(function* unreadable() {
      const { findings } = yield* lintFixture("unreadable-archive");
      const messages = pipe(
        findings,
        Arr.map(({ message }) => message),
        Arr.join(LINE),
      );

      expect(messages).toContain("archived-links.json is not readable");
    }).pipe(Effect.scoped),
  );
});
