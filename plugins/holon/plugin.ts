import { definePlugin } from "@r_masseater/agent-effect-plugins";

import { pushGuard } from "./hooks/index.ts";

/** @hime5 holon-plugin.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  hooks: [pushGuard],
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#holon",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
    keywords: ["agents", "requests", "handover", "mcp"],
  },
});
