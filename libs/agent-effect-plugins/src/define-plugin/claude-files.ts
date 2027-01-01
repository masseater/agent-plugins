import { Array as Arr, Effect, Option, Predicate, Record, String as Str, pipe } from "effect";

import type { HookData, PluginData, TriggerData } from "./definition.ts";
import {
  isLaunch,
  launchOf,
  launchTimeoutOf,
  launcherAlone,
  launcherArgsOf,
  launcherOf,
  moduleIn,
  perHook,
  nodeFlagsOf,
  runOptionsOf,
  timeoutOf,
  triggersOf,
} from "./hook-commands.ts";
import type { HookCall, RunOptions } from "./hook-commands.ts";
import { jsonFile } from "./json-file.ts";
import { PLUGIN_ROOT } from "./launcher.ts";
import type { Launcher } from "./launcher.ts";
import { HooksFileSchema, PluginManifestSchema } from "./manifest.ts";
import type { HookGroup, HooksFile, PluginManifest } from "./manifest.ts";
import type { PackageFields, PluginFile } from "./plugin-file.ts";

/** @hime5 agent-effect-plugins.claude-files.default-hooks-file */
export const DEFAULT_HOOKS_FILE = "hooks/hooks.json";

/** @hime5 agent-effect-plugins.claude-files.manifest-file */
export const MANIFEST_FILE = ".claude-plugin/plugin.json";

/** @hime5 agent-effect-plugins.claude-files.exact-characters */
const EXACT_CHARACTERS: ReadonlySet<string> = new Set(
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-",
);

const isExact = (tool: string): boolean =>
  pipe(
    tool,
    Str.split(""),
    Arr.every((character) => EXACT_CHARACTERS.has(character)),
  );

const escapedMatcher = (tools: readonly string[]): string =>
  `^(${pipe(
    tools,
    Arr.map((tool) => RegExp.escape(tool)),
    Arr.join("|"),
  )})$`;

const toolsMatcher = (tools: readonly string[]): string =>
  pipe(
    Option.liftPredicate(tools, Arr.every(isExact)),
    Option.match({ onNone: () => escapedMatcher(tools), onSome: Arr.join("|") }),
  );

const matcherOf = (trigger: TriggerData): Option.Option<string> =>
  pipe(
    Option.fromUndefinedOr(trigger.tools),
    Option.map(toolsMatcher),
    Option.orElse(() => Option.fromUndefinedOr(trigger.matcher)),
  );

/** @hime5 agent-effect-plugins.claude-files.command */
type Command = Readonly<{
  command: string;
  args: readonly string[];
  timeout: Option.Option<number>;
  options: RunOptions;
}>;

const nodeCommand = ({ hook, module, event, timeout }: HookCall): Command => {
  const { file, args } = launchOf(module, hook);
  return {
    command: "node",
    args: [...nodeFlagsOf(hook, timeout), `${PLUGIN_ROOT}/${file}`, ...args],
    timeout,
    options: runOptionsOf(hook, event),
  };
};

const pathOf = ({ script }: Launcher): string => `${PLUGIN_ROOT}/${script}`;

const launcherCommand = (launcher: Launcher, call: HookCall): Command => ({
  command: "sh",
  args: [pathOf(launcher), ...launcherArgsOf(call)],
  timeout: pipe(
    call.timeout,
    Option.flatMap(() => launchTimeoutOf(launcher, call)),
  ),
  options: runOptionsOf(call.hook, call.event),
});

const groupOf = (trigger: TriggerData, { command, args, timeout, options }: Command): HookGroup => {
  const entry = {
    type: "command" as const,
    command,
    args,
    ...Option.match(timeout, { onNone: () => ({}), onSome: (seconds) => ({ timeout: seconds }) }),
    ...options,
  };
  const matcher = Option.match(matcherOf(trigger), {
    onNone: () => ({}),
    onSome: (text) => ({ matcher: text }),
  });
  return { ...matcher, hooks: [entry] };
};

