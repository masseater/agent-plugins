import { Array as Arr, pipe } from "effect";

import type { Artifact } from "#/store/index.server.ts";

/** @hime5 artifact-host.delivery.content-policy.sandbox */
const SANDBOX =
  "sandbox allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox";

/** @hime5 artifact-host.delivery.content-policy.place */
type Place = Readonly<{ base: string; appUrl: string; bridgeUrl: string }>;

const sourcesFor = ({
  cspMode,
  allowedOrigins,
}: Pick<Artifact, "allowedOrigins" | "cspMode">): Readonly<{
  sources: string;
  connect: string;
}> => {
  if (cspMode === "strict") {
    return { sources: "", connect: "'none'" };
  }
  if (cspMode === "landing") {
    return { sources: " https:", connect: "https:" };
  }
  const listed = pipe(allowedOrigins, Arr.join(" "));
  return { sources: ` ${listed}`, connect: listed };
};

export const contentPolicy = (
  artifact: Pick<Artifact, "allowedOrigins" | "cspMode">,
  { base, appUrl, bridgeUrl }: Place,
): string => {
  const { sources, connect } = sourcesFor(artifact);
  return pipe(
    [
      SANDBOX,
      "default-src 'none'",
      `script-src 'unsafe-inline' 'unsafe-eval' blob: ${bridgeUrl} ${base}${sources}`,
      `style-src 'unsafe-inline' ${base}${sources}`,
      `img-src data: blob: ${base}${sources}`,
      `font-src data: ${base}${sources}`,
      `media-src data: blob: ${base}${sources}`,
      "worker-src blob:",
      `connect-src ${connect}`,
      "form-action 'none'",
      `frame-ancestors ${appUrl}`,
    ],
    Arr.join("; "),
  );
};
