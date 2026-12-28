import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import { preToolGuard, principleLoader } from "./hooks/index.ts";

/** @hime5 mstyle-principles.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 mstyle-principles.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  hooks: [preToolGuard, principleLoader],
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#mstyle-principles",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
  },
});
