import { it } from "@effect/vitest";
import { Array as Arr, Effect, Option } from "effect";
import { expect } from "vite-plus/test";

import { SkillFormatError, readSkill } from "./skill.ts";

/** @hime5 agent-visualize.skill-site.skill.test.line */
const LINE = "\n";

/** @hime5 agent-visualize.skill-site.skill.test.nested */
const NESTED = Arr.join(
  [
    "---",
    "name: auth",
    "description: >-",
    "  Implement JWT authentication.",
    "  Use when protecting procedures.",
    "metadata:",
    "  type: composition",
    "  library: trpc",
    "  library_version: '11.32.0'",
    "requires:",
    "  - server-setup",
    "  - middlewares",
    "sources:",
    "  - trpc/trpc:www/docs/server/authorization.md",
    "---",
    "",
    "# Authorization",
    "",
    "Body text.",
  ],
  LINE,
);

/** @hime5 agent-visualize.skill-site.skill.test.legacy */
const LEGACY = Arr.join(
  [
    "---",
    "name: db-core",
    "description: >",
    "  TanStack DB core concepts.",
    "type: core",
    "library: db",
    "library_version: 0.6.17",
    "---",
    "",
    "# Core",
  ],
  LINE,
);

it.effect("reads the Intent fields under metadata", () =>
  Effect.gen(function* nested() {
    const skill = yield* readSkill({ name: "auth", text: NESTED, references: [] });

    expect(skill).toMatchObject({
      name: "auth",
      description: "Implement JWT authentication. Use when protecting procedures.",
      type: Option.some("composition"),
      libraryVersion: Option.some("11.32.0"),
      requires: ["server-setup", "middlewares"],
      sources: ["trpc/trpc:www/docs/server/authorization.md"],
    });
    expect(skill.body).toBe("# Authorization\n\nBody text.");
  }),
);

it.effect("reads the older top-level type and library_version", () =>
  Effect.gen(function* legacy() {
    const skill = yield* readSkill({ name: "db-core", text: LEGACY, references: [] });

    expect(skill).toMatchObject({
      type: Option.some("core"),
      libraryVersion: Option.some("0.6.17"),
      requires: [],
      sources: [],
    });
  }),
);

it.effect("keeps the directory path as the name when the frontmatter name differs", () =>
  Effect.gen(function* nestedName() {
    const skill = yield* readSkill({
      name: "db-core/live-queries",
      text: NESTED,
      references: [],
    });

    expect(skill.name).toBe("db-core/live-queries");
  }),
);

it.effect("fails with the skill name when the frontmatter is missing", () =>
  Effect.gen(function* missing() {
    const failure = yield* readSkill({
      name: "bare",
      text: "# Only a body",
      references: [],
    }).pipe(Effect.flip);

    expect(failure).toBeInstanceOf(SkillFormatError);
    expect(failure.skill).toBe("bare");
  }),
);

it.effect("fails when the description is missing", () =>
  Effect.gen(function* noDescription() {
    const failure = yield* readSkill({
      name: "bad",
      text: "---\nname: bad\n---\n\n# Bad",
      references: [],
    }).pipe(Effect.flip);

    expect(failure.skill).toBe("bad");
  }),
);

it.effect.each([
  ["library_version", "library_version: 1.5"],
  ["type", "type: [core]"],
  ["requires", "requires: server-setup"],
  ["sources", "sources: [1]"],
])("fails when %s is written in a form that cannot be read", ([key, line]) =>
  Effect.gen(function* unreadable() {
    const failure = yield* readSkill({
      name: "odd",
      text: `---\nname: odd\ndescription: Odd fields.\n${line}\n---\n\n# Odd`,
      references: [],
    }).pipe(Effect.flip);

    expect(failure.skill).toBe("odd");
    expect(failure.reason).toContain(key);
  }),
);

it.effect("reads a field without a value as missing", () =>
  Effect.gen(function* empty() {
    const skill = yield* readSkill({
      name: "odd",
      text: "---\nname: odd\ndescription: Empty fields.\ntype:\nrequires:\n---\n\n# Odd",
      references: [],
    });

    expect(skill).toMatchObject({ type: Option.none(), requires: [] });
  }),
);
