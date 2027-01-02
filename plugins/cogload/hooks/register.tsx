import { atom, read, update } from "claude-code";
import type { EngineInterface, MatchedHook, Register } from "claude-code";

import { Engine } from "./engine.ts";
import type { EngineShape, EnvValues, States } from "./engine.ts";
import { withBodyRequest } from "./issue-reply.ts";
import { promptNotices, recordSkill, toolDenial } from "./skill-first.ts";
import { stopBlock } from "./stop.ts";
import type { StopEvent } from "./stop.ts";
import { afterToolCall } from "./tool-calls.ts";
import { Array as Arr, Effect, Option } from "./vendor/effect.js";

/** @hime5 cogload.hooks.register.skills */
const skills = atom({ plugin: "cogload", key: "skills" } as const, []);
/** @hime5 cogload.hooks.register.published */
const published = atom({ plugin: "cogload", key: "published" } as const, false);
/** @hime5 cogload.hooks.register.figure-asked */
const figureAsked = atom({ plugin: "cogload", key: "figureAsked" } as const, false);
/** @hime5 cogload.hooks.register.lp-asked */
const lpAsked = atom({ plugin: "cogload", key: "lpAsked" } as const, false);

const statesOf = (host: EngineInterface): States => ({
  skills: { read: () => read(host, skills), update: (change) => update(host, skills, change) },
  published: {
    read: () => read(host, published),
    update: (change) => update(host, published, change),
  },
  figureAsked: {
    read: () => read(host, figureAsked),
    update: (change) => update(host, figureAsked, change),
  },
  lpAsked: {
    read: () => read(host, lpAsked),
    update: (change) => update(host, lpAsked, change),
  },
});

const envOf = (host: EngineInterface): Effect.Effect<EnvValues> =>
  Effect.all(
    {
      CLOUDFLARE_ACCOUNT_ID: Effect.promise(() => host.env.get("CLOUDFLARE_ACCOUNT_ID")),
      CF_PERSONAL_ACCOUNT_ID: Effect.promise(() => host.env.get("CF_PERSONAL_ACCOUNT_ID")),
      CLOUDFLARE_API_TOKEN: Effect.promise(() => host.env.get("CLOUDFLARE_API_TOKEN")),
      CF_PERSONAL_API_TOKEN: Effect.promise(() => host.env.get("CF_PERSONAL_API_TOKEN")),
      CLOUDFLARE_AI_GATEWAY: Effect.promise(() => host.env.get("CLOUDFLARE_AI_GATEWAY")),
    },
    { concurrency: "unbounded" },
  );

const engineOf = (host: EngineInterface): EngineShape => ({
  pluginName: host.plugin.name,
  now: () => host.clock.now(),
  fetch: (url, init) => host.http.fetch(url, init),
  env: envOf(host),
  commands: () => host.command.list(),
  messages: () => host.session.messages(),
  storeGet: (key) => host.store.get(key),
  storeSet: (key, value) => host.store.set(key, value),
  state: statesOf(host),
});

const hosted = <Value,>(
  host: EngineInterface,
  effect: Effect.Effect<Value, never, Engine>,
): Effect.Effect<Value> => Effect.provideService(effect, Engine, engineOf(host));

/** @hime5 cogload.hooks.register.options */
type Options = Readonly<Record<string, unknown>>;

const onToolCall: MatchedHook<"tool.call", object> = (host, event, next) =>
  hosted(
    host,
    Effect.gen(function* toolCall() {
      const deny = yield* toolDenial(event.tool, event);
      if (Option.isSome(deny)) {
        return { deny: deny.value };
      }
      const result = yield* Effect.promise(() => next(event));
      yield* afterToolCall(event, result);
      return yield* withBodyRequest(event, result);
    }),
  ).pipe(Effect.runPromise);

const onSkillPrompt: MatchedHook<"skill.prompt", object> = (host, event, next) =>
  hosted(
    host,
    Effect.andThen(
      recordSkill(event.skill),
      Effect.promise(() => next(event)),
    ),
  ).pipe(Effect.runPromise);

const mergedContext = (
  existing: Option.Option<readonly string[]>,
  added: readonly string[],
): Option.Option<readonly string[]> => {
  if (Arr.isReadonlyArrayEmpty(added)) {
    return existing;
  }
  return Option.some([...Option.getOrElse(existing, () => []), ...added]);
};

const onPromptSubmit: MatchedHook<"prompt.submit", object> = (host, event, next) =>
  hosted(
    host,
    Effect.gen(function* promptSubmit() {
      const added = yield* promptNotices(event.text);
      const context = Option.getOrUndefined(
        mergedContext(Option.fromUndefinedOr(event.context), added),
      );
      return yield* Effect.promise(() => next({ ...event, context }));
    }),
  ).pipe(Effect.runPromise);

const stopped = Effect.fn(function* stopped<Result extends object>(
  options: Options,
  event: StopEvent,
  proceed: () => Promise<Result>,
): Effect.fn.Return<Result | (Result & { readonly block: string }), never, Engine> {
  const block = yield* stopBlock(options, event);
  const result = yield* Effect.promise(proceed);
  return Option.match(block, {
    onNone: () => result,
    onSome: (text) => ({ ...result, block: text }),
  });
});

export const register: Register = (on, options) => {
  on("tool.call", onToolCall);
  on("skill.prompt", onSkillPrompt);
  on("prompt.submit", onPromptSubmit);
  on("classic.Stop", (host, event, next) =>
    hosted(
      host,
      stopped(options, event, () => next(event)),
    ).pipe(Effect.runPromise),
  );
};
