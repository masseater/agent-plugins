import { start } from "@r_masseater/node-repo/command";
import { once } from "@r_masseater/node-repo/local-state";
import { Command } from "effect/cli";

import { ensureRuntime } from "./lib/index.ts";

/** @hime5 cross-similar-code.hooks-install.version */
const VERSION = "0.0.0";

/** @hime5 cross-similar-code.hooks-install.command */
const command = Command.make("install", {}, () =>
  once({ owner: "cross-similar-code", name: "install" }, ensureRuntime()),
);

start({ version: VERSION }, { command });
