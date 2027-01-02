import { Array as Arr, Config, Effect, Option, Path, Predicate, String as Str, pipe } from "effect";

import { ENV_NAMES, MISSING_CREDENTIALS, backendFrom, envFrom } from "#hooks/index.ts";

import { inventory, makeReader } from "./files/index.ts";
import { renderInventory } from "./render-inventory.ts";
import type { PolicyArgs } from "./tools.ts";
import type { FilesystemPolicy } from "./types.ts";

/** @hime5 cc-jev-pruner.jevgrep-search-env.hook */
export const HOOK = "jevgrep";
/** @hime5 cc-jev-pruner.jevgrep-search-env.root-invalid */
export const ROOT_INVALID = "The root must be an existing directory.";

const configured = Effect.fn(function* configured(name: string) {
  return yield* Config.String(name).pipe(Config.withDefault(""));
});

const variable = (name: string): Effect.Effect<string> =>
  configured(name).pipe(Effect.orElseSucceed(() => ""));

/** @internal */
export const projectDir = Effect.fn(function* projectDir() {
  const given = yield* variable("CLAUDE_PROJECT_DIR");
  const path = yield* Path.Path;
  return path.resolve(given);
});

export const policyOf = (args: PolicyArgs): FilesystemPolicy => ({
  hidden: args.hidden === true,
  noIgnore: args.noIgnore === true,
  includeDependencies: args.includeDependencies === true,
  exclude: pipe(
    Option.getOrElse(Option.fromUndefinedOr(args.exclude), (): readonly string[] => []),
    Arr.filter((pattern) => Str.isNonEmpty(Str.trim(pattern))),
    Arr.dedupe,
    Arr.sortBy(Str.Order),
  ),
});

/** @internal */
export const readerFor = Effect.fn(function* readerFor(
  root: Option.Option<string>,
  policy: FilesystemPolicy,
) {
  const path = yield* Path.Path;
  const base = yield* projectDir();
  const target = path.resolve(
    base,
    Option.getOrElse(root, () => "."),
  );
  return yield* makeReader(target, policy, []).pipe(Effect.mapError(() => ROOT_INVALID));
});

export const backendFor = Effect.fn(function* backendFor(project: string) {
  const options = yield* Effect.all(
    {
      cloudflare_account_id: variable("CLAUDE_PLUGIN_OPTION_CLOUDFLARE_ACCOUNT_ID"),
      cloudflare_api_token: variable("CLAUDE_PLUGIN_OPTION_CLOUDFLARE_API_TOKEN"),
      cloudflare_ai_gateway: variable("CLAUDE_PLUGIN_OPTION_CLOUDFLARE_AI_GATEWAY"),
    },
    { concurrency: 1 },
  );
  const found = yield* Effect.forEach(ENV_NAMES, variable, { concurrency: 1 });
  const values = new Map<string, string>(Arr.zip(ENV_NAMES, found));
  const env = envFrom((name) =>
    Option.getOrElse(Option.fromUndefinedOr(values.get(name)), () => ""),
  );
  const backend = backendFrom(options, env, { project, hook: HOOK, sessionId: "" });
  if (!Predicate.isTagged(backend, "Some")) {
    return yield* Effect.fail(MISSING_CREDENTIALS);
  }
  return backend.value;
});

/** @hime5 cc-jev-pruner.jevgrep-search-env.files-args */
export interface FilesArgs extends PolicyArgs {
  readonly root?: string | undefined;
}

/** @internal */
export const files = Effect.fn(function* files(args: FilesArgs) {
  const reader = yield* readerFor(Option.fromUndefinedOr(args.root), policyOf(args));
  const counted = yield* inventory(reader);
  return renderInventory(counted);
});
