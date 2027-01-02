import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Record as Rec, Ref, Schema, pipe } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import type { HttpClientRequest } from "effect/http";

import { systemOne } from "./jev.ts";
import type { Jev } from "./jev.ts";
import { noul } from "./questions.ts";

/** @hime5 cc-jev-teacher.test.jev.question-count */
const QUESTION_COUNT = 65;
/** @hime5 cc-jev-teacher.test.jev.most-questions */
const MOST_QUESTIONS = 64;
/** @hime5 cc-jev-teacher.test.jev.question-number-base */
const QUESTION_NUMBER_BASE = 1;
/** @hime5 cc-jev-teacher.test.jev.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 cc-jev-teacher.test.jev.noul */
const NOUL = 0.9;
/** @hime5 cc-jev-teacher.test.jev.refused */
const REFUSED = 422;

/** @hime5 cc-jev-teacher.test.jev.judge */
const JUDGE: Jev = {
  hook: "stop",
  backend: {
    url: "https://judge.test/run",
    token: "token",
    model: "clef-flash",
    headers: { "cf-aig-gateway-id": "default", "cf-aig-metadata": "{}" },
  },
};

/** @hime5 cc-jev-teacher.test.jev.questions */
const QUESTIONS = pipe(
  Arr.range(QUESTION_NUMBER_BASE, QUESTION_COUNT),
  Arr.map((index) => [`q${String(index)}`, noul("Is it done?")] as const),
  Rec.fromEntries,
);

/** @hime5 cc-jev-teacher.test.jev.asked */
const Asked = Schema.fromJsonString(
  Schema.Struct({
    model: Schema.String,
    state: Schema.Record(Schema.String, Schema.String),
    questions: Schema.Record(Schema.String, Schema.Unknown),
  }),
);

const decodeAsked = Schema.decodeEffect(Asked);

const bodyOf = ({ body }: HttpClientRequest.HttpClientRequest): string => {
  if ("body" in body && body.body instanceof Uint8Array) {
    return new TextDecoder().decode(body.body);
  }
  return "";
};

describe("systemOne", () => {
  it.effect("asks at most 64 questions a request and joins the answers", () =>
    Effect.gen(function* splits() {
      const most = yield* Ref.make(INITIAL_COUNT);
      const client = HttpClient.make((request) =>
        Effect.gen(function* answered() {
          const { questions } = yield* request.pipe(bodyOf, decodeAsked, Effect.orDie);
          yield* Ref.update(most, (count) => Math.max(count, Rec.size(questions)));
          const answers = pipe(
            questions,
            Rec.map(() => ({ type: "noul", noul: NOUL })),
          );
          return HttpClientResponse.fromWeb(request, Response.json({ result: { answers } }));
        }),
      );
      const nouls = yield* systemOne(JUDGE, { goal: "fix" }, QUESTIONS).pipe(
        Effect.provideService(HttpClient.HttpClient, client),
      );

      const asked = yield* Ref.get(most);

      expect(asked).toBe(MOST_QUESTIONS);
      expect(nouls).toStrictEqual(
        pipe(
          QUESTIONS,
          Rec.map(() => NOUL),
        ),
      );
    }),
  );

  it.effect("fails when the gateway refuses the request", () =>
    Effect.gen(function* refused() {
      const client = HttpClient.make((request) =>
        Effect.succeed(
          HttpClientResponse.fromWeb(request, new Response("{}", { status: REFUSED })),
        ),
      );
      const failure = yield* systemOne(JUDGE, { goal: "fix" }, QUESTIONS).pipe(
        Effect.provideService(HttpClient.HttpClient, client),
        Effect.flip,
      );

      expect(failure.reason).toContain(String(REFUSED));
    }),
  );
});
