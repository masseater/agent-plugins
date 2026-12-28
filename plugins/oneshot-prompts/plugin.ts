import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

/** @hime5 oneshot-prompts.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 oneshot-prompts.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#oneshot-prompts",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
  },
});
