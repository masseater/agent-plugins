import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer, vi } from "@effect/vitest";
import { toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, Option, Record as Rec, Schema, pipe } from "effect";

import { openBranch, saveBranch } from "./lib/branch.ts";
import { continueThread, joinProject, markArchived, nowIso, openRepository } from "./lib/index.ts";
import { called, chatWakeOf, heard, remembered, wakeOf } from "./test-lines.ts";
import {
  ask,
  homeOf,
  inside,
  makeWorld,
  read,
  register,
  removeFile,
  stop,
  storeAt,
  withSettings,
  write,
} from "./test-world.ts";
import type { Place } from "./test-world.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.first */
const FIRST = "chan_first";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.second */
const SECOND = "chan_second";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.other */
const OTHER = "chan_other";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.branch */
const BRANCH = `project/${FIRST}`;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.timeout */
const TIMEOUT = 60_000;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.own */
const OWN = ".cpe-claude-project-expander";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.memory */
const MEMORY = "memory/channel_private/a.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.coordinator */
const COORDINATOR = { CLAUDE_CODE_TERMINAL_MCP_TOOLS: "mcp__hearthbot__start_thread" };
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.wake */
const WAKE = { thread: "cmsg_w", text: "続けて" };

vi.stubEnv("GIT_ALLOW_PROTOCOL", "file");

const worked = Effect.fn(function* worked(
  place: Place,
  thread: string,
  lines: (at: string) => readonly unknown[] = () => [],
) {
  const at = yield* nowIso;
  yield* stop(place, [...heard(place, { at, thread, text: thread }), ...lines(at)]);
});

const settings = (at: string, instructions: string): readonly unknown[] =>
  called({
    at,
    name: "mcp__hearthbot__get_project_settings",
    input: {},
    result: `data\n    ${toJson({ name: "曲作り", instructions })}\nend`,
  });

const joins = (place: Place): ReturnType<typeof joinProject> =>
  joinProject(homeOf(FIRST, place)).pipe(inside(place));

const coordinatorOf = (place: Place): Place => withSettings(place, COORDINATOR);

const asked = (place: Place, thread = WAKE.thread): ReturnType<typeof ask> =>
  ask(place, wakeOf(place, { ...WAKE, thread }));

const wrote = Effect.fn(function* wrote(
  place: Place,
  thread: string,
  { file, memory }: Readonly<{ file: string; memory: string }>,
) {
  yield* write(place, "score.md", file);
  yield* worked(place, thread, (at) => remembered(at, memory));
});

const readAll = Effect.fn(function* readAll(place: Place, names: readonly string[]) {
  const texts = yield* Effect.forEach(names, (name) => read(place, name), { concurrency: 1 });
  return pipe(texts, Arr.map(Option.getOrElse(() => "")));
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.archived-schema */
const ArchivedSchema = Schema.Struct({ archived: Schema.Boolean });
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.entry-schema */
const EntrySchema = Schema.Struct({ members: Schema.Record(Schema.String, ArchivedSchema) });
const decodeCatalog = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, EntrySchema)),
);

const archivedIn = (text: Option.Option<string>): Readonly<Record<string, boolean>> =>
  pipe(
    text,
    Option.flatMap((found) => decodeCatalog(found)),
    Option.match({
      onNone: () => [],
      onSome: (catalog) =>
        pipe(
          Rec.values(catalog),
          Arr.flatMap(({ members }) => Rec.toEntries(members)),
        ),
    }),
    Arr.map(([id, { archived }]) => [id, archived] as const),
    Rec.fromEntries,
  );

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.joined-projects */
const joinedProjects = Effect.gen(function* joinedProjects() {
  const world = yield* makeWorld();
  const first = world.placeOf(FIRST);
  const second = world.placeOf(SECOND);
  yield* register(first);
  yield* storeAt(second);
  yield* write(first, "score.md", "一番");
  yield* worked(first, "cmsg_a", (at) => [...remembered(at, "一番"), ...settings(at, "指示 1")]);
  const report = yield* joins(second);
  return { ...world, first, second, report };
});

