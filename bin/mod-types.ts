import { start } from "@r_masseater/node-repo/command";

const { modTypesCommand: command } = await import("#/mod-types/index.ts");

start({ version: "0.0.0" }, { command });
