import { fileURLToPath } from "node:url";

import { Effect, flow } from "effect";

import { INSTALL_DEPS_FILE, installDepsScript } from "./install-deps.ts";
import type { Launcher, PluginFiles } from "./plugin-parts.ts";
import { workspaceSettingsOf } from "./workspace-settings.ts";

/** @hime5 agent-effect-plugins-kit.dependency-install.launcher */
const LAUNCHER: Launcher = { script: INSTALL_DEPS_FILE, sessionStartTimeout: 120 };

/** @hime5 agent-effect-plugins-kit.dependency-install.dependency-install */
type DependencyInstall = Readonly<{ launcher: Launcher; files: PluginFiles }>;

const installFor = Effect.fn(function* installFor(entry: string) {
  const { workspace, patches } = yield* workspaceSettingsOf(fileURLToPath(new URL(".", entry)));
  const install: DependencyInstall = {
    launcher: LAUNCHER,
    files: [{ path: INSTALL_DEPS_FILE, text: installDepsScript(workspace) }, ...patches],
  };
  return install;
});

/** @stability unstable */
export const dependencyInstall = flow(installFor, Effect.runPromise);
