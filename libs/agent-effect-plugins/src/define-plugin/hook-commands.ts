import {
  Array as Arr,
  Effect,
  Number as Num,
  Option,
  Predicate,
  Record,
  String as Str,
  pipe,
} from "effect";

import { HookInputs } from "#/claude/index.ts";
import type { HookEvent } from "#/claude/index.ts";

import type { HookData, PluginData, TriggerData } from "./definition.ts";
import { HookOutsidePlugin } from "./errors.ts";
import { HOOKS_DIR, LAUNCHER_EXTENSION } from "./launcher.ts";
import type { Launcher } from "./launcher.ts";

/** @hime5 agent-effect-plugins.hook-commands.hooks-dir-length */
const HOOKS_DIR_LENGTH = Str.length(HOOKS_DIR);

/** @hime5 agent-effect-plugins.hook-commands.event-trigger */
export type EventTrigger = readonly [HookEvent, TriggerData];

export const rootOf = (entry: string): string => new URL(".", entry).href;

export const moduleIn = (root: string, hook: HookData): Effect.Effect<string, HookOutsidePlugin> =>
  pipe(
    Option.liftPredicate(hook.entry, Str.startsWith(root)),
    Option.map(Str.slice(root.length)),
    Effect.fromOption,
    Effect.mapError(() => HookOutsidePlugin.make({ hook: hook.entry, root })),
  );

const triggerOf =
  (on: HookData["on"]) =>
  (event: HookEvent): Option.Option<EventTrigger> =>
    pipe(
      Option.fromUndefinedOr(on[event]),
      Option.map((trigger: TriggerData): EventTrigger => [event, trigger]),
    );

export const triggersOf = (on: HookData["on"]): readonly EventTrigger[] =>
  pipe(Record.keys(HookInputs), Arr.map(triggerOf(on)), Arr.getSomes);

export const timeoutOf = (hook: HookData, trigger: TriggerData): Option.Option<number> =>
  Option.firstSomeOf([
    Option.fromUndefinedOr(trigger.timeout),
    Option.fromUndefinedOr(hook.timeout),
  ]);

export const fromHooksDir = (module: string): string =>
  pipe(
    Option.liftPredicate(module, Str.startsWith(HOOKS_DIR)),
    Option.map(Str.slice(HOOKS_DIR_LENGTH)),
    Option.getOrElse(() => `../${module}`),
  );

const sessionStartTimeout = (least: number, timeout: Option.Option<number>): number =>
  pipe(
    timeout,
    Option.getOrElse(() => least),
    Num.max(least),
  );

const startsTheSession = (event: HookEvent): boolean => event === "SessionStart";

export const launchTimeoutOf = (
  { sessionStartTimeout: least }: Launcher,
  { event, timeout }: Pick<HookCall, "event" | "timeout">,
): Option.Option<number> =>
  pipe(
    Option.liftPredicate(event, startsTheSession),
    Option.match({
      onNone: () => timeout,
      onSome: () => Option.some(sessionStartTimeout(least, timeout)),
    }),
  );

/** @hime5 agent-effect-plugins.hook-commands.process-millis-per-second */
const PROCESS_MILLIS_PER_SECOND = 900;

/** @hime5 agent-effect-plugins.hook-commands.process-timeout-flag */
const PROCESS_TIMEOUT_FLAG = "--process-timeout=";

const millisOf = (seconds: number): string =>
  String(Math.floor(seconds * PROCESS_MILLIS_PER_SECOND));

export const processTimeoutOf = (seconds: number): string =>
  `${PROCESS_TIMEOUT_FLAG}${millisOf(seconds)}ms`;

/** @hime5 agent-effect-plugins.hook-commands.within-flag */
const WITHIN_FLAG = "--within=";

const withinOf = (seconds: number): string => `${WITHIN_FLAG}${millisOf(seconds)}`;

const isLimit = (word: string): boolean =>
  Str.startsWith(WITHIN_FLAG)(word) || Str.startsWith(PROCESS_TIMEOUT_FLAG)(word);

const isLaunchedByNode = (
  root: string,
  words: readonly string[],
  timeout: Option.Option<number>,
): boolean =>
  pipe(
    Arr.findFirstIndex(words, Str.startsWith(`${root}/`)),
    Option.exists((at) =>
      Option.match(timeout, {
        onNone: () => true,
        onSome: (seconds) => Arr.contains(Arr.take(words, at), processTimeoutOf(seconds)),
      }),
    ),
  );