const lose = Effect.fn(
  function* lose(place: Place) {
    const directory = yield* openRepository("owner/store");
    const draft = yield* openBranch(directory, FIRST);
    yield* draft.set("state.json", toJson({ name: "曲作り", projects: [place.project] }));
    yield* saveBranch(draft, { project: FIRST, files: draft.changed(), message: "失う" });
  },
  (effect, place) => inside(place)(effect),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.clashed-file */
const clashedFile = Effect.gen(function* clashedFile() {
  const world = yield* joinedProjects;
  yield* write(world.second, "score.md", "二番");
  yield* worked(world.second, "cmsg_b");
  yield* write(world.first, "score.md", "三番");
  yield* worked(world.first, "cmsg_c");
  return world;
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.recorded-projects */
const recordedProjects = Effect.gen(function* recordedProjects() {
  const world = yield* makeWorld();
  const first = world.placeOf(FIRST);
  const second = world.placeOf(SECOND);
  yield* register(first);
  yield* worked(first, "cmsg_a", (at) => remembered(at, "一番"));
  yield* register(second);
  yield* write(second, "own.md", "自分の");
  yield* worked(second, "cmsg_b", (at) => remembered(at, "二番"));
  return { ...world, second };
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.sync-test.accounts */
const accounts = Effect.gen(function* accounts() {
  const { placeOf, stored } = yield* makeWorld();
  const mine = { CLAUDE_CODE_ACCOUNT_UUID: "a" };
  const first = withSettings(placeOf(FIRST), mine);
  const second = withSettings(placeOf(SECOND), mine);
  const other = withSettings(placeOf(OTHER), { CLAUDE_CODE_ACCOUNT_UUID: "b" });
  yield* Effect.forEach([first, second, other], register, { concurrency: 1, discard: true });
  yield* worked(first, "cmsg_a");
  yield* worked(other, "cmsg_o");
  return { stored, first, second };
});

layer(nodeServices, { excludeTestServices: true })("a project that joins another", (test) => {
  test.effect(
    "gets its files, memory and the threads of the other",
    () =>
      Effect.gen(function* arrives() {
        const { second, report } = yield* joinedProjects;
        const [score, log] = yield* readAll(second, [
          "score.md",
          `${OWN}/others/threads/cmsg_a/log.md`,
        ]);
        const told = yield* asked(second);

        expect([report.name, score]).toStrictEqual(["曲作り", "一番"]);
        expect(log).toContain("cmsg_a");
        expect(told).toContain("/channel_private/a.md");
        expect(told).toContain("memory_write");
        expect(told).toContain("others/README.md");
      }),
    TIMEOUT,
  );

  test.effect(
    "removes a file that the other deleted",
    () =>
      Effect.gen(function* removes() {
        const { first, second } = yield* joinedProjects;
        yield* worked(second, "cmsg_b");
        yield* removeFile(second, "score.md");
        const input = { command: `rm ${second.files}/score.md` };
        yield* worked(second, "cmsg_b", (at) => called({ at, name: "Bash", input, result: "" }));
        yield* asked(first);
        const score = yield* read(first, "score.md");

        expect(score).toStrictEqual(Option.none());
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("projects that share a record", (test) => {
  test.effect(
    "show what one did in the other, without stopping it",
    () =>
      Effect.gen(function* shows() {
        const { first, second } = yield* joinedProjects;
        yield* asked(second);
        yield* write(second, "new.md", "新しい");
        yield* wrote(second, "cmsg_b", { file: "二番", memory: "二番" });
        const told = yield* asked(first);
        const files = yield* readAll(first, ["score.md", "new.md"]);

        expect(told).not.toContain("移った");
        expect(told).toContain("/channel_private/a.md");
        expect(files).toStrictEqual(["二番", "新しい"]);
      }),
    TIMEOUT,
  );

  test.effect(
    "both save, and the first gives its later work back",
    () =>
      Effect.gen(function* works() {
        const { first, second, stored } = yield* joinedProjects;
        yield* asked(second);
        yield* wrote(second, "cmsg_b", { file: "二番", memory: "二番" });
        yield* asked(first);
        yield* wrote(first, "cmsg_c", { file: "三番", memory: "二番" });
        yield* asked(second);
        const back = yield* read(second, "score.md");
        const memory = yield* stored(BRANCH, MEMORY);

        expect([back, memory]).toStrictEqual([Option.some("三番"), Option.some("二番")]);
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })(
  "a record that lost one of its projects",
  (test) => {
    test.effect(
      "gets it back, and never overwrites what it does not have",
      () =>
        Effect.gen(function* recovers() {
          const { first, second, stored } = yield* joinedProjects;
          yield* lose(second);
          yield* worked(second, "cmsg_b");
          const state = yield* stored(BRANCH, "state.json");
          const list = yield* stored("main", "projects.json");
          yield* asked(first);
          const others = yield* read(first, `${OWN}/others/README.md`);

          expect(Option.getOrThrow(state)).toContain(FIRST);
          expect(archivedIn(list)).toStrictEqual({ [FIRST]: false, [SECOND]: false });
          expect(Option.getOrThrow(others)).toContain("cmsg_b");
        }),
      TIMEOUT,
    );
  },
);

layer(nodeServices, { excludeTestServices: true })("a file that both places changed", (test) => {
  test.effect(
    "stays as it is in both",
    () =>
      Effect.gen(function* clashes() {
        const { first, stored } = yield* clashedFile;
        const kept = yield* stored(BRANCH, "files/score.md");
        const told = yield* asked(first);
        const files = yield* readAll(first, ["score.md", `${OWN}/incoming/files/score.md`]);

        expect(kept).toStrictEqual(Option.some("二番"));
        expect(files).toStrictEqual(["三番", "二番"]);
        expect(told).toContain("両方で変わった");
      }),
    TIMEOUT,
  );

  test.effect(
    "is saved after Claude puts it together",
    () =>
      Effect.gen(function* merges() {
        const { first, stored } = yield* clashedFile;
        yield* asked(first);
        yield* write(first, "score.md", "二番と三番");
        yield* worked(first, "cmsg_c");
        const merged = yield* stored(BRANCH, "files/score.md");

        expect(merged).toStrictEqual(Option.some("二番と三番"));
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("a memory that both places changed", (test) => {
  test.effect(
    "is saved after Claude puts it together",
    () =>
      Effect.gen(function* clashes() {
        const { first, second, stored } = yield* joinedProjects;
        yield* worked(second, "cmsg_b", (at) => remembered(at, "二番"));
        yield* worked(first, "cmsg_c", (at) => remembered(at, "三番"));
        const unread = yield* stored(BRANCH, MEMORY);
        yield* asked(second);
        yield* worked(second, "cmsg_b", (at) => remembered(at, "三番と二番"));
        const merged = yield* stored(BRANCH, MEMORY);
        const told = yield* asked(first);

        expect([unread, merged]).toStrictEqual([Option.some("三番"), Option.some("三番と二番")]);
        expect(told).toContain("memory_write");
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("the instructions of a project", (test) => {
  test.effect(
    "are read by a coordinator that has not read its own",
    () =>
      Effect.gen(function* reads() {
        const { second } = yield* joinedProjects;
        const told = yield* ask(coordinatorOf(second), chatWakeOf(second, "相談"));

        expect(told).toContain("get_project_settings");
        expect(told).not.toContain("update_project_settings");
      }),
    TIMEOUT,
  );

  test.effect(
    "reach the coordinator of the other",
    () =>
      Effect.gen(function* reaches() {
        const { first, second, stored } = yield* joinedProjects;
        yield* worked(second, "cmsg_b", (at) => settings(at, "指示 1"));
        yield* worked(first, "cmsg_a", (at) => settings(at, "指示 2"));
        const shared = yield* stored(BRANCH, "instructions.md");
        yield* asked(second);
        const told = yield* ask(coordinatorOf(second), chatWakeOf(second, "相談"));

        expect(shared).toStrictEqual(Option.some("指示 2"));
        expect(told).toContain("update_project_settings");
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("a project with a record of its own", (test) => {
  test.effect(
    "keeps the memory of the other, and asks to put its own together",
    () =>
      Effect.gen(function* asks() {
        const { second, stored } = yield* recordedProjects;
        yield* joins(second);
        const memory = yield* stored(BRANCH, MEMORY);
        const told = yield* asked(second);

        expect(memory).toStrictEqual(Option.some("一番"));
        expect(told).toContain("/channel_private/a.md");
      }),
    TIMEOUT,
  );

  test.effect(
    "brings its threads and files along",
    () =>
      Effect.gen(function* brings() {
        const { second, stored } = yield* recordedProjects;
        yield* joins(second);
        const list = yield* stored("main", "projects.json");
        yield* worked(second, "cmsg_b");
        const log = yield* stored(BRANCH, "threads/cmsg_b/log.md");
        const own = yield* stored(BRANCH, "files/own.md");

        expect(archivedIn(list)).toStrictEqual({ [FIRST]: false });
        expect(Option.isSome(log)).toBe(true);
        expect(own).toStrictEqual(Option.some("自分の"));
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("a thread that the other took", (test) => {
  test.effect(
    "is told where it went on",
    () =>
      Effect.gen(function* takes() {
        const { first, second } = yield* joinedProjects;
        const taking = { thread: "cmsg_a", by: "cmsg_b" };
        yield* continueThread(homeOf(FIRST, second), taking).pipe(inside(second));
        yield* worked(second, "cmsg_b");
        const told = yield* asked(first, "cmsg_a");

        expect(told).toContain("others/threads/cmsg_b/log.md");
      }),
    TIMEOUT,
  );
});

const listed = (at: string, ids: readonly string[]): readonly unknown[] => {
  const projects = pipe(
    ids,
    Arr.map((id) => ({ project_id: id, name: id })),
  );
  const result = toJson({ projects });
  return called({ at, name: "mcp__hearthbot__list_projects", input: {}, result });
};

layer(nodeServices, { excludeTestServices: true })("the list of the projects", (test) => {
  test.effect(
    "shows that a project left out of the list of its account is archived",
    () =>
      Effect.gen(function* shows() {
        const { stored, first, second } = yield* accounts;
        yield* worked(second, "cmsg_b", (at) => listed(at, [SECOND]));
        const list = yield* stored("main", "projects.json");
        yield* worked(first, "cmsg_a");
        const again = yield* stored("main", "projects.json");

        expect(archivedIn(list)).toStrictEqual({ [FIRST]: true, [SECOND]: false, [OTHER]: false });
        expect(archivedIn(again)).toHaveProperty(FIRST, false);
      }),
    TIMEOUT,
  );

  test.effect(
    "keeps what the owner said",
    () =>
      Effect.gen(function* keeps() {
        const { stored, first } = yield* accounts;
        yield* openRepository("owner/store").pipe(
          Effect.flatMap((directory) => markArchived(directory, "owner/store", FIRST)),
          inside(first),
        );
        const page = yield* stored("main", "README.md");

        expect(Option.getOrThrow(page)).toContain("アーカイブ済み");
      }),
    TIMEOUT,
  );
});
