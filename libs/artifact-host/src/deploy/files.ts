/** @hime5 artifact-host.deploy.files.package-json */
const PACKAGE_JSON = import.meta.resolve("@r_masseater/artifact-host/package.json");

/** @hime5 artifact-host.deploy.files.compatibility */
export const COMPATIBILITY = { date: "2026-11-17", flags: ["global_fetch_strictly_public"] };

/** @hime5 artifact-host.deploy.files.worker-first */
export const WORKER_FIRST = ["/*", "!/assets/*"];

export const fileOf = (path: string): string => new URL(path, PACKAGE_JSON).pathname;
