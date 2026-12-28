import { fileURLToPath } from "node:url";

import { Effect } from "effect";

import { INSTALL_DEPS_FILE, installDepsScript } from "./install-deps.ts";
import type { Launcher, PluginFiles } from "./plugin-parts.ts";
import { workspaceSettingsOf } from "./workspace-settings.ts";

/** @hime5 agent-effect-plugins-kit.dependency-install.launcher */
const LAUNCHER: Launcher = { script: INSTALL_DEPS_FILE, sessionStartTimeout: 120 };

/** @hime5 agent-effect-plugins-kit.dependency-install.dependency-install */
type DependencyInstall = Readonly<{ launcher: Launcher; files: PluginFiles }>;

/** @stability unstable */
export const dependencyInstall = (entry: string): Promise<DependencyInstall> =>
  workspaceSettingsOf(fileURLToPath(new URL(".", entry))).pipe(
    Effect.map(({ workspace, patches }) => ({
      launcher: LAUNCHER,
      files: [{ path: INSTALL_DEPS_FILE, text: installDepsScript(workspace) }, ...patches],
    })),
    Effect.runPromise,
  );
