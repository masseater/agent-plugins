import { start } from "@r_masseater/node-repo/command";
import { once } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Effect, Layer, Ref, pipe } from "effect";
import { Argument, Command } from "effect/cli";
import { Digest } from "effect/crypto";

import { embeddingServer } from "./embeddings/index.ts";
import {
  documentOf,
  findSkills,
  keyed,
  missing,
  readVectors,
  relatedStore,
  skillRoots,
  writeVectors,
} from "./lib/index.ts";
import type { Keyed, Skill, Vectors } from "./lib/index.ts";

/** @hime5 cogload.related-skills.index-skills.chunk */
const CHUNK = 32;
/** @hime5 cogload.related-skills.index-skills.waiting */
const WAITING = { within: "10 minutes", whenStopped: "wait" } as const;
/** @hime5 cogload.related-skills.index-skills.version */
const VERSION = "0.0.0";

const embedded = Effect.fn(function* embedded(
  current: Ref.Ref<Vectors>,
  chunk: readonly Keyed<Skill>[],
) {
  const documents = pipe(
    chunk,
    Arr.map(({ item }) => documentOf(item)),
  );
  const answer = yield* embeddingServer.ask(
    (client) => client.EmbedDocuments({ documents }),
    WAITING,
  );
  const vectors = yield* Effect.fromOption(answer);
  const added = pipe(
    Arr.zip(chunk, vectors),
    Arr.map(([skill, vector]) => [skill.key, vector] as const),
  );
  const next = yield* Ref.updateAndGet(current, (known): Vectors => new Map([...known, ...added]));
  yield* writeVectors(next);
});

const pendingIn = Effect.fn(function* pendingIn(cwd: string, vectors: Vectors) {
  const roots = yield* skillRoots(cwd);
  const skills = yield* findSkills(roots);
  const invocable = pipe(
    skills,
    Arr.filter((skill) => skill.invocable),
  );
  const keyedSkills = yield* keyed(invocable);
  return missing(keyedSkills, vectors);
});

const indexed = Effect.fn(function* indexed(cwd: string) {
  const vectors = yield* readVectors();
  const pending = yield* pendingIn(cwd, vectors);
  const current = yield* Ref.make(vectors);
  yield* Effect.forEach(Arr.chunksOf(pending, CHUNK), (chunk) => embedded(current, chunk), {
    concurrency: 1,
  });
});

/** @hime5 cogload.related-skills.index-skills.project-argument */
const projectArgument = Argument.String("cwd").pipe(
  Argument.withDescription("The project to index skills for"),
);

/** @hime5 cogload.related-skills.index-skills.command */
const command = Command.make("index-skills", { cwd: projectArgument }, ({ cwd }) =>
  once({ owner: "cogload", name: "index-skills" }, indexed(cwd)),
).pipe(Command.provide(Layer.mergeAll(Digest.layerWebCrypto, relatedStore)));

start({ version: VERSION }, { command });
