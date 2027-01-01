import { Effect, Option, Schema } from "effect";

import { absorb } from "./absorb.ts";
import { openBranch, saveBranch } from "./branch.ts";
import { joinCatalog, leftOut } from "./catalog.ts";
import { writeReadme } from "./front-page.ts";
import { openRepository, retryRejected } from "./git.ts";
import { enroll } from "./members.ts";
import { othersIndex } from "./others.ts";
import { readHome, writeHome } from "./place.ts";
import type { Home } from "./place.ts";
import { arrive } from "./sync.ts";

const taggedError = Schema.TaggedError;

export class NoProject extends taggedError<NoProject, { readonly brand: unique symbol }>()(
  "NoProject",
  { message: Schema.String },
) {}

const joined = Effect.fn(function* joined(directory: string, home: Home, absorbs: boolean) {
  const { project, self } = home;
  const draft = yield* openBranch(directory, project);
  if (Option.isNone(draft.tree.commit)) {
    return yield* NoProject.make({ message: `${home.repository} に ${project} が無い。` });
  }
  const state = yield* enroll(draft, home, Option.none());
  yield* Effect.when(absorb(directory, draft, self), Effect.succeed(absorbs));
  yield* writeReadme(draft, state);
  const change = { project, files: draft.changed(), message: `${self} をつなぐ` };
  const saved = yield* saveBranch(draft, change);
  return { name: state.name, saved };
});

/** @internal */
export const joinProject = Effect.fn(function* joinProject(home: Home) {
  const directory = yield* openRepository(home.repository);
  const before = yield* readHome();
  const absorbs = Option.exists(before, ({ project }) => project !== home.project);
  const { name, saved } = yield* joined(directory, home, absorbs).pipe(Effect.retry(retryRejected));
  yield* writeHome(home);
  yield* joinCatalog(directory, home).pipe(Effect.retry(retryRejected));
  const { ignored } = yield* leftOut(directory);
  const arriving = yield* arrive(saved, home, ignored);
  const others = yield* othersIndex();
  return { name, others: Option.getOrElse(others, () => ""), arriving };
});
