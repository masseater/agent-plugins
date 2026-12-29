import { start } from "@r_masseater/node-repo/command";

const { modVendorCommand: command } = await import("#/mod-vendor/index.ts");

start({ version: "0.0.0" }, { command });
