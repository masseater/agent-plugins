import { enableCompileCache } from "node:module";

enableCompileCache();

const { runMain } = await import("@r_masseater/node-repo/node-main");
const { modTypesCommand } = await import("#/mod-types/index.ts");

modTypesCommand.pipe(runMain("mod-types"));
