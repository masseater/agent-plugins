import { Namespace } from "@alchemy.run/cloudflare/Artifacts";
import { Database } from "@alchemy.run/cloudflare/D1";
import { Bucket } from "@alchemy.run/cloudflare/R2";
import { RemovalPolicy } from "alchemy";
import { Effect } from "effect";

import { fileOf } from "./files.ts";
import type { ArtifactHostProps } from "./props.ts";

/** @stability experimental */
export const storage = Effect.fn(function* storage({ name, location = "apac" }: ArtifactHostProps) {
  const kept = { primaryLocationHint: location };
  return {
    ARTIFACTS: yield* Namespace("ArtifactHostRepositories", { namespace: name }),
    BLOBS: yield* Bucket("ArtifactHostBlobs", {
      name: `${name}-blobs`,
      locationHint: location,
    }).pipe(RemovalPolicy.protect()),
    DB: yield* Database("ArtifactHostData", {
      ...kept,
      name: `${name}-data`,
      migrations: fileOf("./drizzle"),
    }).pipe(RemovalPolicy.protect()),
    PLOVER_STATE: yield* Database("ArtifactHostViewerState", {
      ...kept,
      name: `${name}-viewer-state`,
      migrations: fileOf("./dist/state"),
    }).pipe(RemovalPolicy.protect()),
  };
});
