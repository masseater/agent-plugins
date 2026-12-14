import { enableCompileCache } from "node:module";

enableCompileCache();

const { runMain } = await import("@r_masseater/node-repo/node-main");
const { modVendorCommand } = await import("#/mod-vendor/index.ts");

modVendorCommand.pipe(runMain("mod-vendor"));
