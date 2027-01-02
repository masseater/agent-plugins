import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { describe, expect, it, layer } from "@effect/vitest";
import { Effect, FileSystem, Option } from "effect";

import {
  afterSteps,
  blockOf,
  contextOf,
  currentDir,
  folderOf,
  planSteps,
} from "./current-skill.ts";
import type { Current } from "./current-skill.ts";
import { NO_SKILLS } from "./invoked-skills.ts";
import type { InvokedState } from "./invoked-skills.ts";

/** @hime5 mstyle.hooks.lib.current-skill.test.skill */
const SKILL: Current = {
  key: "demo/rule",
  name: "demo:rule",
  dir: "/p/demo/skills/rule",
  text: "# rule",
  sha: "new",
};
/** @hime5 mstyle.hooks.lib.current-skill.test.second-generation */
const SECOND_GENERATION = 2;
/** @hime5 mstyle.hooks.lib.current-skill.test.state */
const STATE: InvokedState = {
  ...NO_SKILLS,
  skills: {
    [SKILL.key]: { name: SKILL.name, dir: SKILL.dir, delivered: "old", uuid: "u", order: 0 },
  },
};
/** @hime5 mstyle.hooks.lib.current-skill.test.size */
const SIZE = blockOf(SKILL).length;
/** @hime5 mstyle.hooks.lib.current-skill.test.too-small */
const TOO_SMALL = 10;

describe("planSteps", () => {
  it("injects a skill that fits and asks for one that never fits", () => {
    expect(planSteps(STATE, [SKILL], SIZE)).toStrictEqual([
      { kind: "inject", reason: "update", skill: SKILL },
    ]);
    expect(planSteps(STATE, [SKILL], TOO_SMALL)).toStrictEqual([
      { kind: "ask", reason: "update", skill: SKILL },
    ]);
  });

  it("keeps a skill for the next call once the room is used up", () => {
    expect(planSteps(STATE, [SKILL, SKILL], SIZE)).toStrictEqual([
      { kind: "inject", reason: "update", skill: SKILL },
    ]);
  });
});

describe("afterSteps", () => {
  it("remembers what was delivered and what was asked", () => {
    const [injected, asked] = [
      afterSteps(STATE, [{ kind: "inject", reason: "update", skill: SKILL }]),
      afterSteps(STATE, [{ kind: "ask", reason: "update", skill: SKILL }]),
    ];

    expect(injected.skills[SKILL.key]).toMatchObject({ delivered: "new" });
    expect(asked.skills[SKILL.key]).toMatchObject({ delivered: "old", asked: "new" });
  });
});

describe("contextOf", () => {
  it("says nothing without a step", () => {
    expect(contextOf([])).toStrictEqual(Option.none());
  });
});

layer(nodeServices)("currentDir", (test) => {
  test.effect("follows a synced plugin to its current generation", () =>
    Effect.gen(function* follows() {
      const fs = yield* FileSystem.FileSystem;
      const root = yield* fs.makeTempDirectoryScoped();
      const account = `${root}/plugins/synced/account`;
      yield* fs.makeDirectory(account, { recursive: true });
      yield* fs.writeFileString(
        `${account}/manifest.json`,
        '{"plugins":[{"name":"demo","generation":2}]}',
      );
      const synced = yield* currentDir(`${account}/demo/skills/rule`);
      const local = yield* currentDir("/r/demo/skills/rule");

      expect([synced, local]).toStrictEqual([
        `${account}/${folderOf("demo", SECOND_GENERATION)}/skills/rule`,
        "/r/demo/skills/rule",
      ]);
    }),
  );
});
