import { Array as Arr, Effect, Number as Num, Option, Record, Schema, pipe } from "effect";

import {
  AgentPluginsManifestSchema,
  HOOKS_SCHEMA_URL,
  MANIFEST_SCHEMA_URL,
  PORTABLE_EVENTS,
  PortableHooksFileSchema,
} from "#/agent-plugins/index.ts";
import type { PortableHandler } from "#/agent-plugins/index.ts";
import { FLAT_EVENT, TOOL_EVENT } from "#/antigravity/index.ts";
import type { HookEvent } from "#/claude/index.ts";

import type { HookData, PluginData, TriggerData } from "./definition.ts";
import {
  DEFAULT_TIMEOUT,
  FAILURE_REASON,
  launchOf,
  launcherAlone,
  launcherArgsOf,
  moduleIn,
  nodeFlagsOf,
  perHook,
  stopsOnFailure,
  timeoutOf,
  triggersOf,
} from "./hook-commands.ts";
import type { HookCall } from "./hook-commands.ts";
import type { Launcher } from "./launcher.ts";
import { formatted } from "./layout.ts";
import { sharedFields } from "./manifest.ts";
import type { PackageFields, PluginFile } from "./plugin-file.ts";

/** @hime5 agent-effect-plugins.agent-plugins-files.manifest-file */
const MANIFEST_FILE = "plugin.json";

/** @hime5 agent-effect-plugins.agent-plugins-files.hooks-file */
const HOOKS_FILE = "hooks.json";

/** @hime5 agent-effect-plugins.agent-plugins-files.indent */
const INDENT = 2;

/** @hime5 agent-effect-plugins.agent-plugins-files.plugin-root */
const PLUGIN_ROOT = `\${PLUGIN_ROOT}`;

/** @hime5 agent-effect-plugins.agent-plugins-files.event-set */
const EVENT_SET: ReadonlySet<HookEvent> = new Set(PORTABLE_EVENTS);

/** @hime5 agent-effect-plugins.agent-plugins-files.deny-on-failure-script */
const DENY_ON_FAILURE = Arr.join(
  [
    `if answer="$("$@")"; then printf '%s' "$answer"`,
    `else printf '%s' '{"decision":"deny","reason":"${FAILURE_REASON}"}'`,
    "fi",
  ],
  "; ",
);

/** @hime5 agent-effect-plugins.agent-plugins-files.event-handler */
type EventHandler = readonly [HookEvent, PortableHandler];

const pathOf = ({ script }: Launcher): string => `${PLUGIN_ROOT}/${script}`;

const wordsOf = (
  launcher: Option.Option<Launcher>,
  call: HookCall,
): Arr.NonEmptyReadonlyArray<string> =>
  Option.match(launcher, {
    onNone: (): Arr.NonEmptyReadonlyArray<string> => {
      const { file, args } = launchOf(call.module, call.hook);
      return ["node", ...nodeFlagsOf(call.hook, call.timeout), `${PLUGIN_ROOT}/${file}`, ...args];
    },
    onSome: (found) => ["sh", pathOf(found), ...launcherArgsOf(call)],
  });

const canDeny = (event: HookEvent): boolean =>
  event !== TOOL_EVENT.PostToolUse && event !== FLAT_EVENT.Stop;

const deniesOnFailure = ({ hook, event }: HookCall): boolean =>
  stopsOnFailure(hook, event) && canDeny(event);

const handlerOf = (launcher: Option.Option<Launcher>, call: HookCall): PortableHandler => {
  const words = wordsOf(launcher, call);
  if (deniesOnFailure(call)) {
    return { command: "sh", args: ["-c", DENY_ON_FAILURE, "sh", ...words] };
  }
  return { command: Arr.headNonEmpty(words), args: Arr.tailNonEmpty(words) };
};

const limitOf = (hook: HookData, event: HookEvent, trigger: TriggerData): Option.Option<number> => {
  const timeout = timeoutOf(hook, trigger);
  if (!stopsOnFailure(hook, event)) {
    return timeout;
  }
  return pipe(
    timeout,
    Option.getOrElse(() => DEFAULT_TIMEOUT),
    Num.min(DEFAULT_TIMEOUT),
    Option.some,
  );
};

const handlersOf = Effect.fn(function* handlersOf(
  root: string,
  launcher: Option.Option<Launcher>,
  hook: HookData,
) {
  const module = yield* moduleIn(root, hook);
  return pipe(
    triggersOf(hook.on),
    Arr.filter(([event]) => EVENT_SET.has(event)),
    Arr.map(([event, trigger]): EventHandler => {
      const timeout = limitOf(hook, event, trigger);
      return [event, handlerOf(launcher, { hook, module, event, timeout })];
    }),
  );
});

const launcherHandlers = (plugin: PluginData): readonly EventHandler[] =>
  pipe(
    launcherAlone(plugin),
    Option.map((launcher): EventHandler => [
      "SessionStart",
      { command: "sh", args: [pathOf(launcher)] },
    ]),
    Option.toArray,
  );

const encodeManifest = Schema.encodeEffect(
  Schema.fromJsonString(AgentPluginsManifestSchema, { space: INDENT }),
);

const encodeHooks = Schema.encodeEffect(
  Schema.fromJsonString(PortableHooksFileSchema, { space: INDENT }),
);

const hooksFileOf = Effect.fn(function* hooksFileOf(plugin: PluginData) {
  const handlers = yield* perHook(plugin, handlersOf);
  const hooks = pipe(
    [...launcherHandlers(plugin), ...Arr.flatten(handlers)],
    Arr.groupBy(([event]): string => event),
    Record.map(Arr.map(([, handler]) => handler)),
  );
  if (Record.isEmptyRecord(hooks)) {
    return [];
  }
  const text = yield* encodeHooks({ $schema: HOOKS_SCHEMA_URL, hooks }).pipe(Effect.orDie);
  const files: readonly PluginFile[] = [{ path: HOOKS_FILE, text: `${formatted(text)}\n` }];
  return files;
});

export const agentPluginsManifestFile = Effect.fn(function* agentPluginsManifestFile(
  plugin: PluginData,
  { name, ...described }: PackageFields,
  version: keyof typeof MANIFEST_SCHEMA_URL,
) {
  const manifest = yield* encodeManifest({
    $schema: MANIFEST_SCHEMA_URL[version],
    name,
    ...sharedFields(plugin.manifest, described),
  });
  const file: PluginFile = { path: MANIFEST_FILE, text: `${formatted(manifest)}\n` };
  return file;
});

export const agentPluginsFiles = Effect.fn(function* agentPluginsFiles(
  plugin: PluginData,
  fields: PackageFields,
) {
  const manifest = yield* agentPluginsManifestFile(plugin, fields, "withHooks");
  const hooks = yield* hooksFileOf(plugin);
  return [manifest, ...hooks];
});
