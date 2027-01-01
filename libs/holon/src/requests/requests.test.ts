import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Result, String as Str, Struct, pipe } from "effect";
import { TestClock } from "effect/testing";

import {
  addToRequest,
  cancelRequest,
  handOverRequest,
  hasUnread,
  listRoles,
  readReplies,
  readRequests,
  reportRequest,
  saveMember,
  saveRole,
  sendRequest,
  takeRequest,
} from "./index.server.ts";

/** @hime5 holon.requests.requests-test.source */
const SOURCE = { verifiedSender: "owner@example.com", client: "client/1" };

/** @hime5 holon.requests.requests-test.limit */
const LIMIT = 200;

/** @hime5 holon.requests.requests-test.first */
const FIRST = 1;

/** @hime5 holon.requests.requests-test.second */
const SECOND = 2;

/** @hime5 holon.requests.requests-test.long */
const LONG = 40_000;

/** @hime5 holon.requests.requests-test.prepared */
const prepared = Effect.gen(function* prepare() {
  yield* holonTest.reset;
  yield* saveRole({ name: "director", kind: "director", takes: "Asks" });
  yield* saveRole({ name: "triage", kind: "worker", takes: "Anything", isDefault: true });
  yield* saveRole({ name: "code", kind: "worker", takes: "Code" });
  yield* saveRole({ name: "music", kind: "worker", takes: "Music" });
  yield* saveMember({ name: "boss", roles: ["director"] });
  yield* saveMember({ name: "one", roles: ["triage", "code"] });
  yield* saveMember({ name: "two", roles: ["triage"] });
});

const send = (
  extra: Partial<Parameters<typeof sendRequest>[0]> = {},
): ReturnType<typeof sendRequest> => sendRequest({ as: "boss", text: "Do it", ...extra }, SOURCE);

/** @hime5 holon.requests.requests-test.taken */
const taken = Effect.gen(function* takeOne() {
  yield* prepared;
  const { id } = yield* send();
  yield* takeRequest({ as: "one", id });
  return { as: "one", id, attempt: FIRST, state: "working" } as const;
});

const again = <Value, Failure, Services>(
  call: Effect.Effect<Value, Failure, Services>,
): Effect.Effect<Value, Failure, Services> => call.pipe(Effect.andThen(call));

const refusalOf = <Value, Services>(
  work: Effect.Effect<Value, Readonly<{ message: string }>, Services>,
): Effect.Effect<string, Value, Services> =>
  Effect.flip(work).pipe(Effect.map(Struct.get("message")));

layer(holonTest.layer)("holding a request", (it) => {
  it.effect("lets only one of two members take a request at the same time", () =>
    Effect.gen(function* race() {
      yield* prepared;
      const { id } = yield* send();
      const outcomes = yield* Effect.forEach(
        ["one", "two", "one", "two"],
        (as) => Effect.result(takeRequest({ as, id })),
        { concurrency: "unbounded" },
      );
      const { requests } = yield* readReplies({ as: "boss", id });

      expect(pipe(outcomes, Arr.filter(Result.isSuccess))).toHaveLength(FIRST);
      expect(requests).toMatchObject([{ state: "working", attempt: FIRST }]);
    }),
  );

  it.effect("refuses the reports of the member that held the request before", () =>
    Effect.gen(function* stale() {
      yield* prepared;
      const { id } = yield* send();
      yield* takeRequest({ as: "one", id, url: "https://example.com/one" });
      yield* handOverRequest({ as: "boss", id, text: "One stopped", attempt: FIRST });
      yield* takeRequest({ as: "two", id, url: "https://example.com/two" });
      const report = { id, state: "done", text: "Made" } as const;
      const refusal = yield* refusalOf(reportRequest({ ...report, as: "one", attempt: FIRST }));
      yield* reportRequest({ ...report, as: "two", attempt: SECOND });

      expect(refusal).toContain('"two" holds it at https://example.com/two as attempt 2');
      expect(refusal).toContain("do not push");
    }),
  );

  it.effect("keeps the new holder when a late notice names the earlier attempt", () =>
    Effect.gen(function* late() {
      yield* prepared;
      const { id } = yield* send();
      yield* takeRequest({ as: "one", id });
      yield* handOverRequest({ as: "boss", id, text: "One stopped" });
      yield* takeRequest({ as: "two", id });
      yield* refusalOf(handOverRequest({ as: "boss", id, text: "Late", attempt: FIRST }));
      const { requests } = yield* readReplies({ as: "boss", id });

      expect(requests).toMatchObject([{ holder: "two", state: "working" }]);
    }),
  );
});

