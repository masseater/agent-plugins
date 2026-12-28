import { server } from "@r_masseater/plover/worker";

import { liveLayer } from "./live.server.ts";

/**
 * @hime5 artifact-host.entry.server.worker
 * @stability experimental
 */
export const worker = server({ layer: liveLayer });
