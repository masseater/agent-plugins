import { SCRIPT_EXTENSION } from "@r_masseater/glossary";

/** @hime5 agent-effect-plugins.launcher.hooks-dir */
export const HOOKS_DIR = "hooks/";

/** @hime5 agent-effect-plugins.launcher.launcher-extension */
export const LAUNCHER_EXTENSION = ".sh";

/** @hime5 agent-effect-plugins.launcher.group-extensions */
export const GROUP_EXTENSIONS: readonly string[] = [
  LAUNCHER_EXTENSION,
  SCRIPT_EXTENSION.ts,
  SCRIPT_EXTENSION.tsx,
  SCRIPT_EXTENSION.mts,
  ".mtsx",
  SCRIPT_EXTENSION.cts,
  ".ctsx",
  SCRIPT_EXTENSION.js,
  SCRIPT_EXTENSION.jsx,
  SCRIPT_EXTENSION.mjs,
  ".mjsx",
  SCRIPT_EXTENSION.cjs,
  ".cjsx",
];

/** @hime5 agent-effect-plugins.launcher.plugin-root */
export const PLUGIN_ROOT = `\${CLAUDE_PLUGIN_ROOT}`;

/** @hime5 agent-effect-plugins.launcher.launcher */
export type Launcher = Readonly<{ script: string; sessionStartTimeout: number }>;