layer(holonTest.layer)("sending the same call again", (it) => {
  it.effect("saves one request for the same key, however often it is sent", () =>
    Effect.gen(function* repeats() {
      yield* prepared;
      const sent = yield* Effect.forEach(["a", "b", "c"], () => send({ key: "exposure-1" }), {
        concurrency: "unbounded",
      });
      const { waiting } = yield* readRequests({ as: "one" });
      const notices = yield* holonTest.notices;
      const ids = pipe(sent, Arr.map(Struct.get("id")), Arr.dedupe);

      expect(ids).toHaveLength(FIRST);
      expect(waiting).toHaveLength(FIRST);
      expect(notices).toHaveLength(FIRST);
    }),
  );

  it.effect("answers a call that is sent twice without writing twice", () =>
    Effect.gen(function* twice() {
      yield* prepared;
      const { id } = yield* send();
      const report = { as: "one", id, attempt: FIRST } as const;
      yield* again(takeRequest({ as: "one", id, url: "https://example.com/one" }));
      yield* again(reportRequest({ ...report, state: "waiting", text: "Which?" }));
      yield* again(reportRequest({ ...report, state: "done", text: "Made" }));
      const { requests } = yield* readReplies({ as: "boss", id });
      const notices = yield* holonTest.notices;

      expect(requests).toMatchObject([
        {
          state: "done",
          attempt: FIRST,
          entries: [{ kind: "take" }, { kind: "question" }, { kind: "result" }],
        },
      ]);
      expect(notices).toMatchObject([
        { id: `request_${id}`, notify: ["one", "two"] },
        { notify: ["boss"] },
        { notify: ["boss"] },
      ]);
    }),
  );
});

layer(holonTest.layer)("handing a request over", (it) => {
  it.effect("gives the next holder the history and the unfinished work", () =>
    Effect.gen(function* handsOver() {
      yield* prepared;
      const { id } = yield* send({ project: "chan_1" });
      const branch = "https://example.com/branch";
      yield* takeRequest({ as: "one", id });
      const progress = { as: "one", id, attempt: FIRST, state: "working", text: "Half" } as const;
      yield* reportRequest({ ...progress, outputs: [branch, branch] });
      yield* handOverRequest({ as: "boss", id, text: "Finish it", outputs: [branch] });
      const { request } = yield* takeRequest({ as: "two", id });

      expect(request).toMatchObject({
        project: "chan_1",
        attempt: SECOND,
        outputs: [branch],
        entries: [
          { kind: "take", by: "one" },
          { kind: "note", by: "one", text: "Half" },
          { kind: "handover", by: "boss", text: "Finish it" },
          { kind: "take", by: "two" },
        ],
      });
    }),
  );
});

