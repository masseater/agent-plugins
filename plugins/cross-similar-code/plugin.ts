import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import { sessionStart } from "./hooks/index.ts";

/** @hime5 cross-similar-code.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 cross-similar-code.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  hooks: [sessionStart],
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#cross-similar-code",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
  },
});
