/** @hime5 holon.deploy.files.package-json */
const PACKAGE_JSON = import.meta.resolve("@r_masseater/holon/package.json");

/** @hime5 holon.deploy.files.compatibility */
export const COMPATIBILITY = { date: "2026-11-17", flags: ["global_fetch_strictly_public"] };

export const fileOf = (path: string): string => new URL(path, PACKAGE_JSON).pathname;

/** @stability experimental */
export const holonMigrations = (): string => fileOf("./drizzle");
