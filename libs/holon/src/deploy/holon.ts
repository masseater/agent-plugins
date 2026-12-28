import { Database } from "@alchemy.run/cloudflare/D1";
import { RemovalPolicy } from "alchemy";
import { Effect, Option, Record as Rec, pipe } from "effect";

import { COMPATIBILITY, fileOf, holonMigrations } from "./files.ts";
import type { HolonProps } from "./props.ts";

/** @hime5 holon.deploy.holon.cpu-ms */
const CPU_MS = 1000;

/** @hime5 holon.deploy.holon.observability */
const OBSERVABILITY = {
  enabled: true,
  logs: { enabled: true, invocationLogs: false },
  traces: { enabled: true },
};

const ownDatabase = Effect.fn(function* ownDatabase({ name, location = "apac" }: HolonProps) {
  return yield* Database("HolonData", {
    name: `${name}-data`,
    primaryLocationHint: location,
    migrations: holonMigrations(),
  }).pipe(RemovalPolicy.protect());
});

/**
 * @hime5 holon.deploy.holon.holon
 * @stability experimental
 */
export const holon = Effect.fn(function* holon(props: HolonProps) {
  const {
    name,
    domain,
    signIn,
    wake,
    database,
    placement,
    cpuMs = CPU_MS,
    logpush = false,
  } = props;
  const { Worker } = yield* Effect.promise(() => import("@alchemy.run/cloudflare/Workers"));
  const target = Option.fromUndefinedOr(wake);
  const wakeUrl = pipe(
    target,
    Option.map(({ url }) => url),
  );
  const wakeSecret = pipe(
    target,
    Option.map(({ secret }) => secret),
  );
  const worker = yield* Worker("Holon", {
    name,
    main: fileOf("./dist/worker/index.js"),
    bundle: false,
    compatibility: COMPATIBILITY,
    domain,
    workersDev: false,
    limits: { cpuMs },
    logpush,
    observability: OBSERVABILITY,
    ...Rec.getSomes({ placement: Option.fromUndefinedOr(placement) }),
    env: {
      DB: database ?? (yield* ownDatabase(props)),
      ACCESS_TEAM_DOMAIN: signIn.teamDomain,
      ACCESS_AUDIENCE: signIn.audience,
      ...Rec.getSomes({ WAKE_URL: wakeUrl }),
      ...Rec.getSomes({ WAKE_SECRET: wakeSecret }),
    },
  });
  return { worker, mcp: `https://${domain}/mcp` };
});
