import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import { publishHook, recordHook, sessionHook } from "./hooks/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  hooks: [sessionHook, recordHook, publishHook],
  manifest: {
    author: {
      name: "masseater",
      url: "https://github.com/masseater",
    },
    homepage: "https://github.com/masseater/agent-plugins",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
  },
});
