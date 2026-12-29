import { definePlugin } from "@r_masseater/agent-effect-plugins";

import { inboxNotify } from "./hooks/index.ts";

/** @hime5 artifact-share.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  hooks: [inboxNotify],
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#artifact-share",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
    keywords: ["artifacts", "review", "mcp", "cloudflare"],
  },
});
