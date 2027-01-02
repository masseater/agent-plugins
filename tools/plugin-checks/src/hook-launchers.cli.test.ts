import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { describe, expect, layer } from "@effect/vitest";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";
import type { PlatformError } from "effect";
import { parse } from "rolldown/utils";

import { pluginsWith } from "./plugin-directories.ts";

/** @hime5 plugin-checks.hook-launchers.dollar */
const DOLLAR = "$";
/** @hime5 plugin-checks.hook-launchers.launcher */
const LAUNCHER = `${DOLLAR}{CLAUDE_PLUGIN_ROOT}/hooks/install-deps.sh`;
/** @hime5 plugin-checks.hook-launchers.generated */
const GENERATED = `${DOLLAR}{CLAUDE_PLUGIN_ROOT}/hooks/generated/`;
/** @hime5 plugin-checks.hook-launchers.launcher-file */
const LAUNCHER_FILE = "hooks/install-deps.sh";
/** @hime5 plugin-checks.hook-launchers.default-hooks */
const DEFAULT_HOOKS = "hooks/hooks.json";
/** @hime5 plugin-checks.hook-launchers.manifest-path */
const MANIFEST = ".claude-plugin/plugin.json";
/** @hime5 plugin-checks.hook-launchers.slash-subpath */
const SLASH_SUBPATH = "#/";
/** @hime5 plugin-checks.hook-launchers.relative */
const RELATIVE = ".";
/** @hime5 plugin-checks.hook-launchers.shell */
const SHELL = "sh";
/** @hime5 plugin-checks.hook-launchers.entry-argument */
const ENTRY_ARGUMENT = 1;
/** @hime5 plugin-checks.hook-launchers.root */
const ROOT = `${import.meta.dirname}/../../..`;
/** @hime5 plugin-checks.hook-launchers.plugins-directory */
const PLUGINS = `${ROOT}/plugins`;

/** @hime5 plugin-checks.hook-launchers.command-schema */
const CommandSchema = Schema.Struct({
  type: Schema.String,
  command: Schema.optional(Schema.String),
  args: Schema.String.pipe(Schema.Array, Schema.optional),
});
type CommandEntry = typeof CommandSchema.Type;

/** @hime5 plugin-checks.hook-launchers.matchers */
const Matchers = Schema.Array(Schema.Struct({ hooks: Schema.Array(CommandSchema) }));

/** @hime5 plugin-checks.hook-launchers.hooks-file */
const HooksFile = Schema.fromJsonString(
  Schema.Struct({ hooks: Schema.Record(Schema.String, Matchers).pipe(Schema.optional) }),
);

/** @hime5 plugin-checks.hook-launchers.hooks-paths */
const HooksPaths = Schema.Union([Schema.String, Schema.String.pipe(Schema.Array)]);

/** @hime5 plugin-checks.hook-launchers.server-schema */
const ServerSchema = Schema.Struct({
  command: Schema.optional(Schema.String),
  args: Schema.String.pipe(Schema.Array, Schema.optional),
});

/** @hime5 plugin-checks.hook-launchers.manifest */
const Manifest = Schema.fromJsonString(
  Schema.Struct({
    hooks: HooksPaths.pipe(Schema.optional),
    mcpServers: Schema.Record(Schema.String, ServerSchema).pipe(Schema.optional),
  }),
);

/** @hime5 plugin-checks.hook-launchers.hook */
interface Hook {
  readonly plugin: string;
  readonly file: string;
  readonly command: CommandEntry;
}

const manifestOf = Effect.fn(function* manifestOf(plugin: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const text = yield* fs.readFileString(path.join(PLUGINS, plugin, MANIFEST));
  return yield* Schema.decodeEffect(Manifest)(text);
});

const declaredHooks = Effect.fn(function* declaredHooks(plugin: string) {
  const manifest = yield* manifestOf(plugin);
  return Arr.ensure(manifest.hooks ?? []);
});

const serversOf = Effect.fn(function* serversOf(plugin: string) {
  const path = yield* Path.Path;
  const manifest = yield* manifestOf(plugin).pipe(Effect.tapError(Effect.logDebug), Effect.option);
  const file = path.join(PLUGINS, plugin, MANIFEST);
  return pipe(
    manifest,
    Option.flatMap((found) => Option.fromUndefinedOr(found.mcpServers)),
    Option.map(Rec.values),
    Option.getOrElse((): readonly (typeof ServerSchema.Type)[] => []),
    Arr.map((server): Hook => ({ plugin, file, command: { type: "command", ...server } })),
  );
});

