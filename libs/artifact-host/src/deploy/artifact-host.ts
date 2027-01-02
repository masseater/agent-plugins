import { Array as Arr, Effect, Option, Record as Rec, Redacted, pipe } from "effect";

import { contentRoute } from "./content-route.ts";
import { COMPATIBILITY, WORKER_FIRST, fileOf } from "./files.ts";
import type { ArtifactHostProps } from "./props.ts";
import { secretsOf } from "./secrets.ts";
import { signInBindings } from "./sign-in.ts";
import { storage } from "./storage.ts";

/** @hime5 artifact-host.deploy.artifact-host.cpu-ms */
const CPU_MS = 1000;

/** @hime5 artifact-host.deploy.artifact-host.observability */
const OBSERVABILITY = {
  enabled: true,
  logs: { enabled: true, invocationLogs: false },
  traces: { enabled: true },
};

/**
 * @hime5 artifact-host.deploy.artifact-host.artifact-host
 * @stability experimental
 */
export const artifactHost = Effect.fn(function* artifactHost(props: ArtifactHostProps) {
  const {
    name,
    domain,
    owners,
    webhook,
    screening,
    contentDomain,
    signIn,
    placement,
    cpuMs = CPU_MS,
  } = props;
  const { Worker } = yield* Effect.promise(() => import("@alchemy.run/cloudflare/Workers"));
  const url = `https://${domain}`;
  const env = {
    ...(yield* storage(props)),
    ...(yield* secretsOf(props)),
    ...(yield* signInBindings(props, signIn)),
    APP_URL: url,
    OWNER_EMAILS: pipe(owners, Arr.join(","), Redacted.make),
    ...Rec.getSomes({
      CONTENT_DOMAIN: Option.fromUndefinedOr(contentDomain).pipe(Option.map((at) => at.name)),
      EVENT_WEBHOOK_URL: Option.fromUndefinedOr(webhook).pipe(Option.map((to) => to.url)),
      AI_GATEWAY_URL: Option.fromUndefinedOr(screening).pipe(Option.map((through) => through.url)),
    }),
  };
  const worker = yield* Worker("ArtifactHost", {
    name,
    main: fileOf("./dist/worker/index.js"),
    bundle: false,
    assets: {
      directory: fileOf("./dist/client"),
      runWorkerFirst: WORKER_FIRST,
      notFoundHandling: "none",
    },
    compatibility: COMPATIBILITY,
    domain,
    routes: yield* Effect.forEach(Arr.fromNullishOr(contentDomain), contentRoute, {
      concurrency: 1,
    }),
    workersDev: false,
    limits: { cpuMs },
    observability: OBSERVABILITY,
    ...Rec.getSomes({ placement: Option.fromUndefinedOr(placement) }),
    env,
  });
  return { worker, url, mcp: `${url}/mcp` };
});
