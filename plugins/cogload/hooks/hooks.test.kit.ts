import type { CommandInfo, HttpResponse, Register } from "claude-code";

import { Effect, Record as Rec, Schema, flow } from "./vendor/effect.js";

/** @hime5 cogload.hooks.test-kit.options */
export const OPTIONS = {
  options: { cloudflare_account_id: "account", cloudflare_api_token: "token" },
};

/** @hime5 cogload.hooks.test-kit.ok-status */
const OK_STATUS = 200;
/** @hime5 cogload.hooks.test-kit.failed-status */
const FAILED_STATUS = 500;

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

export const runTest = Effect.runPromise;

export const awaited = Effect.promise;

export const commandOf = (name: string): CommandInfo => ({
  name,
  description: "",
  source: "plugin",
});

/** @hime5 cogload.hooks.test-kit.absent */
const ABSENT: { readonly value?: undefined } = {};

export const nothing = (): { readonly value: undefined } => ({ value: ABSENT.value });

/** @hime5 cogload.hooks.test-kit.choice-answer */
type ChoiceAnswer = Readonly<{
  type: "choice";
  choice: string;
  probabilities: Readonly<Record<string, number>>;
}>;

export const choiceAnswer = (choice: string, confidence: number): ChoiceAnswer => ({
  type: "choice",
  choice,
  probabilities: Rec.singleton(choice, confidence),
});

export const answeredWith = flow(
  (answers: Readonly<Record<string, unknown>>) => encodeJson({ result: { answers } }),
  Effect.orDie,
  Effect.map((text) => ({ value: { ok: true, status: OK_STATUS, headers: {}, text } })),
  Effect.runPromise,
);

export const failedCall = (): { readonly value: HttpResponse } => ({
  value: { ok: false, status: FAILED_STATUS, headers: {}, text: "" },
});

export const withoutHost: Register = (on) => {
  on("env.get", nothing);
  on("clock.now", () => ({ value: 0 }));
  on("store.get", nothing);
  on("store.set", nothing);
};
