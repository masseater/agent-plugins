/** @hime5 agent-effect-plugins.launcher.hooks-dir */
export const HOOKS_DIR = "hooks/";

/** @hime5 agent-effect-plugins.launcher.launcher-extension */
export const LAUNCHER_EXTENSION = ".sh";

/** @hime5 agent-effect-plugins.launcher.plugin-root */
export const PLUGIN_ROOT = `\${CLAUDE_PLUGIN_ROOT}`;

/** @hime5 agent-effect-plugins.launcher.launcher */
export type Launcher = Readonly<{ script: string; sessionStartTimeout: number }>;
