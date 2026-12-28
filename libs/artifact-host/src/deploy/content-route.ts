import { Record as DnsRecord } from "@alchemy.run/cloudflare/DNS";
import { Effect } from "effect";

import type { ArtifactHostProps } from "./props.ts";

/** @stability experimental */
export const contentRoute = Effect.fn(function* contentRoute({
  name,
  zoneId,
}: NonNullable<ArtifactHostProps["contentDomain"]>) {
  yield* DnsRecord("ArtifactHostContent", {
    zoneId,
    name: `*.${name}`,
    type: "AAAA",
    content: "100::",
    proxied: true,
  });
  return { pattern: `*.${name}/*`, zoneId };
});
