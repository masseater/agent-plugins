import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import { promptHook } from "./hooks/index.ts";

/** @hime5 kogane.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 kogane.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  hooks: [promptHook],
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#kogane",
    repository: "https://github.com/masseater/agent-plugins",
    license: "MIT",
  },
});