const isLaunchedByScript = (
  root: string,
  words: readonly string[],
  timeout: Option.Option<number>,
): boolean =>
  pipe(
    Arr.head(words),
    Option.filter(Str.startsWith(`${root}/${HOOKS_DIR}`)),
    Option.filter(Str.endsWith(LAUNCHER_EXTENSION)),
    Option.exists(() => Option.isNone(timeout) || Option.exists(Arr.last(words), isLimit)),
  );

/** @hime5 agent-effect-plugins.hook-commands.command-length */
const COMMAND_LENGTH = 1;

export const isLaunch = (
  root: string,
  launch: readonly string[],
  timeout: Option.Option<number>,
): boolean => {
  const command = Option.getOrElse(Arr.head(launch), () => "");
  const words = Arr.drop(launch, COMMAND_LENGTH);
  return (
    (command === "node" && isLaunchedByNode(root, words, timeout)) ||
    (command === "sh" && isLaunchedByScript(root, words, timeout))
  );
};

export const nodeFlagsOf = (hook: HookData, timeout: Option.Option<number>): readonly string[] => [
  ...(hook.node ?? []),
  ...pipe(timeout, Option.map(processTimeoutOf), Option.toArray),
];

export const stopsOnFailure = (hook: HookData, event: HookEvent): boolean =>
  hook.onFailure === "block" && !startsTheSession(event);

/** @hime5 agent-effect-plugins.hook-commands.failure-reason */
export const FAILURE_REASON =
  "A hook that guards this failed or did not finish in time, so it was stopped.";

/** @hime5 agent-effect-plugins.hook-commands.default-timeout */
export const DEFAULT_TIMEOUT = 30;

/** @hime5 agent-effect-plugins.hook-commands.hook-call */
export type HookCall = Readonly<{
  hook: HookData;
  module: string;
  event: HookEvent;
  timeout: Option.Option<number>;
}>;

export const launcherArgsOf = ({ hook, module, event, timeout }: HookCall): readonly string[] => {
  const limitOf = Option.match(Option.liftPredicate(event, startsTheSession), {
    onNone: () => withinOf,
    onSome: () => processTimeoutOf,
  });
  return [
    fromHooksDir(module),
    ...pipe(
      Option.liftPredicate("--must-run", () => stopsOnFailure(hook, event)),
      Option.toArray,
    ),
    ...(hook.node ?? []),
    ...pipe(timeout, Option.map(limitOf), Option.toArray),
  ];
};

const bundled = (hook: HookData): boolean => Option.isSome(Option.fromUndefinedOr(hook.command));

/** @hime5 agent-effect-plugins.hook-commands.launch */
export interface Launch {
  readonly file: string;
  readonly args: readonly string[];
}

export const launchOf = (module: string, hook: HookData): Launch =>
  Option.match(Option.fromUndefinedOr(hook.command), {
    onNone: () => ({ file: module, args: [] }),
    onSome: (command) => ({ file: Arr.headNonEmpty(command), args: Arr.tailNonEmpty(command) }),
  });

/** @hime5 agent-effect-plugins.hook-commands.run-options */
export type RunOptions = Partial<Readonly<{ async: true; onFailure: "block" }>>;

export const runOptionsOf = (hook: HookData, event: HookEvent): RunOptions => ({
  ...Option.match(Option.liftPredicate(hook.async, Predicate.isTruthy), {
    onNone: () => ({}),
    onSome: () => ({ async: true as const }),
  }),
  ...Option.match(
    Option.liftPredicate(event, (name) => stopsOnFailure(hook, name)),
    { onNone: () => ({}), onSome: () => ({ onFailure: "block" as const }) },
  ),
});

const startsSession = (hooks: readonly HookData[]): boolean =>
  pipe(
    hooks,
    Arr.filter(Predicate.not(bundled)),
    Arr.some((hook) => Option.isSome(Option.fromUndefinedOr(hook.on.SessionStart))),
  );

export const launcherOf = (plugin: PluginData): Option.Option<Launcher> =>
  Option.fromUndefinedOr(plugin.launcher);

export const launcherAlone = (plugin: PluginData): Option.Option<Launcher> =>
  pipe(
    launcherOf(plugin),
    Option.filter(() => !startsSession(plugin.hooks ?? [])),
  );

export const perHook = <Built, Failure>(
  plugin: PluginData,
  build: (
    root: string,
    launcher: Option.Option<Launcher>,
    hook: HookData,
  ) => Effect.Effect<Built, Failure>,
): Effect.Effect<Built[], Failure> => {
  const root = rootOf(plugin.entry);
  const launcher = launcherOf(plugin);
  return Effect.forEach(
    plugin.hooks ?? [],
    (hook) =>
      build(
        root,
        pipe(
          launcher,
          Option.filter(() => !bundled(hook)),
        ),
        hook,
      ),
    {
      concurrency: 1,
    },
  );
};
