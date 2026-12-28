import type { Fetcher } from "./serve-view.server.ts";

/** @hime5 artifact-host.worker.viewer.unavailable */
const UNAVAILABLE = 503;

/** @stability experimental */
export const viewerOf =
  (_context: object, _env: object): Fetcher =>
  () =>
    Promise.resolve(new Response("The pages are missing. Run vp build.", { status: UNAVAILABLE }));