const existing = Effect.fn(function* existing(file: string) {
  const fs = yield* FileSystem.FileSystem;
  const present = yield* fs.exists(file).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => false),
  );
  return Option.liftPredicate(file, () => present);
});

const hooksFilesOf = Effect.fn(function* hooksFilesOf(plugin: string) {
  const path = yield* Path.Path;
  const declared = yield* declaredHooks(plugin).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed((): readonly string[] => []),
  );
  const candidates = Arr.dedupe(
    Arr.map([DEFAULT_HOOKS, ...declared], (file) => path.join(PLUGINS, plugin, file)),
  );
  const found = yield* Effect.forEach(candidates, existing, { concurrency: "unbounded" });
  return Arr.getSomes(found);
});

const commandsOf = (parsed: typeof HooksFile.Type): readonly CommandEntry[] =>
  pipe(
    Rec.values(parsed.hooks ?? {}),
    Arr.flatten,
    Arr.flatMap((matcher) => matcher.hooks),
    Arr.filter((command) => command.type === "command"),
  );

const hooksIn = Effect.fn(function* hooksIn(plugin: string, file: string) {
  const fs = yield* FileSystem.FileSystem;
  const text = yield* fs.readFileString(file);
  const parsed = yield* Schema.decodeEffect(HooksFile)(text);
  return Arr.map(commandsOf(parsed), (command): Hook => ({ plugin, file, command }));
});

const hooksOfPlugin = Effect.fn(function* hooksOfPlugin(plugin: string) {
  const files = yield* hooksFilesOf(plugin);
  const hooks = yield* Effect.forEach(files, (file) => hooksIn(plugin, file), { concurrency: 1 });
  const servers = yield* serversOf(plugin);
  return [...Arr.flatten(hooks), ...servers];
});

/** @hime5 plugin-checks.hook-launchers.command-hooks */
const commandHooks = Effect.gen(function* commandHooks() {
  const path = yield* Path.Path;
  const directories = yield* pluginsWith(ROOT, MANIFEST);
  const plugins = pipe(
    directories,
    Arr.map((directory) => path.basename(directory)),
  );
  const hooks = yield* Effect.forEach(plugins, hooksOfPlugin, {
    concurrency: "unbounded",
  });
  return Arr.flatten(hooks);
});

const isBundled = (hook: Hook): boolean =>
  hook.command.command === "node" &&
  pipe(hook.command.args ?? [], Arr.some(Str.startsWith(GENERATED)));

const isLaunched = (hook: Hook): boolean =>
  hook.command.command === SHELL &&
  pipe(
    Arr.head(hook.command.args ?? []),
    Option.exists((first) => first === LAUNCHER),
  );

const entryOf = (hook: Hook): Option.Option<string> =>
  pipe(
    Option.liftPredicate(hook.command.args ?? [], () => isLaunched(hook)),
    Option.flatMap(Arr.get(ENTRY_ARGUMENT)),
    Option.filter((argument) => !Str.startsWith("-")(argument)),
  );

const specifiersOf = (text: string): Effect.Effect<readonly string[]> =>
  Effect.map(
    Effect.promise(() => parse("hook-launchers.tsx", text)),
    ({ module }) => {
      const specifiers: string[] = [];
      for (const item of module.staticImports) {
        specifiers.push(item.moduleRequest.value);
      }
      for (const item of module.staticExports) {
        for (const entry of item.entries) {
          if (entry.moduleRequest !== null) {
            specifiers.push(entry.moduleRequest.value);
          }
        }
      }
      return specifiers;
    },
  );

/** @hime5 plugin-checks.hook-launchers.walked */
interface Walked {
  readonly seen: ReadonlySet<string>;
  readonly found: readonly string[];
}

const START: Walked = { seen: new Set<string>(), found: [] };

