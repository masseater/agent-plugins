import { atom, read, update } from "claude-code";
import type { EngineInterface, MatchedHook, Register } from "claude-code";

import { Engine } from "./engine.js";
import type { EngineShape, EnvValues, States } from "./engine.js";
import { withBodyRequest } from "./issue-reply.js";
import { promptNotices, recordSkill, toolDenial } from "./skill-first.js";
import { stopBlock } from "./stop.js";
import type { StopEvent } from "./stop.js";
import { afterToolCall } from "./tool-calls.js";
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

const envOf = (host: EngineInterface): Promise<EnvValues> =>
  Effect.runPromise(
    Effect.all(
      {
        CLOUDFLARE_ACCOUNT_ID: Effect.promise(() => host.env.get("CLOUDFLARE_ACCOUNT_ID")),
        CF_PERSONAL_ACCOUNT_ID: Effect.promise(() => host.env.get("CF_PERSONAL_ACCOUNT_ID")),
        CLOUDFLARE_API_TOKEN: Effect.promise(() => host.env.get("CLOUDFLARE_API_TOKEN")),
        CF_PERSONAL_API_TOKEN: Effect.promise(() => host.env.get("CF_PERSONAL_API_TOKEN")),
        CLOUDFLARE_AI_GATEWAY: Effect.promise(() => host.env.get("CLOUDFLARE_AI_GATEWAY")),
      },
      { concurrency: "unbounded" },
    ),
  );

const engineOf = (host: EngineInterface): EngineShape => ({
  pluginName: host.plugin.name,
  now: () => host.clock.now(),
  fetch: (url, init) => host.http.fetch(url, init),
  env: () => envOf(host),
  commands: () => host.command.list(),
  messages: () => host.session.messages(),
  storeGet: (key) => host.store.get(key),
  storeSet: (key, value) => host.store.set(key, value),
  state: statesOf(host),
});

const run = <Value,>(
  host: EngineInterface,
  effect: Effect.Effect<Value, never, Engine>,
): Promise<Value> => effect.pipe(Effect.provideService(Engine, engineOf(host)), Effect.runPromise);

/** @hime5 cogload.hooks.register.options */
type Options = Readonly<Record<string, unknown>>;

/** @hime5 cogload.hooks.register.on-tool-call */
const onToolCall: MatchedHook<"tool.call", object> = (host, event, next) =>
  run(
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
  );

/** @hime5 cogload.hooks.register.on-skill-prompt */
const onSkillPrompt: MatchedHook<"skill.prompt", object> = (host, event, next) =>
  run(
    host,
    Effect.andThen(
      recordSkill(event.skill),
      Effect.promise(() => next(event)),
    ),
  );

const mergedContext = (
  existing: readonly string[] | undefined,
  added: readonly string[],
): readonly string[] | undefined => {
  if (Arr.isReadonlyArrayEmpty(added)) {
    return existing;
  }
  return [...(existing ?? []), ...added];
};

/** @hime5 cogload.hooks.register.on-prompt-submit */
const onPromptSubmit: MatchedHook<"prompt.submit", object> = (host, event, next) =>
  run(
    host,
    Effect.gen(function* promptSubmit() {
      const added = yield* promptNotices(event.text);
      const context = mergedContext(event.context, added);
      return yield* Effect.promise(() => next({ ...event, context }));
    }),
  );

const stopped = <Result extends object>(
  options: Options,
  event: StopEvent,
  proceed: () => Promise<Result>,
): Effect.Effect<Result | (Result & { readonly block: string }), never, Engine> =>
  Effect.gen(function* stop() {
    const block = yield* stopBlock(options, event);
    const result = yield* Effect.promise(proceed);
    return Option.match(block, {
      onNone: () => result,
      onSome: (text) => ({ ...result, block: text }),
    });
  });

/** @hime5 cogload.hooks.register.register */
export const register: Register = (on, options) => {
  on("tool.call", onToolCall);
  on("skill.prompt", onSkillPrompt);
  on("prompt.submit", onPromptSubmit);
  on("classic.Stop", (host, event, next) =>
    run(
      host,
      stopped(options, event, () => next(event)),
    ),
  );
};
