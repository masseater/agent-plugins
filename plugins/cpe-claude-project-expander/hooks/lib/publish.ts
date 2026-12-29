import { Effect, Schema } from "effect";

import { leftOut, listProject } from "./catalog.ts";
import { makeDraft } from "./draft.ts";
import { Moved, fill } from "./fill.ts";
import type { Job } from "./fill.ts";
import { openRepository, push, retryRejected } from "./git.ts";
import { discard } from "./outbox.ts";
import { splitLarge } from "./parts.ts";
import { WAITING_FILE, inHome, writeHome, writeText } from "./place.ts";
import type { Home } from "./place.ts";
import { pretty } from "./state.ts";
import { branchOf, commitFiles, fetchTree } from "./store.ts";
import type { Files } from "./store.ts";

type Saving<Failure, Requirements> = Omit<Job, "withheld" | "ignored"> &
  Readonly<{ redact: (files: Files) => Effect.Effect<Files, Failure, Requirements> }>;

const isMoved = Schema.is(Moved);

const rememberMove = Effect.fn(function* rememberMove(home: Home, failure: unknown) {
  if (isMoved(failure)) {
    yield* writeHome({ ...home, movedTo: failure.to });
  }
});

const attempt = Effect.fn(function* attempt<Failure, Requirements>(
  directory: string,
  job: Job & Saving<Failure, Requirements>,
) {
  const branch = branchOf(job.home.project);
  const tree = yield* fetchTree(directory, branch);
  const draft = makeDraft(tree);
  const filled = yield* fill(draft, job);
  const redacted = yield* job.redact(draft.changed());
  const files = yield* splitLarge(tree, redacted);
  const commit = yield* commitFiles(tree, files, `${job.thread} の動きを残す`);
  yield* push(directory, commit, branch);
  yield* discard(filled.turned);
  return filled;
});

/** @internal */
export const publish = Effect.fn(function* publish<Failure, Requirements>(
  session: Saving<Failure, Requirements>,
) {
  const { home } = session;
  const directory = yield* openRepository(home.repository);
  const left = yield* leftOut(directory);
  const job = { ...session, ...left };
  const { state, listed, waiting } = yield* attempt(directory, job).pipe(
    Effect.retry(retryRejected),
    Effect.tapError((failure) => rememberMove(home, failure)),
  );
  if (!listed) {
    yield* listProject(directory, home, state.name).pipe(Effect.retry(retryRejected));
  }
  const file = yield* inHome(WAITING_FILE);
  yield* writeText(file, pretty(waiting));
});
