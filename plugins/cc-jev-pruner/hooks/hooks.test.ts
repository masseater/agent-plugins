import { expect, test } from "claude-code/testing";

import { withEngine } from "./jev.test.kit.js";
import { backendFrom, envFrom, questionParts, systemOneRequest } from "./request.js";
import type { BackendEnv } from "./request.js";
import { backendOf } from "./session-backend.js";
import {
  Array as Arr,
  Effect,
  Option,
  Record as Rec,
  String as Str,
  pipe,
} from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-backend-test.unreadable-turn */
const UNREADABLE_TURN = 1;

/** @hime5 cc-jev-pruner.hooks-backend-test.question-number-base */
const QUESTION_NUMBER_BASE = 1;

/** @hime5 cc-jev-pruner.hooks-backend-test.remaining-questions */
const REMAINING_QUESTIONS = 1;
/** @hime5 cc-jev-pruner.hooks-backend-test.question-count */
const QUESTION_COUNT = 65;
/** @hime5 cc-jev-pruner.hooks-backend-test.most-questions */
const MOST_QUESTIONS = 64;
/** @hime5 cc-jev-pruner.hooks-backend-test.origin */
const ORIGIN = { project: "app", hook: "compaction", sessionId: "s1" };
const EMPTY: BackendEnv = envFrom(() => "");
/** @hime5 cc-jev-pruner.hooks-backend-test.credentials */
const CREDENTIALS = { cloudflare_account_id: "account", cloudflare_api_token: "token" };
/** @hime5 cc-jev-pruner.hooks-backend-test.url */
const URL =
  "https://api.cloudflare.com/client/v4/accounts/account/ai/run/@cf/cloudflare/clef-flash";

test("the backend asks Clef Flash through the default gateway", () => {
  const backend = backendFrom(CREDENTIALS, EMPTY, ORIGIN);

  backend.pipe(Option.getOrNull, expect).toEqual({
    url: URL,
    token: "token",
    model: "clef-flash",
    headers: {
      "cf-aig-gateway-id": "default",
      "cf-aig-metadata":
        '{"tool":"cc-jev-pruner","hook":"compaction","project":"app","place":"local","session":"s1"}',
    },
  });
});

test("there is no backend until both the account and the token are set", () => {
  const backends = [
    backendFrom({ cloudflare_account_id: "account" }, EMPTY, ORIGIN),
    backendFrom({ cloudflare_api_token: "token" }, EMPTY, ORIGIN),
  ];

  expect(
    pipe(
      backends,
      Arr.every((backend) => Option.isNone(backend)),
    ),
  ).toBe(true);
});

const metadataFrom = (env: Partial<BackendEnv>): string | null =>
  pipe(
    backendFrom(CREDENTIALS, { ...EMPTY, ...env }, { ...ORIGIN, sessionId: "" }),
    Option.flatMap((backend) => Rec.get(backend.headers, "cf-aig-metadata")),
    Option.getOrNull,
  );

test("the metadata names GitHub Actions, the cloud or a local machine", () => {
  expect([
    metadataFrom({ GITHUB_ACTIONS: "true", CLAUDE_CODE_REMOTE: "true" }),
    metadataFrom({ CLAUDE_CODE_REMOTE: "true" }),
    metadataFrom({}),
  ]).toEqual([
    '{"tool":"cc-jev-pruner","hook":"compaction","project":"app","place":"ci"}',
    '{"tool":"cc-jev-pruner","hook":"compaction","project":"app","place":"cloud"}',
    '{"tool":"cc-jev-pruner","hook":"compaction","project":"app","place":"local"}',
  ]);
});

test("a request carries the token, the gateway and the structured state", () => {
  const request = pipe(
    backendFrom(CREDENTIALS, EMPTY, ORIGIN),
    Option.map((backend) =>
      systemOneRequest(backend, { goal: "ship", history: [UNREADABLE_TURN] }, { question: {} }),
    ),
    Option.getOrThrow,
  );

  expect([
    request.url,
    request.headers.authorization,
    Option.getOrNull(Rec.get(request.headers, "cf-aig-gateway-id")),
    request.body,
  ]).toEqual([
    URL,
    "Bearer token",
    "default",
    '{"model":"clef-flash","state":{"goal":"ship","history":[1]},"questions":{"question":{}}}',
  ]);
});

test("questions are split into the 64 a request may carry", () => {
  const questions = pipe(
    Arr.range(QUESTION_NUMBER_BASE, QUESTION_COUNT),
    Arr.map((index) => [`q${String(index)}`, index] as const),
    Rec.fromEntries,
  );

  expect(
    pipe(
      questionParts(questions),
      Arr.map((part) => Rec.size(part)),
    ),
  ).toEqual([MOST_QUESTIONS, REMAINING_QUESTIONS]);
});

/** @hime5 cc-jev-pruner.hooks-backend-test.env */
const ENV: Readonly<Record<string, string>> = {
  CF_PERSONAL_ACCOUNT_ID: "env-account",
  CF_PERSONAL_API_TOKEN: "env-token",
  CLOUDFLARE_AI_GATEWAY: "judges",
};

const envOf = (name: string): Promise<string | undefined> =>
  Promise.resolve(Option.getOrUndefined(Rec.get(ENV, name)));

test("the plugin options win over the environment and the environment fills the rest", () =>
  Effect.gen(function* fromEngine() {
    const optioned = yield* backendOf({ cloudflare_api_token: "from-option" }, "compaction");
    const found = Option.getOrThrow(optioned);

    expect([
      found.token,
      Str.includes("/env-account/")(found.url),
      Option.getOrNull(Rec.get(found.headers, "cf-aig-gateway-id")),
    ]).toEqual(["from-option", true, "judges"]);
  }).pipe(
    withEngine({ env: envOf, sessionRoot: () => Promise.resolve("/work/app") }),
    Effect.runPromise,
  ));