layer(holonTest.layer)("waking the holder", (it) => {
  it.effect("wakes the holder for a cancellation and nobody for progress", () =>
    Effect.gen(function* wakes() {
      const report = yield* taken;
      yield* holonTest.notices;
      yield* reportRequest({ ...report, text: "Going" });
      const none = yield* holonTest.notices;
      yield* cancelRequest({ as: "boss", id: report.id, text: "Stop" });
      const notices = yield* holonTest.notices;
      const { held } = yield* readRequests({ as: "one" });

      expect(none).toStrictEqual([]);
      expect(notices).toMatchObject([{ notify: ["one"] }]);
      expect(held).toMatchObject([{ state: "canceled", entries: [{ kind: "cancel" }] }]);
    }),
  );

  it.effect("shows the holder only what was added since it took the request", () =>
    Effect.gen(function* since() {
      yield* prepared;
      const { id } = yield* send({ project: "chan_1", member: "two" });
      yield* addToRequest({ as: "boss", id, text: "Before" });
      const notices = yield* holonTest.notices;
      yield* TestClock.adjust("1 second");
      yield* takeRequest({ as: "two", id });
      yield* addToRequest({ as: "boss", id, text: "After" });
      const { held } = yield* readRequests({ as: "two" });

      expect(notices).toMatchObject([{ notify: ["two"], project: "chan_1" }]);
      expect(held).toMatchObject([{ entries: [{ text: "After" }] }]);
    }),
  );
});

layer(holonTest.layer)("reading on", (it) => {
  it.effect("reads what comes next when the after that was passed is beyond the newest", () =>
    Effect.gen(function* passesTooMuch() {
      const report = yield* taken;
      yield* readReplies({ as: "boss", after: Number.MAX_SAFE_INTEGER });
      yield* reportRequest({ ...report, text: "Next" });
      const { requests } = yield* readReplies({ as: "boss" });

      expect(requests).toMatchObject([{ entries: [{ text: "Next" }] }]);
    }),
  );

  it.effect("goes on from the last after that was passed", () =>
    Effect.gen(function* reads() {
      const report = yield* taken;
      yield* reportRequest({ ...report, text: "First" });
      const first = yield* readReplies({ as: "boss" });
      yield* readReplies({ as: "boss", after: first.last });
      yield* reportRequest({ ...report, text: "Second" });
      const second = yield* readReplies({ as: "boss" });
      const all = yield* readReplies({ as: "boss", after: 0 });

      expect(second.requests).toMatchObject([{ entries: [{ text: "Second" }] }]);
      expect(all.requests).toMatchObject([{ entries: [{ text: "First" }, { text: "Second" }] }]);
    }),
  );
});

layer(holonTest.layer)("asking whether something is unread", (it) => {
  it.effect("is true for a worker until somebody takes the request", () =>
    Effect.gen(function* untaken() {
      yield* prepared;
      const before = yield* hasUnread("one");
      const { id } = yield* send();
      const waiting = yield* Effect.forEach(["one", "two", "boss", "nobody"], hasUnread, {
        concurrency: 1,
      });
      yield* takeRequest({ as: "two", id });
      const after = yield* hasUnread("one");

      expect(before).toBe(false);
      expect(waiting).toStrictEqual([true, true, false, false]);
      expect(after).toBe(false);
    }),
  );

  it.effect("is true for a director until it passes the last of the replies", () =>
    Effect.gen(function* unread() {
      const report = yield* taken;
      yield* reportRequest({ ...report, text: "Going" });
      const before = yield* hasUnread("boss");
      const { last } = yield* readReplies({ as: "boss" });
      yield* readReplies({ as: "boss", after: last });
      const after = yield* hasUnread("boss");

      expect([before, after]).toStrictEqual([true, false]);
    }),
  );
});

layer(holonTest.layer)("reading in parts", (it) => {
  it.effect("splits long replies over several calls", () =>
    Effect.gen(function* splits() {
      const report = yield* taken;
      yield* reportRequest({ ...report, text: pipe("a", Str.repeat(LONG)) });
      yield* reportRequest({ ...report, text: pipe("b", Str.repeat(LONG)) });
      const first = yield* readReplies({ as: "boss" });
      const second = yield* readReplies({ as: "boss", after: first.last });

      expect(first).toMatchObject({ more: true, requests: [{ entries: [expect.anything()] }] });
      expect(second).toMatchObject({ more: false, requests: [{ entries: [expect.anything()] }] });
    }),
  );

  it.effect("lists the unfinished requests of the same project when one is sent", () =>
    Effect.gen(function* lists() {
      yield* prepared;
      const first = yield* send({ project: "chan_1", text: pipe("x", Str.repeat(LIMIT + FIRST)) });
      const closed = yield* send({ project: "chan_1" });
      yield* send({ project: "chan_2" });
      yield* cancelRequest({ as: "boss", id: closed.id, text: "Not needed" });
      yield* takeRequest({ as: "one", id: first.id });
      const { unfinished } = yield* send({ project: "chan_1" });

      expect(unfinished).toStrictEqual([
        { id: first.id, holder: "one", text: `${pipe("x", Str.repeat(LIMIT))}…` },
      ]);
    }),
  );
});