const groupsOf = Effect.fn(function* groupsOf(
  root: string,
  launcher: Option.Option<Launcher>,
  hook: HookData,
) {
  const module = yield* moduleIn(root, hook);
  return pipe(
    triggersOf(hook.on),
    Arr.map(([event, trigger]): readonly [string, HookGroup] => {
      const call = { hook, module, event, timeout: timeoutOf(hook, trigger) };
      const command = Option.match(launcher, {
        onNone: () => nodeCommand(call),
        onSome: (found) => launcherCommand(found, call),
      });
      return [event, groupOf(trigger, command)];
    }),
  );
});

const launcherOnly = (plugin: PluginData): readonly (readonly [string, HookGroup])[] =>
  pipe(
    launcherAlone(plugin),
    Option.map((launcher): readonly [string, HookGroup] => [
      "SessionStart",
      { hooks: [{ type: "command", command: "sh", args: [pathOf(launcher)] }] },
    ]),
    Option.toArray,
  );

const modulesOf = (plugin: PluginData): Partial<Pick<HooksFile, "modules">> =>
  pipe(
    Option.fromUndefinedOr(plugin.modules),
    Option.filter(Arr.isReadonlyArrayNonEmpty),
    Option.match({ onNone: () => ({}), onSome: (modules) => ({ modules }) }),
  );

const hooksFileOf = Effect.fn(function* hooksFileOf(plugin: PluginData) {
  const entries = yield* perHook(plugin, groupsOf);
  return pipe(
    [launcherOnly(plugin), ...entries],
    Arr.flatten,
    Arr.groupBy(([event]): string => event),
    Record.map(Arr.map(([, group]) => group)),
    (grouped): HooksFile => ({ ...modulesOf(plugin), hooks: grouped }),
  );
});

/** @hime5 agent-effect-plugins.claude-files.manifest-json */
const manifestJson = jsonFile(PluginManifestSchema);

/** @hime5 agent-effect-plugins.claude-files.hooks-json */
const hooksJson = jsonFile(HooksFileSchema);

export const isGeneratedClaudeHooks = (text: string): boolean =>
  pipe(
    hooksJson.generatedIn(text),
    Option.exists(({ modules = [], hooks }) => {
      const commands = pipe(
        Record.values(hooks),
        Arr.flatten,
        Arr.flatMap((group) => group.hooks),
      );
      return (
        Arr.isReadonlyArrayNonEmpty([...modules, ...commands]) &&
        pipe(
          commands,
          Arr.every(({ command, args, timeout }) =>
            isLaunch(PLUGIN_ROOT, [command, ...args], Option.fromUndefinedOr(timeout)),
          ),
        )
      );
    }),
  );

const manifestOf = (
  plugin: PluginData,
  { name, description, version }: PackageFields,
  named: Option.Option<string>,
): PluginManifest => ({
  name,
  ...pipe({ description, version }, Record.filter(Predicate.isNotUndefined)),
  ...plugin.manifest,
  ...Option.match(named, { onNone: () => ({}), onSome: (path) => ({ hooks: `./${path}` }) }),
});

export const hasHooksFile = (plugin: PluginData): boolean =>
  Arr.isReadonlyArrayNonEmpty(plugin.hooks ?? []) ||
  Arr.isReadonlyArrayNonEmpty(plugin.modules ?? []) ||
  Option.isSome(launcherOf(plugin));

export const claudeFiles = Effect.fn(function* claudeFiles(
  plugin: PluginData,
  fields: PackageFields,
) {
  const writesHooks = hasHooksFile(plugin);
  const hooksPath = plugin.hooksFile ?? DEFAULT_HOOKS_FILE;
  const named = pipe(
    Option.liftPredicate(hooksPath, () => writesHooks),
    Option.filter((path) => path !== DEFAULT_HOOKS_FILE),
  );
  const manifest = yield* manifestJson.textOf(manifestOf(plugin, fields, named));
  const hooksText = yield* pipe(
    Option.liftPredicate(plugin, () => writesHooks),
    Option.map((data) => hooksFileOf(data).pipe(Effect.flatMap(hooksJson.textOf))),
    Effect.transposeOption,
  );
  return [
    { path: MANIFEST_FILE, text: manifest },
    ...Option.match(hooksText, {
      onNone: (): readonly PluginFile[] => [],
      onSome: (text): readonly PluginFile[] => [{ path: hooksPath, text }],
    }),
  ];
});