const visit = Effect.fn(function* visitFile(
  walked: Walked,
  file: string,
): Effect.fn.Return<Walked, PlatformError.PlatformError, FileSystem.FileSystem | Path.Path> {
  if (walked.seen.has(file)) {
    return walked;
  }
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const text = yield* fs
    .readFileString(file)
    .pipe(Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed("")));
  const specifiers = yield* specifiersOf(text);
  const found = pipe(
    specifiers,
    Arr.filter((specifier) => Str.startsWith(SLASH_SUBPATH)(specifier)),
    Arr.map((specifier) => `${file}: ${specifier}`),
  );
  const imported = pipe(
    specifiers,
    Arr.filter((specifier) => Str.startsWith(RELATIVE)(specifier)),
    Arr.map((specifier) => path.resolve(path.dirname(file), specifier)),
  );
  const next = { seen: new Set([...walked.seen, file]), found: [...walked.found, ...found] };
  return yield* Effect.reduce(imported, () => next, visit);
});

const entriesOf = Effect.fn(function* entriesOf(hooks: readonly Hook[]) {
  const path = yield* Path.Path;
  return pipe(
    hooks,
    Arr.map((hook) =>
      Option.map(entryOf(hook), (entry) => path.join(PLUGINS, hook.plugin, "hooks", entry)),
    ),
    Arr.getSomes,
    Arr.dedupe,
  );
});

const differsFromShared = Effect.fn(function* differsFromShared(shared: string, plugin: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const text = yield* fs
    .readFileString(path.join(PLUGINS, plugin, LAUNCHER_FILE))
    .pipe(Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed("")));
  return Option.liftPredicate(plugin, () => text !== shared);
});

/** @hime5 plugin-checks.hook-launchers.differing-launchers */
const differingLaunchers = Effect.gen(function* differingLaunchers() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const hooks = yield* commandHooks;
  const shared = yield* fs.readFileString(path.join(PLUGINS, "mstyle", LAUNCHER_FILE));
  const owners = pipe(
    hooks,
    Arr.filter(isLaunched),
    Arr.map((hook) => hook.plugin),
    Arr.dedupe,
  );
  const differing = yield* Effect.forEach(owners, (plugin) => differsFromShared(shared, plugin), {
    concurrency: "unbounded",
  });
  return Arr.getSomes(differing);
});

/** @hime5 plugin-checks.hook-launchers.findings-shape */
interface Findings {
  readonly hooks: number;
  readonly direct: readonly string[];
  readonly differing: readonly string[];
  readonly entries: number;
  readonly subpaths: readonly string[];
}

/** @hime5 plugin-checks.hook-launchers.findings */
const findings = Effect.gen(function* findingsOf() {
  const hooks = yield* commandHooks;
  const direct = pipe(
    hooks,
    Arr.filter((hook) => !isLaunched(hook) && !isBundled(hook)),
    Arr.map((hook) => `${hook.file}: ${hook.command.command ?? ""}`),
  );
  const differing = yield* differingLaunchers;
  const entries = yield* entriesOf(hooks);
  const walked = yield* Effect.reduce(entries, () => START, visit);
  return {
    hooks: hooks.length,
    direct,
    differing,
    entries: entries.length,
    subpaths: walked.found,
  } satisfies Findings;
});

/** @hime5 plugin-checks.hook-launchers.absent-amount */
const ABSENT_AMOUNT = 0;

layer(nodeServices)("command hooks and MCP servers of the plugins", (it) => {
  describe("in a session where the plugin has no node_modules and Node.js is 22", () => {
    it.effect("start through hooks/install-deps.sh or from a bundled file", () =>
      Effect.gen(function* launched() {
        const found = yield* findings;

        expect(found.hooks).toBeGreaterThan(ABSENT_AMOUNT);
        expect(found.direct).toStrictEqual([]);
      }),
    );

    it.effect("ship the install-deps.sh of mstyle unchanged when they start through it", () =>
      Effect.gen(function* sameLauncher() {
        const found = yield* findings;

        expect(found.differing).toStrictEqual([]);
      }),
    );

    it.effect("import no #/ subpath on the way from the hook", () =>
      Effect.gen(function* noSlashSubpath() {
        const found = yield* findings;

        expect(found.entries).toBeGreaterThan(ABSENT_AMOUNT);
        expect(found.subpaths).toStrictEqual([]);
      }),
    );
  });
});