layer(holonTest.layer)("addressing a request", (it) => {
  it.effect("shows a request to the members it is for and to nobody else", () =>
    Effect.gen(function* shows() {
      yield* prepared;
      const forCode = yield* send({ role: "code" });
      const forTwo = yield* send({ member: "two" });
      const one = yield* readRequests({ as: "one" });
      const two = yield* readRequests({ as: "two" });
      const taking = yield* refusalOf(takeRequest({ as: "two", id: forCode.id }));
      yield* refusalOf(takeRequest({ as: "one", id: forTwo.id }));

      expect(one.waiting).toMatchObject([{ id: forCode.id }]);
      expect(two.waiting).toMatchObject([{ id: forTwo.id }]);
      expect(taking).toContain('for the role "code"');
    }),
  );

  it.effect("does not save a request that nobody can take", () =>
    Effect.gen(function* refuses() {
      yield* prepared;
      const nobody = yield* refusalOf(send({ role: "music" }));
      const unknown = yield* refusalOf(send({ role: "cooking" }));
      const lacking = yield* refusalOf(send({ role: "code", member: "two" }));
      const { roles } = yield* listRoles;

      expect(nobody).toContain('Nobody has the role "music"');
      expect(unknown).toContain("code, music, triage");
      expect(lacking).toContain("Members with it: one");
      expect(roles).toMatchObject([{ queued: 0 }, { queued: 0 }, { queued: 0, isDefault: true }]);
    }),
  );
});

layer(holonTest.layer)("limits and registration", (it) => {
  it.effect("says which names, roles and tools there are when the caller is wrong", () =>
    Effect.gen(function* explains() {
      yield* prepared;
      const stranger = yield* refusalOf(send({ as: "nobody" }));
      const worker = yield* refusalOf(send({ as: "two" }));

      expect(stranger).toContain("Registered members: boss, one, two");
      expect(worker).toContain("Its roles: triage");
      expect(worker).toContain("read_requests, take_request, report_request");
    }),
  );

  it.effect("stops a loop that keeps sending to one role", () =>
    Effect.gen(function* loops() {
      yield* prepared;
      yield* Effect.forEach(Arr.range(FIRST, LIMIT), () => send(), { concurrency: 20 });
      const refusal = yield* refusalOf(send());
      yield* send({ role: "code" });
      const { waiting, remaining } = yield* readRequests({ as: "two" });

      expect(refusal).toContain("200 unfinished requests");
      expect(waiting.length + remaining).toBe(LIMIT);
    }),
  );

  it.effect("moves the default to another role and keeps the kind of a role", () =>
    Effect.gen(function* registers() {
      yield* prepared;
      yield* saveRole({ name: "code", kind: "worker", takes: "Code and tests", isDefault: true });
      yield* saveRole({ name: "code", kind: "worker", takes: "Code" });
      const kind = yield* refusalOf(saveRole({ name: "code", kind: "director", takes: "Asks" }));
      const role = yield* refusalOf(saveMember({ name: "three", roles: ["cooking"] }));
      const { role: sentTo } = yield* send();

      expect(sentTo).toBe("code");
      expect(kind).toContain("keeps the kind it was saved with");
      expect(role).toContain("Registered roles");
    }),
  );
});
