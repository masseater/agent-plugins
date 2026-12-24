import { start } from "@r_masseater/node-repo/command";

const { hookBundleCommand: command } = await import("#/hook-bundle/index.ts");

start({ version: "0.0.0" }, { command });
